import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: {},
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,name:true,
        label: true,
        slug: true,
        subcategories: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, name: true, slug: true },
        },
      },
    });
    return NextResponse.json({categories},{status:200})
  } catch (error) {
    return NextResponse.json({error},{status:500})
  }
}