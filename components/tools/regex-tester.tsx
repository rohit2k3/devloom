"use client"

import { useState, useEffect } from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"

export function RegexTester() {
  const [pattern, setPattern] = useState("([a-z]+)-([0-9]+)")
  const [flags, setFlags] = useState("gi")
  const [testString, setTestString] = useState("Test string with some-123 and another-456 patterns.")
  
  const [matchResult, setMatchResult] = useState<{match: string, index: number}[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!pattern) {
      setMatchResult([])
      setError(null)
      return
    }

    try {
      const regex = new RegExp(pattern, flags)
      const results = []
      
      if (!flags.includes("g")) {
        const m = regex.exec(testString)
        if (m) results.push({ match: m[0], index: m.index })
      } else {
        let m;
        while ((m = regex.exec(testString)) !== null) {
          if (m.index === regex.lastIndex) regex.lastIndex++; // prevent infinite loop
          results.push({ match: m[0], index: m.index })
        }
      }
      
      setMatchResult(results)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      setMatchResult([])
    }
  }, [pattern, flags, testString])

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between p-4 border-b bg-muted/40">
        <Button variant="outline" onClick={() => { setPattern(""); setTestString(""); }}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear All
        </Button>
        <div className="text-sm font-medium">
          {error ? (
            <span className="text-destructive">Invalid Regex</span>
          ) : (
            <span className="text-primary">{matchResult.length} match{matchResult.length !== 1 ? 'es' : ''} found</span>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-1">
        <div className="p-4 border-b bg-muted/10 space-y-4">
          <div className="flex gap-2 items-center">
            <span className="text-xl text-muted-foreground font-mono">/</span>
            <Input 
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Regular Expression..."
              className="flex-1 font-mono text-base bg-background"
            />
            <span className="text-xl text-muted-foreground font-mono">/</span>
            <Input 
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              placeholder="Flags (e.g. gi)"
              className="w-20 font-mono text-base bg-background"
            />
          </div>
          {error && (
            <div className="text-sm text-destructive">{error}</div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 flex-1">
          <div className="flex flex-col border-r h-full">
            <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Test String
            </div>
            <Textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              placeholder="Type your test string here..."
              className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-4 font-mono text-sm"
            />
          </div>
          <div className="flex flex-col bg-muted/10 h-full overflow-y-auto">
            <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Match Results
            </div>
            <div className="p-4 space-y-2">
              {matchResult.length === 0 ? (
                <div className="text-muted-foreground text-sm text-center py-8">No matches found.</div>
              ) : (
                matchResult.map((m, i) => (
                  <div key={i} className="bg-background border rounded-md p-3">
                    <div className="text-xs text-muted-foreground mb-1">Match {i + 1} at index {m.index}</div>
                    <code className="font-mono text-sm bg-primary/20 px-1 py-0.5 rounded">{m.match}</code>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
