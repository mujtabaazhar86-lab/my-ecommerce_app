// import { prisma } from "@/lib/prisma";
// import { ChatGoogle } from "@langchain/google";
// import { NextResponse } from "next/server";

// export const GET = async (req) => {
//   try {
//     const sp = req.nextUrl.searchParams;
//     const search = sp.get("search")
//     const subcategories = await prisma.subcategory.findMany({})
//     const categories = await prisma.category.findMany({})
//     const model = new ChatGoogle({
//         model: "gemini-3.5-flash", // use a vision-capable model you haveaccess to
//         maxOutputTokens: 5,
//         temperature: 2,
//     })
//     const subcat = subcategories.map(s => s.slug)
//     const cat = categories.map(c => c.slug)
//     console.log(subcat,cat,"0000000000000000000000000000000000000")

//     const response = await model.invoke([["human",`convert ${search} into one of ${subcat} or one of ${cat} no change any letter from this and response only in one letter e.g. oly rsponse fashion-men or fashio-women etc`]])
//     console.log(response)
//     return NextResponse.json({response:response.content},{status:200})
//   } catch (error) {
//     console.log(error.message)
//     return NextResponse.json({message:error.message},{status:500})
//   }
// }
import { prisma } from "@/lib/prisma";
import { ChatGoogle } from "@langchain/google";
import { NextResponse } from "next/server";

export const GET = async (req) => {
  try {
    const search = req.nextUrl.searchParams.get("search");
    if (!search) {
      return NextResponse.json(
        { message: "search is required" },
        { status: 400 },
      );
    }

    const [subcategories, categories] = await Promise.all([
      prisma.subcategory.findMany({ select: { slug: true } }),
      prisma.category.findMany({ select: { slug: true } }),
    ]);

    const slugs = [
      ...new Set([
        ...subcategories.map((s) => s.slug),
        ...categories.map((c) => c.slug),
      ]),
    ];

    const model = new ChatGoogle({
      model: "gemini-3.5-flash",
      maxOutputTokens: 200,
      temperature: 0,
    });

    const response = await model.invoke([
      [
        "system",
        "You map search queries to product category slugs. Reply with exactly one slug from the list and nothing else.",
      ],
      ["human", `Slugs: ${slugs.join(", ")}\n\nSearch: ${search}`],
    ]);

    const raw =
      typeof response.content === "string"
        ? response.content
        : response.content.map((p) => p.text ?? "").join("");

    const slug = raw
      .trim()
      .toLowerCase()
      .replace(/[`"'.\s]/g, "");
    const valid = slugs.includes(slug) ? slug : null;

    return NextResponse.json({ response: valid, raw: slug }, { status: 200 });
  } catch (error) {
    console.error(error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};