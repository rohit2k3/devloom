"use client"

import { useState } from "react"
import { Copy, Link as LinkIcon } from "lucide-react"
import { toast } from "sonner"

export function UrlParser() {
  const [input, setInput] = useState("")

  let parsedUrl: URL | null = null
  let params: { key: string; value: string }[] = []

  try {
    if (input.trim()) {
      // Add a dummy protocol if none exists so that URL parses correctly for domains
      const urlToParse = input.includes("://") ? input : `http://${input}`
      parsedUrl = new URL(urlToParse)
      
      parsedUrl.searchParams.forEach((value, key) => {
        params.push({ key, value })
      })
    }
  } catch (e) {
    parsedUrl = null
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard!")
    } catch {
      toast.error("Failed to copy")
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      {/* Input */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">URL to Parse</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
            <LinkIcon className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://example.com/path?foo=bar#section"
            className="w-full pl-10 pr-4 py-3 bg-card border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
          />
        </div>
      </div>

      {/* Output */}
      {parsedUrl ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ParseItem label="Protocol" value={parsedUrl.protocol.replace(":", "")} onCopy={() => handleCopy(parsedUrl!.protocol)} />
            <ParseItem label="Host" value={parsedUrl.host} onCopy={() => handleCopy(parsedUrl!.host)} />
            <ParseItem label="Hostname" value={parsedUrl.hostname} onCopy={() => handleCopy(parsedUrl!.hostname)} />
            <ParseItem label="Port" value={parsedUrl.port || "(default)"} onCopy={() => handleCopy(parsedUrl!.port)} />
            <ParseItem label="Pathname" value={parsedUrl.pathname} onCopy={() => handleCopy(parsedUrl!.pathname)} />
            <ParseItem label="Hash" value={parsedUrl.hash || "(none)"} onCopy={() => handleCopy(parsedUrl!.hash)} />
            <ParseItem label="Origin" value={parsedUrl.origin} onCopy={() => handleCopy(parsedUrl!.origin)} />
          </div>

          {params.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold border-b pb-2">Query Parameters</h3>
              <div className="bg-card border rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold w-1/3">Key</th>
                      <th className="px-4 py-3 font-semibold">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {params.map((param, i) => (
                      <tr key={i} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-mono">{param.key}</td>
                        <td className="px-4 py-3 font-mono break-all">{param.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        input.trim() !== "" && (
          <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl text-sm font-medium">
            Could not parse this URL. Please ensure it is a valid format.
          </div>
        )
      )}
    </div>
  )
}

function ParseItem({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  return (
    <div className="flex flex-col gap-1 p-3 border rounded-xl bg-card shadow-sm group">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex justify-between items-center">
        {label}
        <button onClick={onCopy} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-foreground">
          <Copy className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="font-mono text-sm break-all">{value}</div>
    </div>
  )
}
