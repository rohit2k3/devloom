"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

export function Base64Decoder() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")

  const handleChange = (val: string) => {
    setInput(val)
    if (!val) { setOutput(""); return }
    try {
      setOutput(decodeURIComponent(escape(atob(val.trim()))))
    } catch {
      setOutput("Error: Invalid Base64 string")
    }
  }

  const handleCopy = async () => {
    if (!output || output.startsWith("Error")) return
    try { await navigator.clipboard.writeText(output); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <button onClick={() => { setInput(""); setOutput("") }} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <button onClick={handleCopy} disabled={!output || output.startsWith("Error")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy Output
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Base64 Input</div>
          <textarea
            value={input}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Paste Base64 string to decode..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Plain Text Output</div>
          <textarea
            value={output}
            readOnly
            placeholder="Decoded text appears here..."
            className={`flex-1 resize-none p-4 text-sm bg-transparent focus:outline-none ${output.startsWith("Error") ? "text-destructive" : ""}`}
          />
        </div>
      </div>
    </div>
  )
}
