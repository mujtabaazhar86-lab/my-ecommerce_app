
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";

function createSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isUploadedFile(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.size === "number" &&
    typeof value.type === "string"
  );
}

export async function POST(req) {
  try {
    // 1. Authenticate vendor
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "VENDOR") {
      return NextResponse.json(
        { message: "Only vendors can manage stores." },
        { status: 403 }
      );
    }
 
    // 2. Read multipart form data
    const formData = await req.formData();

    const name = formData.get("name")?.toString().trim();
    const description =
      formData.get("description")?.toString().trim() || null;

    const logoFile = formData.get("logo");
    const bannerFile = formData.get("banner");
    const lat = formData.get("lat")
    const lon = formData.get("lon")
    const add = formData.get("add")
    const deliveryfee = formData.get("deliveryfee")
    if (!name || name.length < 3 || name.length > 80) {
      return NextResponse.json(
        { message: "Store name must be 3–80 characters." },
        { status: 400 }
      );
    }

    if (description && description.length > 2000) {
      return NextResponse.json(
        { message: "Description cannot exceed 2000 characters." },
        { status: 400 }
      );
    }

    // 3. Validate uploaded files
    const files = [
      { file: logoFile, field: "logo" },
      { file: bannerFile, field: "banner" },
    ];

    for (const { file, field } of files) {
      if (file === null || file.size === 0) continue;

      if (!isUploadedFile(file)) {
        return NextResponse.json(
          { message: `Invalid ${field} file.` },
          { status: 400 }
        );
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json(
          { message: `${field} must be JPG, PNG, or WebP.` },
          { status: 400 }
        );
      }

      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { message: `${field} must be 5 MB or smaller.` },
          { status: 400 }
        );
      }
    }

    // 4. Upload provided images to Cloudinary
    const [logoUrl, bannerUrl] = await Promise.all([
      isUploadedFile(logoFile) && logoFile.size > 0
        ? uploadImage(logoFile)
        : Promise.resolve(null),

      isUploadedFile(bannerFile) && bannerFile.size > 0
        ? uploadImage(bannerFile)
        : Promise.resolve(null),
    ]);

    // 5. Check if this vendor already has a store
    const existingStore = await prisma.store.findUnique({
      where: {
        ownerId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    const slug = `${createSlug(name)}-${crypto.randomUUID().slice(0, 8)}`;

    // 6. Create or update store
    const store = await prisma.store.upsert({
      where: {
        ownerId: session.user.id,
      },

      create: {
        name,
        slug,
        description,
        logo: logoUrl,
        banner: bannerUrl,
        ownerId: session.user.id,
        isActive: false,
        latlon:[lat,lon],address:add,deliveryFee:deliveryfee
      },

      update: {
        name,
        description,
        ...(logoUrl && { logo: logoUrl }),
        ...(bannerUrl && { banner: bannerUrl }),
      },
    });

    return NextResponse.json(
      {
        message: existingStore
          ? "Store updated successfully."
          : "Store created successfully. It is awaiting approval.",
        store,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Create/edit store error:", error);

    return NextResponse.json(
      { message: "Unable to save store." },
      { status: 500 }
    );
  }
}
