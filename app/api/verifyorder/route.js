import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const {assignmentid,otp} = await req.json()
    const assign = await prisma.assignment.findUnique({
      where:{id:assignmentid}
    })
    const originalotp = assign.otp
    const otpexpires = assign.otpexpires
    console.log(originalotp)
    if(Number(originalotp) !== Number(otp)  ) {
      return NextResponse.json({message:"OTP not matched"},{status:400})
    }

    const assignment = await prisma.assignment.update({
      where:{id:assignmentid},
      data:{
        otp,
        otpexpires:0,
        otpverified:true,
        status:"DELIVERED",
        deliveredAt:new Date()
      }
    });
    const shoporderid = assignment.shopOrderId
    const shoporder = await prisma.shopOrder.update({
      where:{id:shoporderid},
      data:{
        status:"DELIVERED"
      }
    });
    return NextResponse.json({message:"SUCCESSFULLY"},{status:200})

  } catch (err) {
    console.log(err)
    return NextResponse.json({message:err},{status:500})
  }
}