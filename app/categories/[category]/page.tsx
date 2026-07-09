import { notFound } from "next/navigation"
import { Metadata } from "next"

import { tools, categories, ToolCategory } from "@/data/tools"
import { ToolCard } from "@/components/ui/tool-card"

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: rawCategory } = await params
  const decodedCategory = decodeURIComponent(rawCategory)
  
  const isValidCategory = categories.some(
    c => c.toLowerCase() === decodedCategory.toLowerCase()
  )

  if (!isValidCategory) {
    return { title: "Category Not Found" }
  }

  // Capitalize properly based on actual category name
  const actualCategory = categories.find(
    c => c.toLowerCase() === decodedCategory.toLowerCase()
  )

  return {
    title: `${actualCategory} - Developer Tools Directory`,
    description: `Free online ${actualCategory?.toLowerCase()} for developers.`,
  }
}

export function generateStaticParams() {
  return categories.map((category) => ({
    category: category.toLowerCase(),
  }))
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: rawCategory } = await params
  const decodedCategory = decodeURIComponent(rawCategory)

  const actualCategory = categories.find(
    c => c.toLowerCase() === decodedCategory.toLowerCase()
  )

  if (!actualCategory) {
    notFound()
  }

  const categoryTools = tools.filter((tool) => tool.category === actualCategory)

  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-7xl mx-auto space-y-12">
        <div className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{actualCategory}</h1>
          <p className="text-xl text-muted-foreground">
            Explore our collection of free {actualCategory.toLowerCase()} to boost your productivity.
          </p>
        </div>

        {categoryTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categoryTools.map((tool, index) => (
              <ToolCard key={tool.slug} tool={tool} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-semibold mb-2">No tools found</h3>
            <p className="text-muted-foreground">We haven't added any tools to this category yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
