"use client"

import { useState } from "react"
import { Trash2, Braces } from "lucide-react"

export function JsonValidator() {
  const [input, setInput] = useState("")
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [errorMsg, setErrorMsg] = useState("")

  const handleChange = (val: string) => {
    setInput(val)
    if (!val.trim()) { setIsValid(null); setErrorMsg(""); return }
    try {
      JSON.parse(val)
      setIsValid(true)
      setErrorMsg("")
    } catch (err: any) {
      setIsValid(false)
      setErrorMsg(err.message)
    }
  }

  const handleBeautify = () => {
    if (!input.trim()) return
    try {
      const parsed = JSON.parse(input)
      const formatted = JSON.stringify(parsed, null, 2)
      setInput(formatted)
      setIsValid(true)
      setErrorMsg("")
    } catch {
      // Do nothing if it's not valid JSON
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleBeautify} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Braces className="h-4 w-4" /> Beautify
          </button>
          <button onClick={() => { setInput(""); setIsValid(null); setErrorMsg("") }} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>
        <div>
          {isValid === true && <span className="px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">✓ Valid JSON</span>}
          {isValid === false && <span className="px-4 py-2 rounded-lg bg-destructive/10 text-destructive font-semibold text-sm">✗ Invalid JSON</span>}
        </div>
      </div>
      <textarea
        value={input}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Paste your JSON here to validate..."
        className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
      />
      {isValid === false && (
        <div className="p-4 border-t bg-destructive/5 text-destructive font-mono text-sm">
          {errorMsg}
        </div>
      )}
    </div>
  )
}
