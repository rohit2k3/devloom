import { NextRequest, NextResponse } from "next/server"

const PISTON_URL = "http://64.227.145.43:2000/api/v2/execute"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const { language, version, files, stdin } = body

    if (!language || !version || !files?.length) {
      return NextResponse.json(
        { error: "Missing required fields: language, version, files" },
        { status: 400 }
      )
    }

    const pistonRes = await fetch(PISTON_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, version, files, stdin: stdin ?? "" }),
    })

    if (!pistonRes.ok) {
      return NextResponse.json(
        { error: `Execution service error: ${pistonRes.status}` },
        { status: 502 }
      )
    }

    const data = await pistonRes.json()

    return NextResponse.json({
      stdout: data.run?.stdout ?? "",
      stderr: data.run?.stderr ?? data.compile?.stderr ?? "",
      exitCode: data.run?.code ?? -1,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message ?? "Internal server error" },
      { status: 500 }
    )
  }
}
