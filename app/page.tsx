import { tools } from "@/data/tools"
import { ToolsFeed } from "@/components/tools-feed"
import { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "DevLoom - Comprehensive Free Developer Tools Directory",
  description: "A comprehensive collection of free online tools for developers. Utilities for JSON, HTML, CSS, SQL, text manipulation, code generation, and more.",
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "DevLoom - Comprehensive Free Developer Tools Directory" }],
    url: "https://devloom.xyz/",
    title: "DevLoom - Comprehensive Free Developer Tools Directory",
    description: "A comprehensive collection of free online tools for developers. Utilities for JSON, HTML, CSS, SQL, text manipulation, code generation, and more.",
  }
}

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="bg-muted/50 border-b py-20 px-4 md:px-8">
        <div className="container max-w-7xl mx-auto flex flex-col items-center text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-primary">
            Free Developer Tools
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Fast, simple, and powerful online tools for developers. No login required.
          </p>
          <div className="flex items-center gap-4 pt-4">
            <span className="font-medium text-sm text-muted-foreground">
              {tools.length} Tools Available
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="font-medium text-sm text-muted-foreground">
              100% Free Forever
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4 md:px-8 flex-1">
        <div className="container max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center sr-only">Our Tools Directory</h2>
          <ToolsFeed initialTools={tools} />
        </div>
      </section>
    </div>
  )
}
