"use client"

import { useState } from "react"
import { Copy, Check, Settings2, Palette } from "lucide-react"
import { toast } from "sonner"

const COLOR_SCHEME_PRESETS = [
  { name: "Modern Blue", primary: "#3b82f6", secondary: "#6366f1", accent: "#8b5cf6", bg: "#ffffff", text: "#1e1e2e" },
  { name: "Emerald", primary: "#10b981", secondary: "#059669", accent: "#34d399", bg: "#ffffff", text: "#064e3b" },
  { name: "Rose", primary: "#f43f5e", secondary: "#e11d48", accent: "#fb7185", bg: "#fff1f2", text: "#881337" },
  { name: "Dark Pro", primary: "#a78bfa", secondary: "#818cf8", accent: "#c4b5fd", bg: "#0f0f23", text: "#e2e8f0" },
  { name: "Sunset", primary: "#f97316", secondary: "#ef4444", accent: "#fbbf24", bg: "#fff7ed", text: "#431407" },
  { name: "Ocean", primary: "#0ea5e9", secondary: "#06b6d4", accent: "#14b8a6", bg: "#f0f9ff", text: "#082f49" },
  { name: "Lavender", primary: "#d946ef", secondary: "#c026d3", accent: "#f472b6", bg: "#fdf4ff", text: "#4a044e" },
  { name: "Cyberpunk", primary: "#f013d5", secondary: "#00f0ff", accent: "#ffe600", bg: "#0a0a0c", text: "#e0e0e0" },
  { name: "Forest", primary: "#15803d", secondary: "#166534", accent: "#84cc16", bg: "#f0fdf4", text: "#14532d" },
  { name: "Monochrome", primary: "#171717", secondary: "#404040", accent: "#737373", bg: "#ffffff", text: "#0a0a0a" },
  { name: "Midnight", primary: "#1e1b4b", secondary: "#312e81", accent: "#4f46e5", bg: "#020617", text: "#f8fafc" },
  { name: "Pastel Dream", primary: "#fca5a5", secondary: "#fcd34d", accent: "#93c5fd", bg: "#fafaf9", text: "#44403c" },
  { name: "Dracula", primary: "#ff79c6", secondary: "#bd93f9", accent: "#50fa7b", bg: "#282a36", text: "#f8f8f2" },
  { name: "Coffee", primary: "#b45309", secondary: "#92400e", accent: "#d97706", bg: "#fffbeb", text: "#451a03" },
  { name: "Retro", primary: "#eab308", secondary: "#14b8a6", accent: "#f43f5e", bg: "#fefce8", text: "#3f6212" }
]

type ExportFormat = "css" | "tailwind"

