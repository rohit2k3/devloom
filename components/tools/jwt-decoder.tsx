"use client"

import { useState } from "react"
import { Copy, Trash2, ShieldAlert } from "lucide-react"
import { toast } from "sonner"

export function JwtDecoder() {
  const [input, setInput] = useState("")

  let header = ""
  let payload = ""
  let error = ""

  if (input.trim()) {
    try {
      const parts = input.trim().split(".")
      if (parts.length !== 3) throw new Error("JWT must have 3 parts separated by dots")
      const decode = (s: string) => JSON.stringify(JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/"))), null, 2)
      header = decode(parts[0])
      payload = decode(parts[1])
    } catch (err: any) {
      error = err.message
    }
  }

  const handleCopy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <button onClick={() => setInput("")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <div className="flex items-center gap-2 text-amber-500 text-sm font-medium">
          <ShieldAlert className="h-4 w-4" />
          Never paste real production JWTs
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Encoded JWT</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your JWT (eyJh...) here"
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none break-all"
          />
        </div>
        <div className="flex flex-col bg-muted/10 overflow-y-auto">
          {error ? (
            <div className="p-6 text-destructive font-mono text-sm">{error}</div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="border-b">
                <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                  <span>Header</span>
                  {header && <button onClick={() => handleCopy(header)} className="text-xs hover:text-foreground"><Copy className="h-3 w-3" /></button>}
                </div>
                <pre className="p-4 font-mono text-sm text-purple-600 dark:text-purple-400 whitespace-pre-wrap">{header || "{}"}</pre>
              </div>
              <div className="flex-1">
                <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                  <span>Payload</span>
                  {payload && <button onClick={() => handleCopy(payload)} className="text-xs hover:text-foreground"><Copy className="h-3 w-3" /></button>}
                </div>
                <pre className="p-4 font-mono text-sm text-sky-600 dark:text-sky-400 whitespace-pre-wrap">{payload || "{}"}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
