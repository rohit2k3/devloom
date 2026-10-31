import { CaptureSetupError, captureWebsite, getCaptureStatus, isCaptureOriginAllowed, normalizeShowcaseURL } from "@/lib/showcase-studio/capture"
import { UnsafeCaptureURL } from "@/lib/showcase-studio/public-network"

export const runtime = "nodejs"
export const maxDuration = 90

let busy = false

function json(body: object, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const captureStatus = getCaptureStatus(request)
  if (!captureStatus.ok) {
    return json({ error: captureStatus.message, code: captureStatus.code }, captureStatus.code === "browser_missing" ? 503 : 403)
  }
  if (!isCaptureOriginAllowed(request)) {
    return json({ error: "Open the studio from the same DevLoom website address." }, 403)
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return json({ error: "Expected JSON." }, 415)
  }
  if (busy) return json({ error: "A website is already being captured. Please wait." }, 429)

  let url: string
  try {
    const reader = request.body?.getReader()
    if (!reader) return json({ error: "Expected a website URL." }, 400)
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 16384) {
        await reader.cancel()
        return json({ error: "Request is too large." }, 413)
      }
      chunks.push(value)
    }
    const text = Buffer.concat(chunks).toString("utf8")
    url = normalizeShowcaseURL(JSON.parse(text)?.url)
  } catch {
    return json({ error: "Enter a valid HTTP or HTTPS URL without embedded credentials (maximum 2048 characters)." }, 400)
  }
  // Recheck after parsing so simultaneous requests cannot both start captures.
  if (busy) return json({ error: "A website is already being captured. Please wait." }, 429)
  busy = true
  try {
    return json(await captureWebsite(url, request.signal, captureStatus.mode === "hosted"), 200)
  } catch (error) {
    if (error instanceof UnsafeCaptureURL) return json({ error: error.message }, 400)
    if (error instanceof CaptureSetupError) return json({ error: error.message }, 503)
    return json({ error: "Could not capture this website. It may require login or block automated browsers. Try a full-page screenshot instead." }, 502)
  } finally {
    busy = false
  }
}
