"use client"

import { useState, useEffect } from "react"
import { Copy, Clock, Calendar, RefreshCcw } from "lucide-react"
import { toast } from "sonner"

export function TimestampConverter() {
  const [now, setNow] = useState(new Date())
  const [tsInput, setTsInput] = useState("")
  const [dateInput, setDateInput] = useState("")

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  // Auto-parse Timestamp
  const getParsedTsDate = () => {
    if (!tsInput) return null
    const ts = Number(tsInput)
    if (isNaN(ts)) return null
    // Auto-detect seconds vs ms based on digits (heuristic: > 9999999999 is ms)
    const ms = ts > 9999999999 ? ts : ts * 1000
    const d = new Date(ms)
    return isNaN(d.getTime()) ? null : d
  }

  // Auto-parse Date string
  const getParsedDateTs = () => {
    if (!dateInput) return null
    const d = new Date(dateInput)
    return isNaN(d.getTime()) ? null : d
  }

  const getRelativeTime = (d: Date, currentTime: Date) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
    const diffInMs = d.getTime() - currentTime.getTime()
    const diffInSecs = Math.round(diffInMs / 1000)
    const diffInMins = Math.round(diffInSecs / 60)
    const diffInHours = Math.round(diffInMins / 60)
    const diffInDays = Math.round(diffInHours / 24)
    const diffInMonths = Math.round(diffInDays / 30)
    const diffInYears = Math.round(diffInDays / 365)

    if (Math.abs(diffInYears) > 0) return rtf.format(diffInYears, 'year')
    if (Math.abs(diffInMonths) > 0) return rtf.format(diffInMonths, 'month')
    if (Math.abs(diffInDays) > 0) return rtf.format(diffInDays, 'day')
    if (Math.abs(diffInHours) > 0) return rtf.format(diffInHours, 'hour')
    if (Math.abs(diffInMins) > 0) return rtf.format(diffInMins, 'minute')
    return rtf.format(diffInSecs, 'second')
  }

  const parsedTs = getParsedTsDate()
  const parsedDate = getParsedDateTs()

  return (
    <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full p-4 lg:p-8">
      
      {/* Current Epoch Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-xl p-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            <RefreshCcw className="w-6 h-6 animate-[spin_4s_linear_infinite]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Current Epoch Time</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tracking-tight">{Math.floor(now.getTime() / 1000)}</span>
              <span className="text-sm font-mono text-muted-foreground">seconds</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button onClick={() => copy(String(Math.floor(now.getTime() / 1000)))} className="text-sm bg-background border shadow-sm px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors flex items-center gap-2">
            <Copy className="w-4 h-4" /> Copy Seconds
          </button>
        </div>
      </div>

      <div className="grid gap-10">
        
        {/* Converter 1: Timestamp to Date */}
        <section className="space-y-4">
          <div>
            <h3 className="text-xl font-bold">Timestamp to Date</h3>
            <p className="text-sm text-muted-foreground">Convert a Unix epoch timestamp (seconds or milliseconds) to a readable date.</p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="relative">
              <input
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder="e.g. 1718292812"
                className="w-full text-lg rounded-xl border border-input bg-card px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm font-mono placeholder:font-sans transition-all"
              />
              {tsInput && (
                <button onClick={() => setTsInput("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-sm font-semibold">
                  Clear
                </button>
              )}
            </div>
            
            {parsedTs ? (
              <DateDisplay d={parsedTs} title="Converted Date" relativeTime={getRelativeTime(parsedTs, now)} onCopy={copy} />
            ) : tsInput ? (
              <div className="p-4 border border-destructive/30 bg-destructive/10 text-destructive rounded-xl text-sm font-semibold text-center">
                Invalid Timestamp Format
              </div>
            ) : null}
          </div>
        </section>

        {/* Converter 2: Date to Timestamp */}
        <section className="space-y-4 pt-6 border-t">
          <div>
            <h3 className="text-xl font-bold">Date to Timestamp</h3>
            <p className="text-sm text-muted-foreground">Convert a human-readable date string into a Unix epoch timestamp.</p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="relative">
              <input
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder="e.g. 2024-06-13T12:00:00Z or June 13, 2024"
                className="w-full text-lg rounded-xl border border-input bg-card px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm font-mono placeholder:font-sans transition-all"
              />
              {dateInput && (
                <button onClick={() => setDateInput("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-sm font-semibold">
                  Clear
                </button>
              )}
            </div>
            
            {parsedDate ? (
              <TsDisplay d={parsedDate} title="Converted Timestamp" onCopy={copy} />
            ) : dateInput ? (
              <div className="p-4 border border-destructive/30 bg-destructive/10 text-destructive rounded-xl text-sm font-semibold text-center">
                Invalid Date String
              </div>
            ) : null}
          </div>
        </section>

      </div>
    </div>
  )
}

function DateDisplay({ d, title, relativeTime, onCopy }: { d: Date, title: string, relativeTime: string, onCopy: (text: string) => void }) {
  return (
    <div className="bg-card border rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-muted/30 px-4 py-3 border-b flex items-center justify-between">
        <h4 className="font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {title}</h4>
        <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full">
          {relativeTime}
        </span>
      </div>
      <div className="p-4 grid gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Local Time</span>
            <div className="flex items-center justify-between bg-muted/20 p-2 rounded border font-mono text-sm">
              <span className="truncate">{d.toString()}</span>
              <button onClick={() => onCopy(d.toString())} className="p-1 hover:bg-muted rounded text-muted-foreground"><Copy className="w-3.5 h-3.5" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">ISO 8601 / UTC</span>
            <div className="flex items-center justify-between bg-muted/20 p-2 rounded border font-mono text-sm">
              <span className="truncate">{d.toISOString()}</span>
              <button onClick={() => onCopy(d.toISOString())} className="p-1 hover:bg-muted rounded text-muted-foreground"><Copy className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="bg-muted/10 p-2 rounded border flex flex-col items-center justify-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Year</span>
            <span className="font-mono text-lg">{d.getFullYear()}</span>
          </div>
          <div className="bg-muted/10 p-2 rounded border flex flex-col items-center justify-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Month</span>
            <span className="font-mono text-lg">{String(d.getMonth() + 1).padStart(2, '0')}</span>
          </div>
          <div className="bg-muted/10 p-2 rounded border flex flex-col items-center justify-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Day</span>
            <span className="font-mono text-lg">{String(d.getDate()).padStart(2, '0')}</span>
          </div>
          <div className="bg-muted/10 p-2 rounded border flex flex-col items-center justify-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Time</span>
            <span className="font-mono text-lg">
              {String(d.getHours()).padStart(2, '0')}:{String(d.getMinutes()).padStart(2, '0')}:{String(d.getSeconds()).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function TsDisplay({ d, title, onCopy }: { d: Date, title: string, onCopy: (text: string) => void }) {
  const secs = Math.floor(d.getTime() / 1000)
  const ms = d.getTime()
  return (
    <div className="bg-card border rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-muted/30 px-4 py-3 border-b">
        <h4 className="font-semibold flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> {title}</h4>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Unix Epoch (Seconds)</span>
          <div className="flex items-center justify-between bg-muted/20 p-2 rounded border font-mono text-sm">
            <span className="text-primary font-bold">{secs}</span>
            <button onClick={() => onCopy(String(secs))} className="p-1 hover:bg-muted rounded text-muted-foreground"><Copy className="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Unix Epoch (Milliseconds)</span>
          <div className="flex items-center justify-between bg-muted/20 p-2 rounded border font-mono text-sm">
            <span className="text-primary font-bold">{ms}</span>
            <button onClick={() => onCopy(String(ms))} className="p-1 hover:bg-muted rounded text-muted-foreground"><Copy className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
