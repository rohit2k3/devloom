"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

type GradientType = "linear" | "radial" | "conic"
type Direction = "to right" | "to left" | "to bottom" | "to top" | "to bottom right" | "to bottom left" | "135deg" | "45deg"

interface ColorStop {
  color: string
  position: number
}

export function GradientGenerator() {
  const [type, setType] = useState<GradientType>("linear")
  const [direction, setDirection] = useState<Direction>("to right")
  const [stops, setStops] = useState<ColorStop[]>([
    { color: "#6366f1", position: 0 },
    { color: "#8b5cf6", position: 50 },
    { color: "#ec4899", position: 100 },
  ])

  const gradientCss = (() => {
    const stopStr = stops
      .sort((a, b) => a.position - b.position)
      .map(s => `${s.color} ${s.position}%`)
      .join(", ")
    if (type === "linear") return `linear-gradient(${direction}, ${stopStr})`
    if (type === "radial") return `radial-gradient(circle, ${stopStr})`
    return `conic-gradient(${stopStr})`
  })()

  const cssCode = `background: ${gradientCss};`

  const addStop = () => {
    setStops([...stops, { color: "#f97316", position: Math.round(Math.random() * 100) }])
  }

  const removeStop = (idx: number) => {
    if (stops.length <= 2) return
    setStops(stops.filter((_, i) => i !== idx))
  }

  const updateStop = (idx: number, field: keyof ColorStop, value: string | number) => {
    const updated = [...stops]
    updated[idx] = { ...updated[idx], [field]: value }
    setStops(updated)
  }

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(cssCode); toast.success("CSS copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const randomize = () => {
    const randomColor = () => "#" + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, "0")
    setStops(stops.map((s, i) => ({ ...s, color: randomColor() })))
  }

  return (
    <div className="flex flex-col h-full min-h-[600px] p-6 lg:p-10">
      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Controls */}
        <div className="space-y-6">

          {/* Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold">Gradient Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(["linear", "radial", "conic"] as GradientType[]).map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${type === t ? "bg-primary text-primary-foreground border-primary" : "border-input hover:border-primary/50"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Direction (only for linear) */}
          {type === "linear" && (
            <div className="space-y-2">
              <label className="text-sm font-semibold">Direction</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as Direction)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {(["to right", "to left", "to bottom", "to top", "to bottom right", "to bottom left", "135deg", "45deg"] as Direction[]).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}

          {/* Color Stops */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Color Stops</label>
              <button onClick={addStop} className="text-xs text-primary hover:underline">+ Add Stop</button>
            </div>
            <div className="space-y-3">
              {stops.map((stop, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input type="color" value={stop.color} onChange={(e) => updateStop(idx, "color", e.target.value)} className="w-10 h-10 cursor-pointer rounded border-0 p-0 shrink-0" />
                  <span className="font-mono text-xs w-16 shrink-0">{stop.color}</span>
                  <input type="range" min={0} max={100} value={stop.position} onChange={(e) => updateStop(idx, "position", Number(e.target.value))} className="flex-1 h-2 accent-primary cursor-pointer" />
                  <span className="text-xs w-8 text-right">{stop.position}%</span>
                  <button onClick={() => removeStop(idx)} disabled={stops.length <= 2} className="text-muted-foreground hover:text-destructive disabled:opacity-30 text-xs">✕</button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={randomize} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
              <RefreshCw className="h-4 w-4" /> Randomize
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden h-48 w-full shadow-sm border" style={{ background: gradientCss }} />
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Generated CSS</label>
            <pre className="font-mono text-sm break-all whitespace-pre-wrap">{cssCode}</pre>
            <button onClick={handleCopy} className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
              <Copy className="h-4 w-4" /> Copy CSS
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
