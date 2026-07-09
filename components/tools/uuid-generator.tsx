"use client"

import { useState, useCallback } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

export function UuidGenerator() {
  const [uuid, setUuid] = useState(() => generateV4())

  function generateV4() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0
      const v = c === "x" ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }

  const handleGenerate = () => setUuid(generateV4())

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(uuid)
      toast.success("UUID copied!")
    } catch {
      toast.error("Failed to copy.")
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[350px] items-center justify-center p-8">
      <div className="w-full max-w-2xl space-y-8 text-center">
        <div className="rounded-xl border bg-card p-8 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4 font-medium">Generated UUID v4</p>
          <div className="font-mono text-xl md:text-3xl select-all break-all text-primary font-bold">
            {uuid}
          </div>
        </div>
        <div className="flex justify-center gap-4">
          <button
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Generate New UUID
          </button>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-6 py-3 text-sm font-semibold hover:bg-accent transition-colors"
          >
            <Copy className="h-4 w-4" />
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
