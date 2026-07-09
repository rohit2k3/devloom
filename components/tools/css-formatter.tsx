"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

function formatCss(css: string): string {
  // Normalize and beautify CSS
  return css
    .replace(/\s*{\s*/g, " {\n  ")
    .replace(/;\s*/g, ";\n  ")
    .replace(/\s*}\s*/g, "\n}\n")
    .replace(/,\s*/g, ",\n")
    .replace(/  \n}/g, "\n}")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*{\s*/g, "{")
    .replace(/;\s*/g, ";")
    .replace(/\s*}\s*/g, "}")
    .replace(/\s*,\s*/g, ",")
    .replace(/\s*:\s*/g, ":")
    .replace(/\s+/g, " ")
    .trim()
}

export function CssFormatter() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleFormat = () => {
    if (!input.trim()) { setError("Please enter some CSS."); return }
    setOutput(formatCss(input))
    setError(null)
  }

  const handleMinify = () => {
    if (!input.trim()) { setError("Please enter some CSS."); return }
    setOutput(minifyCss(input))
    setError(null)
  }

  const handleCopy = async () => {
    if (!output) return
    try { await navigator.clipboard.writeText(output); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b bg-muted/40">
        <button onClick={handleFormat} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">Format / Beautify</button>
        <button onClick={handleMinify} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">Minify</button>
        <button onClick={() => { setInput(""); setOutput(""); setError(null) }} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <button onClick={handleCopy} disabled={!output} className="ml-auto inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input CSS</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste your CSS here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Output</div>
          <div className="flex-1 p-4 overflow-auto">
            {error ? <div className="text-destructive font-mono text-sm">{error}</div>
              : <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>}
          </div>
        </div>
      </div>
    </div>
  )
}
