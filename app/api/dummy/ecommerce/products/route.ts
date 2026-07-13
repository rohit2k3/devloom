import { NextResponse } from "next/server"
import { dummyProducts } from "@/data/dummy/ecommerce"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get("limit") || "10")
  const skip = parseInt(searchParams.get("skip") || "0")
  const category = searchParams.get("category")

  let filteredProducts = dummyProducts

  if (category) {
    filteredProducts = filteredProducts.filter((p) => p.category.toLowerCase() === category.toLowerCase())
  }

  const paginatedProducts = filteredProducts.slice(skip, skip + limit)

  return NextResponse.json(
    {
      products: paginatedProducts,
      total: filteredProducts.length,
      skip,
      limit,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      },
    }
  )
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    },
  })
}
