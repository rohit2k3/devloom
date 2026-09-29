"use client"

import { useState } from "react"
import { Database, Play, Loader2, ArrowLeft, Copy, Check } from "lucide-react"
import Link from "next/link"

function CopyButton({
  getText,
  label = "Copy",
  title = "Copy to clipboard",
  theme = "light",
  className = "",
}: {
  getText: () => string
  label?: string
  title?: string
  theme?: "light" | "dark"
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const text = getText()
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const baseStyles =
    theme === "dark"
      ? "text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 rounded-md px-2.5 py-1 transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
      : "text-xs font-medium text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted border border-border/50 rounded-md px-2.5 py-1 transition-all flex items-center gap-1.5 active:scale-95 shrink-0"

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={title}
      className={`${baseStyles} ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}

const ECOMMERCE_API = {
  category: "E-Commerce",
  description: "Mock data for online stores including products, categories, users, carts, and orders.",
  subcategories: [
    {
      name: "Auth",
      endpoints: [
        {
          name: "Login User",
          method: "POST",
          path: "/api/dummy/ecommerce/auth/login",
          description: "Mock login endpoint. Accepts username and password.",
          body: { username: "johndoe", password: "password123" }
        }
      ]
    },
    {
      name: "Products",
      endpoints: [
        {
          name: "Get all products",
          method: "GET",
          path: "/api/dummy/ecommerce/products",
          description: "Fetch a list of all products. Supports pagination (?limit=10&skip=0).",
        },
        {
          name: "Get single product",
          method: "GET",
          path: "/api/dummy/ecommerce/products/1",
          description: "Fetch details of a single product by its ID.",
        },
        {
          name: "Add a product",
          method: "POST",
          path: "/api/dummy/ecommerce/products/add",
          description: "Simulate adding a new product.",
          body: { title: "New Smartphone", price: 699, stock: 50, category: "smartphones" }
        },
        {
          name: "Update a product",
          method: "PUT",
          path: "/api/dummy/ecommerce/products/1",
          description: "Simulate updating a product.",
          body: { price: 899, stock: 40 }
        },
        {
          name: "Delete a product",
          method: "DELETE",
          path: "/api/dummy/ecommerce/products/1",
          description: "Simulate deleting a product.",
        },
        {
          name: "Get product categories",
          method: "GET",
          path: "/api/dummy/ecommerce/categories",
          description: "Fetch a list of all available product categories.",
        },
      ]
    },
    {
      name: "Users",
      endpoints: [
        {
          name: "Get all users",
          method: "GET",
          path: "/api/dummy/ecommerce/users",
          description: "Fetch a paginated list of mock users.",
        },
        {
          name: "Get single user",
          method: "GET",
          path: "/api/dummy/ecommerce/users/1",
          description: "Fetch details of a single user by their ID.",
        },
        {
          name: "Add a user",
          method: "POST",
          path: "/api/dummy/ecommerce/users/add",
          description: "Simulate adding a new user.",
          body: { firstName: "Alice", lastName: "Wonderland", email: "alice@example.com" }
        },
        {
          name: "Update a user",
          method: "PUT",
          path: "/api/dummy/ecommerce/users/1",
          description: "Simulate updating a user.",
          body: { lastName: "Smith" }
        },
        {
          name: "Delete a user",
          method: "DELETE",
          path: "/api/dummy/ecommerce/users/1",
          description: "Simulate deleting a user.",
        },
      ]
    },
    {
      name: "Carts",
      endpoints: [
        {
          name: "Get all carts",
          method: "GET",
          path: "/api/dummy/ecommerce/carts",
          description: "Fetch mock shopping carts. Can filter by user via ?userId=1.",
        },
        {
          name: "Get single cart",
          method: "GET",
          path: "/api/dummy/ecommerce/carts/1",
          description: "Fetch a specific cart by ID.",
        },
        {
          name: "Add a cart",
          method: "POST",
          path: "/api/dummy/ecommerce/carts/add",
          description: "Simulate adding a new cart.",
          body: { userId: 3, products: [{ id: 4, quantity: 2 }] }
        },
        {
          name: "Update a cart",
          method: "PUT",
          path: "/api/dummy/ecommerce/carts/1",
          description: "Simulate updating a cart.",
          body: { products: [{ id: 4, quantity: 5 }] }
        },
        {
          name: "Delete a cart",
          method: "DELETE",
          path: "/api/dummy/ecommerce/carts/1",
          description: "Simulate deleting a cart.",
        },
      ]
    },
    {
      name: "Orders",
      endpoints: [
        {
          name: "Get all orders",
          method: "GET",
          path: "/api/dummy/ecommerce/orders",
          description: "Fetch mock orders. Can filter by user via ?userId=1.",
        },
        {
          name: "Get single order",
          method: "GET",
          path: "/api/dummy/ecommerce/orders/101",
          description: "Fetch a specific order by ID.",
        },
        {
          name: "Create an order",
          method: "POST",
          path: "/api/dummy/ecommerce/orders/add",
          description: "Simulate creating a new order.",
          body: { userId: 1, cartId: 1, totalAmount: 2133, shippingAddress: { city: "New York", zipCode: "10001" } }
        },
      ]
    }
  ]
}

export function EcommerceClient() {
  const [responses, setResponses] = useState<Record<string, { data: string; loading: boolean }>>({})

  const testApi = async (endpoint: any) => {
    setResponses((prev) => ({ ...prev, [endpoint.path + endpoint.method]: { data: "", loading: true } }))
    
    try {
      const res = await fetch(endpoint.path, {
        method: endpoint.method,
        headers: endpoint.method !== 'GET' && endpoint.method !== 'DELETE' ? { 'Content-Type': 'application/json' } : undefined,
        body: endpoint.body ? JSON.stringify(endpoint.body) : undefined,
      })
      const data = await res.json()
      setResponses((prev) => ({ 
        ...prev, 
        [endpoint.path + endpoint.method]: { data: JSON.stringify(data, null, 2), loading: false } 
      }))
    } catch (error) {
      setResponses((prev) => ({ 
        ...prev, 
        [endpoint.path + endpoint.method]: { data: JSON.stringify({ error: "Failed to fetch data." }, null, 2), loading: false } 
      }))
    }
  }

  return (
    <div className="flex flex-col flex-1 bg-background">
      <section className="py-8 px-4 md:px-8 border-b bg-muted/20">
        <div className="container max-w-5xl mx-auto space-y-4">
          <Link href="/dummy-apis" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Dummy APIs
          </Link>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary border border-primary/20 bg-primary/5 px-3 py-1 rounded-full">
            <Database className="h-3.5 w-3.5" />
            E-Commerce
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">E-Commerce APIs</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            {ECOMMERCE_API.description}
          </p>
        </div>
      </section>

      <section className="py-12 px-4 md:px-8">
        <div className="container max-w-5xl mx-auto">
          
          <div className="grid gap-12">
            {ECOMMERCE_API.subcategories.map((sub, idx) => (
              <div key={idx} className="space-y-6">
                <h2 className="text-2xl font-bold border-b pb-2">{sub.name}</h2>
                <div className="grid gap-8">
                  {sub.endpoints.map((endpoint, i) => {
                    const resState = responses[endpoint.path + endpoint.method]
                    return (
                      <div key={i} className="border border-border/60 rounded-xl overflow-hidden bg-card shadow-sm">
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
                        <div className="p-3 sm:p-4 bg-muted/10 font-mono text-sm flex items-center justify-between gap-3 border-b">
                          <div className="flex items-center gap-3 overflow-x-auto min-w-0">
                            <span className={`px-2 py-1 rounded font-bold text-xs shrink-0 ${
                              endpoint.method === 'GET' ? 'bg-green-500/20 text-green-700 dark:text-green-400' :
                              endpoint.method === 'POST' ? 'bg-blue-500/20 text-blue-700 dark:text-blue-400' :
                              endpoint.method === 'PUT' ? 'bg-orange-500/20 text-orange-700 dark:text-orange-400' :
                              'bg-red-500/20 text-red-700 dark:text-red-400'
                            }`}>
                              {endpoint.method}
                            </span>
                            <span className="text-foreground shrink-0 select-all">{endpoint.path}</span>
                          </div>
                          <CopyButton
                            getText={() => typeof window !== 'undefined' ? `${window.location.origin}${endpoint.path}` : endpoint.path}
                            label="Copy URL"
                            title="Copy full API URL"
                          />
                        </div>
                        
                        {/* Request Body */}
                        {endpoint.body && (
                          <div className="p-4 bg-muted/5 border-b border-border/40 font-mono text-sm overflow-x-auto">
                            <div className="flex items-center justify-between mb-2">
                              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Request Body</div>
                              <CopyButton
                                getText={() => JSON.stringify(endpoint.body, null, 2)}
                                label="Copy"
                                title="Copy request body JSON"
                              />
                            </div>
                            <pre className="text-blue-600 dark:text-blue-400">
                              {JSON.stringify(endpoint.body, null, 2)}
                            </pre>
                          </div>
                        )}

                        {/* Response Window */}
                        {resState && (
                          <div className="relative border-t-0 bg-[#0d1117]">
                            <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-white/5">
                              <span className="text-xs font-semibold text-white/70 tracking-widest uppercase">JSON Response</span>
                              {!resState.loading && resState.data && (
                                <CopyButton
                                  getText={() => resState.data}
                                  label="Copy"
                                  title="Copy response JSON"
                                  theme="dark"
                                />
                              )}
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
              </div>
            ))}
          </div>

        </div>
      </section>
    </div>
  )
}
