import { existsSync } from "node:fs"
import { chromium } from "playwright"
import { createPublicCaptureProxy, validatePublicCaptureURL } from "./public-network"

export class CaptureSetupError extends Error {}

// Local mode supports local development sites. Hosted mode sends every browser
// connection through the public-network proxy instead.
function isLocalCaptureRequest(request: Request) {
  const isLoopback = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(host)
  try {
    if (!isLoopback(new URL(request.url).hostname)) return false
    for (const header of ["host", "x-forwarded-host"]) {
      const host = request.headers.get(header)
      if (host && !isLoopback(new URL(`http://${host}`).hostname)) return false
    }
    return true
  } catch {
    return false
  }
}

export function getCaptureStatus(request: Request) {
  const mode = process.env.SHOWCASE_CAPTURE_ALLOW_REMOTE === "1" ? "hosted" : "local"
  if (mode === "local" && !isLocalCaptureRequest(request)) {
    return {
      ok: false, code: "local_only", mode,
      message: "Hosted URL capture is not configured. Enable SHOWCASE_CAPTURE_ALLOW_REMOTE=1 on the server and redeploy the browser-enabled Docker image.",
    }
  }
  if (process.env.SHOWCASE_CAPTURE_ENABLED !== "1") {
    return {
      ok: false, code: "disabled", mode,
      message: "URL capture is disabled. Set SHOWCASE_CAPTURE_ENABLED=1 in the DevLoom server environment, restart it, then retry.",
    }
  }
  if (!existsSync(chromium.executablePath())) {
    return {
      ok: false, code: "browser_missing", mode,
      message: mode === "hosted"
        ? "Chromium is missing from the server. Rebuild and redeploy the updated DevLoom Docker image."
        : "Chromium is not installed for the account running DevLoom. Run npm run showcase:setup from that account, then retry.",
    }
  }
  return { ok: true, code: "ready", mode, message: "URL capture is ready." }
}

export function isCaptureOriginAllowed(request: Request) {
  try {
    const origin = request.headers.get("origin")
    if (!origin) return false
    const requestURL = new URL(request.url)
    const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host") || requestURL.host
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || requestURL.protocol.slice(0, -1)
    const expected = process.env.SHOWCASE_ORIGIN || `${protocol}://${host}`
    return new URL(origin).origin === new URL(expected).origin
  } catch {
    return false
  }
}

export function normalizeShowcaseURL(raw: unknown) {
  if (typeof raw !== "string" || !raw.trim() || raw.length > 2048) {
    throw new Error("Enter a website URL (maximum 2048 characters).")
  }
  const value = raw.trim()
  const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`)
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Use an HTTP or HTTPS URL without embedded credentials.")
  }
  return url.href
}

export async function captureWebsite(url: string, signal: AbortSignal, publicOnly = false) {
  const started = Date.now()
  if (signal.aborted) throw new Error("Capture cancelled.")
  if (publicOnly) await validatePublicCaptureURL(url)
  if (signal.aborted) throw new Error("Capture cancelled.")
  const proxy = publicOnly ? await createPublicCaptureProxy() : undefined
  let browser
  try {
    browser = await chromium.launch({
      headless: true,
      timeout: 15000,
      proxy: proxy ? { server: proxy.server, bypass: "<-loopback>" } : undefined,
      args: publicOnly ? ["--disable-quic", "--force-webrtc-ip-handling-policy=disable_non_proxied_udp"] : [],
    })
  } catch {
    await proxy?.close()
    throw new CaptureSetupError("Chromium could not start on the server. Rebuild the updated Docker image to install the browser and its required system libraries.")
  }
  const abort = () => { void browser.close() }
  const timeout = setTimeout(abort, Math.max(1, 80000 - (Date.now() - started)))
  signal.addEventListener("abort", abort, { once: true })
  try {
    if (signal.aborted) throw new Error("Capture cancelled.")
    const context = await browser.newContext({
      viewport: { width: 1600, height: 900 },
      deviceScaleFactor: 1,
      colorScheme: "light",
      reducedMotion: "reduce",
      acceptDownloads: false,
      serviceWorkers: "block",
    })
    const page = await context.newPage()
    page.on("dialog", dialog => { void dialog.dismiss().catch(() => {}) })
    page.on("popup", popup => { void popup.close().catch(() => {}) })
    // Website requests may redirect, but must remain HTTP(S).
    await context.route("**/*", route => {
      const protocol = new URL(route.request().url()).protocol
      return ["http:", "https:"].includes(protocol) ? route.continue() : route.abort()
    })
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
    if (response && response.status() >= 400) throw new Error(`The website returned HTTP ${response.status()}.`)
    await page.waitForLoadState("networkidle", { timeout: 4500 }).catch(() => {})
    await page.evaluate(() => Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 3000)),
    ]))
    await page.evaluate(async () => {
      for (let y = 0, n = 0; y < Math.min(document.documentElement.scrollHeight, 24000) && n < 35; y += 760, n++) {
        window.scrollTo(0, y)
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      window.scrollTo(0, 0)
      await Promise.race([
        Promise.all([...document.images].map(image => image.decode().catch(() => {}))),
        new Promise(resolve => setTimeout(resolve, 3500)),
      ])
    })
    const totalHeight = await page.evaluate(() => Math.max(
      document.body?.scrollHeight || 0, document.documentElement.scrollHeight, 900,
    ))
    const height = Math.min(totalHeight, 24000)
    const image = await page.screenshot(totalHeight > 24000
      ? { type: "png", clip: { x: 0, y: 0, width: 1600, height }, animations: "disabled", timeout: 15000 }
      : { type: "png", fullPage: true, animations: "disabled", timeout: 15000 })
    return { image: `data:image/png;base64,${image.toString("base64")}`, title: await page.title(), url: page.url(), width: 1600, height, truncated: totalHeight > 24000 }
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener("abort", abort)
    try {
      await browser.close()
    } finally {
      await proxy?.close()
    }
  }
}
