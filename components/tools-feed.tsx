"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, X } from "lucide-react"

import { Tool, categories, ToolCategory } from "@/data/tools"
import { ToolCard } from "@/components/ui/tool-card"

interface ToolsFeedProps {
  initialTools: Tool[]
  searchQuery?: string
  onSearchQueryChange?: (query: string) => void
  hideSearchInput?: boolean
}

export function ToolsFeed({
  initialTools,
  searchQuery: controlledQuery,
  onSearchQueryChange,
  hideSearchInput = false,
}: ToolsFeedProps) {
  const [internalQuery, setInternalQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">("All")

  const isControlled = controlledQuery !== undefined
  const searchQuery = isControlled ? controlledQuery : internalQuery
  const setSearchQuery = (next: string) => {
    if (onSearchQueryChange) {
      onSearchQueryChange(next)
    }
    if (!isControlled) {
      setInternalQuery(next)
    }
  }

  useEffect(() => {
    if (isControlled) return
    const params = new URLSearchParams(window.location.search)
    const q = params.get("q")
    if (q) {
      setInternalQuery(q)
    }
  }, [isControlled])

  const filteredTools = useMemo(() => {
    return initialTools.filter((tool) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        (tool.keyword?.some((k) => k.toLowerCase().includes(q)) ?? false)

      const matchesCategory = activeCategory === "All" || tool.category === activeCategory

      return matchesSearch && matchesCategory
    })
  }, [initialTools, searchQuery, activeCategory])

  return (
    <div className="space-y-8">
      {/* Search & Category Filters */}
      <div className="flex flex-col gap-4">
        {!hideSearchInput && (
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search tools by name, description, or category..."
              className="w-full pl-10 pr-10 h-12 text-base rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
              activeCategory === "All"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary text-secondary-foreground border-transparent hover:border-primary/50"
            }`}
          >
            All ({initialTools.length})
          </button>
          {categories.map((category) => {
            const count = initialTools.filter(t => t.category === category).length
            return (
              <button
                type="button"
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                  activeCategory === category
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-secondary-foreground border-transparent hover:border-primary/50"
                }`}
              >
                {category} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        {filteredTools.length === initialTools.length
          ? `Showing all ${initialTools.length} tools`
          : `Showing ${filteredTools.length} of ${initialTools.length} tools`}
      </p>

      {/* Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
          <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No tools found</h3>
          <p className="text-muted-foreground">Try a different search term or category.</p>
          <button
            type="button"
            onClick={() => { setSearchQuery(""); setActiveCategory("All") }}
            className="mt-4 text-sm text-primary underline underline-offset-4 hover:no-underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
