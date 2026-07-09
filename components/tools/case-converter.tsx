"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

type CaseType = "lower" | "upper" | "title" | "camel" | "pascal" | "snake" | "kebab"

function convert(text: string, type: CaseType): string {
  switch (type) {
    case "lower": return text.toLowerCase()
    case "upper": return text.toUpperCase()
    case "title": return text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
    case "camel": return text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
    case "pascal": {
      const camel = text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
      return camel.charAt(0).toUpperCase() + camel.slice(1)
    }
    case "snake": return text.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
    case "kebab": return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
    default: return text
  }
}

const CASES: { type: CaseType; label: string }[] = [
  { type: "lower", label: "lowercase" },
  { type: "upper", label: "UPPERCASE" },
  { type: "title", label: "Title Case" },
  { type: "camel", label: "camelCase" },
  { type: "pascal", label: "PascalCase" },
  { type: "snake", label: "snake_case" },
  { type: "kebab", label: "kebab-case" },
]

export function CaseConverter() {
  const [text, setText] = useState("")

  const handleConvert = (type: CaseType) => {
    if (!text) return
    setText(convert(text, type))
  }

  const handleCopy = async () => {
    if (!text) return
    try { await navigator.clipboard.writeText(text); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex flex-wrap gap-2 p-4 border-b bg-muted/40">
        {CASES.map(({ type, label }) => (
          <button
            key={type}
            onClick={() => handleConvert(type)}
            className="px-3 py-1.5 rounded-lg border border-input bg-background text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between p-2 px-4 border-b">
        <button onClick={() => setText("")} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <button onClick={handleCopy} disabled={!text} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy
        </button>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste text, then click a conversion button above..."
        className="flex-1 resize-none p-6 text-base bg-muted/10 focus:outline-none"
      />
    </div>
  )
}
