import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sessions = await getServerSession(authOptions)
    if (sessions.user.role !== "DELIVERY") {
      return NextResponse.json({ message: "you are not delivery boy" }, { status: 400 })
    }
    const assignments = await prisma.assignment.findMany({
      where: {
        broadcastedTo: {
          some: {
            id: sessions.user.id
          }
        }, status: { in: ["BROADCASTING"]}
      },
      select: {
        deliverylatlon:true,status:true,
        deliveryAddress: true,
        recipientName: true,
        recipientPhone: true,
        deliveryFee: true,
        id: true,
        shopOrderId: true,
        shopOrder: {
          select: {
            shop: {
              select: {
                name: true,
                address: true,
                latlon: true
              }
            }
          }
        }
      }
    })
    return NextResponse.json({ orders: assignments }, { status: 200 })
  } catch (error) {
    console.log(error)
    return NextResponse.json({ message: "ISE" }, { status: 500 })
  }
  
}