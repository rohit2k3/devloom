"use client"

import { useState, useCallback, useEffect } from "react"
import { Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

const LOREM_SENTENCES = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio.",
  "Nullam varius, turpis et commodo pharetra, est eros bibendum elit.",
  "Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula.",
  "Donec lobortis risus a elit. Etiam tempor, ligula eu tempor congue.",
  "Maecenas fermentum consequat mi. Donec fermentum pellentesque malesuada.",
  "Phasellus viverra nulla ut metus varius laoreet. Quisque rutrum.",
  "Aenean imperdiet. Etiam ultricies nisi vel augue. Curabitur ullamcorper ultricies nisi.",
]

function buildLorem(count: number): string {
  const paras: string[] = []
  for (let p = 0; p < count; p++) {
    const numSentences = Math.floor(Math.random() * 4) + 3
    const sentences: string[] = []
    for (let s = 0; s < numSentences; s++) {
      sentences.push(LOREM_SENTENCES[Math.floor(Math.random() * LOREM_SENTENCES.length)])
    }
    paras.push(sentences.join(" "))
  }
  return paras.join("\n\n")
}

export function LoremIpsumGenerator() {
  const [paragraphs, setParagraphs] = useState(3)
  const [output, setOutput] = useState(() => buildLorem(3))

  const handleGenerate = () => {
    setOutput(buildLorem(paragraphs))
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
    <div className="flex flex-col h-full min-h-[500px]">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-b bg-muted/40">
        <div className="flex items-center gap-3">
          <label htmlFor="para-count" className="text-sm font-semibold whitespace-nowrap">
            Paragraphs:
          </label>
          <input
            id="para-count"
            type="number"
            min={1}
            max={50}
            value={paragraphs}
            onChange={(e) => setParagraphs(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
            className="w-20 rounded-lg border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Generate
          </button>
        </div>
        <button
          onClick={handleCopy}
          disabled={!output}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy Output
        </button>
      </div>

      {/* Output */}
      <div className="flex-1 overflow-auto p-6 bg-muted/10">
        <p className="text-base leading-7 whitespace-pre-wrap select-all">{output}</p>
      </div>
    </div>
  )
}