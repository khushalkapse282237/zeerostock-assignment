import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, city } = body

  if (!name || !city) {
    return NextResponse.json(
      { error: "name and city are required" },
      { status: 400 }
    )
  }

  const supplier = await prisma.supplier.create({
    data: { name, city }
  })

  return NextResponse.json(supplier, { status: 201 })
}