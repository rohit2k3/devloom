"use client"

import { useEffect, useMemo, useState } from "react"

import type { Tool } from "@/data/tools"
import { HomeHero } from "@/components/home-hero"
import { ToolsFeed } from "@/components/tools-feed"

export function HomeDirectory({ initialTools }: { initialTools: Tool[] }) {
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const q = params.get("q")
    if (q) {
      queueMicrotask(() => setSearchQuery(q))
    }
  }, [])

  const topMatch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return undefined
    return (
      initialTools.find((t) => t.name.toLowerCase().startsWith(q)) ??
      initialTools.find(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.keyword?.some((k) => k.toLowerCase().includes(q)) ?? false)
      )
    )
  }, [initialTools, searchQuery])

  return (
    <>
      <HomeHero
        toolCount={initialTools.length}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        topMatch={topMatch}
      />

      <section id="tools-directory" className="py-12 px-4 md:px-8 flex-1">
        <div className="container max-w-7xl mx-auto">
          <ToolsFeed
            initialTools={initialTools}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            hideSearchInput
          />
        </div>
      </section>
    </>
  )
}
