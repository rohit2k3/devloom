"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function Base64Decoder() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")

  const decodeBase64 = (val: string) => {
    try {
      const decoded = decodeURIComponent(escape(atob(val)))
      setOutput(decoded)
    } catch (err) {
      setOutput("Error: Invalid Base64 string")
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setInput(val)
    if (val) {
      decodeBase64(val)
    } else {
      setOutput("")
    }
  }

  const handleCopy = async () => {
    if (!output || output.startsWith("Error")) return
    await navigator.clipboard.writeText(output)
    toast("Copied to clipboard")
  }

  const handleClear = () => {
    setInput("")
    setOutput("")
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={handleClear}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button variant="secondary" onClick={handleCopy} disabled={!output || output.startsWith("Error")}>
          <Copy className="h-4 w-4 mr-2" />
          Copy
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Base64 Input
          </div>
          <Textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Type or paste Base64 string..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Plain Text Output
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Decoded text will appear here..."
            className={`flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 text-sm bg-transparent ${output.startsWith("Error") ? "text-destructive" : ""}`}
          />
        </div>
      </div>
    </div>
  )
}
