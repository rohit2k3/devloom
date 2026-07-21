import { tools } from "@/data/tools"
import { ToolsFeed } from "@/components/tools-feed"
import { FAQSection } from "@/components/ui/faq-section"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "DevLoom - Free Developer Tools Directory",
  description: "A comprehensive collection of free online tools for developers. Utilities for JSON, HTML, CSS, SQL, text manipulation, code generation, and more.",
  openGraph: {
    title: "DevLoom - Free Developer Tools Directory",
    description: "A comprehensive collection of free online tools for developers. Utilities for JSON, HTML, CSS, SQL, text manipulation, code generation, and more.",
    url: "https://devloom.xyz",
  },
  alternates: {
    canonical: '/',
  },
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
          <ToolsFeed initialTools={tools} />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 md:px-8 bg-muted/30 border-t">
        <div className="container max-w-6xl mx-auto">
          <FAQSection items={[
            {
              question: "Are these tools completely free?",
              answer: "Yes! All tools on DevLoom are 100% free to use forever. There are no paywalls or premium tiers."
            },
            {
              question: "Do I need to create an account?",
              answer: "No account is required. You can use all our tools instantly without any sign-up or login barriers."
            },
            {
              question: "Is my data secure?",
              answer: "Yes, most of our tools run entirely locally in your browser. Your data never leaves your device, ensuring maximum privacy and security."
            },
            {
              question: "Can I request a new tool?",
              answer: "Absolutely! We are always looking to expand our collection. Feel free to contact us or open an issue on our GitHub repository with your suggestions."
            },
            {
              question: "Do you have an API available?",
              answer: "Currently, we do not offer a public API, but we might consider adding one in the future based on user demand."
            }
          ]} />
        </div>
      </section>
    </div>
  )
}
