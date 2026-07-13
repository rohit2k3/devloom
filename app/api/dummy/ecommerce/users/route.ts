import { NextResponse } from "next/server"
import { dummyUsers } from "@/data/dummy/ecommerce"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get("limit") || "10")
  const skip = parseInt(searchParams.get("skip") || "0")

  const paginatedUsers = dummyUsers.slice(skip, skip + limit)

  return NextResponse.json(
    {
      users: paginatedUsers,
      total: dummyUsers.length,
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
