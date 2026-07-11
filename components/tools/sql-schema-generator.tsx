"use client"

import { useState } from "react"
import { Copy, Trash2, Download, Braces } from "lucide-react"
import { toast } from "sonner"

function generateSqlSchema(jsonStr: string, rootTableName: string = "generated_table"): string {
  const parsed = JSON.parse(jsonStr)
  let tables = new Map<string, string[]>()
  
  const toSnakeCase = (str: string) => {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`).replace(/^_/, "")
  }

  const addColumn = (table: string, columnStr: string) => {
    if (!tables.has(table)) {
      tables.set(table, [])
    }
    if (!tables.get(table)!.includes(columnStr)) {
        tables.get(table)!.push(columnStr)
    }
  }

  const parseObject = (obj: any, currentTable: string) => {
    if (typeof obj !== "object" || obj === null) return
    
    if (!tables.has(currentTable)) {
      tables.set(currentTable, [])
    }

    for (const key in obj) {
      const val = obj[key]
      const sqlCol = toSnakeCase(key)
      
      if (val === null) {
        addColumn(currentTable, `  ${sqlCol} VARCHAR(255)`)
      } else if (typeof val === "string") {
        if (!isNaN(Date.parse(val)) && val.includes("-")) {
          addColumn(currentTable, `  ${sqlCol} TIMESTAMP`)
        } else {
          if (val.length > 255) {
             addColumn(currentTable, `  ${sqlCol} TEXT`)
          } else {
             addColumn(currentTable, `  ${sqlCol} VARCHAR(255)`)
          }
        }
      } else if (typeof val === "number") {
        const type = Number.isInteger(val) ? "INT" : "FLOAT"
        addColumn(currentTable, `  ${sqlCol} ${type}`)
      } else if (typeof val === "boolean") {
        addColumn(currentTable, `  ${sqlCol} BOOLEAN`)
      } else if (Array.isArray(val)) {
        if (val.length > 0) {
          if (typeof val[0] === "object" && val[0] !== null) {
            let relatedTable = toSnakeCase(key)
            if (relatedTable.endsWith('s')) relatedTable = relatedTable.slice(0, -1)
            if (relatedTable === currentTable) relatedTable = relatedTable + "_child"
            
            addColumn(relatedTable, `  ${currentTable}_id INT`)
            parseObject(val[0], relatedTable)
          } else {
             addColumn(currentTable, `  ${sqlCol} JSON`)
          }
        } else {
          addColumn(currentTable, `  ${sqlCol} JSON`)
        }
      } else if (typeof val === "object") {
        let relatedTable = toSnakeCase(key)
        if (relatedTable === currentTable) relatedTable = relatedTable + "_child"
        
        addColumn(currentTable, `  ${relatedTable}_id INT`)
        parseObject(val, relatedTable)
      }
    }
  }

  if (Array.isArray(parsed)) {
    if (parsed.length > 0) {
      parseObject(parsed[0], rootTableName)
    }
  } else {
    parseObject(parsed, rootTableName)
  }

  let finalCode = ""
  
  tables.forEach((columns, tableName) => {
    const allCols = [`  id INT AUTO_INCREMENT PRIMARY KEY`, ...columns, `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`]
    finalCode += `CREATE TABLE ${tableName} (\n${allCols.join(",\n")}\n);\n\n`
  })

  return finalCode.trim()
}

export function SqlSchemaGenerator() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to generate SQL schema.")
      return
    }
    try {
      const schemaCode = generateSqlSchema(input)
      setOutput(schemaCode)
      setError(null)
    } catch (err: any) {
      setError(`Invalid JSON: ${err.message}`)
      setOutput("")
    }
  }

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

  const handleDownload = () => {
    if (!output) return
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([output], { type: "text/plain" }))
    a.download = "schema.sql"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleGenerate} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Generate SQL Schema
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
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">SQL Schema</div>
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
