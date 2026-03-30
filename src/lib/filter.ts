import { InventoryItem, SearchFilters } from "@/types/inventory"

export function filterInventory(items: InventoryItem[], filters: SearchFilters): InventoryItem[] {
  const { q, category, minPrice, maxPrice } = filters

  let results = [...items]

  if (q && q.trim() !== "") {
    const query = q.toLowerCase()
    results = results.filter((item) =>
      item.name.toLowerCase().includes(query)
    )
  }

  if (category && category !== "all") {
    results = results.filter(
      (item) => item.category.toLowerCase() === category.toLowerCase()
    )
  }

  if (minPrice !== undefined && minPrice !== "") {
    const min = parseFloat(minPrice)
    if (!isNaN(min)) {
      results = results.filter((item) => item.price >= min)
    }
  }

  if (maxPrice !== undefined && maxPrice !== "") {
    const max = parseFloat(maxPrice)
    if (!isNaN(max)) {
      results = results.filter((item) => item.price <= max)
    }
  }

  return results
}