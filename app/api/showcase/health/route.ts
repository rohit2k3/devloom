import { getCaptureStatus } from "@/lib/showcase-studio/capture"

export const runtime = "nodejs"

export function GET(request: Request) {
  return Response.json({
    ...getCaptureStatus(request),
    service: "showcase-local-capture",
  }, { headers: { "Cache-Control": "no-store" } })
}
