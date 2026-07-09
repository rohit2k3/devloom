"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"
import ReactMarkdown from "react-markdown"

const DEFAULT_MD = `# Hello Markdown!

Write your markdown on the **left** and see a live preview on the **right**.

## Features

- **Bold**, *italic*, and \`inline code\`
- Lists and numbered lists
- Blockquotes

> This is a blockquote.

## Code Blocks

\`\`\`javascript
console.log("Hello, World!");
\`\`\`

---

Happy writing! 🚀
`

export function MarkdownPreview() {
  const [input, setInput] = useState(DEFAULT_MD)

  const handleCopy = async () => {
    if (!input) return
    try { await navigator.clipboard.writeText(input); toast.success("Copied raw markdown!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <button onClick={() => setInput("")} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
        <button onClick={handleCopy} disabled={!input} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
          <Copy className="h-4 w-4" /> Copy Raw
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 min-h-[500px]">
        <div className="flex flex-col border-r h-full">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Markdown Editor</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your markdown here..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col h-full">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Preview</div>
          <div className="flex-1 p-6 overflow-y-auto prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown>{input}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  )
}
