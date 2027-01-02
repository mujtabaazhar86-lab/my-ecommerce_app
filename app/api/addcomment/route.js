import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const POST = async (req) => {
  try {
    const { text, productid } = await req.json();
    const usersessions = await getServerSession(authOptions);
    if (!usersessions?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!text?.trim() || !productid) {
      return NextResponse.json(
        { message: "Text and productId are required" },
        { status: 400 },
      );
    }

    const userid = usersessions.user.id;

    const comment = await prisma.comment.create({
<<<<<<< HEAD
      data: {
        text,
        userId: userid,
        productId: productid,
      },
    });
    const product = await prisma.product.findFirst({
      where: {
        id: productid,
      },
      include: {
        store: true,
        comments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
    return NextResponse.json(
      { message: "Successfully created", product },
      { status: 201 },
    );
=======
      data:{
        text,userId:userid,productId:productid
      }
    })
    return NextResponse.json(
      { message: "Successfully created", comment },
      { status: 201 }
    ) 
>>>>>>> 811733375f02b567c9a9f08d330d03792cccf77b
  } catch (err) {
    console.log(err.message);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
};
