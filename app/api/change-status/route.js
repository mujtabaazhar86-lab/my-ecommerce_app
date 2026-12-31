import { prisma } from "@/lib/prisma";
// import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 },
      );
    }
    if (session.user.role !== "VENDOR") {
      return NextResponse.json(
        { message: "Only vendors can confirm orders." },
        { status: 403 },
      );
    }

    const { orderId } = await req.json();
    console.log(orderId);
    if (typeof orderId !== "string" || !orderId) {
      return NextResponse.json(
        { message: "orderId is required." },
        { status: 400 },
      );
    }

    // Only this vendor's own store order
    const shopOrder = await prisma.shopOrder.findFirst({
      where: { id: orderId, vendorId: session.user.id },
      include: {
        deliveryAssignment: {
          select: { id: true, broadcastedTo: true, status: true },
        },
        order: {
          select: {
            shippingAddress: true,
            shippingName: true,
            shippingPhone: true,
            customer: { select: { name: true, phone: true } },
          },
        },
      },
    });

    if (!shopOrder) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 },
      );
    }
    if (shopOrder.status == "DELIVERED") {
      console.log("Delivered")
      return NextResponse.json(
        { message: "Only pending orders can be confirmed." },
        { status: 409 },
      );
    }

    // Delivery workers who are not on an active delivery
    const availableBoys = await prisma.user.findMany({
      where: {
        role: "DELIVERY",
        assignedDeliveries: {
          none: { status: { in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"] } },
        },
      },
      select: { id: true },
    });
    const hasWorkers = availableBoys.length > 0;
    const workerIds = availableBoys.map(({ id }) => ({ id }));
    console.log(shopOrder);
    if (shopOrder.status !== "PENDING") {
      if (shopOrder.status !== "PROCESSING") {
        console.log("not PROCESSING");
        return NextResponse.json(
          { message: "Only pending orders can be confirmed." },
          { status: 409 },
        );
      }
      if (shopOrder.deliveryAssignment.broadcastedTo.length > 0) {
        const assignment = await prisma.assignment.update({
          where: {
            id: shopOrder.deliveryAssignment.id,
            assignedToId: null,
            status: { in: ["PENDING", "BROADCASTING"] },
          },
          data: {
            status: hasWorkers ? "BROADCASTING" : "PENDING",
            broadcastedAt: hasWorkers ? new Date() : null,
            broadcastedTo: { set: workerIds }, // replaces the old list, so busy workers drop off
          },
        });
      }
    }
    const assignment = await prisma.$transaction(async (tx) => {
      // Claim the order atomically (blocks double clicks)
      const claimed = await tx.shopOrder.updateMany({
        where: {
          id: shopOrder.id,
          vendorId: session.user.id,
          status: "PENDING",
        },
        data: { status: "PROCESSING" },
      });
      // if (claimed.count === 0) throw new Error("ALREADY_HANDLED");

      const data = {
        status: hasWorkers ? "BROADCASTING" : "PENDING",
        deliveryFee: shopOrder.deliveryFee,
        shopaddress: shopOrder.shopaddress,
        shoplatlon: shopOrder.shoplatlon,
        deliveryAddress:
          shopOrder.deliveryAddress ?? shopOrder.order.shippingAddress,
        deliverylatlon: shopOrder.deliverylatlon,
        recipientName:
          shopOrder.order.shippingName ?? shopOrder.order.customer.name,
        recipientPhone:
          shopOrder.order.shippingPhone ?? shopOrder.order.customer.phone,
        broadcastedAt: hasWorkers ? new Date() : null,
        broadcastedTo: { connect: availableBoys.map(({ id }) => ({ id })) },
      };

      return tx.assignment.upsert({
        where: { shopOrderId: shopOrder.id },
        create: { shopOrderId: shopOrder.id, ...data },
        update: data,
      });
    });

    return NextResponse.json(
      {
        message: hasWorkers
          ? "Order confirmed and sent to available delivery workers."
          : "Order confirmed, but no delivery workers are available right now.",
        order: { id: shopOrder.id, status: "CONFIRMED" },
        assignment: { id: assignment.id, status: assignment.status },
        notifiedCount: availableBoys.length,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error.message === "ALREADY_HANDLED") {
      console.log(error)
      return NextResponse.json(
        { message: "This order was already processed." },
        { status: 409 },
      );
    }
    console.error("Confirm order error:", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 },
    );
  }
}
