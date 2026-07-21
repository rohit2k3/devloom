"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, X } from "lucide-react"
import Link from "next/link"
import * as LucideIcons from "lucide-react"

import { Tool, categories, ToolCategory } from "@/data/tools"

interface ToolsFeedProps {
  initialTools: Tool[]
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = (LucideIcons as any)[tool.icon] || LucideIcons.Wrench

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group block rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2.5 rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="h-5 w-5" />
        </div>
        {tool.popular && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
            Popular
          </span>
        )}
      </div>
      <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">
        {tool.name}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
        {tool.description}
      </p>
      <span className="text-xs px-2 py-0.5 rounded-full border border-border text-muted-foreground">
        {tool.category}
      </span>
    </Link>
  )
}

export function ToolsFeed({ initialTools }: ToolsFeedProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">("All")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const q = params.get("q")
    if (q) {
      setSearchQuery(q)
    }
  }, [])

  const filteredTools = useMemo(() => {
    return initialTools.filter((tool) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)

      const matchesCategory = activeCategory === "All" || tool.category === activeCategory

      return matchesSearch && matchesCategory
    })
  }, [initialTools, searchQuery, activeCategory])

  return (
    <div className="space-y-8">
      {/* Search */}
      <div className="flex flex-col gap-4">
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
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          <button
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
