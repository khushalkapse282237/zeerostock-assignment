import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { supplierId, productName, quantity, price } = body

  if (!supplierId || !productName || quantity === undefined || price === undefined) {
    return NextResponse.json(
      { error: "supplierId, productName, quantity and price are required" },
      { status: 400 }
    )
  }

  if (quantity < 0) {
    return NextResponse.json(
      { error: "quantity must be 0 or more" },
      { status: 400 }
    )
  }

  if (price <= 0) {
    return NextResponse.json(
      { error: "price must be greater than 0" },
      { status: 400 }
    )
  }

  // check supplier exists
  const supplier = await prisma.supplier.findUnique({
    where: { id: supplierId }
  })

  if (!supplier) {
    return NextResponse.json(
      { error: "supplier not found" },
      { status: 404 }
    )
  }

  const item = await prisma.inventory.create({
    data: { supplierId, productName, quantity, price }
  })

  return NextResponse.json(item, { status: 201 })
}

export async function GET() {
  const suppliers = await prisma.supplier.findMany({
    include: {
      inventory: true
    }
  })

  // group by supplier, sorted by total inventory value (qty x price)
  const result = suppliers.map((supplier) => {
    const totalValue = supplier.inventory.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    )

    return {
      supplierId: supplier.id,
      supplierName: supplier.name,
      city: supplier.city,
      totalValue: Math.round(totalValue * 100) / 100,
      items: supplier.inventory
    }
  })

  result.sort((a, b) => b.totalValue - a.totalValue)

  return NextResponse.json(result)
}