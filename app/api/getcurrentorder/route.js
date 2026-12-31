import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sessions = await getServerSession(authOptions)
    if(!sessions.user.role ){
      return NextResponse.json({mesage:"you are not authorized"},{status:402})
    }
    const currentorder = await prisma.assignment.findFirst({
      where:{
        assignedToId:sessions.user.id,
        status:"ASSIGNED"
      }
    })
    return NextResponse.json({currentorder},{status:200})
  } catch (err) {
    console.log(err)
    return NextResponse.json({mesage:err},{status:500})
  }
}