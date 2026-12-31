import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const {category} = await req.json()
    const getcat = await prisma.category.findFirst({where:{name:category}})
    const subcategories = await prisma.subcategory.findMany({
      where: { categoryId:getcat.id, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    });
    return NextResponse.json({subcategories})
  } catch (error) {
    console.error("Get subcategories error:", error);
    return NextResponse.json(
      { message: "Failed to load subcategories" },
      { status: 500 },
    );
  }
}