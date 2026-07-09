"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import ReactMarkdown from "react-markdown"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function MarkdownPreview() {
  const [input, setInput] = useState("# Hello Markdown\n\nWrite your markdown here...\n\n- It supports **bold**, *italics*, and more.\n- Lists are easy.\n\n```javascript\nconsole.log('Code blocks too!');\n```")

  const handleCopy = async () => {
    if (!input) return
    await navigator.clipboard.writeText(input)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => setInput("")}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button variant="secondary" onClick={handleCopy} disabled={!input}>
          <Copy className="h-4 w-4 mr-2" />
          Copy Raw
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 flex-1">
        <div className="flex flex-col border-r h-full">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Markdown Editor
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your markdown here..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm"
          />
        </div>
        <div className="flex flex-col bg-background h-full">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Preview
          </div>
          <div className="flex-1 p-6 overflow-y-auto prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown>{input}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  )
}
