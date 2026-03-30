"use client"

import { useState, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { InventoryItem } from "@/types/inventory"

const CATEGORIES = ["all", "Electronics", "Furniture", "Clothing", "Industrial", "Food"]

export default function Home() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [results, setResults] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [priceError, setPriceError] = useState("")

  const handleSearch = useCallback(async () => {

    // price can't be negative
    if ((minPrice !== "" && parseFloat(minPrice) < 0) || (maxPrice !== "" && parseFloat(maxPrice) < 0)) {
      setPriceError("Price cannot be negative")
      return
    }

    // client side price check before hitting api
    if (minPrice !== "" && maxPrice !== "") {
      if (parseFloat(minPrice) > parseFloat(maxPrice)) {
        setPriceError("Min price can't be greater than max price")
        return
      }
    }

    setPriceError("")
    setLoading(true)
    setSearched(true)

    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (category && category !== "all") params.set("category", category)
    if (minPrice) params.set("minPrice", minPrice)
    if (maxPrice) params.set("maxPrice", maxPrice)

    try {
      const res = await fetch(`/api/search?${params.toString()}`)
      const data = await res.json()

      if (res.ok) {
        setResults(data)
      } else {
        setPriceError(data.error || "Something went wrong")
        setResults([])
      }
    } catch (err) {
      console.error(err)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [query, category, minPrice, maxPrice])

  const handleReset = () => {
    setQuery("")
    setCategory("all")
    setMinPrice("")
    setMaxPrice("")
    setResults([])
    setSearched(false)
    setPriceError("")
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Inventory Search</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search surplus stock across suppliers
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        <Input
          placeholder="Search by product name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="number"
          placeholder="Min price (₹)"
          min="0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />

        <Input
          type="number"
          placeholder="Max price (₹)"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
      </div>

      {/* Price error */}
      {priceError && (
        <p className="text-sm text-red-500 mb-3">{priceError}</p>
      )}

      {/* Action buttons */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={handleSearch}
          className="bg-primary text-primary-foreground text-sm px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          Search
        </button>
        <button
          onClick={handleReset}
          className="bg-muted text-muted-foreground text-sm px-4 py-2 rounded-md hover:opacity-80 transition-opacity"
        >
          Reset
        </button>
      </div>

      {/* Results */}
      {loading && (
        <p className="text-sm text-muted-foreground">Loading...</p>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-base font-medium">No results found</p>
          <p className="text-sm mt-1">Try adjusting your filters or search term</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <p className="text-sm text-muted-foreground mb-3">
            {results.length} item{results.length > 1 ? "s" : ""} found
          </p>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.category}</Badge>
                    </TableCell>
                    <TableCell>₹{item.price.toLocaleString("en-IN")}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{item.supplier}</TableCell>
                    <TableCell>{item.location}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </main>
  )
}