// import { prisma } from "@/lib/prisma";
// import { NextResponse } from "next/server";

// export async function GET() {
//   try {
//     const [items, stores] = await Promise.all([
//       prisma.product.findMany({
//         include: {
//           store: true,subcate
//         },
//         orderBy: {
//           createdAt: "desc",
//         },
//       }),

//       prisma.store.findMany({
//         orderBy: {
//           createdAt: "desc",
//         },
//       }),
//     ]);

//     return NextResponse.json({ items, stores }, { status: 200 });
//   } catch (err) {
//     console.error("Fetch products and stores error:", err);

//     return NextResponse.json(
//       {
//         message: "Failed to fetch products and stores",
//         error: err.message,
//       },
//       { status: 500 }
//     );
//   }
// }
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [items, stores, categories] = await Promise.all([
      prisma.product.findMany({
        include: {
          store: true,
          category: { select: { id: true, label: true, slug: true } },
          subcategory: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: "desc" },
      }),

      prisma.store.findMany({
        orderBy: { createdAt: "desc" },
      }),

      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          label: true,
          slug: true,
          subcategories: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            select: { id: true, name: true, slug: true },
          },
        },
      }),
    ]);

    return NextResponse.json({ items, stores, categories }, { status: 200 });
  } catch (err) {
    console.error("Fetch products and stores error:", err);
    return NextResponse.json(
      { message: "Failed to fetch products and stores", error: err.message },
      { status: 500 },
    );
  }
}