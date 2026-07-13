import { NextResponse } from "next/server"
import { dummyUsers } from "@/data/dummy/ecommerce"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    if (!body.username || !body.password) {
      return NextResponse.json(
        { message: "Username and password are required" },
        { status: 400, headers: { "Access-Control-Allow-Origin": "*" } }
      )
    }

    // Since it's a dummy API, we just check if the username exists
    const user = dummyUsers.find(u => u.username === body.username)

    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401, headers: { "Access-Control-Allow-Origin": "*" } }
      )
    }

    // Mock token generation
    const mockToken = Buffer.from(`${user.id}:${user.username}:${Date.now()}`).toString('base64')

    return NextResponse.json(
      {
        ...user,
        token: mockToken,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        },
      }
    )
  } catch (e) {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400, headers: { "Access-Control-Allow-Origin": "*" } }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
