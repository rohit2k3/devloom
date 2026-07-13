import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const newCart = {
      id: Math.floor(Math.random() * 1000) + 10,
      ...body,
      total: body.products ? body.products.reduce((acc: number, p: any) => acc + (p.quantity || 1) * 10, 0) : 0,
      createdAt: new Date().toISOString()
    }

    return NextResponse.json(newCart, {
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
