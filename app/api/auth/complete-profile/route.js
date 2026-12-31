
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    // 1. Check authentication
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in first." },
        { status: 401 }
      );
    }

    // 2. Read request body
    const { phone, role } = await req.json();

    // 3. Validate phone number
    if (
      typeof phone !== "string" ||
      !/^\+?[0-9]{10,15}$/.test(phone.trim())
    ) {
      return NextResponse.json(
        { message: "Enter a valid phone number." },
        { status: 400 }
      );
    }

    // 4. Only allow customer or vendor
    if (!["CUSTOMER", "VENDOR","DELIVERY"].includes(role)) {
      return NextResponse.json(
        { message: "Invalid role selected." },
        { status: 400 }
      );
    }

    // 5. Find the logged-in user
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        roleSelected: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    // 6. Prevent changing the role after selection
    if (user.roleSelected) {
      return NextResponse.json(
        { message: "Your profile has already been completed." },
        { status: 409 }
      );
    }

    // 7. Save phone and role
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phone: phone.trim(),
        role,
        roleSelected: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        roleSelected: true,
      },
    });

    return NextResponse.json(
      {
        message: "Profile completed successfully.",
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (err) {
    // Prisma unique constraint: phone already belongs to another user
    if (err?.code === "P2002") {
      return NextResponse.json(
        { message: "This phone number is already registered." },
        { status: 409 }
      );
    }

    console.error("Complete profile error:", err);

    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
