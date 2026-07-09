"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function WordCounter() {
  const [input, setInput] = useState("")

  const stats = {
    characters: input.length,
    charactersNoSpaces: input.replace(/\s/g, '').length,
    words: input.trim() ? input.trim().split(/\s+/).length : 0,
    lines: input ? input.split(/\r\n|\r|\n/).length : 0,
    paragraphs: input.trim() ? input.split(/\n\s*\n/).filter(p => p.trim() !== "").length : 0,
  }

  const handleCopy = async () => {
    if (!input) return
    await navigator.clipboard.writeText(input)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => setInput("")}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button variant="secondary" onClick={handleCopy} disabled={!input}>
          <Copy className="h-4 w-4 mr-2" />
          Copy
        </Button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-y md:divide-y-0 border-b bg-card">
        <div className="p-4 text-center">
          <div className="text-3xl font-bold">{stats.words}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">Words</div>
        </div>
        <div className="p-4 text-center">
          <div className="text-3xl font-bold">{stats.characters}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">Characters</div>
        </div>
        <div className="p-4 text-center">
          <div className="text-3xl font-bold">{stats.charactersNoSpaces}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">No Spaces</div>
        </div>
        <div className="p-4 text-center">
          <div className="text-3xl font-bold">{stats.lines}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">Lines</div>
        </div>
        <div className="p-4 text-center col-span-2 md:col-span-1">
          <div className="text-3xl font-bold">{stats.paragraphs}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mt-1">Paragraphs</div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-muted/10">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Start typing or paste your text here to see real-time statistics..."
          className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-6 text-base"
        />
      </div>
    </div>
  )
}
