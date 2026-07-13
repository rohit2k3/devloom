"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Wrench, Code2, Network } from "lucide-react"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <Wrench className="h-6 w-6" />
            <span className="flex items-center gap-1.5 transition-all text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-semibold border border-emerald-200 dark:border-emerald-800">
              <Code2 className="h-3.5 w-3.5" />
              DevLoom
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
            <Link
              href="/"
              className={`transition-colors hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname === "/" || pathname.startsWith("/tools") ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              Tools
            </Link>
            <Link
              href="/categories"
              className={`transition-colors hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname.startsWith("/categories") ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              Categories
            </Link>
            <Link
              href="/playground"
              className={`flex items-center gap-1.5 transition-all hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname.startsWith("/playground") ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Playground
            </Link>
            <Link
              href="/dummy-apis"
              className={`flex items-center gap-1.5 transition-all hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname.startsWith("/dummy-apis") ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Dummy APIs
            </Link>
            <Link
              href="/tools/api-tester"
              className={`flex items-center gap-1.5 transition-all hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname === "/tools/api-tester" ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              API Tester
            </Link>
            <Link
              href="/about"
              className={`transition-colors hover:text-foreground/80 px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname.startsWith("/about") ? "text-foreground bg-muted/50" : "text-foreground/60"
              }`}
            >
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center">
            <ThemeToggle />
          </div>

          <button
            className="flex md:hidden flex-col items-center justify-center w-8 h-8 space-y-1.5 focus:outline-none"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            <span className={`block w-6 h-0.5 bg-foreground transition-transform duration-300 ease-in-out origin-center ${isOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-foreground transition-opacity duration-300 ease-in-out ${isOpen ? 'opacity-0' : 'opacity-100'}`}></span>
            <span className={`block w-6 h-0.5 bg-foreground transition-transform duration-300 ease-in-out origin-center ${isOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="container flex flex-col py-4 px-4 space-y-4">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium transition-colors hover:text-foreground/80 ${
                pathname === "/" || pathname.startsWith("/tools") ? "text-foreground" : "text-foreground/60"
              }`}
            >
              Tools
            </Link>
            <Link
              href="/categories"
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium transition-colors hover:text-foreground/80 ${
                pathname.startsWith("/categories") ? "text-foreground" : "text-foreground/60"
              }`}
            >
              Categories
            </Link>
            <Link
              href="/playground"
              onClick={() => setIsOpen(false)}
              className={`flex w-fit items-center gap-1.5 text-sm font-semibold transition-all ${
                pathname.startsWith("/playground") ? "text-emerald-600 dark:text-emerald-400" : "text-foreground/60 hover:text-foreground/80"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Playground
            </Link>
            <Link
              href="/dummy-apis"
              onClick={() => setIsOpen(false)}
              className={`flex w-fit items-center gap-1.5 text-sm font-semibold transition-all ${
                pathname.startsWith("/dummy-apis") ? "text-emerald-600 dark:text-emerald-400" : "text-foreground/60 hover:text-foreground/80"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Dummy APIs
            </Link>
            <Link
              href="/tools/api-tester"
              onClick={() => setIsOpen(false)}
              className={`flex w-fit items-center gap-1.5 text-sm font-semibold transition-all ${
                pathname === "/tools/api-tester" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground/60 hover:text-foreground/80"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              API Tester
            </Link>
            <Link
              href="/about"
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium transition-colors hover:text-foreground/80 ${
                pathname.startsWith("/about") ? "text-foreground" : "text-foreground/60"
              }`}
            >
              About
            </Link>
            <div className="pt-4 border-t flex items-center justify-between mt-2">
              <span className="text-sm font-medium text-foreground/60">Theme</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
