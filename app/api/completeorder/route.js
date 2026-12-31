import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const {assignmentid} = await req.json()
    const otp = Math.round(Math.random()*900000 + 100000)
    const assignment = await prisma.assignment.update({
      where:{id:assignmentid},
      data:{
        otp:otp,
        otpexpires:Date.now() + 5000
      }
    })
    return NextResponse.json({message:"SUCCESSFULLY",otp},{status:200})

  } catch (err) {
    console.log(err)
    return NextResponse.json({message:err},{status:500})
  }
}