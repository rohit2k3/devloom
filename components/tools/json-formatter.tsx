"use client"

import { useState } from "react"
import { Copy, Trash2, Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function JsonFormatter() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const formatJson = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to format.")
      return
    }

    try {
      const parsed = JSON.parse(input)
      const formatted = JSON.stringify(parsed, null, 2)
      setOutput(formatted)
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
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
    setError(null)
  }

  const handleDownload = () => {
    if (!output) return
    const blob = new Blob([output], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "formatted.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <Button onClick={formatJson}>Format JSON</Button>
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
          <Button variant="secondary" onClick={handleDownload} disabled={!output}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      {/* Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Input
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your JSON here..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Output
          </div>
          <div className="flex-1 p-4 relative overflow-auto">
            {error ? (
              <div className="text-destructive font-mono text-sm whitespace-pre-wrap">{error}</div>
            ) : (
              <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
