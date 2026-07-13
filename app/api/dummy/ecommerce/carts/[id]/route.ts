import { NextResponse } from "next/server"
import { dummyCarts } from "@/data/dummy/ecommerce"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const cart = dummyCarts.find((c) => c.id === parseInt(id))

  if (!cart) {
    return NextResponse.json({ error: "Cart not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(cart, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
    },
  })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const cart = dummyCarts.find((c) => c.id === parseInt(id))

    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
    }

    return NextResponse.json(
      { ...cart, ...body },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    )
  } catch (e) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400, headers: { "Access-Control-Allow-Origin": "*" } })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const cart = dummyCarts.find((c) => c.id === parseInt(id))

  if (!cart) {
    return NextResponse.json({ error: "Cart not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(
    { message: `Cart ${id} deleted successfully.`, deletedOn: new Date().toISOString() },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  )
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
