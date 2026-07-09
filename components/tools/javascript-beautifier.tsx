"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

function beautifyJs(code: string): string {
  let indent = 0
  const lines: string[] = []
  let current = ""
  let inString: string | null = null

  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    const prev = code[i - 1]

    if (inString) {
      current += ch
      if (ch === inString && prev !== "\\") inString = null
      continue
    }

    if (ch === '"' || ch === "'" || ch === "`") { inString = ch; current += ch; continue }

    if (ch === "{" || ch === "[" || ch === "(") {
      current += ch
      lines.push("  ".repeat(indent) + current.trim())
      current = ""
      indent++
    } else if (ch === "}" || ch === "]" || ch === ")") {
      if (current.trim()) { lines.push("  ".repeat(indent) + current.trim()); current = "" }
      indent = Math.max(0, indent - 1)
      current = ch
    } else if (ch === ";") {
      current += ch
      lines.push("  ".repeat(indent) + current.trim())
      current = ""
    } else if (ch === "\n") {
      if (current.trim()) { lines.push("  ".repeat(indent) + current.trim()); current = "" }
    } else {
      current += ch
    }
  }
  if (current.trim()) lines.push("  ".repeat(indent) + current.trim())

  return lines.filter(l => l.trim()).join("\n")
}

export function JavaScriptBeautifier() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleBeautify = () => {
    if (!input.trim()) { setError("Please enter some JavaScript."); return }
    try {
      setOutput(beautifyJs(input))
      setError(null)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleMinify = () => {
    if (!input.trim()) { setError("Please enter some JavaScript."); return }
    const minified = input
      .replace(/\/\/[^\n]*/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{};,=()[\]<>!&|+\-*/%])\s*/g, "$1")
      .trim()
    setOutput(minified)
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
        <button onClick={handleBeautify} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">Beautify JS</button>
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
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input JavaScript</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste your JavaScript/TypeScript here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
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
