"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

function unescapeHtml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
}

export function HtmlEscaper() {
  const [input, setInput] = useState("")
  const [mode, setMode] = useState<"escape" | "unescape">("escape")

  const output = input ? (mode === "escape" ? escapeHtml(input) : unescapeHtml(input)) : ""

  const handleCopy = async () => {
    if (!output) return
    try { await navigator.clipboard.writeText(output); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b bg-muted/40">
        <div className="flex rounded-lg border overflow-hidden">
          <button
            onClick={() => setMode("escape")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${mode === "escape" ? "bg-primary text-primary-foreground" : "bg-background hover:bg-accent"}`}
          >Escape HTML</button>
          <button
            onClick={() => setMode("unescape")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${mode === "unescape" ? "bg-primary text-primary-foreground" : "bg-background hover:bg-accent"}`}
          >Unescape HTML</button>
        </div>
        <button onClick={() => setInput("")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          Clear
        </button>
        <button onClick={handleCopy} disabled={!output} className="ml-auto inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[400px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {mode === "escape" ? "Plain Text / HTML" : "Escaped HTML"}
          </div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "escape" ? 'e.g. <div class="test">Hello & world</div>' : "e.g. &lt;div&gt;Hello &amp; world&lt;/div&gt;"} className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {mode === "escape" ? "Escaped Output" : "Unescaped Output"}
          </div>
          <textarea value={output} readOnly placeholder="Output appears here automatically..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
        </div>
      </div>
    </div>
  )
}
