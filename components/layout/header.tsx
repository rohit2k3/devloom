"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Code2, Menu, Network, Wrench, X } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"

interface NavItem {
  label: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
  isActive: (pathname: string) => boolean
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Tools",
    href: "/",
    isActive: (pathname) =>
      pathname === "/" ||
      (pathname.startsWith("/tools") && pathname !== "/tools/api-tester"),
  },
  {
    label: "Categories",
    href: "/categories",
    isActive: (pathname) => pathname.startsWith("/categories"),
  },
  {
    label: "Playground",
    href: "/playground",
    icon: Code2,
    isActive: (pathname) => pathname.startsWith("/playground"),
  },
  {
    label: "Dummy APIs",
    href: "/dummy-apis",
    icon: Wrench,
    isActive: (pathname) => pathname.startsWith("/dummy-apis"),
  },
  {
    label: "API Tester",
    href: "/tools/api-tester",
    icon: Network,
    isActive: (pathname) => pathname === "/tools/api-tester",
  },
  {
    label: "About",
    href: "/about",
    isActive: (pathname) => pathname.startsWith("/about"),
  },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname() ?? "/"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container max-w-7xl mx-auto flex h-14 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-2"
          >
            <Wrench className="h-6 w-6" />
            <span className="flex items-center gap-1.5 transition-all text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-semibold border border-emerald-200 dark:border-emerald-800">
              <Code2 className="h-3.5 w-3.5" />
              DevLoom
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname)
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5 opacity-75" />}
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-[11px] h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                    />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center">
            <ThemeToggle />
          </div>

          <button
            type="button"
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <nav
            className="container max-w-7xl mx-auto flex flex-col gap-1 px-4 py-3"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname)
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`h-4 w-4 ${
                        active ? "text-emerald-600 dark:text-emerald-400" : "opacity-75"
                      }`}
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              )
            })}
            <div className="mt-2 flex items-center justify-between border-t border-border pt-3 px-3">
              <span className="text-sm font-medium text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
