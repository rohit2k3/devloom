"use client"

import { useState } from "react"
import { Database, Play, ChevronDown, ChevronRight, Loader2 } from "lucide-react"

const APIS = [
  {
    category: "E-Commerce",
    description: "Mock data for online stores including products, categories, and users.",
    endpoints: [
      {
        name: "Login User",
        method: "POST",
        path: "/api/dummy/ecommerce/auth/login",
        description: "Mock login endpoint. Accepts any valid username from the users list and any password. Returns a mock token.",
        body: { username: "johndoe", password: "password123" }
      },
      {
        name: "Get all products",
        method: "GET",
        path: "/api/dummy/ecommerce/products",
        description: "Fetch a list of all products. Supports pagination via ?limit=10&skip=0 and filtering via ?category=smartphones",
      },
      {
        name: "Get a single product",
        method: "GET",
        path: "/api/dummy/ecommerce/products/1",
        description: "Fetch details of a single product by its ID.",
      },
      {
        name: "Get all categories",
        method: "GET",
        path: "/api/dummy/ecommerce/categories",
        description: "Fetch a list of all available product categories.",
      },
      {
        name: "Get users",
        method: "GET",
        path: "/api/dummy/ecommerce/users",
        description: "Fetch a paginated list of mock users for your e-commerce store.",
      },
      {
        name: "Get carts",
        method: "GET",
        path: "/api/dummy/ecommerce/carts",
        description: "Fetch mock shopping carts. Can filter by user via ?userId=1.",
      },
    ]
  }
]

export default function DummyApisPage() {
  const [openCategory, setOpenCategory] = useState<string | null>("E-Commerce")
  const [responses, setResponses] = useState<Record<string, { data: string; loading: boolean }>>({})

  const toggleCategory = (category: string) => {
    setOpenCategory(openCategory === category ? null : category)
  }

  const testApi = async (endpoint: any) => {
    setResponses((prev) => ({ ...prev, [endpoint.path]: { data: "", loading: true } }))
    
    try {
      const res = await fetch(endpoint.path, {
        method: endpoint.method,
        headers: endpoint.method !== 'GET' ? { 'Content-Type': 'application/json' } : undefined,
        body: endpoint.body ? JSON.stringify(endpoint.body) : undefined,
      })
      const data = await res.json()
      setResponses((prev) => ({ 
        ...prev, 
        [endpoint.path]: { data: JSON.stringify(data, null, 2), loading: false } 
      }))
    } catch (error) {
      setResponses((prev) => ({ 
        ...prev, 
        [endpoint.path]: { data: JSON.stringify({ error: "Failed to fetch data." }, null, 2), loading: false } 
      }))
    }
  }

  return (
    <div className="flex flex-col flex-1 bg-background">
      <section className="py-16 px-4 md:px-8 border-b bg-muted/20">
        <div className="container max-w-5xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary border border-primary/20 bg-primary/5 px-3 py-1 rounded-full">
            <Database className="h-3.5 w-3.5" />
            Mock Data
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Dummy APIs</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Free, fast, and reliable mock REST APIs for testing and prototyping your frontend applications. Built directly into DevLoom.
          </p>
        </div>
      </section>

      <section className="py-12 px-4 md:px-8">
        <div className="container max-w-5xl mx-auto space-y-12">
          
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <p>
              Use these endpoints to test your HTTP requests, populate your UI components with realistic data, and prototype without needing a real backend. All endpoints return standard JSON and support CORS so they can be accessed from any frontend app.
            </p>
            <p>
              <strong>Base URL:</strong> <code>https://devloom.xyz</code> (or <code>http://localhost:3000</code> for local dev)
            </p>
          </div>

          <div className="space-y-6">
            {APIS.map((section) => (
              <div key={section.category} className="border rounded-2xl overflow-hidden bg-card shadow-sm">
                <button
                  onClick={() => toggleCategory(section.category)}
                  className="w-full flex items-center justify-between p-6 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      {section.category} API
                    </h2>
                    <p className="text-muted-foreground mt-1 text-sm">{section.description}</p>
                  </div>
                  <div className="p-2 rounded-full bg-background border shadow-sm">
                    {openCategory === section.category ? (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {openCategory === section.category && (
                  <div className="p-6 border-t border-border/50 grid gap-8">
                    {section.endpoints.map((endpoint, i) => {
                      const resState = responses[endpoint.path]
                      return (
                        <div key={i} className="border border-border/60 rounded-xl overflow-hidden bg-background shadow-sm">
                          {/* Endpoint Info */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between p-5 gap-4 border-b bg-muted/20">
                            <div>
                              <h3 className="font-bold text-lg">{endpoint.name}</h3>
                              <p className="text-sm text-muted-foreground mt-1">{endpoint.description}</p>
                            </div>
                            <button
                              onClick={() => testApi(endpoint)}
                              disabled={resState?.loading}
                              className="inline-flex shrink-0 items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-70"
                            >
                              {resState?.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                              Test API
                            </button>
                          </div>
                          
                          {/* Endpoint URL */}
                          <div className="p-4 bg-muted/10 font-mono text-sm flex items-center gap-3 overflow-x-auto border-b">
                            <span className="px-2 py-1 rounded bg-green-500/20 text-green-700 dark:text-green-400 font-bold text-xs shrink-0">
                              {endpoint.method}
                            </span>
                            <span className="text-foreground shrink-0">{endpoint.path}</span>
                          </div>

                          {/* Request Body */}
                          {endpoint.body && (
                            <div className="p-4 bg-muted/5 border-b border-border/40 font-mono text-sm overflow-x-auto">
                              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Request Body</div>
                              <pre className="text-blue-600 dark:text-blue-400">
                                {JSON.stringify(endpoint.body, null, 2)}
                              </pre>
                            </div>
                          )}

                          {/* Response Window */}
                          {resState && (
                            <div className="relative border-t-0 bg-[#0d1117]">
                              <div className="flex items-center px-4 py-2 border-b border-white/10 bg-white/5">
                                <span className="text-xs font-semibold text-white/70 tracking-widest uppercase">JSON Response</span>
                              </div>
                              <div className="p-4 overflow-x-auto max-h-[400px] overflow-y-auto">
                                {resState.loading ? (
                                  <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-6 h-6 text-white/50 animate-spin" />
                                  </div>
                                ) : (
                                  <pre className="text-sm text-green-400 font-mono">
                                    {resState.data}
                                  </pre>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>
    </div>
  )
}
