import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const { assignmentid } = await req.json()
    const sessions = await getServerSession(authOptions)
    const isassigned = await prisma.assignment.findFirst({
      where: { assignedToId: sessions.user.id, status: { in: ["ASSIGNED", "PICKED_UP"] } }
    })
    if (isassigned) {
      return NextResponse.json({ message: "You already have an order" }, { status: 400 })
    }
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentid, status: "BROADCASTING" },
      select: {
        shopOrderId: true,
        deliveryAddress: true,
        recipientName: true,
        recipientPhone: true
      }
    })
    if (!assignment) {
      return NextResponse.json({ message: "assignment not found" }, { status: 404 })
    }
    const updatedAssignment = await prisma.assignment.update({
      where: {
        id: assignmentid,
      },
      data: {
        assignedToId: sessions.user.id,
        status: "ASSIGNED", 
        assignedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        assignedToId: true,
        assignedAt: true,

        // Assignment scalar fields
        shopaddress: true,
        shoplatlon: true,
        deliveryAddress: true,
        deliverylatlon: true,
        deliveryFee: true,
        recipientName: true,
        recipientPhone: true,

        // Related models
        shopOrder: {
          include: {
            shop: true,
            order: true,
          },
        },
      },
    });
    const shoporderid = updatedAssignment.shopOrder.id
    const updatedShoporder = await prisma.shopOrder.update({
      where: {
        id: shoporderid,
      },
      data: {
        status: "CONFIRMED",
      },
    });
    return NextResponse.json(
      {
        message: "Delivery assignment accepted successfully",
        assignment: updatedAssignment,shopOrder:updatedShoporder
      },
      { status: 200 }
    );
  } catch (err) {
    console.log("Accept assignment error:", err);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}