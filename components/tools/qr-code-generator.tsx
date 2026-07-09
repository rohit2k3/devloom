"use client"

import { useState, useRef } from "react"
import { Download, Copy } from "lucide-react"
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react"
import { toast } from "sonner"

export function QrCodeGenerator() {
  const [text, setText] = useState("https://example.com")
  const [size, setSize] = useState(256)
  const [fgColor, setFgColor] = useState("#000000")
  const [bgColor, setBgColor] = useState("#ffffff")
  const [errorLevel, setErrorLevel] = useState<"L" | "M" | "Q" | "H">("M")
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleDownloadSVG = () => {
    const svgEl = canvasRef.current?.querySelector("svg")
    if (!svgEl) return
    const blob = new Blob([svgEl.outerHTML], { type: "image/svg+xml" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "qrcode.svg"
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const handleDownloadPNG = () => {
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Temporarily render QR to a hidden canvas for download
    const tempDiv = document.createElement("div")
    tempDiv.style.position = "fixed"
    tempDiv.style.left = "-9999px"
    document.body.appendChild(tempDiv)

    import("qrcode.react").then(({ QRCodeCanvas }) => {
      // Use the SVG approach for download
      const svgEl = canvasRef.current?.querySelector("svg")
      if (!svgEl) { document.body.removeChild(tempDiv); return }

      const svgData = new XMLSerializer().serializeToString(svgEl)
      const img = new Image()
      img.onload = () => {
        ctx.fillStyle = bgColor
        ctx.fillRect(0, 0, size, size)
        ctx.drawImage(img, 0, 0, size, size)
        const a = document.createElement("a")
        a.href = canvas.toDataURL("image/png")
        a.download = "qrcode.png"
        a.click()
        document.body.removeChild(tempDiv)
      }
      img.src = `data:image/svg+xml;base64,${btoa(svgData)}`
    })
  }

  const handleCopyText = async () => {
    try { await navigator.clipboard.writeText(text); toast.success("Text copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[600px] p-6 lg:p-10">
      <div className="max-w-4xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Controls */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Content / URL</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter URL or text to encode..."
                rows={4}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold flex justify-between">
                <span>Size</span> <span className="text-primary">{size}px</span>
              </label>
              <input
                type="range" min={64} max={512} value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full h-2 accent-primary cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Foreground Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-10 h-10 cursor-pointer rounded border-0 p-0 bg-transparent" />
                  <span className="font-mono text-sm">{fgColor.toUpperCase()}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Background Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-10 h-10 cursor-pointer rounded border-0 p-0 bg-transparent" />
                  <span className="font-mono text-sm">{bgColor.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Error Correction Level</label>
              <div className="grid grid-cols-4 gap-2">
                {(["L", "M", "Q", "H"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setErrorLevel(lvl)}
                    className={`py-2 rounded-lg text-sm font-semibold border transition-colors ${errorLevel === lvl ? "bg-primary text-primary-foreground border-primary" : "border-input hover:border-primary/50"}`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">L=7%, M=15%, Q=25%, H=30% recovery</p>
            </div>

            <div className="flex gap-3">
              <button onClick={handleDownloadSVG} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                <Download className="h-4 w-4" /> SVG
              </button>
              <button onClick={handleDownloadPNG} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold hover:bg-accent transition-colors">
                <Download className="h-4 w-4" /> PNG
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="flex flex-col items-center justify-center space-y-4">
            <div
              ref={canvasRef}
              className="rounded-xl border bg-white p-4 shadow-sm inline-flex"
              style={{ backgroundColor: bgColor }}
            >
              {text ? (
                <QRCodeSVG
                  value={text}
                  size={Math.min(size, 300)}
                  fgColor={fgColor}
                  bgColor={bgColor}
                  level={errorLevel}
                  includeMargin
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Enter content to generate QR
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground text-center max-w-[200px] break-all">{text}</p>
          </div>

        </div>
      </div>
    </div>
  )
}
