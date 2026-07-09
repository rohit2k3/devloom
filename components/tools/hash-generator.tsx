"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function HashGenerator() {
  const [input, setInput] = useState("")
  const [hashes, setHashes] = useState<Record<string, string>>({})

  const generateHashes = async (val: string) => {
    if (!val) {
      setHashes({})
      return
    }

    const encoder = new TextEncoder()
    const data = encoder.encode(val)

    const sha1 = await crypto.subtle.digest("SHA-1", data)
    const sha256 = await crypto.subtle.digest("SHA-256", data)
    const sha384 = await crypto.subtle.digest("SHA-384", data)
    const sha512 = await crypto.subtle.digest("SHA-512", data)

    const buf2hex = (buffer: ArrayBuffer) => {
      return Array.prototype.map.call(new Uint8Array(buffer), x => ('00' + x.toString(16)).slice(-2)).join('')
    }

    setHashes({
      "SHA-1": buf2hex(sha1),
      "SHA-256": buf2hex(sha256),
      "SHA-384": buf2hex(sha384),
      "SHA-512": buf2hex(sha512),
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setInput(val)
    generateHashes(val)
  }

  const handleCopy = async (hash: string) => {
    await navigator.clipboard.writeText(hash)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => { setInput(""); setHashes({}); }}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
      </div>

      <div className="flex flex-col md:flex-row flex-1">
        <div className="flex flex-col border-b md:border-b-0 md:border-r w-full md:w-1/2">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Input Text
          </div>
          <Textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Type text to hash..."
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 text-sm"
          />
        </div>
        
        <div className="flex flex-col bg-muted/10 w-full md:w-1/2 overflow-y-auto">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Hash Outputs
          </div>
          <div className="flex-1 p-4 space-y-6">
            {Object.entries(hashes).map(([algo, hash]) => (
              <div key={algo} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold">{algo}</h4>
                  <Button variant="ghost" size="sm" className="h-6 px-2" onClick={() => handleCopy(hash)}>
                    <Copy className="h-3 w-3 mr-1" /> Copy
                  </Button>
                </div>
                <div className="bg-background border rounded p-2 text-xs font-mono break-all text-muted-foreground">
                  {hash}
                </div>
              </div>
            ))}
            {Object.keys(hashes).length === 0 && (
              <div className="text-muted-foreground text-sm text-center py-8">
                Output will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
