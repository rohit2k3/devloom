"use client"

import { useState } from "react"
import { Copy, Trash2, Download } from "lucide-react"
import { toast } from "sonner"

export function JsonFormatter() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleFormat = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to format.")
      return
    }
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, 2))
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
      setOutput("")
    }
  }

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      toast.success("Copied to clipboard!")
    } catch {
      toast.error("Failed to copy.")
    }
  }

  const handleClear = () => { setInput(""); setOutput(""); setError(null) }

  const handleDownload = () => {
    if (!output) return
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([output], { type: "application/json" }))
    a.download = "formatted.json"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleFormat} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Format JSON
          </button>
          <button onClick={handleClear} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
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
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your JSON here..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Output</div>
          <div className="flex-1 p-4 overflow-auto">
            {error
              ? <div className="text-destructive font-mono text-sm whitespace-pre-wrap">{error}</div>
              : <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
            }
          </div>
        </div>
      </div>
    </div>
  )
}
