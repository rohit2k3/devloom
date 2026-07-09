"use client"

import { useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

export function ColorPicker() {
  const [color, setColor] = useState("#3b82f6")

  const hex = color.toUpperCase()

  const hexToRgb = (h: string) => {
    const r = parseInt(h.slice(1, 3), 16)
    const g = parseInt(h.slice(3, 5), 16)
    const b = parseInt(h.slice(5, 7), 16)
    return `rgb(${r}, ${g}, ${b})`
  }

  const hexToHsl = (h: string) => {
    let r = parseInt(h.slice(1, 3), 16) / 255
    let g = parseInt(h.slice(3, 5), 16) / 255
    let b = parseInt(h.slice(5, 7), 16) / 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    let hue = 0, sat = 0
    const l = (max + min) / 2
    if (max !== min) {
      const d = max - min
      sat = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      switch (max) {
        case r: hue = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
        case g: hue = ((b - r) / d + 2) / 6; break
        case b: hue = ((r - g) / d + 4) / 6; break
      }
    }
    return `hsl(${Math.round(hue * 360)}, ${Math.round(sat * 100)}%, ${Math.round(l * 100)}%)`
  }

  const copy = async (val: string) => {
    try { await navigator.clipboard.writeText(val); toast.success(`Copied: ${val}`) }
    catch { toast.error("Failed to copy.") }
  }

  const rgb = hexToRgb(color)
  const hsl = hexToHsl(color)

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10 items-center justify-center">
      <div className="w-full max-w-lg bg-card border rounded-xl shadow-sm overflow-hidden">
        <div className="h-48 w-full transition-colors duration-200" style={{ backgroundColor: color }} />
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-4">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-16 h-16 cursor-pointer rounded-lg border-0 p-0 bg-transparent" />
            <div>
              <p className="text-sm font-semibold mb-1">Pick a color</p>
              <p className="text-sm text-muted-foreground">Click to open system color picker</p>
            </div>
          </div>
          <div className="space-y-3 pt-4 border-t">
            {[{ label: "HEX", value: hex }, { label: "RGB", value: rgb }, { label: "HSL", value: hsl }].map(({ label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="w-12 text-sm font-bold">{label}</span>
                <div className="flex-1 rounded-lg border bg-muted/50 px-3 py-2 font-mono text-sm">{value}</div>
                <button onClick={() => copy(value)} className="p-2 rounded-lg border hover:bg-accent transition-colors">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
