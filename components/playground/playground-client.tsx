"use client"

import { useState, useRef, useEffect } from "react"
import {
  Play, RotateCcw, Copy, Terminal,
  Clock, CheckCircle2, XCircle, Loader2, Camera, ChevronDown, Search, X
} from "lucide-react"
import { toast } from "sonner"
import { toPng } from "html-to-image"
import { useTheme } from "next-themes"
import Editor from "@monaco-editor/react"
import { Language, LANGUAGES } from "@/data/languages"

// ─── Piston API (via internal Next.js proxy) ──────────────────────────────────

interface ExecutionResult {
  stdout: string
  stderr: string
  exitCode: number
  time: number
}

async function executeCode(language: Language, code: string, stdin: string): Promise<ExecutionResult> {
  const start = Date.now()

  const res = await fetch("/api/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language: language.pistonLanguage,
      version: language.pistonVersion,
      files: [{ name: `main.${language.extension}`, content: code }],
      stdin: stdin || "",
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? `Request failed: ${res.status}`)
  }

  const data = await res.json()
  const elapsed = Date.now() - start

  return {
    stdout: data.stdout ?? "",
    stderr: data.stderr ?? "",
    exitCode: data.exitCode ?? -1,
    time: elapsed,
  }
}

// ─── Piston API (via internal Next.js proxy) ──────────────────────────────────

