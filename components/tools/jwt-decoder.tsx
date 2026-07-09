"use client"

import { useState } from "react"
import { Copy, Trash2, ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function JwtDecoder() {
  const [input, setInput] = useState("")
  const [header, setHeader] = useState("")
  const [payload, setPayload] = useState("")
  const [error, setError] = useState<string | null>(null)

  const decodeJwt = (token: string) => {
    if (!token.trim()) {
      setHeader("")
      setPayload("")
      setError(null)
      return
    }
    
    try {
      const parts = token.split('.')
      if (parts.length !== 3) {
        throw new Error("JWT must have 3 parts separated by dots")
      }

      const decodedHeader = atob(parts[0].replace(/-/g, '+').replace(/_/g, '/'))
      const decodedPayload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))

      setHeader(JSON.stringify(JSON.parse(decodedHeader), null, 2))
      setPayload(JSON.stringify(JSON.parse(decodedPayload), null, 2))
      setError(null)
    } catch (err: any) {
      setHeader("")
      setPayload("")
      setError(`Invalid JWT: ${err.message}`)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setInput(val)
    decodeJwt(val)
  }

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => { setInput(""); decodeJwt(""); }}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <div className="flex items-center text-amber-500 font-medium text-sm">
          <ShieldAlert className="h-4 w-4 mr-2" />
          Decodes locally. Never paste sensitive production JWTs.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Encoded JWT
          </div>
          <Textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Paste your JWT (eyJh...) here"
            className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm break-all"
          />
        </div>
        <div className="flex flex-col bg-muted/10 overflow-y-auto">
          {error ? (
            <div className="p-6 text-destructive font-mono text-sm">
              {error}
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="border-b">
                <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Header (Algorithm & Type)
                </div>
                <pre className="p-4 font-mono text-sm text-purple-600 dark:text-purple-400">
                  {header || "{}"}
                </pre>
              </div>
              <div className="flex-1">
                <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Payload (Data)
                </div>
                <pre className="p-4 font-mono text-sm text-sky-600 dark:text-sky-400">
                  {payload || "{}"}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
