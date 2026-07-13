"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import Editor from "@monaco-editor/react"
import { useTheme } from "next-themes"

export function HtmlPreview() {
  const { theme } = useTheme()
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
        <div className="flex flex-col border-r h-full">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">HTML Editor</div>
          <div className="flex-1 min-h-[500px]">
            <Editor
              height="100%"
              defaultLanguage="html"
              theme={theme === "dark" ? "vs-dark" : "light"}
              value={html}
              onChange={(value) => setHtml(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "on",
                padding: { top: 16 }
              }}
            />
          </div>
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
