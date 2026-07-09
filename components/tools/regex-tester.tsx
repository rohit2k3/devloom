"use client"

import { useState, useEffect } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

export function RegexTester() {
  const [pattern, setPattern] = useState("([a-z]+)-([0-9]+)")
  const [flags, setFlags] = useState("gi")
  const [testString, setTestString] = useState("Test string with some-123 and another-456 patterns.")
  const [matches, setMatches] = useState<{ match: string; index: number }[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!pattern) { setMatches([]); setError(null); return }
    try {
      const regex = new RegExp(pattern, flags)
      const results: { match: string; index: number }[] = []
      if (flags.includes("g")) {
        let m: RegExpExecArray | null
        let safeFlags = flags
        while ((m = regex.exec(testString)) !== null) {
          results.push({ match: m[0], index: m.index })
          if (m[0].length === 0) { regex.lastIndex++; if (regex.lastIndex > testString.length) break }
        }
      } else {
        const m = regex.exec(testString)
        if (m) results.push({ match: m[0], index: m.index })
      }
      setMatches(results)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      setMatches([])
    }
  }, [pattern, flags, testString])

  const handleCopy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success("Copied!") }
    catch { toast.error("Failed to copy.") }
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      {/* Regex Input */}
      <div className="p-4 border-b bg-muted/40 space-y-3">
        <div className="flex gap-2 items-center">
          <span className="text-xl text-muted-foreground font-mono">/</span>
          <input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Regular expression..."
            className="flex-1 rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="text-xl text-muted-foreground font-mono">/</span>
          <input
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            placeholder="gi"
            className="w-16 rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${error ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"}`}>
            {error ? "Error" : `${matches.length} match${matches.length !== 1 ? "es" : ""}`}
          </div>
        </div>
        {error && <p className="text-xs text-destructive font-mono">{error}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 flex-1">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Test String</div>
          <textarea
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            placeholder="Paste your test string here..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Matches</div>
          <div className="flex-1 p-4 space-y-2 overflow-y-auto">
            {matches.length === 0 ? (
              <div className="text-muted-foreground text-sm text-center py-8">No matches found</div>
            ) : (
              matches.map((m, i) => (
                <div key={i} className="flex items-center gap-3 bg-background border rounded-lg p-3">
                  <span className="text-xs text-muted-foreground w-16 shrink-0">Match {i + 1}<br/>@{m.index}</span>
                  <code className="flex-1 font-mono text-sm bg-primary/10 text-primary px-2 py-0.5 rounded break-all">{m.match}</code>
                  <button onClick={() => handleCopy(m.match)} className="text-muted-foreground hover:text-foreground"><Copy className="h-3 w-3" /></button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
