"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ChevronRight } from "lucide-react"
import * as LucideIcons from "lucide-react"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tool } from "@/data/tools"

interface ToolCardProps {
  tool: Tool
  index?: number
}

export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  // Dynamically get the icon from lucide-react
  const Icon = (LucideIcons as any)[tool.icon] || LucideIcons.Wrench

  return (
    <div className="h-full">
      <Link href={`/tools/${tool.slug}`} className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl">
        <Card className="h-full flex flex-col transition-all hover:shadow-md hover:border-primary/50 group">
          <CardHeader>
            <div className="flex items-start justify-between mb-2">
              <div className="p-2.5 rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              {tool.popular && (
                <Badge variant="secondary" className="font-normal text-xs">
                  Popular
                </Badge>
              )}
            </div>
            <CardTitle className="text-xl group-hover:text-primary transition-colors">{tool.name}</CardTitle>
            <CardDescription className="line-clamp-2 mt-1.5 h-10">{tool.description}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto">
            <Badge variant="outline" className="text-xs text-muted-foreground font-normal">
              {tool.category}
            </Badge>
          </CardContent>
          <CardFooter className="pt-0 border-t mt-4">
            <div className="flex w-full items-center justify-between mt-4 text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
              <span>Use Tool</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </CardFooter>
        </Card>
      </Link>
    </div>
  )
}
