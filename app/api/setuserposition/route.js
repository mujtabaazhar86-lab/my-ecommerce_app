import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req) {
  try {
    const {lat,lon,address} = await req.json()
    const session = await getServerSession(authOptions)
    if(!session?.user){
      return NextResponse.json({message:"user not found"},{status:404})
    }
    const user = await prisma.user.update({
      where:{id : session.user.id},
      data:{
        address,
        latlon:[lat,lon]
      }
    })
    return NextResponse.json({message:"Locaton updated",user},{status:200})
  } catch (err) {
    console.log(err)
    return NextResponse.json({ message:err }, { status: 500 })
  }
}