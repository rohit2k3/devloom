"use client"

import { useState } from "react"
import { Copy, Trash2, Download, Braces } from "lucide-react"
import { toast } from "sonner"

function generatePrismaSchema(jsonStr: string, rootModelName: string = "GeneratedModel"): string {
  const parsed = JSON.parse(jsonStr)
  let models = new Map<string, string[]>()
  
  const toPascalCase = (str: string) => {
    const camel = str.replace(/_([a-z])/g, (g) => g[1].toUpperCase())
    return camel.charAt(0).toUpperCase() + camel.slice(1)
  }

  const addField = (model: string, fieldStr: string) => {
    if (!models.has(model)) {
      models.set(model, [`  id String @id @default(uuid())`])
    }
    // avoid exact duplicates (like if array has multiple similar items or recursive calls somehow overlap)
    if (!models.get(model)!.includes(fieldStr)) {
        models.get(model)!.push(fieldStr)
    }
  }

  const parseObject = (obj: any, currentModel: string) => {
    if (typeof obj !== "object" || obj === null) return
    
    if (!models.has(currentModel)) {
      models.set(currentModel, [`  id String @id @default(uuid())`])
    }

    for (const key in obj) {
      const val = obj[key]
      
      if (val === null) {
        addField(currentModel, `  ${key} String?`)
      } else if (typeof val === "string") {
        if (!isNaN(Date.parse(val)) && val.includes("-")) {
          addField(currentModel, `  ${key} DateTime`)
        } else {
          addField(currentModel, `  ${key} String`)
        }
      } else if (typeof val === "number") {
        const type = Number.isInteger(val) ? "Int" : "Float"
        addField(currentModel, `  ${key} ${type}`)
      } else if (typeof val === "boolean") {
        addField(currentModel, `  ${key} Boolean`)
      } else if (Array.isArray(val)) {
        if (val.length > 0) {
          if (typeof val[0] === "string") {
             addField(currentModel, `  ${key} String[]`)
          } else if (typeof val[0] === "number") {
             addField(currentModel, `  ${key} ${Number.isInteger(val[0]) ? "Int[]" : "Float[]"}`)
          } else if (typeof val[0] === "boolean") {
             addField(currentModel, `  ${key} Boolean[]`)
          } else if (typeof val[0] === "object" && val[0] !== null) {
            let relatedModel = toPascalCase(key)
            if (relatedModel.endsWith('s')) relatedModel = relatedModel.slice(0, -1) // naive singularize
            if (relatedModel === currentModel) relatedModel = relatedModel + "Child"
            
            addField(currentModel, `  ${key} ${relatedModel}[]`)
            const parentField = currentModel.charAt(0).toLowerCase() + currentModel.slice(1)
            addField(relatedModel, `  ${parentField}Id String?`)
            addField(relatedModel, `  ${parentField} ${currentModel}? @relation(fields: [${parentField}Id], references: [id])`)
            parseObject(val[0], relatedModel)
          } else {
             addField(currentModel, `  ${key} Json[]`)
          }
        } else {
          addField(currentModel, `  ${key} Json[]`)
        }
      } else if (typeof val === "object") {
        let relatedModel = toPascalCase(key)
        if (relatedModel === currentModel) relatedModel = relatedModel + "Child"
        
        addField(currentModel, `  ${key}Id String? @unique`)
        addField(currentModel, `  ${key} ${relatedModel}? @relation(fields: [${key}Id], references: [id])`)
        const parentField = currentModel.charAt(0).toLowerCase() + currentModel.slice(1)
        addField(relatedModel, `  ${parentField} ${currentModel}?`)
        parseObject(val, relatedModel)
      }
    }
  }

  if (Array.isArray(parsed)) {
    if (parsed.length > 0) {
      parseObject(parsed[0], rootModelName)
    }
  } else {
    parseObject(parsed, rootModelName)
  }

  let finalCode = `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

`
  
  models.forEach((fields, modelName) => {
    if (!fields.includes(`  createdAt DateTime @default(now())`)) {
      fields.push(`  createdAt DateTime @default(now())`)
      fields.push(`  updatedAt DateTime @updatedAt`)
    }
    finalCode += `model ${modelName} {\n${fields.join("\n")}\n}\n\n`
  })

  return finalCode.trim()
}

export function PrismaSchemaGenerator() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to generate Prisma schema.")
      return
    }
    try {
      const schemaCode = generatePrismaSchema(input)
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
    a.download = "schema.prisma"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleGenerate} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Generate Prisma Schema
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
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Prisma Schema</div>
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
