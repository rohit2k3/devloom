"use client"

import { useState, useCallback } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

function generate(length: number, upper: boolean, nums: boolean, syms: boolean): string {
  let chars = "abcdefghijklmnopqrstuvwxyz"
  if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  if (nums) chars += "0123456789"
  if (syms) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?"
  if (!chars) return ""
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
}

export function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [upper, setUpper] = useState(true)
  const [nums, setNums] = useState(true)
  const [syms, setSyms] = useState(true)
  const [password, setPassword] = useState(() => generate(16, true, true, true))

  const handleGenerate = () => {
    setPassword(generate(length, upper, nums, syms))
  }

  const handleCopy = async () => {
    if (!password) return
    try {
      await navigator.clipboard.writeText(password)
      toast.success("Password copied!")
    } catch {
      toast.error("Failed to copy.")
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[450px] p-6 lg:p-10">
      <div className="max-w-2xl mx-auto w-full space-y-6">

        {/* Output */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex items-center justify-between gap-4">
          <div className="font-mono text-lg md:text-2xl select-all break-all flex-1">
            {password || <span className="text-muted-foreground italic">Select options below</span>}
          </div>
          <button
            onClick={handleCopy}
            disabled={!password}
            className="shrink-0 p-2 rounded-lg border hover:bg-accent transition-colors disabled:opacity-40"
          >
            <Copy className="h-5 w-5" />
          </button>
        </div>

        {/* Controls */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold flex justify-between">
              <span>Password Length</span>
              <span className="text-primary">{length}</span>
            </label>
            <input
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>8</span><span>64</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t">
            {[
              { label: "Uppercase (A–Z)", val: upper, set: setUpper },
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
          Generate New Password
        </button>

      </div>
    </div>
  )
}
