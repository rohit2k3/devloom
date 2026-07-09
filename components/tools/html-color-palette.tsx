"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

const COLOR_SCHEME_PRESETS = [
  { name: "Modern Blue", primary: "#3b82f6", secondary: "#6366f1", accent: "#8b5cf6", bg: "#ffffff", text: "#1e1e2e" },
  { name: "Emerald", primary: "#10b981", secondary: "#059669", accent: "#34d399", bg: "#ffffff", text: "#064e3b" },
  { name: "Rose", primary: "#f43f5e", secondary: "#e11d48", accent: "#fb7185", bg: "#fff1f2", text: "#881337" },
  { name: "Dark Pro", primary: "#a78bfa", secondary: "#818cf8", accent: "#c4b5fd", bg: "#0f0f23", text: "#e2e8f0" },
  { name: "Sunset", primary: "#f97316", secondary: "#ef4444", accent: "#fbbf24", bg: "#fff7ed", text: "#431407" },
]

export function HtmlColorPalette() {
  const [selected, setSelected] = useState(COLOR_SCHEME_PRESETS[0])

  const cssVars = `
:root {
  --color-primary: ${selected.primary};
  --color-secondary: ${selected.secondary};
  --color-accent: ${selected.accent};
  --color-background: ${selected.bg};
  --color-text: ${selected.text};
}
`.trim()

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(cssVars); toast.success("CSS Variables copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        {/* Preset Picker */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Color Scheme Presets</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {COLOR_SCHEME_PRESETS.map(preset => (
              <button key={preset.name} onClick={() => setSelected(preset)}
                className={`p-3 rounded-xl border-2 transition-all space-y-2 text-left ${selected.name === preset.name ? "border-primary" : "border-transparent hover:border-border"}`}
                style={{ backgroundColor: preset.bg }}>
                <div className="flex gap-1">
                  {[preset.primary, preset.secondary, preset.accent].map(c => (
                    <div key={c} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <div className="text-xs font-medium truncate" style={{ color: preset.text }}>{preset.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="rounded-xl overflow-hidden border shadow-sm" style={{ backgroundColor: selected.bg, color: selected.text }}>
          <div className="p-6 border-b" style={{ borderColor: selected.primary + "40" }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full" style={{ backgroundColor: selected.primary }} />
              <span className="font-bold text-lg" style={{ color: selected.primary }}>Your App</span>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Welcome Back!</h2>
            <p className="text-sm opacity-70">This is how your color scheme looks in practice.</p>
            <div className="flex gap-3">
              <div className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: selected.primary }}>Primary Button</div>
              <div className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: selected.secondary }}>Secondary</div>
              <div className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ backgroundColor: selected.accent + "30", color: selected.accent }}>Accent</div>
            </div>
          </div>
        </div>

        {/* CSS Output */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CSS Variables</label>
            <button onClick={handleCopy} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
              <Copy className="h-3 w-3" /> Copy
            </button>
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap text-muted-foreground">{cssVars}</pre>
        </div>

      </div>
    </div>
  )
}
