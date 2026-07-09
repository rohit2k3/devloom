"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

type CaseType = 'lower' | 'upper' | 'camel' | 'pascal' | 'snake' | 'kebab' | 'title'

export function CaseConverter() {
  const [input, setInput] = useState("")

  const toCamelCase = (str: string) => {
    return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
      return index === 0 ? word.toLowerCase() : word.toUpperCase()
    }).replace(/\s+/g, '')
  }

  const toPascalCase = (str: string) => {
    return str.replace(/(?:^\w|[A-Z]|\b\w)/g, word => word.toUpperCase()).replace(/\s+/g, '')
  }

  const toTitleCase = (str: string) => {
    return str.toLowerCase().replace(/\b\w/g, s => s.toUpperCase())
  }

  const convertCase = (type: CaseType) => {
    if (!input) return

    let converted = input
    switch (type) {
      case 'lower': converted = input.toLowerCase(); break;
      case 'upper': converted = input.toUpperCase(); break;
      case 'snake': converted = input.toLowerCase().replace(/\s+/g, '_'); break;
      case 'kebab': converted = input.toLowerCase().replace(/\s+/g, '-'); break;
      case 'camel': converted = toCamelCase(input); break;
      case 'pascal': converted = toPascalCase(input); break;
      case 'title': converted = toTitleCase(input); break;
    }
    
    setInput(converted)
  }

  const handleCopy = async () => {
    if (!input) return
    await navigator.clipboard.writeText(input)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      <div className="flex flex-wrap items-center gap-2 p-4 border-b bg-muted/40">
        <Button variant="secondary" size="sm" onClick={() => convertCase('lower')}>lowercase</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('upper')}>UPPERCASE</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('title')}>Title Case</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('camel')}>camelCase</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('pascal')}>PascalCase</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('snake')}>snake_case</Button>
        <Button variant="secondary" size="sm" onClick={() => convertCase('kebab')}>kebab-case</Button>
      </div>
      
      <div className="flex items-center justify-between p-2 px-4 border-b">
        <Button variant="ghost" size="sm" onClick={() => setInput("")}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!input}>
          <Copy className="h-4 w-4 mr-2" />
          Copy
        </Button>
      </div>

      <div className="flex-1 flex flex-col bg-muted/10">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste your text here, then use the buttons above to convert the case..."
          className="flex-1 rounded-none border-0 focus-visible:ring-0 resize-none p-6 text-base"
        />
      </div>
    </div>
  )
}
