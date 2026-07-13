import { NextResponse } from "next/server"
import { dummyCarts } from "@/data/dummy/ecommerce"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (userId) {
    const carts = dummyCarts.filter(c => c.userId === parseInt(userId))
    return NextResponse.json({ carts }, { headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(
    { carts: dummyCarts, total: dummyCarts.length },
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
