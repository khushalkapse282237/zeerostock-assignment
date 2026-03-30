export interface InventoryItem {
  id: number
  name: string
  category: string
  price: number
  quantity: number
  supplier: string
  location: string
}

export interface SearchFilters {
  q?: string
  category?: string
  minPrice?: string
  maxPrice?: string
}