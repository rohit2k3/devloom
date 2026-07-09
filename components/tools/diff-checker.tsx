"use client"

import { useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

type DiffLine =
  | { type: "same"; text: string }
  | { type: "removed"; text: string }
  | { type: "added"; text: string }

function diffLines(a: string, b: string): DiffLine[] {
  const aLines = a.split("\n")
  const bLines = b.split("\n")
  const result: DiffLine[] = []

  // Simple line-by-line diff using LCS
  const m = aLines.length, n = bLines.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = aLines[i - 1] === bLines[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1])

  const trace: DiffLine[] = []
  let i = m, j = n
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && aLines[i - 1] === bLines[j - 1]) {
      trace.unshift({ type: "same", text: aLines[i - 1] }); i--; j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      trace.unshift({ type: "added", text: bLines[j - 1] }); j--
    } else {
      trace.unshift({ type: "removed", text: aLines[i - 1] }); i--
    }
  }
  return trace
}

export function DiffChecker() {
  const [left, setLeft] = useState("")
  const [right, setRight] = useState("")
  const [diff, setDiff] = useState<DiffLine[] | null>(null)

  const handleCompare = () => {
    setDiff(diffLines(left, right))
  }

  const handleCopyDiff = async () => {
    if (!diff) return
    const text = diff.map(l => `${l.type === "added" ? "+" : l.type === "removed" ? "-" : " "} ${l.text}`).join("\n")
    try { await navigator.clipboard.writeText(text); toast.success("Diff copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const added = diff?.filter(l => l.type === "added").length ?? 0
  const removed = diff?.filter(l => l.type === "removed").length ?? 0

  return (
    <div className="flex flex-col h-full min-h-[600px]">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b bg-muted/40">
        <button onClick={handleCompare} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
          Compare
        </button>
        <button onClick={() => { setLeft(""); setRight(""); setDiff(null) }} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          Clear
        </button>
        {diff && (
          <>
            <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">+{added} added</span>
            <span className="text-sm text-destructive font-medium">-{removed} removed</span>
            <button onClick={handleCopyDiff} className="ml-auto inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
              <Copy className="h-4 w-4" /> Copy Diff
            </button>
          </>
        )}
      </div>

      {!diff ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 flex-1">
          <div className="flex flex-col border-r">
            <div className="p-2 border-b bg-red-50 dark:bg-red-950/20 text-xs font-medium text-red-600 dark:text-red-400 uppercase tracking-wider">Original</div>
            <textarea value={left} onChange={(e) => setLeft(e.target.value)} placeholder="Paste original text here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
          </div>
          <div className="flex flex-col">
            <div className="p-2 border-b bg-emerald-50 dark:bg-emerald-950/20 text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Modified</div>
            <textarea value={right} onChange={(e) => setRight(e.target.value)} placeholder="Paste modified text here..." className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none" />
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-4">
          <div className="font-mono text-sm space-y-0.5">
            {diff.map((line, i) => (
              <div
                key={i}
                className={`px-3 py-0.5 rounded flex gap-3 ${
                  line.type === "added" ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                  : line.type === "removed" ? "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300"
                  : "text-foreground"
                }`}
              >
                <span className="w-4 shrink-0 select-none opacity-60">
                  {line.type === "added" ? "+" : line.type === "removed" ? "−" : " "}
                </span>
                <span className="whitespace-pre-wrap break-all">{line.text}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setDiff(null)} className="mt-4 text-sm text-primary hover:underline">← Back to editor</button>
        </div>
      )}
    </div>
  )
}
