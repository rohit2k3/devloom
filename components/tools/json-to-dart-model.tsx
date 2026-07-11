"use client"

import { useState } from "react"
import { Copy, Trash2, Download, Braces } from "lucide-react"
import { toast } from "sonner"

function generateDartModel(jsonStr: string, rootClassName: string = "RootModel"): string {
  const parsed = JSON.parse(jsonStr)
  let classes = new Map<string, string>()

  const toCamelCase = (str: string) => {
    return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase())
  }
  
  const toPascalCase = (str: string) => {
    const camel = toCamelCase(str)
    return camel.charAt(0).toUpperCase() + camel.slice(1)
  }

  const parseObject = (obj: any, className: string) => {
    if (typeof obj !== "object" || obj === null) return

    let properties = []
    let constructorParams = []
    let fromJsonMappings = []
    let toJsonMappings = []

    for (const key in obj) {
      const val = obj[key]
      let type = "dynamic"
      let isList = false
      let listType = "dynamic"
      
      const dartName = toCamelCase(key)
      
      if (val === null) {
        type = "dynamic"
      } else if (typeof val === "string") {
        type = "String"
      } else if (typeof val === "number") {
        type = Number.isInteger(val) ? "int" : "double"
      } else if (typeof val === "boolean") {
        type = "bool"
      } else if (Array.isArray(val)) {
        isList = true
        if (val.length > 0) {
          if (typeof val[0] === "string") listType = "String"
          else if (typeof val[0] === "number") listType = Number.isInteger(val[0]) ? "int" : "double"
          else if (typeof val[0] === "boolean") listType = "bool"
          else if (typeof val[0] === "object" && val[0] !== null) {
            listType = toPascalCase(key)
            parseObject(val[0], listType)
          }
        }
        type = `List<${listType}>`
      } else if (typeof val === "object") {
        type = toPascalCase(key)
        parseObject(val, type)
      }

      properties.push(`  ${type}? ${dartName};`)
      constructorParams.push(`    this.${dartName},`)
      
      if (isList && listType !== "String" && listType !== "int" && listType !== "double" && listType !== "bool" && listType !== "dynamic") {
        fromJsonMappings.push(`    if (json['${key}'] != null) {\n      ${dartName} = <${listType}>[];\n      json['${key}'].forEach((v) {\n        ${dartName}!.add(new ${listType}.fromJson(v));\n      });\n    }`)
        toJsonMappings.push(`    if (this.${dartName} != null) {\n      data['${key}'] = this.${dartName}!.map((v) => v.toJson()).toList();\n    }`)
      } else if (type !== "String" && type !== "int" && type !== "double" && type !== "bool" && type !== "dynamic" && !isList) {
        fromJsonMappings.push(`    ${dartName} = json['${key}'] != null ? new ${type}.fromJson(json['${key}']) : null;`)
        toJsonMappings.push(`    if (this.${dartName} != null) {\n      data['${key}'] = this.${dartName}!.toJson();\n    }`)
      } else {
        fromJsonMappings.push(`    ${dartName} = json['${key}'];`)
        toJsonMappings.push(`    data['${key}'] = this.${dartName};`)
      }
    }

    const classString = `class ${className} {
${properties.join("\n")}

  ${className}({
${constructorParams.join("\n")}
  });

  ${className}.fromJson(Map<String, dynamic> json) {
${fromJsonMappings.join("\n")}
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = new Map<String, dynamic>();
${toJsonMappings.join("\n")}
    return data;
  }
}
`
    classes.set(className, classString)
  }

  if (Array.isArray(parsed)) {
    if (parsed.length > 0) {
      parseObject(parsed[0], rootClassName)
    }
  } else {
    parseObject(parsed, rootClassName)
  }

  let finalCode = ""
  classes.forEach((val) => {
    finalCode += val + "\n"
  })

  return finalCode.trim()
}

export function JsonToDartModel() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = () => {
    if (!input.trim()) {
      setError("Please enter some JSON to generate Dart code.")
      return
    }
    try {
      const dartCode = generateDartModel(input)
      setOutput(dartCode)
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
    a.href = URL.createObjectURL(new Blob([output], { type: "text/plain" }))
    a.download = "model.dart"
    a.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/40">
        <div className="flex gap-2">
          <button onClick={handleGenerate} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Generate Dart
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
          <div className="p-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground uppercase tracking-wider">Dart Model</div>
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
