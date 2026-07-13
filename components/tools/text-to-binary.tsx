"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

export function TextToBinary() {
  const [input, setInput] = useState("")
  
  const output = input
    .split("")
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, "0"))
    .join(" ")

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      toast.success("Copied to clipboard!")
    } catch {
      toast.error("Failed to copy")
    }
  }

  const handleClear = () => setInput("")

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input */}
        <div className="flex flex-col border rounded-xl overflow-hidden bg-card shadow-sm">
          <div className="p-3 border-b bg-muted/40 flex items-center justify-between">
            <span className="text-sm font-semibold">Text Input</span>
            <button onClick={handleClear} className="text-xs flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
              <RefreshCw className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste your text here..."
            className="flex-1 min-h-[300px] resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>

        {/* Output */}
        <div className="flex flex-col border rounded-xl overflow-hidden bg-card shadow-sm">
          <div className="p-3 border-b bg-muted/40 flex items-center justify-between">
            <span className="text-sm font-semibold">Binary Output</span>
            <button onClick={handleCopy} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm">
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            placeholder="Binary output will appear here..."
            className="flex-1 min-h-[300px] resize-none p-4 font-mono text-sm bg-transparent focus:outline-none text-muted-foreground"
          />
        </div>
      </div>
    </div>
  )
}
