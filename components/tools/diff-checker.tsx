"use client"

import { useState } from "react"
import { DiffEditor } from "@monaco-editor/react"
import { useTheme } from "next-themes"
import { Trash2 } from "lucide-react"

export function DiffChecker({ defaultLanguage = "plaintext" }: { defaultLanguage?: string }) {
  const [left, setLeft] = useState("")
  const [right, setRight] = useState("")
  const [language, setLanguage] = useState(defaultLanguage)
  const { theme, systemTheme } = useTheme()

  const currentTheme = theme === "system" ? systemTheme : theme
  const editorTheme = currentTheme === "dark" ? "vs-dark" : "light"

  return (
    <div className="flex flex-col h-[700px]">
      <div className="flex flex-wrap items-center justify-between p-4 border-b bg-muted/40">
        <div className="flex items-center gap-3">
          <label htmlFor="language-select" className="text-sm font-medium text-muted-foreground">
            Language:
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="json">JSON</option>
            <option value="sql">SQL</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="plaintext">Plain Text</option>
          </select>
        </div>

        <button 
          onClick={() => { setLeft(""); setRight("") }} 
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Clear All
        </button>
      </div>

      <div className="flex-1 w-full bg-background relative overflow-hidden">
        {/* We use position absolute to ensure the Monaco editor doesn't break flex layouts */}
        <div className="absolute inset-0">
          <DiffEditor
            theme={editorTheme}
            language={language}
            original={left}
            modified={right}
            onMount={(editor) => {
              const originalModel = editor.getOriginalEditor().getModel();
              const modifiedModel = editor.getModifiedEditor().getModel();
              
              if (originalModel) {
                originalModel.onDidChangeContent(() => {
                  setLeft(editor.getOriginalEditor().getValue());
                });
              }
              if (modifiedModel) {
                modifiedModel.onDidChangeContent(() => {
                  setRight(editor.getModifiedEditor().getValue());
                });
              }
            }}
            options={{
              renderSideBySide: true,
              minimap: { enabled: false },
              originalEditable: true,
              scrollBeyondLastLine: false,
              wordWrap: "on",
              padding: { top: 16, bottom: 16 },
              fontFamily: "var(--font-geist-mono), monospace",
            }}
          />
        </div>
      </div>
    </div>
  )
}
