import { NextResponse } from "next/server"
import { dummyOrders } from "@/data/dummy/ecommerce"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get("limit") || "10")
  const skip = parseInt(searchParams.get("skip") || "0")
  const userId = searchParams.get("userId")

  let filteredOrders = dummyOrders

  if (userId) {
    filteredOrders = filteredOrders.filter((o) => o.userId === parseInt(userId))
  }

  const paginatedOrders = filteredOrders.slice(skip, skip + limit)

  return NextResponse.json(
    {
      orders: paginatedOrders,
      total: filteredOrders.length,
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
