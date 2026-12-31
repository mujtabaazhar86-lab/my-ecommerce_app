import { uploadImage } from "@/lib/cloudinary"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    const formdata = await req.formData()
    const name = formdata.get("name")?.toString().trim();
    const description = formdata.get("description")?.toString().trim();
    const rawPrice = formdata.get("price");
    const price = Number(rawPrice);
    const vendorid = formdata.get("vendorid")
    const categoryId = formdata.get("categoryId")
    const subcategoryId = formdata.get("subcategoryId");
    // Get all files with the same field name
    const images = formdata.getAll("images");
    const session = await getServerSession(authOptions)
    if (
      !name ||
      !description ||
      rawPrice === null ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        { message: "Please provide a valid name, description, and price." },
        { status: 400 }
      );
    }
    const validImages = images.filter(
      (image) =>
        image instanceof File &&
        image.size > 0 &&
        image.type.startsWith("image/")
    );
    if (validImages.length === 0) {
      return NextResponse.json(
        { message: "Please upload at least one image." },
        { status: 400 }
      );
    }

    if (validImages.length > 5) {
      return NextResponse.json(
        { message: "You can upload up to 5 images." },
        { status: 400 }
      );
    }
    const imagesurl = await Promise.all(
      validImages.map((image) => uploadImage(image))
    );
    const slug = `${name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 8)}`;
    const createitem = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price,
        images: imagesurl,
        vendorId: session.user.id,
        storeId:vendorid,
        status: "DRAFT",
        categoryId,subcategoryId
      },
    });
    return NextResponse.json(
      {
        message: "Product created successfully.",
        product: createitem,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error("Create product error:", err);

    return NextResponse.json(
      { message: "Unable to create product." },
      { status: 500 }
    );
  }
}