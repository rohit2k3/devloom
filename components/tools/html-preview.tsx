"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

export function HtmlPreview() {
  const [html, setHtml] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: sans-serif; padding: 2rem; background: #f9f9f9; }
    h1 { color: #6366f1; }
    p { color: #555; }
    button { background: #6366f1; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; }
  </style>
</head>
<body>
  <h1>Hello, HTML Preview!</h1>
  <p>Edit the code on the left to see a live preview here.</p>
  <button onclick="alert('Hello!')">Click Me</button>
</body>
</html>`)

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(html); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <span className="text-sm font-semibold">Live HTML Preview</span>
        <button onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Copy className="h-4 w-4" /> Copy HTML
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">HTML Editor</div>
          <textarea
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Live Preview</div>
          <iframe
            key={html}
            srcDoc={html}
            className="flex-1 w-full border-0 bg-white"
            sandbox="allow-scripts"
            title="HTML Preview"
          />
        </div>
      </div>
    </div>
  )
}
