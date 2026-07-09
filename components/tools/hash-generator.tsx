"use client"

import { useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

export function HashGenerator() {
  const [input, setInput] = useState("")
  const [hashes, setHashes] = useState<Record<string, string>>({})

  const handleChange = async (val: string) => {
    setInput(val)
    if (!val) { setHashes({}); return }

    const encoder = new TextEncoder()
    const data = encoder.encode(val)
    const buf2hex = (buf: ArrayBuffer) =>
      Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("")

    const [sha1, sha256, sha384, sha512] = await Promise.all([
      crypto.subtle.digest("SHA-1", data),
      crypto.subtle.digest("SHA-256", data),
      crypto.subtle.digest("SHA-384", data),
      crypto.subtle.digest("SHA-512", data),
    ])

    setHashes({
      "SHA-1": buf2hex(sha1),
      "SHA-256": buf2hex(sha256),
      "SHA-384": buf2hex(sha384),
      "SHA-512": buf2hex(sha512),
    })
  }

  const handleCopy = async (hash: string) => {
    try { await navigator.clipboard.writeText(hash); toast.success("Hash copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="grid grid-cols-1 md:grid-cols-2 flex-1">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input Text</div>
          <textarea
            value={input}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Type text here — hashes are computed instantly..."
            className="flex-1 resize-none p-4 text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Hash Outputs</div>
          <div className="flex-1 p-4 space-y-5 overflow-y-auto">
            {Object.entries(hashes).map(([algo, hash]) => (
              <div key={algo} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{algo}</span>
                  <button onClick={() => handleCopy(hash)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
                <div className="bg-background border rounded-lg p-2 text-xs font-mono break-all text-muted-foreground">{hash}</div>
              </div>
            ))}
            {Object.keys(hashes).length === 0 && (
              <div className="text-muted-foreground text-sm text-center py-8">Start typing to see hashes</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