export function HtmlColorPalette() {
  const [selected, setSelected] = useState(COLOR_SCHEME_PRESETS[0])
  const [exportFormat, setExportFormat] = useState<ExportFormat>("css")

  const handleColorChange = (key: keyof typeof selected, value: string) => {
    setSelected(prev => ({ ...prev, [key]: value, name: "Custom" }))
  }

  const cssVars = `
:root {
  --color-primary: ${selected.primary};
  --color-secondary: ${selected.secondary};
  --color-accent: ${selected.accent};
  --color-background: ${selected.bg};
  --color-text: ${selected.text};
}
`.trim()

  const tailwindConfig = `
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '${selected.primary}',
        secondary: '${selected.secondary}',
        accent: '${selected.accent}',
        background: '${selected.bg}',
        text: '${selected.text}',
      }
    }
  }
}
`.trim()

  const codeOutput = exportFormat === "css" ? cssVars : tailwindConfig

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(codeOutput); toast.success("Code copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        {/* Preset Picker */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            <h3 className="text-base font-semibold">Color Scheme Presets</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {COLOR_SCHEME_PRESETS.map(preset => (
              <button key={preset.name} onClick={() => setSelected(preset)}
                className={`p-3 rounded-xl border-2 transition-all space-y-2 text-left ${selected.name === preset.name ? "border-primary" : "border-transparent hover:border-border"}`}
                style={{ backgroundColor: preset.bg, boxShadow: selected.name === preset.name ? '0 4px 14px 0 rgba(0,0,0,0.1)' : 'none' }}>
                <div className="flex gap-1">
                  {[preset.primary, preset.secondary, preset.accent].map(c => (
                    <div key={c} className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <div className="text-xs font-medium truncate" style={{ color: preset.text }}>{preset.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Customizer */}
        <div className="space-y-4 bg-muted/30 p-5 rounded-xl border border-muted">
          <div className="flex items-center gap-2 mb-2">
            <Settings2 className="w-5 h-5 text-primary" />
            <h3 className="text-base font-semibold">Fine-tune Colors</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {(["primary", "secondary", "accent", "bg", "text"] as const).map(colorKey => (
              <div key={colorKey} className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{colorKey === 'bg' ? 'Background' : colorKey}</label>
                <div className="flex items-center gap-2 bg-background p-1.5 rounded-lg border shadow-sm">
                  <div className="relative w-7 h-7 rounded overflow-hidden shadow-sm border border-black/10">
                    <input
                      type="color"
                      value={selected[colorKey]}
                      onChange={(e) => handleColorChange(colorKey, e.target.value)}
                      className="absolute -top-2 -left-2 w-12 h-12 cursor-pointer border-0 p-0"
                    />
                  </div>
                  <span className="text-xs font-mono uppercase text-foreground/80">{selected[colorKey]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="rounded-xl overflow-hidden border shadow-md transition-colors duration-300" style={{ backgroundColor: selected.bg, color: selected.text }}>
          <div className="p-6 border-b transition-colors duration-300" style={{ borderColor: selected.primary + "30" }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full shadow-sm" style={{ backgroundColor: selected.primary }} />
                <span className="font-bold text-lg" style={{ color: selected.primary }}>Your App</span>
              </div>
              <div className="flex gap-4 text-sm font-medium opacity-80">
                <span className="hover:opacity-100 cursor-pointer transition-opacity">Home</span>
                <span className="hover:opacity-100 cursor-pointer transition-opacity">Features</span>
                <span className="hover:opacity-100 cursor-pointer transition-opacity">Pricing</span>
              </div>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div className="space-y-2 max-w-lg">
              <h2 className="text-4xl font-extrabold tracking-tight">Design Made Easy</h2>
              <p className="text-base opacity-75 leading-relaxed">This preview updates in real-time as you tweak your color scheme. Try modifying the colors above to see how they interact.</p>
            </div>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <button className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5" style={{ backgroundColor: selected.primary }}>
                Get Started
              </button>
              <button className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5" style={{ backgroundColor: selected.secondary }}>
                Learn More
              </button>
              <button className="px-6 py-2.5 rounded-lg text-sm font-semibold border-2 transition-colors hover:bg-black/5" style={{ borderColor: selected.accent, color: selected.accent }}>
                Outline Button
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4">
               <div className="p-4 rounded-xl border border-black/5" style={{ backgroundColor: selected.primary + "15" }}>
                 <h4 className="font-bold mb-1" style={{ color: selected.primary }}>Primary Card</h4>
                 <p className="text-sm opacity-80">Uses a subtle tint of the primary color for the background.</p>
               </div>
               <div className="p-4 rounded-xl border border-black/5" style={{ backgroundColor: selected.secondary + "15" }}>
                 <h4 className="font-bold mb-1" style={{ color: selected.secondary }}>Secondary Card</h4>
                 <p className="text-sm opacity-80">Uses a subtle tint of the secondary color for the background.</p>
               </div>
            </div>
          </div>
        </div>

        {/* Code Output */}
        <div className="rounded-xl border bg-card p-4 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex gap-2 bg-muted p-1 rounded-lg">
              <button 
                onClick={() => setExportFormat("css")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${exportFormat === "css" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                CSS Variables
              </button>
              <button 
                onClick={() => setExportFormat("tailwind")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${exportFormat === "tailwind" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Tailwind Config
              </button>
            </div>
            <button onClick={handleCopy} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm">
              <Copy className="h-3.5 w-3.5" /> Copy Code
            </button>
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap text-muted-foreground bg-muted/30 p-4 rounded-lg overflow-x-auto">{codeOutput}</pre>
        </div>

      </div>
    </div>
  )
}
