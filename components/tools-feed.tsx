"use client"

import { useState, useMemo } from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ToolCard } from "@/components/ui/tool-card"
import { Tool, categories, ToolCategory } from "@/data/tools"

interface ToolsFeedProps {
  initialTools: Tool[]
}

export function ToolsFeed({ initialTools }: ToolsFeedProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">("All")

  const filteredTools = useMemo(() => {
    return initialTools.filter((tool) => {
      const matchesSearch = 
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.category.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory = activeCategory === "All" || tool.category === activeCategory

      return matchesSearch && matchesCategory
    })
  }, [initialTools, searchQuery, activeCategory])

  return (
    <div className="space-y-8">
      {/* Search and Filter Section */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search tools by name, description, or category..."
            className="pl-10 h-12 text-base md:w-[500px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={activeCategory === "All" ? "default" : "secondary"}
            className="cursor-pointer hover:bg-primary/90 text-sm py-1 px-3"
            onClick={() => setActiveCategory("All")}
          >
            All
          </Badge>
          {categories.map((category) => (
            <Badge
              key={category}
              variant={activeCategory === category ? "default" : "secondary"}
              className="cursor-pointer hover:bg-primary/90 text-sm py-1 px-3"
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>

      {/* Results Section */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTools.map((tool, index) => (
            <ToolCard key={tool.slug} tool={tool} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed">
          <h3 className="text-xl font-semibold mb-2">No tools found</h3>
          <p className="text-muted-foreground">Try adjusting your search or category filter.</p>
        </div>
      )}
    </div>
  )
}
