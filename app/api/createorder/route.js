
import { prisma } from "@/lib/prisma";
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { items, lat, lon, address } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
    }
    console.log(items,":::::::::::")
    // Validate cart items

    // for (const item of items) {
    //   if (
    //     typeof item.id !== "string" ||
    //     !Number.isInteger(item.quantity) ||
    //     item.quantity < 1
    //   ) {
    //     return NextResponse.json(
    //       { message: "Invalid cart items" },
    //       { status: 400 },
    //     );
    //   }
    // }

    // Fetch products and their stores from the database
    // ---------- 1. Fetch all products once ----------
    const ids = [...new Set(items.map((i) => i.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: ids } },
      include: { store: true },
    });
    const productById = Object.fromEntries(products.map((p) => [p.id, p]));

    // if (products.length !== ids.length) {
    //   return NextResponse.json(
    //     { message: "Some products are unavailable" },
    //     { status: 400 },
    //   );
    // }
    // ---------- 2. itemnormalization = { itemId: { shop, qty } } ----------

    const itemnormalization = {};
    for await (const item of items) {
      if (itemnormalization[item.productId]) {
        itemnormalization[item.productId].qty += item.quantity;
      } else {
        const shop = await prisma.store.findFirst({
          where: { id: item.productId },
          select: { id: true },
        });
        itemnormalization[item.productId] = {
          qty: item.quantity,
          shop: productById[item.productId].storeId,
        };
      }
    }
    // ---------- 3. shoporder = { shopId: [{...product, qty}] } ----------
    const shoporder = {};
    for (const itemId of Object.keys(itemnormalization)) {
      const { shop, qty } = itemnormalization[itemId];
      const { store, ...product } = productById[itemId]; // keep store out of each item
      if (!shoporder[shop]) shoporder[shop] = [];
      shoporder[shop].push({ ...product, qty });
    }
    // const shoporder = {};
    // for (const item of Object.keys(itemnormalization)) {
    //   const itemdet = await prisma.product.findUnique({ where: { id: item } });
    //   if (shoporder[itemnormalization[item].shop]) {
    //     shoporder[itemnormalization[item].shop].push({
    //       ...itemdet,
    //       qty: itemnormalization[item].qty,
    //     });
    //   } else {
    //     shoporder[itemnormalization[item].shop] = [
    //       { ...itemdet, qty: itemnormalization[item].qty },
    //     ];
    //   }
    // }
    // ---------- 4. Totals (from DB prices) ----------
    const shopIds = Object.keys(shoporder);
    const storeById = Object.fromEntries(
      products.map((p) => [p.storeId, p.store]),
    );

    const shopTotals = {};
    let orderSubtotal = new Prisma.Decimal(0);
    let orderDeliveryFee = new Prisma.Decimal(0);

    for (const shopId of shopIds) {
      const subtotal = shoporder[shopId].reduce(
        (sum, it) => sum.add(it.price.mul(it.qty)),
        new Prisma.Decimal(0),
      );
      shopTotals[shopId] = subtotal;
      orderSubtotal = orderSubtotal.add(subtotal);
      orderDeliveryFee = orderDeliveryFee.add(storeById[shopId].deliveryFee);
    }
    
    // ---------- 5. Create Order -> ShopOrder -> OrderItem in one transaction ----------

    const order = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          customerId: session.user.id,
          shippingName: session.user.name,
          // shippingPhone: shipping?.phone,
          shippingAddress: address,
          // shippingCity: shipping?.city,
          subtotal: orderSubtotal,
          deliveryFee: orderDeliveryFee,
          total: orderSubtotal.add(orderDeliveryFee),
          totalshops: shopIds.length,
        },
      });

      for (const shopId of shopIds) {
        const store = storeById[shopId];
        const shopitems = shoporder[shopId]
        const shopOrder = await tx.shopOrder.create({
          data: {
            orderId: order.id,
            shopId,
            vendorId: store.ownerId,
            shopaddress: store.address,
            shoplatlon: store.latlon,
            deliveryAddress: address,
            deliverylatlon: [lat, lon],
            subtotal: shopTotals[shopId],
            deliveryFee: store.deliveryFee * shopitems.length,
          },
        });

        await tx.orderItem.createMany({
          data: shoporder[shopId].map((it) => ({
            orderId: order.id,
            shopOrderId: shopOrder.id,
            productId: it.id,
            quantity: it.qty,
            unitPrice: it.price, // price snapshot
          })),
        });

        // Reduce stock safely
        for (const it of shoporder[shopId]) {
          const res = await tx.product.updateMany({
            where: { id: it.id, stock: { gte: it.qty } },
            data: { stock: { decrement: it.qty } },
          });
          if (res.count === 0) throw new Error(`OUT_OF_STOCK:${it.name}`);
        }
      }

      return order;
    });

    return NextResponse.json(
      {
        message: "Order created successfully",
        order,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      { message: "Failed to create order" },
      { status: 500 }
    );
  }
}