export default function PlaygroundClient() {
  const [selectedLang, setSelectedLang] = useState<Language>(LANGUAGES[0])
  const [code, setCode] = useState<string>(LANGUAGES[0].defaultCode)
  const [stdin, setStdin] = useState("")
  const [result, setResult] = useState<ExecutionResult | null>(null)
  const [running, setRunning] = useState(false)
  const [showStdin, setShowStdin] = useState(false)
  const [activeTab, setActiveTab] = useState<"output" | "error">("output")
  const { resolvedTheme } = useTheme()

  const editorRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLanguages = LANGUAGES.filter((l) => l.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const categories = Array.from(new Set(LANGUAGES.map((l) => l.category)));

  const handleLanguageChange = (lang: Language) => {
    setSelectedLang(lang)
    setCode(lang.defaultCode)
    setResult(null)
  }

  const handleRun = async () => {
    if (!code.trim() || running) return
    setRunning(true)
    setResult(null)
    try {
      const res = await executeCode(selectedLang, code, stdin)
      setResult(res)
      setActiveTab(res.exitCode === 0 && !res.stderr ? "output" : "error")
    } catch (err: any) {
      setResult({ stdout: "", stderr: err.message, exitCode: -1, time: 0 })
      setActiveTab("error")
    } finally {
      setRunning(false)
    }
  }

  const handleReset = () => { setCode(selectedLang.defaultCode); setResult(null) }

  const handleCopyCode = async () => {
    try { await navigator.clipboard.writeText(code); toast.success("Code copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const handleSnapshot = async (ref: React.RefObject<HTMLDivElement | null>, name: string) => {
    if (!ref.current) return;
    try {
      const bgColor = resolvedTheme === "dark" ? "#0d1117" : "#ffffff";
      const dataUrl = await toPng(ref.current, { cacheBust: true, backgroundColor: bgColor });
      const link = document.createElement("a");
      link.download = `${name}-${selectedLang.name.toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      toast.success(`${name} snapshot saved!`);
    } catch (err) {
      toast.error("Failed to save snapshot.");
    }
  };

  const isSuccess = result && result.exitCode === 0

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault()
        handleRun()
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown)
    return () => window.removeEventListener("keydown", handleGlobalKeyDown)
  }, [code, selectedLang, stdin, running])

  return (
    <div className="flex flex-col h-full min-h-0 bg-background text-foreground">

      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between gap-3 p-3 lg:p-4 border-b bg-card shrink-0 z-10 shadow-sm">

        {/* Custom Language Modal Trigger */}
        <div>
          <button
            onClick={() => { setIsLangOpen(true); setSearchQuery(""); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-muted/50 transition-colors"
          >
            <selectedLang.icon className="w-4 h-4" style={{ color: selectedLang.color }} />
            <span className="font-medium text-sm">{selectedLang.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground ml-1" />
          </button>
        </div>

        {/* Language Selection Modal */}
        {isLangOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-4xl bg-card border shadow-2xl rounded-2xl overflow-hidden flex flex-col max-h-[85vh]">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-bold text-primary">Choose a Language</h3>
                <button onClick={() => setIsLangOpen(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Modal Search */}
              <div className="p-4 border-b bg-muted/30">
                <div className="relative max-w-xl mx-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search languages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-background border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Modal Content - Categories */}
              <div className="flex-1 overflow-y-auto p-4 space-y-8">
                {categories.map((cat) => {
                  const langs = filteredLanguages.filter((l) => l.category === cat);
                  if (langs.length === 0) return null;
                  return (
                    <div key={cat}>
                      <h4 className="text-sm font-semibold text-primary mb-4 ml-1">{cat}</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {langs.map((lang) => (
                          <button
                            key={lang.id}
                            onClick={() => { handleLanguageChange(lang); setIsLangOpen(false); }}
                            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border transition-all ${selectedLang.id === lang.id
                                ? "bg-primary/5 border-primary shadow-sm"
                                : "bg-card hover:bg-muted/50 hover:border-border/80 shadow-sm"
                              }`}
                          >
                            <lang.icon className="w-8 h-8 drop-shadow-sm" style={{ color: lang.color }} />
                            <span className="font-semibold text-sm">{lang.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {filteredLanguages.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">No languages found matching "{searchQuery}"</div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowStdin(!showStdin)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${showStdin ? "bg-muted border-border" : "border-transparent hover:bg-muted"}`}
          >
            <Terminal className="h-3.5 w-3.5" />
            Stdin
          </button>
          <button onClick={handleCopyCode} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-transparent hover:bg-muted transition-colors">
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>
          <button onClick={handleReset} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-transparent hover:bg-muted transition-colors">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="flex items-center gap-2 px-6 py-2 rounded-full text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-emerald-500/25 bg-emerald-600 hover:bg-emerald-500 text-white ml-2"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
            {running ? "Running..." : "Run"}
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden bg-background">

        {/* Editor Panel */}
        <div
          ref={editorRef}
          className="flex flex-col flex-1 min-w-0 min-h-0 border-r border-border"
        >
          <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/40 shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 mr-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">main.{selectedLang.extension}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">{code.split("\n").length} lines</span>
              <button onClick={() => handleSnapshot(editorRef, "code")} className="text-muted-foreground hover:text-foreground transition-colors" title="Snapshot Code">
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showStdin && (
            <div className="border-b bg-muted/10 shrink-0">
              <div className="px-4 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b">Standard Input (stdin)</div>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter program input here..."
                rows={3}
                className="w-full resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
              />
            </div>
          )}

          <div className="flex-1 relative bg-background min-h-[300px]">
            <Editor
              height="100%"
              language={
                selectedLang.pistonLanguage === "bash" ? "shell" :
                  selectedLang.pistonLanguage === "rscript" ? "r" :
                    selectedLang.pistonLanguage
              }
              theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                padding: { top: 16 },
                scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
              }}
            />
          </div>
        </div>

        {/* Output Panel */}
        <div
          ref={outputRef}
          className="flex flex-col w-full lg:w-[45%] shrink-0 min-h-[300px] lg:min-h-0"
        >
          <div className="flex items-center gap-1 p-2 border-b border-border shrink-0 bg-muted/40">
            <div className="flex gap-1.5 px-3">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <button
              onClick={() => setActiveTab("output")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === "output" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Output
              {result?.stdout && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            </button>
            <button
              onClick={() => setActiveTab("error")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === "error" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <XCircle className="h-3.5 w-3.5" />
              Errors
              {result?.stderr && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>

            <div className="ml-auto flex items-center gap-3 pr-2">
              <button onClick={() => handleSnapshot(outputRef, "output")} className="text-muted-foreground hover:text-foreground transition-colors mr-2" title="Snapshot Output">
                <Camera className="w-4 h-4" />
              </button>
              {result && (
                <>
                  {isSuccess ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {result.time}ms
                  </span>
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${isSuccess ? "bg-emerald-900/40 text-emerald-600 dark:text-emerald-400" : "bg-red-900/40 text-red-600 dark:text-red-400"}`}>
                    exit {result.exitCode}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-sm leading-relaxed bg-background">
            {!result && !running && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-foreground/5 flex items-center justify-center">
                  <Play className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="text-muted-foreground text-sm">
                  <p className="font-medium">Press Run to execute</p>
                  <p className="text-xs mt-1 opacity-60">Or use <kbd className="px-1.5 py-0.5 rounded bg-foreground/10 text-xs">Ctrl+Enter</kbd></p>
                </div>
              </div>
            )}

            {running && (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
                <p className="text-muted-foreground text-sm">Running {selectedLang.name} code...</p>
              </div>
            )}

            {result && !running && (
              <div>
                {activeTab === "output" && (
                  <pre className="whitespace-pre-wrap text-foreground">
                    {result.stdout || <span className="text-muted-foreground italic">No output</span>}
                  </pre>
                )}
                {activeTab === "error" && (
                  <pre className={`whitespace-pre-wrap ${result.stderr ? "text-red-600 dark:text-red-400" : "text-muted-foreground italic"}`}>
                    {result.stderr || "No errors"}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
