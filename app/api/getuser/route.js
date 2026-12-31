import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    const userid = session.user.id
    const user = await prisma.user.findUnique({
      where : {id : userid}
    })
    return NextResponse.json({user},{status:200})
  } catch (err) {
    return NextResponse.json({ message : err.message }, { status: 500 })
  }
}