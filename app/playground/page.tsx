import { Metadata } from "next"
import { Code2, Zap, Shield, Globe } from "lucide-react"
import PlaygroundClient from "@/components/playground/playground-client"

export const metadata: Metadata = {
  title: "Code Playground - Run Code Online | DevTools",
  description:
    "Free online code playground. Run Python, JavaScript, TypeScript, Java, C++, Go, Rust, PHP, Ruby, Kotlin, and more directly in your browser. No setup required.",
}

const FEATURES = [
  { icon: Zap, label: "Instant Execution", desc: "Code runs in milliseconds" },
  { icon: Shield, label: "100% Secure", desc: "Sandboxed execution environment" },
  { icon: Globe, label: "12+ Languages", desc: "JS, Python, Java, Go & more" },
  { icon: Code2, label: "No Setup", desc: "Zero installation required" },
]

export default function PlaygroundPage() {
  return (
    <div className="flex flex-col flex-1">

      {/* Hero */}
      <section className="border-b bg-gradient-to-br from-background via-muted/30 to-background py-10 px-4 md:px-8">
        <div className="container max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1.5 rounded-full">
                <Code2 className="h-3.5 w-3.5" />
                Code Playground
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Run Code Online
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Write, run, and experiment with code in 12+ programming languages.
                No installation. No account. Just code.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 md:gap-4 shrink-0">
              {FEATURES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 rounded-xl border bg-card p-3 shadow-sm">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{label}</div>
                    <div className="text-xs text-muted-foreground">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Playground */}
      <section className="flex-1 flex flex-col min-h-0 p-4 md:p-6">
        <div className="flex-1 flex flex-col rounded-2xl border bg-card shadow-xl overflow-hidden" style={{ minHeight: "600px" }}>
          <PlaygroundClient />
        </div>
      </section>

      {/* Supported Languages Info */}
      <section className="border-t px-4 md:px-8 py-10">
        <div className="container max-w-7xl mx-auto">
          <h2 className="text-xl font-bold mb-6">Supported Languages</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: "JavaScript", color: "#f7df1e", version: "Node 20.11" },
              { name: "TypeScript", color: "#3178c6", version: "TS 5.0.3" },
              { name: "Python", color: "#3572A5", version: "Python 3.12" },
              { name: "PHP", color: "#4F5D95", version: "PHP 8.2.3" },
              { name: "Ruby", color: "#701516", version: "Ruby 3.0.1" },
              { name: "Perl", color: "#0298c3", version: "Perl 5.36.0" },
              { name: "Bash", color: "#89e051", version: "Bash 5.2.0" },
              { name: "Java", color: "#b07219", version: "Java 15.0.2" },
              { name: "Kotlin", color: "#A97BFF", version: "Kotlin 1.8.20" },
              { name: "Scala", color: "#c22d40", version: "Scala 3.2.2" },
              { name: "C++", color: "#f34b7d", version: "GCC 10.2.0" },
              { name: "C", color: "#555555", version: "GCC 10.2.0" },
              { name: "Rust", color: "#dea584", version: "Rust 1.68.2" },
              { name: "Go", color: "#00ADD8", version: "Go 1.16.2" },
              { name: "Swift", color: "#F05138", version: "Swift 5.3.3" },
              { name: "Dart", color: "#00B4AB", version: "Dart 3.0.1" },
              { name: "Julia", color: "#a270ba", version: "Julia 1.8.5" },
              { name: "R", color: "#198CE7", version: "R 4.1.1" },
              { name: "Fortran", color: "#4d41b1", version: "GCC 10.2.0" },
              { name: "Lua", color: "#000080", version: "Lua 5.4.4" },
              { name: "D", color: "#ba595e", version: "GCC 10.2.0" },
            ].map(({ name, color, version }) => (
              <div key={name} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <div>
                  <div className="text-sm font-semibold">{name}</div>
                  <div className="text-xs text-muted-foreground">{version}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
