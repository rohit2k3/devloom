"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function JsonValidator() {
  const [input, setInput] = useState("")
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [errorMsg, setErrorMsg] = useState("")

  const validateJson = (val: string) => {
    if (!val.trim()) {
      setIsValid(null)
      setErrorMsg("")
      return
    }
    try {
      JSON.parse(val)
      setIsValid(true)
      setErrorMsg("")
    } catch (err: any) {
      setIsValid(false)
      setErrorMsg(err.message)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setInput(val)
    validateJson(val)
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => { setInput(""); setIsValid(null); setErrorMsg(""); }}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <div className="flex items-center">
          {isValid === true && (
            <span className="text-emerald-500 font-medium px-4 py-2 bg-emerald-500/10 rounded-md">
              Valid JSON
            </span>
          )}
          {isValid === false && (
            <span className="text-destructive font-medium px-4 py-2 bg-destructive/10 rounded-md">
              Invalid JSON
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-1">
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder="Paste your JSON here to validate..."
          className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm"
        />
        {isValid === false && (
          <div className="p-4 bg-destructive/10 border-t border-destructive/20 text-destructive font-mono text-sm">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  )
}
