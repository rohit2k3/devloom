"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

function formatHtml(html: string): string {
  // Simple but effective HTML formatter
  let indent = 0
  const lines: string[] = []
  
  // Normalize whitespace and split by tags
  const parts = html
    .replace(/>\s+</g, "><")
    .replace(/></g, ">\n<")
    .split("\n")
    .map(s => s.trim())
    .filter(Boolean)

  const VOID_TAGS = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"])

  for (const part of parts) {
    const isClosing = part.startsWith("</")
    const isSelfClosing = part.endsWith("/>") || VOID_TAGS.has((part.match(/<(\w+)/) ?? [])[1]?.toLowerCase() ?? "")
    const isOpening = part.startsWith("<") && !isClosing && !isSelfClosing

    if (isClosing) indent = Math.max(0, indent - 1)
    lines.push("  ".repeat(indent) + part)
    if (isOpening && !isSelfClosing) indent++
  }
  return lines.join("\n")
}

export function HtmlFormatter() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleFormat = () => {
    if (!input.trim()) { setError("Please enter some HTML."); return }
    try {
      setOutput(formatHtml(input))
      setError(null)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleMinify = () => {
    if (!input.trim()) { setError("Please enter some HTML."); return }
    setOutput(input.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim())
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
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input HTML</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste your HTML here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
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
