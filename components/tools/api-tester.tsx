"use client"

import { useState } from "react"
import { Play, Loader2, Plus, Trash2, Check, Copy } from "lucide-react"

type KeyValuePair = { key: string; value: string; active: boolean }

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"]

export function ApiTester() {
  const [method, setMethod] = useState("GET")
  const [url, setUrl] = useState("https://devloom.xyz/api/dummy/ecommerce/products")
  const [loading, setLoading] = useState(false)

  // Request State
  const [activeTab, setActiveTab] = useState<"params" | "headers" | "body">("params")
  const [queryParams, setQueryParams] = useState<KeyValuePair[]>([{ key: "", value: "", active: true }])
  const [headers, setHeaders] = useState<KeyValuePair[]>([
    { key: "Content-Type", value: "application/json", active: true },
    { key: "", value: "", active: true }
  ])
  const [body, setBody] = useState("")
  const [bodyType, setBodyType] = useState<"json" | "xml" | "plain">("json")

  // Response State
  const [response, setResponse] = useState<{
    status: number
    statusText: string
    time: number
    size: string
    body: string
    headers: Record<string, string>
  } | null>(null)
  const [responseTab, setResponseTab] = useState<"body" | "headers">("body")
  const [copied, setCopied] = useState(false)

  // Handlers for dynamic key-value lists
  const handleKVPChange = (
    list: KeyValuePair[],
    setList: React.Dispatch<React.SetStateAction<KeyValuePair[]>>,
    index: number,
    field: "key" | "value" | "active",
    value: string | boolean
  ) => {
    const newList = [...list]
    newList[index] = { ...newList[index], [field]: value }
    
    // Automatically add a new empty row if the last row is being typed in
    if (index === newList.length - 1 && field !== "active" && value !== "") {
      newList.push({ key: "", value: "", active: true })
    }
    setList(newList)
  }

  const removeKVP = (
    list: KeyValuePair[],
    setList: React.Dispatch<React.SetStateAction<KeyValuePair[]>>,
    index: number
  ) => {
    const newList = list.filter((_, i) => i !== index)
    if (newList.length === 0) newList.push({ key: "", value: "", active: true })
    setList(newList)
  }

  const handleBeautify = () => {
    if (!body) return
    try {
      if (bodyType === "json") {
        try {
          setBody(JSON.stringify(JSON.parse(body), null, 2))
        } catch (err) {
          alert("Invalid JSON: Cannot beautify.")
        }
      } else if (bodyType === "xml") {
        const PADDING = '  ';
        const reg = /(>)\s*(<)(\/*)/g;
        let pad = 0;
        let xmlStr = body.replace(reg, '$1\r\n$2$3');
        const formatted = xmlStr.split('\r\n').map((node) => {
            let indent = 0;
            if (node.match(/.+<\/\w[^>]*>$/)) {
                indent = 0;
            } else if (node.match(/^<\/\w/) && pad > 0) {
                pad -= 1;
            } else if (node.match(/^<\w[^>]*[^\/]>.*$/)) {
                indent = 1;
            } else {
                indent = 0;
            }
            const res = PADDING.repeat(pad) + node;
            pad += indent;
            return res;
        }).join('\n');
        
        setBody(formatted)
      }
    } catch (e) {
      // Ignore formatting errors if invalid
    }
  }

  // Execute Request
  const handleSend = async () => {
    if (!url) return
    setLoading(true)
    setResponse(null)
    
    const startTime = performance.now()
    
    try {
      // Build final URL with params
      let finalUrl = url
      const activeParams = queryParams.filter(p => p.active && p.key)
      if (activeParams.length > 0) {
        try {
          const urlObj = new URL(url)
          activeParams.forEach(p => urlObj.searchParams.append(p.key, p.value))
          finalUrl = urlObj.toString()
        } catch(e) {
          // If URL parsing fails (e.g. no protocol), try to just append them
          const queryStr = activeParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
          finalUrl = url.includes('?') ? `${url}&${queryStr}` : `${url}?${queryStr}`
        }
      }

      // Build Headers
      const reqHeaders: Record<string, string> = {}
      headers.filter(h => h.active && h.key).forEach(h => {
        reqHeaders[h.key] = h.value
      })

      // Auto-inject content-type if body exists and not already set
      if (body && !reqHeaders["Content-Type"]) {
        if (bodyType === "json") reqHeaders["Content-Type"] = "application/json"
        if (bodyType === "xml") reqHeaders["Content-Type"] = "application/xml"
        if (bodyType === "plain") reqHeaders["Content-Type"] = "text/plain"
      }

      // Fetch
      const res = await fetch(finalUrl, {
        method,
        headers: reqHeaders,
        body: ["GET", "HEAD"].includes(method) ? undefined : (body || undefined),
      })

      const endTime = performance.now()
      const timeMs = Math.round(endTime - startTime)

      // Parse Response Headers
      const resHeaders: Record<string, string> = {}
      res.headers.forEach((value, key) => {
        resHeaders[key] = value
      })

      // Parse Body
      const text = await res.text()
      let formattedBody = text
      try {
        formattedBody = JSON.stringify(JSON.parse(text), null, 2)
      } catch (e) {
        // Not JSON, leave as text
      }

      // Calculate roughly size (bytes)
      const sizeBytes = new Blob([text]).size
      const sizeStr = sizeBytes > 1024 ? `${(sizeBytes / 1024).toFixed(2)} KB` : `${sizeBytes} B`

      setResponse({
        status: res.status,
        statusText: res.statusText,
        time: timeMs,
        size: sizeStr,
        body: formattedBody,
        headers: resHeaders
      })

    } catch (error: any) {
      const endTime = performance.now()
      setResponse({
        status: 0,
        statusText: "Error",
        time: Math.round(endTime - startTime),
        size: "0 B",
        body: error.message || "Failed to fetch. Check CORS policies or network connection.",
        headers: {}
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    if (!response?.body) return
    await navigator.clipboard.writeText(response.body)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const methodColor = (m: string) => {
    switch (m) {
      case "GET": return "text-green-600 dark:text-green-400"
      case "POST": return "text-blue-600 dark:text-blue-400"
      case "PUT": return "text-orange-600 dark:text-orange-400"
      case "DELETE": return "text-red-600 dark:text-red-400"
      default: return "text-gray-600 dark:text-gray-400"
    }
  }

  const statusColor = (status: number) => {
    if (status >= 200 && status < 300) return "text-green-600 dark:text-green-400"
    if (status >= 300 && status < 400) return "text-blue-600 dark:text-blue-400"
    if (status >= 400 && status < 500) return "text-orange-600 dark:text-orange-400"
    return "text-red-600 dark:text-red-400"
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
      {/* URL Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-2">
        <div className="flex w-full items-center bg-card border rounded-lg overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={`px-4 py-3 bg-muted/20 outline-none font-bold text-sm ${methodColor(method)} border-r`}
          >
            {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.example.com/v1/users"
            className="flex-1 px-4 py-3 outline-none bg-transparent font-mono text-sm placeholder:text-muted-foreground"
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={loading || !url}
          className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 px-8 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-70 h-full"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          Send
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-[600px]">
        {/* Request Panel */}
        <div className="border rounded-xl bg-card shadow-sm flex flex-col overflow-hidden">
          <div className="flex items-center gap-1 border-b bg-muted/20 px-2 py-2">
            {(["params", "headers", "body"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-semibold capitalize transition-colors ${
                  activeTab === tab ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {tab}
                {tab === "params" && queryParams.filter(p => p.key).length > 0 && (
                  <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                    {queryParams.filter(p => p.key).length}
                  </span>
                )}
                {tab === "headers" && headers.filter(p => p.key).length > 0 && (
                  <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                    {headers.filter(p => p.key).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-0">
            {activeTab === "params" && (
              <KVPList list={queryParams} setList={setQueryParams} onChange={handleKVPChange} onRemove={removeKVP} placeholderKey="Query Param" />
            )}
            {activeTab === "headers" && (
              <KVPList list={headers} setList={setHeaders} onChange={handleKVPChange} onRemove={removeKVP} placeholderKey="Header" />
            )}
            {activeTab === "body" && (
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-4 px-4 py-2 border-b border-border/50 bg-muted/10">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Type:</span>
                    <select
                      value={bodyType}
                      onChange={(e) => setBodyType(e.target.value as any)}
                      className="text-sm bg-transparent border border-border rounded-md px-2 py-1 outline-none text-foreground"
                    >
                      <option value="json">JSON</option>
                      <option value="xml">XML</option>
                      <option value="plain">Text (Plain)</option>
                    </select>
                  </div>
                  <button
                    onClick={handleBeautify}
                    className="text-xs font-semibold px-3 py-1.5 bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors ml-auto"
                  >
                    Beautify
                  </button>
                </div>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={bodyType === "json" ? "{\n  \"key\": \"value\"\n}" : "Enter request body here..."}
                  className="w-full flex-1 min-h-[300px] p-4 font-mono text-sm resize-none bg-transparent outline-none text-blue-600 dark:text-blue-400 placeholder:text-muted-foreground/50"
                  spellCheck={false}
                />
              </div>
            )}
          </div>
        </div>

        {/* Response Panel */}
        <div className="border rounded-xl bg-[#0d1117] shadow-sm flex flex-col overflow-hidden text-gray-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 bg-white/5 px-2 py-2 gap-2">
            <div className="flex items-center gap-1">
              {(["body", "headers"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setResponseTab(tab)}
                  disabled={!response}
                  className={`px-4 py-2 rounded-md text-sm font-semibold capitalize transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    responseTab === tab ? "bg-white/10 text-white shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            
            {response && (
              <div className="flex items-center gap-4 px-2 text-xs font-mono">
                <span className={`font-bold ${statusColor(response.status)}`}>
                  {response.status} {response.statusText}
                </span>
                <span className="text-green-400">{response.time} ms</span>
                <span className="text-gray-400">{response.size}</span>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto relative">
            {!response ? (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500 font-mono">
                Enter URL and click Send to get a response
              </div>
            ) : responseTab === "body" ? (
              <>
                <button
                  onClick={copyToClipboard}
                  className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-md transition-colors text-gray-300 backdrop-blur-sm"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <pre className="p-4 font-mono text-sm overflow-x-auto text-green-400">
                  {response.body}
                </pre>
              </>
            ) : (
              <div className="p-4 font-mono text-sm">
                {Object.keys(response.headers).length === 0 ? (
                  <div className="text-gray-500">No headers received</div>
                ) : (
                  Object.entries(response.headers).map(([key, value]) => (
                    <div key={key} className="flex gap-4 py-1 border-b border-white/5 last:border-0">
                      <span className="text-blue-400 font-semibold min-w-[200px] shrink-0">{key}:</span>
                      <span className="text-green-300 break-all">{value}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function KVPList({ 
  list, 
  setList, 
  onChange, 
  onRemove,
  placeholderKey
}: { 
  list: KeyValuePair[]
  setList: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
  onChange: any
  onRemove: any
  placeholderKey: string
}) {
  return (
    <div className="flex flex-col">
      {list.map((item, index) => (
        <div key={index} className="flex items-center group border-b border-border/50 last:border-0">
          <div className="px-3 shrink-0">
            <input
              type="checkbox"
              checked={item.active}
              onChange={(e) => onChange(list, setList, index, "active", e.target.checked)}
              className="w-4 h-4 rounded border-muted-foreground accent-primary"
            />
          </div>
          <div className="flex-1 grid grid-cols-2 divide-x">
            <input
              type="text"
              value={item.key}
              onChange={(e) => onChange(list, setList, index, "key", e.target.value)}
              placeholder={placeholderKey}
              className="px-4 py-3 bg-transparent outline-none text-sm font-mono placeholder:text-muted-foreground/50"
            />
            <input
              type="text"
              value={item.value}
              onChange={(e) => onChange(list, setList, index, "value", e.target.value)}
              placeholder="Value"
              className="px-4 py-3 bg-transparent outline-none text-sm font-mono placeholder:text-muted-foreground/50"
            />
          </div>
          <button
            onClick={() => onRemove(list, setList, index)}
            className="px-4 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
