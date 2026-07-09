"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function RandomStringGenerator() {
  const [output, setOutput] = useState("")
  const [length, setLength] = useState(32)
  const [uppercase, setUppercase] = useState(true)
  const [lowercase, setLowercase] = useState(true)
  const [numbers, setNumbers] = useState(true)
  const [symbols, setSymbols] = useState(false)

  const generateString = () => {
    const chars = []
    if (uppercase) chars.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    if (lowercase) chars.push("abcdefghijklmnopqrstuvwxyz")
    if (numbers) chars.push("0123456789")
    if (symbols) chars.push("!@#$%^&*()_+~`|}{[]:;?><,./-=")
    
    const charset = chars.join("")
    if (!charset) {
      setOutput("")
      return
    }

    let result = ""
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    setOutput(result)
  }

  useState(() => {
    generateString()
  })

  const handleCopy = async () => {
    if (!output) return
    await navigator.clipboard.writeText(output)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px] bg-muted/10 p-6 lg:p-10">
      <div className="max-w-2xl mx-auto w-full space-y-8">
        
        <div className="bg-background border rounded-xl p-6 shadow-sm flex flex-col space-y-4">
          <Textarea 
            value={output}
            readOnly
            className="min-h-[150px] font-mono text-lg resize-none border-0 focus-visible:ring-0 p-0"
          />
          <div className="flex justify-end border-t pt-4">
            <Button variant="secondary" onClick={handleCopy} disabled={!output}>
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>
        </div>

        <div className="bg-background border rounded-xl p-6 shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between">
              <label className="font-medium text-sm">String Length: {length}</label>
            </div>
            <input 
              type="range" 
              min="1" max="1024" 
              value={length} 
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={uppercase} onChange={() => setUppercase(!uppercase)} className="rounded text-primary h-4 w-4" />
              <span className="text-sm font-medium">Uppercase</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={lowercase} onChange={() => setLowercase(!lowercase)} className="rounded text-primary h-4 w-4" />
              <span className="text-sm font-medium">Lowercase</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={numbers} onChange={() => setNumbers(!numbers)} className="rounded text-primary h-4 w-4" />
              <span className="text-sm font-medium">Numbers</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={symbols} onChange={() => setSymbols(!symbols)} className="rounded text-primary h-4 w-4" />
              <span className="text-sm font-medium">Symbols</span>
            </label>
          </div>
        </div>

        <div className="flex justify-center">
          <Button size="lg" onClick={generateString} className="w-full sm:w-auto">
            <RefreshCw className="h-5 w-5 mr-2" />
            Generate New String
          </Button>
        </div>

      </div>
    </div>
  )
}
