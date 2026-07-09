"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"

export function WordCounter() {
  const [text, setText] = useState("")

  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const charsNoSpaces = text.replace(/\s/g, "").length
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <button onClick={() => setText("")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-y md:divide-y-0 border-b bg-card">
        {[
          { label: "Words", value: words },
          { label: "Characters", value: chars },
          { label: "No Spaces", value: charsNoSpaces },
          { label: "Lines", value: lines },
          { label: "Paragraphs", value: paragraphs },
        ].map(({ label, value }) => (
          <div key={label} className="p-4 text-center">
            <div className="text-3xl font-bold">{value}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">{label}</div>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or paste your text here to see real-time statistics..."
        className="flex-1 resize-none p-6 text-base bg-muted/10 focus:outline-none"
      />
    </div>
  )
}
