import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server"
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "VENDOR") {
      return NextResponse.json(
        { message: "Only vendors can access this data." },
        { status: 403 }
      );
    }
//http://localhost:3000/
    const ownerid = session.user.id;
    const store = await prisma.store.findUnique({
      where: {
        ownerId: ownerid,
      },
      include: {
        products: true,
      },
    });
    const products = await prisma.product.findMany({
      where:{vendorId:ownerid}
    })
    return NextResponse.json({store,products:store.products || products || []})
  } catch (err) {
    
  }
}