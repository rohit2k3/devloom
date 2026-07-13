import { Metadata } from "next"
import { Code2, Zap, Shield, Globe } from "lucide-react"
import PlaygroundClient from "@/components/playground/playground-client"
import { LANGUAGES } from "@/data/languages"
import { FAQSection } from "@/components/ui/faq-section"

export const metadata: Metadata = {
  alternates: { canonical: "/playground" },
  title: "Code Playground - Run Code Online for Free | DevLoom",
  description:
    "Free online code playground. Run Python, JavaScript, TypeScript, Java, C++, Go, Rust, PHP, Ruby, Kotlin, and more directly in your browser. No setup required.",
  keywords: ["online compiler", "code playground", "run code online", "javascript compiler", "python compiler", "online ide"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Code Playground - Run Code Online for Free | DevLoom" }],
    url: "https://devloom.xyz/playground",
    title: "Code Playground - Run Code Online for Free | DevLoom",
    description: "Free online code playground. Run Python, JavaScript, TypeScript, Java, C++, Go, Rust, PHP, Ruby, Kotlin, and more directly in your browser.",
  }
}

const FEATURES = [
  { icon: Zap, label: "Instant Execution", desc: "Code runs in milliseconds" },
  { icon: Shield, label: "100% Secure", desc: "Sandboxed execution environment" },
  { icon: Globe, label: "20+ Languages", desc: "JS, Python, Java, Go & more" },
  { icon: Code2, label: "No Setup", desc: "Zero installation required" },
]

export default function PlaygroundPage() {
  return (
    <div className="flex flex-col flex-1 bg-background text-foreground">

      {/* Minimal Hero section */}
      <section className="py-16 px-4 md:px-8 border-b border-border/40 bg-gradient-to-b from-muted/50 to-background">
        <div className="container max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-primary border border-primary/20 bg-primary/5 px-3 py-1 rounded-full">
              <Code2 className="h-3.5 w-3.5" />
              Code Playground
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
              Run Code Instantly.
            </h1>
            <p className="text-muted-foreground/80 text-lg leading-relaxed">
              An elegant, sandboxed IDE directly in your browser. Write and execute in over 20+ programming languages with zero setup.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex gap-4 p-4 rounded-xl border border-border/40 bg-card/30 backdrop-blur shadow-sm">
                <div className="text-primary mt-0.5">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{label}</div>
                  <div className="text-[11px] text-muted-foreground mt-1">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main IDE wrapper */}
      <section className="w-full border-b border-border/40 bg-muted/20">
        <div className="h-[750px] w-full max-w-[1600px] mx-auto p-4 md:p-8">
          <div className="h-full rounded-2xl border border-border/40 overflow-hidden shadow-2xl bg-background ring-1 ring-border/50">
            <PlaygroundClient />
          </div>
        </div>
      </section>

      {/* Sleek Language Grid */}
      <section className="py-16 px-4 md:px-8">
        <div className="container max-w-7xl mx-auto">
          <h2 className="text-lg font-semibold text-foreground mb-8 flex items-center gap-2">
            <Globe className="w-5 h-5 text-muted-foreground" />
            Supported Environments
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4">
            {LANGUAGES.map((lang) => (
              <div key={lang.name} className="group flex items-center gap-3 p-3 rounded-xl border border-border/40 bg-card/20 hover:bg-muted/30 transition-all cursor-default">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-background shadow-sm border border-border/50">
                  <lang.icon className="w-4 h-4 transition-transform group-hover:scale-110" style={{ color: lang.color }} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground/90">{lang.name}</div>
                  <div className="text-[10px] text-muted-foreground/60">{lang.pistonVersion}</div>
                </div>
              </div>
            ))}
          </div>
          
          <FAQSection items={[
            { question: "Is this code playground really free?", answer: "Yes, our playground is completely free to use with no account required." },
            { question: "How does the code execution work?", answer: "We use a secure, sandboxed environment to safely run your code remotely without exposing your device." },
            { question: "Which programming languages are supported?", answer: "We support over 20 languages including Python, JavaScript, TypeScript, Java, C++, Go, Rust, PHP, Ruby, and Kotlin." },
            { question: "Can I install third-party libraries?", answer: "Currently, our sandbox supports the standard libraries for each language. Third-party package installation via pip, npm, etc. is not supported at this time." },
            { question: "Are my code snippets saved?", answer: "No, we respect your privacy. Code snippets are not saved or logged on our servers." },
          ]} />
        </div>
      </section>

    </div>
  )
}
