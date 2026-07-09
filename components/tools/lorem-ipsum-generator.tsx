"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function LoremIpsumGenerator() {
  const [paragraphs, setParagraphs] = useState(3)
  const [output, setOutput] = useState("")

  const loremBase = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio.",
    "Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
    "Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula.",
    "Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam.",
    "Maecenas fermentum consequat mi. Donec fermentum. Pellentesque malesuada nulla a mi."
  ]

  const generateLorem = () => {
    let result = []
    for (let p = 0; p < paragraphs; p++) {
      let para = []
      const sentences = Math.floor(Math.random() * 5) + 3 // 3 to 7 sentences
      for (let s = 0; s < sentences; s++) {
        para.push(loremBase[Math.floor(Math.random() * loremBase.length)])
      }
      result.push(para.join(" "))
    }
    setOutput(result.join("\n\n"))
  }

  // Generate on mount
  useState(() => {
    generateLorem()
  })

  const handleCopy = async () => {
    if (!output) return
    await navigator.clipboard.writeText(output)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b bg-muted/40 gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-sm font-medium">Paragraphs:</label>
          <input 
            type="number" 
            min="1" 
            max="50" 
            value={paragraphs} 
            onChange={(e) => setParagraphs(parseInt(e.target.value) || 1)}
            className="w-20 border rounded p-1 text-sm bg-background"
          />
          <Button onClick={generateLorem} size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Generate
          </Button>
        </div>
        <Button variant="secondary" onClick={handleCopy} className="w-full sm:w-auto">
          <Copy className="h-4 w-4 mr-2" />
          Copy Output
        </Button>
      </div>

      <div className="flex-1 flex flex-col bg-muted/10">
        <Textarea
          value={output}
          readOnly
          className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-6 text-base bg-transparent"
        />
      </div>
    </div>
  )
}
