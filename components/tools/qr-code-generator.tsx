"use client"

import { useState, useRef } from "react"
import { Download, Upload, Trash2 } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { toast } from "sonner"

const PRESET_ICONS = [
  { name: "None", url: "" },
  { name: "GitHub", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/github.svg" },
  { name: "X (Twitter)", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/x.svg" },
  { name: "LinkedIn", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/linkedin.svg" },
  { name: "Instagram", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/instagram.svg" },
  { name: "Facebook", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/facebook.svg" },
  { name: "YouTube", url: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/youtube.svg" },
]

const PRESET_THEMES = [
  { name: "Classic", fg: "#000000", bg: "#ffffff" },
  { name: "Midnight", fg: "#ffffff", bg: "#0f172a" },
  { name: "Ocean", fg: "#0c4a6e", bg: "#e0f2fe" },
  { name: "Forest", fg: "#14532d", bg: "#dcfce7" },
  { name: "Sunset", fg: "#7c2d12", bg: "#ffedd5" },
  { name: "Berry", fg: "#4a044e", bg: "#fce7f3" },
]

export function QrCodeGenerator() {
  const [text, setText] = useState("https://devloom.xyz")
  const [size, setSize] = useState(256)
  const [fgColor, setFgColor] = useState("#000000")
  const [bgColor, setBgColor] = useState("#ffffff")
  const [errorLevel, setErrorLevel] = useState<"L" | "M" | "Q" | "H">("H") // Default to H for better logo support
  
  const [iconUrl, setIconUrl] = useState("")
  const [iconSize, setIconSize] = useState(24) // percentage of QR size
  const [excavate, setExcavate] = useState(true)

  const canvasRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

    // Use the SVG approach for download
    const svgEl = canvasRef.current?.querySelector("svg")
    if (!svgEl) { document.body.removeChild(tempDiv); return }

    const svgData = new XMLSerializer().serializeToString(svgEl)
    const img = new Image()
    img.crossOrigin = "anonymous" // Helpful for external icons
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
    img.onerror = () => {
      toast.error("Failed to generate PNG (CORS issue with icon). Try downloading SVG instead.")
      document.body.removeChild(tempDiv)
    }
    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`
  }

  const handleCustomIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setIconUrl(url)
    setErrorLevel("H") // Auto upgrade error level when adding icon
  }

  return (
    <div className="flex flex-col h-full min-h-[600px] p-4 lg:p-8">
      <div className="max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Controls Panel */}
          <div className="lg:col-span-7 space-y-8">
            
            <section className="space-y-4">
              <h3 className="text-lg font-bold border-b pb-2">1. Content</h3>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter URL or text to encode..."
                rows={3}
                className="w-full rounded-xl border border-input bg-card p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
              />
            </section>

            <section className="space-y-4">
              <h3 className="text-lg font-bold border-b pb-2">2. Color Themes</h3>
              <div className="flex flex-wrap gap-3">
                {PRESET_THEMES.map(theme => (
                  <button
                    key={theme.name}
                    onClick={() => { setFgColor(theme.fg); setBgColor(theme.bg) }}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div 
                      className="w-10 h-10 rounded-full border shadow-sm group-hover:scale-110 transition-transform flex items-center justify-center overflow-hidden relative"
                      style={{ backgroundColor: theme.bg }}
                    >
                      <div className="w-1/2 h-1/2 rounded-full absolute" style={{ backgroundColor: theme.fg }} />
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground">{theme.name}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Custom Foreground</label>
                  <div className="flex items-center gap-2 bg-muted/20 p-2 rounded-lg border">
                    <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-8 h-8 cursor-pointer rounded border-0 p-0 bg-transparent" />
                    <span className="font-mono text-sm font-semibold">{fgColor.toUpperCase()}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Custom Background</label>
                  <div className="flex items-center gap-2 bg-muted/20 p-2 rounded-lg border">
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 cursor-pointer rounded border-0 p-0 bg-transparent" />
                    <span className="font-mono text-sm font-semibold">{bgColor.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-lg font-bold border-b pb-2">3. Brand Logo (Optional)</h3>
              <div className="flex flex-wrap gap-2">
                {PRESET_ICONS.map(icon => (
                  <button
                    key={icon.name}
                    onClick={() => { setIconUrl(icon.url); if(icon.url) setErrorLevel("H") }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all ${
                      iconUrl === icon.url ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted"
                    }`}
                  >
                    {icon.name}
                  </button>
                ))}
                
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/svg+xml" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleCustomIconUpload}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold border bg-card hover:bg-muted flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" /> Upload Custom
                </button>

                {iconUrl && !PRESET_ICONS.find(i => i.url === iconUrl) && (
                  <button onClick={() => setIconUrl("")} className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-destructive/50 text-destructive hover:bg-destructive/10 flex items-center gap-2">
                    <Trash2 className="w-4 h-4" /> Clear Custom
                  </button>
                )}
              </div>

              {iconUrl && (
                <div className="grid grid-cols-2 gap-6 p-4 bg-muted/10 border rounded-xl">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex justify-between">
                      <span>Logo Size</span> <span>{iconSize}%</span>
                    </label>
                    <input
                      type="range" min={10} max={30} value={iconSize}
                      onChange={(e) => setIconSize(Number(e.target.value))}
                      className="w-full h-2 accent-primary cursor-pointer"
                    />
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      * Keeping logo under 30% ensures scannability.
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Remove Background Behind Logo</label>
                    <input
                      type="checkbox"
                      checked={excavate}
                      onChange={(e) => setExcavate(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                  </div>
                </div>
              )}
            </section>

          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-6">
            <div className="sticky top-24 w-full space-y-6">
              
              <div className="flex flex-col items-center justify-center p-8 bg-muted/5 border rounded-2xl shadow-sm">
                <div
                  ref={canvasRef}
                  className="rounded-xl border shadow-lg inline-flex p-4 transition-all duration-300"
                  style={{ backgroundColor: bgColor }}
                >
                  {text ? (
                    <QRCodeSVG
                      value={text}
                      size={Math.min(size, 300)}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={errorLevel}
                      includeMargin={false}
                      imageSettings={iconUrl ? {
                        src: iconUrl,
                        height: Math.min(size, 300) * (iconSize / 100),
                        width: Math.min(size, 300) * (iconSize / 100),
                        excavate: excavate,
                      } : undefined}
                    />
                  ) : (
                    <div className="w-[300px] h-[300px] flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed rounded-lg">
                      Enter content to preview
                    </div>
                  )}
                </div>
              </div>

              {/* Advanced Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Resolution Size</label>
                  <select
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full p-2 bg-card border rounded-lg text-sm font-semibold outline-none"
                  >
                    <option value={256}>256x256 (Small)</option>
                    <option value={512}>512x512 (Medium)</option>
                    <option value={1024}>1024x1024 (Large)</option>
                    <option value={2048}>2048x2048 (Print)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Error Correction</label>
                  <select
                    value={errorLevel}
                    onChange={(e) => setErrorLevel(e.target.value as any)}
                    className="w-full p-2 bg-card border rounded-lg text-sm font-semibold outline-none"
                  >
                    <option value="L">Low (7%)</option>
                    <option value="M">Medium (15%)</option>
                    <option value="Q">Quartile (25%)</option>
                    <option value="H">High (30%)</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button onClick={handleDownloadSVG} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-transform active:scale-95 shadow-sm">
                  <Download className="h-5 w-5" /> Download SVG
                </button>
                <button onClick={handleDownloadPNG} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-4 py-3 text-sm font-bold text-primary hover:bg-primary/5 transition-transform active:scale-95 shadow-sm">
                  <Download className="h-5 w-5" /> Download PNG
                </button>
              </div>
              <p className="text-center text-xs text-muted-foreground">
                * Note: SVG is recommended for infinite scaling and print quality.
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
