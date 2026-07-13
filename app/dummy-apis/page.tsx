import { Metadata } from "next"
import { Database, ShoppingCart, Users, ArrowRight } from "lucide-react"
import Link from "next/link"

export const metadata: Metadata = {
  alternates: { canonical: "/dummy-apis" },
  title: "Free Dummy APIs for Testing and Prototyping | DevLoom",
  description: "Free REST APIs with mock data for testing and prototyping your frontend applications. Includes E-Commerce, users, and more. No auth required.",
  keywords: ["dummy api", "fake rest api", "mock api", "free json api", "api testing", "e-commerce api", "mock data", "prototype api"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Free Dummy APIs for Testing and Prototyping | DevLoom" }],
    url: "https://devloom.xyz/dummy-apis",
    title: "Free Dummy APIs for Testing and Prototyping | DevLoom",
    description: "Free REST APIs with mock data for testing and prototyping your frontend applications.",
  }
}

const CATEGORIES = [
  {
    title: "E-Commerce",
    slug: "e-commerce-dummy-api",
    description: "Mock data for online stores including products, categories, users, carts, and orders.",
    icon: ShoppingCart,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    endpointCount: 17,
  },
  {
    title: "Blog / Social (Coming Soon)",
    slug: "#",
    description: "Mock posts, comments, likes, and social profiles for social media apps.",
    icon: Users,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    endpointCount: 0,
  }
]

export default function DummyApisListingPage() {
  return (
    <div className="flex flex-col flex-1 bg-background">
      <section className="py-16 px-4 md:px-8 border-b bg-muted/20">
        <div className="container max-w-5xl mx-auto space-y-4 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary border border-primary/20 bg-primary/5 px-3 py-1 rounded-full">
            <Database className="h-3.5 w-3.5" />
            Mock Data
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Dummy APIs</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Free, fast, and reliable mock REST APIs for testing and prototyping your frontend applications. Built directly into DevLoom.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 md:px-8">
        <div className="container max-w-5xl mx-auto space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CATEGORIES.map((cat, i) => (
              <Link 
                key={i}
                href={cat.slug !== "#" ? `/dummy-apis/${cat.slug}` : "#"}
                className={`group flex flex-col p-6 border rounded-2xl bg-card shadow-sm transition-all ${
                  cat.slug !== "#" ? "hover:border-primary/50 hover:shadow-md cursor-pointer" : "opacity-70 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${cat.bg} ${cat.color}`}>
                    <cat.icon className="w-6 h-6" />
                  </div>
                  {cat.endpointCount > 0 && (
                    <span className="text-xs font-bold px-2 py-1 bg-muted rounded-full">
                      {cat.endpointCount} Endpoints
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{cat.title} API</h2>
                <p className="text-muted-foreground text-sm mb-6 flex-1">
                  {cat.description}
                </p>
                <div className="flex items-center text-sm font-semibold text-primary">
                  {cat.slug !== "#" ? (
                    <>
                      Explore API <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                    </>
                  ) : (
                    <span className="text-muted-foreground">In Development</span>
                  )}
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>
    </div>
  )
}
