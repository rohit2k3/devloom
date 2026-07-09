"use client"

import { useState, useEffect } from "react"
import { Copy, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function UuidGenerator() {
  const [uuid, setUuid] = useState("")

  const generateUuid = () => {
    // Generate UUID v4
    const newUuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
    setUuid(newUuid)
  }

  useEffect(() => {
    generateUuid()
  }, [])

  const handleCopy = async () => {
    if (!uuid) return
    await navigator.clipboard.writeText(uuid)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[300px] items-center justify-center p-8 bg-muted/10">
      <div className="max-w-xl w-full space-y-8 text-center">
        <div className="bg-background border rounded-xl p-8 shadow-sm">
          <div className="font-mono text-2xl md:text-4xl select-all break-all text-primary">
            {uuid}
          </div>
        </div>
        
        <div className="flex justify-center gap-4">
          <Button size="lg" onClick={generateUuid}>
            <RefreshCw className="h-5 w-5 mr-2" />
            Generate New UUID
          </Button>
          <Button size="lg" variant="secondary" onClick={handleCopy}>
            <Copy className="h-5 w-5 mr-2" />
            Copy
          </Button>
        </div>
      </div>
    </div>
  )
}
