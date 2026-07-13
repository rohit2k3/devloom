import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Simulate adding the product by returning it with a new dummy ID
    const newProduct = {
      id: Math.floor(Math.random() * 1000) + 100,
      ...body,
      createdAt: new Date().toISOString()
    }

    return NextResponse.json(newProduct, {
      status: 201,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    })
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
