import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const GET = async (req) => {
  // Never allow this on a deployed app
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  // Safety switch: must open /api/<your-route>?confirm=yes
  const confirm = new URL(req.url).searchParams.get("confirm");
  if (confirm !== "yes") {
    return NextResponse.json(
      { message: "Add ?confirm=yes to the URL to delete all orders." },
      { status: 400 },
    );
  }

  try {
    // Children first, parents last (all relations use onDelete: Restrict)
    const [assignments, items, shopOrders, orders] = await prisma.$transaction([
      prisma.assignment.deleteMany(),
      prisma.orderItem.deleteMany(),
      prisma.shopOrder.deleteMany(),
      prisma.order.deleteMany(),
    ]);

    return NextResponse.json({
      message: "All order data deleted.",
      deleted: {
        assignments: assignments.count,
        orderItems: items.count,
        shopOrders: shopOrders.count,
        orders: orders.count,
      },
    });
  } catch (err) {
    console.error("Delete orders error:", err);
    return NextResponse.json(
      { message: "Failed to delete order data." },
      { status: 500 },
    );
  }
};
