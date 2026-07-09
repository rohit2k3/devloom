"use client"

import { useState } from "react"
import { Copy, ArrowRight } from "lucide-react"
import { toast } from "sonner"

export function TimestampConverter() {
  const [tsInput, setTsInput] = useState("")
  const [dateResult, setDateResult] = useState("")
  const [dateInput, setDateInput] = useState("")
  const [tsResult, setTsResult] = useState("")

  const convertTsToDate = () => {
    const ts = Number(tsInput)
    if (!tsInput || isNaN(ts)) { setDateResult("Invalid timestamp"); return }
    const ms = ts > 9999999999 ? ts : ts * 1000
    const d = new Date(ms)
    setDateResult(`UTC: ${d.toUTCString()}\nLocal: ${d.toString()}\nISO: ${d.toISOString()}`)
  }

  const convertDateToTs = () => {
    const d = new Date(dateInput)
    if (!dateInput || isNaN(d.getTime())) { setTsResult("Invalid date string"); return }
    setTsResult(`Seconds: ${Math.floor(d.getTime() / 1000)}\nMilliseconds: ${d.getTime()}`)
  }

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const isError = (s: string) => s.toLowerCase().startsWith("invalid")

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10 space-y-10">
      <div className="max-w-3xl mx-auto w-full space-y-10">

        {/* Timestamp -> Date */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Timestamp → Human Readable Date</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="e.g. 1718292812 or 1718292812000"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button onClick={convertTsToDate} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap">
              Convert <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {dateResult && (
            <div className={`relative bg-card border rounded-lg p-4 font-mono text-sm whitespace-pre-wrap ${isError(dateResult) ? "text-destructive border-destructive/50" : ""}`}>
              {dateResult}
              {!isError(dateResult) && <button onClick={() => copy(dateResult)} className="absolute top-2 right-2 p-1 rounded hover:bg-accent"><Copy className="h-4 w-4" /></button>}
            </div>
          )}
        </div>

        {/* Date -> Timestamp */}
        <div className="space-y-3 pt-8 border-t">
          <h3 className="text-base font-semibold">Date String → Timestamp</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              placeholder="e.g. 2024-06-13T12:00:00Z or June 13, 2024"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button onClick={convertDateToTs} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap">
              Convert <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {tsResult && (
            <div className={`relative bg-card border rounded-lg p-4 font-mono text-sm whitespace-pre-wrap ${isError(tsResult) ? "text-destructive border-destructive/50" : ""}`}>
              {tsResult}
              {!isError(tsResult) && <button onClick={() => copy(tsResult)} className="absolute top-2 right-2 p-1 rounded hover:bg-accent"><Copy className="h-4 w-4" /></button>}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
