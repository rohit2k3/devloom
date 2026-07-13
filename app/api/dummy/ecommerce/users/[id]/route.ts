import { NextResponse } from "next/server"
import { dummyUsers } from "@/data/dummy/ecommerce"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const user = dummyUsers.find((u) => u.id === parseInt(id))

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(user, {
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
    const user = dummyUsers.find((u) => u.id === parseInt(id))

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
    }

    return NextResponse.json(
      { ...user, ...body },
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
  const user = dummyUsers.find((u) => u.id === parseInt(id))

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } })
  }

  return NextResponse.json(
    { message: `User ${id} deleted successfully.`, deletedOn: new Date().toISOString() },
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
