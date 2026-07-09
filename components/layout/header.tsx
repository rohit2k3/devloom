import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { Wrench, Code2 } from "lucide-react"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4 md:px-8 max-w-7xl mx-auto">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Wrench className="h-6 w-6" />
            <span className="hidden font-bold sm:inline-block">
              DevTools
            </span>
          </Link>
          <nav className="flex items-center space-x-1 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-foreground/80 text-foreground px-3 py-1.5 rounded-lg hover:bg-muted">
              Tools
            </Link>
            <Link href="/categories" className="transition-colors hover:text-foreground/80 text-foreground/60 px-3 py-1.5 rounded-lg hover:bg-muted">
              Categories
            </Link>
            <Link
              href="/playground"
              className="flex items-center gap-1.5 transition-all text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-semibold border border-emerald-200 dark:border-emerald-800"
            >
              <Code2 className="h-3.5 w-3.5" />
              Playground
            </Link>
            <Link href="/about" className="transition-colors hover:text-foreground/80 text-foreground/60 px-3 py-1.5 rounded-lg hover:bg-muted">
              About
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center">
            <ThemeToggle />
          </nav>
        </div>
      </div>
    </header>
  )
}
