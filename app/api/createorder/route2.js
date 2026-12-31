import { prisma } from "@/lib/prisma";
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 },
      );
    }

    const { items, lat, lon, address } = await req.json();
    console.log("....................", items);
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: "Cart is empty." }, { status: 400 });
    }

    // Merge duplicate products and validate quantities
    const itemMap = new Map();

    for (const item of items) {
      const { productId, quantity } = item;

      if (
        typeof productId !== "string" ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return NextResponse.json(
          { message: "Invalid product or quantity." },
          { status: 400 },
        );
      }

      itemMap.set(productId, (itemMap.get(productId) || 0) + quantity);
    }

    const normalizedItems = Array.from(itemMap, ([productId, quantity]) => ({
      productId,
      quantity,
    }));
    console.log(`itemMap ::::: ${itemMap} \n normalized item ::::: ${normalizedItems}`)
    const shopitems = {};
    
    // Get products and their stores
    const products = await prisma.product.findMany({
      where: {
        id: { in: normalizedItems.map((item) => item.productId) },
      },
      include: { store: true },
    });

    if (products.length !== normalizedItems.length) {
      return NextResponse.json(
        { message: "One or more products were not found." },
        { status: 400 },
      );
    }

    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    const shopMap = new Map();
    let subtotal = 0;

    for (const item of normalizedItems) {
      const product = productMap.get(item.productId);

      if (!product || !product.store) {
        return NextResponse.json(
          { message: "A product or store is unavailable." },
          { status: 409 },
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { message: `Insufficient stock for ${product.name}.` },
          { status: 409 },
        );
      }

      const price = Number(product.price);
      const itemTotal = price * item.quantity;

      subtotal += itemTotal;

      const store = product.store;

      if (!shopMap.has(store.id)) {
        shopMap.set(store.id, {
          shopId: store.id,
          vendorId: store.ownerId,
          latlon: store.latlon,
          address: store.address,
          subtotal: 0,
          deliveryFee: Number(store.deliveryFee),
          items: [],
        });
      }

      const shop = shopMap.get(store.id);

      shop.subtotal += itemTotal;

      shop.items.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: price,
      });
    }

    const shopOrders = Array.from(shopMap.values());

    const deliveryFee = shopOrders.reduce(
      (total, shop) => total + shop.deliveryFee,
      0,
    );

    console.log("Shop orders:", shopOrders); // Create the main order
    // 1. Create parent order
    const order = await prisma.order.create({
      data: {
        customer: {
          connect: { id: session.user.id },
        },

        shippingName: session.user.name,
        shippingPhone: session.user.phone,
        shippingAddress: address,

        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        totalshops: shopOrders.length,
      },
    });

    // 2. Create shop orders
    const createdShopOrders = [];

    for (const shop of shopOrders) {
      const shopOrder = await prisma.shopOrder.create({
        data: {
          order: {
            connect: { id: order.id },
          },

          shop: {
            connect: { id: shop.shopId },
          },

          vendor: {
            connect: { id: shop.vendorId },
          },

          shopaddress: shop.address,
          shoplatlon: shop.latlon,

          deliveryAddress: address,
          deliverylatlon: [lat, lon],

          subtotal: shop.subtotal,
          deliveryFee: shop.deliveryFee,
        },
      });

      createdShopOrders.push({
        ...shop,
        shopOrderId: shopOrder.id,
      });
    }

    // 3. Create OrderItems only once
    for (const shop of createdShopOrders) {
      await prisma.orderItem.createMany({
        data: shop.items.map((item) => ({
          orderId: order.id,
          shopOrderId: shop.shopOrderId,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });
    }
    

    return NextResponse.json(
      {
        message: "Order created successfully.",
        order: {
          ...order,
          subtotal: Number(order.subtotal),
          deliveryFee: Number(order.deliveryFee),
          total: Number(order.total),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      { message: "Failed to create order." },
      { status: 500 }
    );
  }
}
