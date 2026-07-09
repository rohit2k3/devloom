"use client"

import { useState } from "react"
import { Copy, Trash2, Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function Base64Encoder() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")

  const encodeBase64 = (val: string) => {
    try {
      // Using btoa, but we need to handle unicode strings properly
      const encoded = btoa(unescape(encodeURIComponent(val)))
      setOutput(encoded)
    } catch (err) {
      setOutput("Error encoding text")
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setInput(val)
    if (val) {
      encodeBase64(val)
    } else {
      setOutput("")
    }
  }

  const handleCopy = async () => {
    if (!output) return
    await navigator.clipboard.writeText(output)
    toast("Copied to clipboard")
  }

  const handleClear = () => {
    setInput("")
    setOutput("")
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleClear}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleCopy} disabled={!output}>
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
        </div>
      </div>

      {/* Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Plain Text
          </div>
          <Textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Type or paste text to encode..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 text-sm"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Base64 Output
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Base64 output will appear here..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm bg-transparent"
          />
        </div>
      </div>
    </div>
  )
}
