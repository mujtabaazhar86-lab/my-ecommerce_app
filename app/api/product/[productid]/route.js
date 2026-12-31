import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req,{params}) {
  try {
    const {productid} = await params
    const product = await prisma.product.findUnique({
      where:{slug:productid}
    })
    return NextResponse.json({product,message:"Yoour product is here"},{status:200})
  } catch (err) {
    console.log(err)
    return NextResponse.json({message:err.message},{status:500})

  }
}


export async function PATCH(req, { params }) {
  try {
    const { productid } = await params;

    // Verify the logged-in user
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "VENDOR") {
      return NextResponse.json(
        { message: "Only vendors can update stock." },
        { status: 403 }
      );
    }

    // Validate stock
    const body = await req.json();
    const stock = body.stock;

    if (
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      return NextResponse.json(
        { message: "Stock must be a non-negative whole number." },
        { status: 400 }
      );
    }

    // Confirm that this product belongs to this vendor
    const existingProduct = await prisma.product.findUnique({
      where: {
        id: productid
      },
      select: { id: true },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { message: "Product not found or access denied." },
        { status: 404 }
      );
    }

    // Update ONLY the stock field
    const product = await prisma.product.update({
      where: {
        id: existingProduct.id,
      },
      data: {
        stock,
      },
    });

    return NextResponse.json(
      {
        message: "Stock updated successfully.",
        product,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Stock update error:", err);

    return NextResponse.json(
      { message: "Failed to update stock." },
      { status: 500 }
    );
  }
}
