"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CornerDownLeft, Search, X } from "lucide-react"

import type { Tool } from "@/data/tools"

interface HomeHeroProps {
  toolCount: number
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  topMatch?: Tool
}

const POPULAR_SHORTCUTS = [
  { name: "JSON Formatter", href: "/tools/json-formatter" },
  { name: "JWT Decoder", href: "/tools/jwt-decoder" },
  { name: "API Tester", href: "/tools/api-tester" },
  { name: "JSON Diff", href: "/tools/json-diff" },
  { name: "UUID Generator", href: "/tools/uuid-generator" },
]

export function HomeHero({
  toolCount,
  searchQuery,
  onSearchQueryChange,
  topMatch,
}: HomeHeroProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) {
        return
      }
      e.preventDefault()
      inputRef.current?.focus()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim() && topMatch) {
      router.push(`/tools/${topMatch.slug}`)
    }
  }

  return (
    <section className="border-b border-border bg-background py-16 sm:py-24 px-4 md:px-8">
      <div className="container max-w-3xl mx-auto flex flex-col items-center text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] font-bold tracking-tight text-foreground leading-[1.08]">
            Browser utilities for everyday engineering
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {toolCount} client-side tools for formatting, encoding, generating, and inspecting data. No account required.
          </p>
        </div>

        {/* Centered Command Search */}
        <form onSubmit={handleSubmit} className="w-full max-w-2xl">
          <div className="relative flex items-center rounded-xl border border-border bg-card shadow-sm transition-all focus-within:border-emerald-600/60 dark:focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-600/15 dark:focus-within:ring-emerald-400/15">
            <Search
              aria-hidden="true"
              className="ml-4 h-5 w-5 shrink-0 text-muted-foreground"
            />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={`Search ${toolCount} tools by name, format, or task...`}
              aria-label="Search developer tools"
              className="h-14 w-full bg-transparent px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />

            <div className="mr-3 flex items-center gap-2 shrink-0">
              {searchQuery ? (
                <>
                  {topMatch && (
                    <button
                      type="submit"
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300 hover:bg-emerald-600/20 dark:hover:bg-emerald-400/20 transition-colors"
                    >
                      <span>Open {topMatch.name}</span>
                      <CornerDownLeft className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onSearchQueryChange("")
                      inputRef.current?.focus()
                    }}
                    aria-label="Clear search"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-muted/60 px-1.5 font-sans text-xs font-medium text-muted-foreground"
                >
                  /
                </kbd>
              )}
            </div>
          </div>
        </form>

        {/* Quick-jump popular tools */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          <span className="text-muted-foreground">Popular:</span>
          {POPULAR_SHORTCUTS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="font-medium text-foreground/80 hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-4 decoration-border hover:decoration-emerald-600 dark:hover:decoration-emerald-400 transition-colors"
            >
              {tool.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
