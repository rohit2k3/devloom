"use client"

import { useState } from "react"
import { Copy, Trash2, Download } from "lucide-react"
import { toast } from "sonner"

export function JsonMinifier() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleMinify = () => {
    if (!input.trim()) { setError("Please enter some JSON."); return }
    try {
      setOutput(JSON.stringify(JSON.parse(input)))
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
      setOutput("")
    }
  }

  const handleCopy = async () => {
    if (!output) return
    try { await navigator.clipboard.writeText(output); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const handleDownload = () => {
    if (!output) return
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([output], { type: "application/json" }))
    a.download = "minified.json"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleMinify} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">Minify JSON</button>
          <button onClick={() => { setInput(""); setOutput(""); setError(null) }} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopy} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
            <Copy className="h-4 w-4" /> Copy
          </button>
          <button onClick={handleDownload} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
            <Download className="h-4 w-4" /> Download
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste your JSON here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Minified Output</div>
          <div className="flex-1 p-4 overflow-auto">
            {error ? <div className="text-destructive font-mono text-sm">{error}</div> : <div className="font-mono text-sm break-all">{output}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
