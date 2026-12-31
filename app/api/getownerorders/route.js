
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in first" },
        { status: 401 }
      );
    }

    const userid = session.user.id;

    const orders = await prisma.shopOrder.findMany({
      where: {
        vendorId: userid,
      },
      include: {
        order: {
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        items: {
          select: {
            id: true,
            quantity: true,
            unitPrice: true,

            product: {
              select: {
                name: true,
                price: true,
                images: true,
              },
            },
          },
        },
        shop: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        orders,
        message: "Owner orders fetched successfully",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Fetch owner orders error:", err);

    return NextResponse.json(
      { message: "Failed to fetch owner orders" },
      { status: 500 }
    );
  }
};
