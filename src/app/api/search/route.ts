import { NextRequest, NextResponse } from "next/server"
import inventory from "@/lib/inventory"
import { filterInventory } from "@/lib/filter"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const q = searchParams.get("q") ?? ""
  const category = searchParams.get("category") ?? ""
  const minPrice = searchParams.get("minPrice") ?? ""
  const maxPrice = searchParams.get("maxPrice") ?? ""

  // basic price range validation
  if (minPrice !== "" && maxPrice !== "") {
    const min = parseFloat(minPrice)
    const max = parseFloat(maxPrice)

    if (!isNaN(min) && !isNaN(max) && min > max) {
      return NextResponse.json(
        { error: "minPrice cannot be greater than maxPrice" },
        { status: 400 }
      )
    }
  }

  const results = filterInventory(inventory, { q, category, minPrice, maxPrice })

  return NextResponse.json(results)
}
