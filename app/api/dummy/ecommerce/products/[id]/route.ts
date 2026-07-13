import { NextResponse } from "next/server"
import { dummyProducts } from "@/data/dummy/ecommerce"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const product = dummyProducts.find((p) => p.id === parseInt(id))

  if (!product) {
    return NextResponse.json(
      { error: "Product not found" },
      {
        status: 404,
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    )
  }

  return NextResponse.json(product, {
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
