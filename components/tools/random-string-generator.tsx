"use client"

import { useState } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

function generateString(length: number, upper: boolean, lower: boolean, nums: boolean, syms: boolean): string {
  let chars = ""
  if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  if (lower) chars += "abcdefghijklmnopqrstuvwxyz"
  if (nums) chars += "0123456789"
  if (syms) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?"
  if (!chars) return ""
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
}

export function RandomStringGenerator() {
  const [length, setLength] = useState(32)
  const [upper, setUpper] = useState(true)
  const [lower, setLower] = useState(true)
  const [nums, setNums] = useState(true)
  const [syms, setSyms] = useState(false)
  const [output, setOutput] = useState(() => generateString(32, true, true, true, false))

  const handleGenerate = () => {
    setOutput(generateString(length, upper, lower, nums, syms))
  }

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      toast.success("Copied to clipboard!")
    } catch {
      toast.error("Failed to copy.")
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10">
      <div className="max-w-2xl mx-auto w-full space-y-6">

        {/* Output */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="font-mono text-base select-all break-all min-h-[80px]">
            {output || <span className="text-muted-foreground italic">Click Generate below</span>}
          </div>
          <div className="flex justify-end border-t pt-4">
            <button
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40"
            >
              <Copy className="h-4 w-4" />
              Copy
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold flex justify-between">
              <span>Length</span>
              <span className="text-primary">{length}</span>
            </label>
            <input
              type="range"
              min={1}
              max={512}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 accent-primary cursor-pointer"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-4 border-t">
            {[
              { label: "Uppercase (A–Z)", val: upper, set: setUpper },
              { label: "Lowercase (a–z)", val: lower, set: setLower },
              { label: "Numbers (0–9)", val: nums, set: setNums },
              { label: "Symbols (!@#)", val: syms, set: setSyms },
            ].map(({ label, val, set }) => (
              <label key={label} className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={val}
                  onChange={() => set(!val)}
                  className="h-4 w-4 accent-primary cursor-pointer"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Generate New String
        </button>

      </div>
    </div>
  )
}
