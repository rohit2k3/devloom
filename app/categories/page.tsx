import Link from "next/link"
import { categories, tools, getCategorySlug } from "@/data/tools"
import { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wrench } from "lucide-react"

export const metadata: Metadata = {
  alternates: { canonical: "/categories" },
  title: "Developer Tool Categories - Browse All Tools | DevLoom",
  description: "Browse all free developer tools by category. Find utilities for JSON formatting, CSS, HTML, Database schemas, text generation, and more.",
  keywords: ["developer tools categories", "json tools", "css tools", "html tools", "database tools", "utility categories"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Developer Tool Categories - Browse All Tools | DevLoom" }],
    url: "https://devloom.xyz/categories",
    title: "Developer Tool Categories - Browse All Tools | DevLoom",
    description: "Browse all free developer tools by category. Find utilities for JSON formatting, CSS, HTML, Database schemas, text generation, and more.",
    // url: "https://devloom.xyz/categories",
  }
}

export default function CategoriesIndexPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-7xl mx-auto space-y-12">
        <div className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Categories</h1>
          <h2 className="text-xl text-muted-foreground font-normal">
            Browse our comprehensive collection of developer tools by category.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const toolCount = tools.filter(t => t.category === category).length
            
            return (
              <Link 
                key={category} 
                href={`/categories/${getCategorySlug(category)}`}
                className="block outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl h-full"
              >
                <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 group">
                  <CardHeader>
                    <div className="p-2.5 w-max rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {toolCount} {toolCount === 1 ? 'tool' : 'tools'} available
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
