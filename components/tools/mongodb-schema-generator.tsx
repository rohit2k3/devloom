"use client"

import { useState } from "react"
import { Copy, Trash2, Download, Braces } from "lucide-react"
import { toast } from "sonner"

function generateMongooseSchema(jsonStr: string): string {
  const parsed = JSON.parse(jsonStr)
  
  const typeMap = (val: any, depth: number = 0): string => {
    if (val === null) return "mongoose.Schema.Types.Mixed"
    switch (typeof val) {
      case "string":
        if (!isNaN(Date.parse(val)) && val.includes("-")) return "Date"
        return "String"
      case "number": return "Number"
      case "boolean": return "Boolean"
      case "object":
        if (Array.isArray(val)) {
          if (val.length > 0) {
            return `[${typeMap(val[0], depth)}]`
          }
          return "[]"
        }
        return generateSchemaObject(val, depth)
      default:
        return "mongoose.Schema.Types.Mixed"
    }
  }

  const generateSchemaObject = (obj: any, indentLevel: number): string => {
    let indent = " ".repeat(indentLevel * 2)
    let innerIndent = " ".repeat((indentLevel + 1) * 2)
    let schemaStr = "{\n"
    
    for (const key in obj) {
      const val = obj[key]
      schemaStr += `${innerIndent}${key}: ${typeMap(val, indentLevel + 1)},\n`
    }
    schemaStr += `${indent}}`
    return schemaStr
  }

  let schemaDef = ""
  if (Array.isArray(parsed)) {
    if (parsed.length > 0) {
      schemaDef = generateSchemaObject(parsed[0], 0)
    } else {
      schemaDef = "{}"
    }
  } else {
    schemaDef = generateSchemaObject(parsed, 0)
  }

  return `const mongoose = require('mongoose');

const generatedSchema = new mongoose.Schema(${schemaDef}, {
  timestamps: true
});

module.exports = mongoose.model('GeneratedModel', generatedSchema);
`
}

export function MongodbSchemaGenerator() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to generate schema.")
      return
    }
    try {
      const schemaStr = generateMongooseSchema(input)
      setOutput(schemaStr)
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
      setOutput("")
    }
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

  const handleClear = () => { setInput(""); setOutput(""); setError(null) }

  const handleFormatInput = () => {
    if (!input.trim()) return
    try {
      const parsed = JSON.parse(input)
      setInput(JSON.stringify(parsed, null, 2))
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
    }
  }

  const handleDownload = () => {
    if (!output) return
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([output], { type: "text/javascript" }))
    a.download = "schema.js"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleGenerate} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Generate Schema
          </button>
          <button onClick={handleFormatInput} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
            <Braces className="h-4 w-4" /> Format
          </button>
          <button onClick={handleClear} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopy} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
            <Copy className="h-4 w-4" /> Copy
          </button>
          <button onClick={handleDownload} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">
            <Download className="h-4 w-4" /> Download
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
        <div className="flex flex-col border-r">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Input JSON</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your JSON here..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="flex flex-col bg-muted/10">
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Mongoose Schema</div>
          <div className="flex-1 p-4 overflow-auto">
            {error
              ? <div className="text-destructive font-mono text-sm whitespace-pre-wrap">{error}</div>
              : <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
            }
          </div>
        </div>
      </div>
    </div>
  )
}
