import { NextResponse } from "next/server"
import { createPortraitShare } from "@/lib/ascii-portrait-shares"

const MAX_BODY_BYTES = 512 * 1024 // 512 KB

export async function POST(req: Request) {
  try {
    const raw = await req.text()
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 })
    }

    const body = JSON.parse(raw) as {
      i?: unknown
      t?: unknown
      s?: Record<string, unknown>
    }

    if (!body || typeof body.i !== "string" || !body.i.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image payload" }, { status: 400 })
    }

    const id = await createPortraitShare({
      i: body.i,
      t: typeof body.t === "string" ? body.t : "dark",
      s: body.s && typeof body.s === "object" ? body.s : {},
    })

    return NextResponse.json({ id, url: `/s/${id}` }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }
}
