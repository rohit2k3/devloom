"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

export function SlugGenerator() {
  const [input, setInput] = useState("")

  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")

  const handleCopy = async () => {
    if (!slug) return
    try { await navigator.clipboard.writeText(slug); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <button onClick={() => setInput("")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <button onClick={handleCopy} disabled={!slug} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy Slug
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[400px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Title / Text</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="My Blog Post Title Here..." className="flex-1 resize-none p-4 text-sm bg-transparent focus:outline-none" />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">URL Slug (Live Preview)</div>
          <div className="flex-1 p-4">
            <span className="font-mono text-lg text-primary">{slug || <span className="text-muted-foreground italic text-sm">slug-will-appear-here</span>}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
