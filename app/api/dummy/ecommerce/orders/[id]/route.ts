import { NextResponse } from "next/server"
import { dummyOrders } from "@/data/dummy/ecommerce"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const order = dummyOrders.find((o) => o.id === parseInt(id))

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(order, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    },
  })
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
