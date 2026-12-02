import { notFound } from "next/navigation"
import { getToolBySlug, getToolsByCategory, tools } from "@/data/tools"
import { Metadata } from "next"

// Import Tool Components
import { JsonFormatter } from "@/components/tools/json-formatter"
import { JsonValidator } from "@/components/tools/json-validator"
import { JsonMinifier } from "@/components/tools/json-minifier"
import { Base64Encoder } from "@/components/tools/base64-encoder"
import { Base64Decoder } from "@/components/tools/base64-decoder"
import { UrlEncoder } from "@/components/tools/url-encoder"
import { UrlDecoder } from "@/components/tools/url-decoder"
import { JwtDecoder } from "@/components/tools/jwt-decoder"
import { UuidGenerator } from "@/components/tools/uuid-generator"
import { QrCodeGenerator } from "@/components/tools/qr-code-generator"
import { PasswordGenerator } from "@/components/tools/password-generator"
import { HashGenerator } from "@/components/tools/hash-generator"
import { LoremIpsumGenerator } from "@/components/tools/lorem-ipsum-generator"
import { SlugGenerator } from "@/components/tools/slug-generator"
import { RandomStringGenerator } from "@/components/tools/random-string-generator"
import { WordCounter } from "@/components/tools/word-counter"
import { CaseConverter } from "@/components/tools/case-converter"
import { MarkdownPreview } from "@/components/tools/markdown-preview"
import { DiffChecker } from "@/components/tools/diff-checker"
import { HtmlFormatter } from "@/components/tools/html-formatter"
import { HtmlPreview } from "@/components/tools/html-preview"
import { HtmlEscaper } from "@/components/tools/html-escaper"
import { HtmlColorPalette } from "@/components/tools/html-color-palette"
import { CssFormatter } from "@/components/tools/css-formatter"
import { GradientGenerator } from "@/components/tools/gradient-generator"
import { JavaScriptBeautifier } from "@/components/tools/javascript-beautifier"
import { RegexTester } from "@/components/tools/regex-tester"
import { TimestampConverter } from "@/components/tools/timestamp-converter"
import { ColorPicker } from "@/components/tools/color-picker"
import { MongodbSchemaGenerator } from "@/components/tools/mongodb-schema-generator"
import { PrismaSchemaGenerator } from "@/components/tools/prisma-schema-generator"
import { SqlSchemaGenerator } from "@/components/tools/sql-schema-generator"
import { JsonToDartModel } from "@/components/tools/json-to-dart-model"
import { TextToBinary } from "@/components/tools/text-to-binary"
import { BinaryToText } from "@/components/tools/binary-to-text"
import { UrlParser } from "@/components/tools/url-parser"
import { ApiTester } from "@/components/tools/api-tester"
import { DeviceMockupGenerator } from "@/components/tools/device-mockup-generator"
import { ImageCompressor } from "@/components/tools/image-compressor"
import { ImageOptimizer } from "@/components/tools/image-optimizer"
import { ImageResizer } from "@/components/tools/image-resizer"
import { AnimatedAsciiPortrait } from "@/components/tools/animated-ascii-portrait"
import { WebsiteShowcaseStudio } from "@/components/tools/website-showcase-studio"
import Link from "next/link"
import * as LucideIcons from "lucide-react"
import { FAQSection } from "@/components/ui/faq-section"

interface ToolPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params
  const tool = getToolBySlug(slug)
  if (!tool) return { title: "Tool Not Found - DevLoom" }

  const title = `${tool.name} - Free Online ${tool.category} | DevLoom`
  const description = tool.slug === "website-showcase-studio"
    ? `${tool.description} Upload screenshots, preview scenes, and export 1080p video in your browser. No signup required.`
    : `${tool.description} Fast, free, 100% private in-browser processing with zero server uploads or registration.`

  return {
    title,
    description,
    keywords: [
      tool.name.toLowerCase(),
      `free ${tool.name.toLowerCase()}`,
      `online ${tool.name.toLowerCase()}`,
      tool.slug,
      tool.category.toLowerCase(),
      "developer tools",
      "web utilities",
      "free online tools",
      "devloom",
      ...(tool?.keyword || []),
    ],
    openGraph: {
      title,
      description,
      url: `https://devloom.xyz/tools/${slug}`,
      siteName: "DevLoom Developer Tools",
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@devloom",
    },
    alternates: {
      canonical: `/tools/${slug}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
  }
}

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }))
}

function RelatedToolCard({ tool }: { tool: typeof tools[0] }) {
  const Icon = (LucideIcons as any)[tool.icon] || LucideIcons.Wrench
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group block rounded-xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-primary/50"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{tool.name}</h3>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{tool.description}</p>
    </Link>
  )
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params
  const tool = getToolBySlug(slug)
  if (!tool) notFound()

  const relatedTools = getToolsByCategory(tool.category)
    .filter(t => t.slug !== tool.slug)
    .slice(0, 4)

  let ToolRenderer: React.ReactNode
  switch (tool.slug) {
    case "json-formatter": ToolRenderer = <JsonFormatter />; break
    case "json-validator": ToolRenderer = <JsonValidator />; break
    case "json-minifier": ToolRenderer = <JsonMinifier />; break
    case "base64-encoder": ToolRenderer = <Base64Encoder />; break
    case "base64-decoder": ToolRenderer = <Base64Decoder />; break
    case "url-encoder": ToolRenderer = <UrlEncoder />; break
    case "url-decoder": ToolRenderer = <UrlDecoder />; break
    case "jwt-decoder": ToolRenderer = <JwtDecoder />; break
    case "uuid-generator": ToolRenderer = <UuidGenerator />; break
    case "qr-code-generator": ToolRenderer = <QrCodeGenerator />; break
    case "password-generator": ToolRenderer = <PasswordGenerator />; break
    case "hash-generator": ToolRenderer = <HashGenerator />; break
    case "lorem-ipsum-generator": ToolRenderer = <LoremIpsumGenerator />; break
    case "slug-generator": ToolRenderer = <SlugGenerator />; break
    case "random-string-generator": ToolRenderer = <RandomStringGenerator />; break
    case "word-counter": ToolRenderer = <WordCounter />; break
    case "case-converter": ToolRenderer = <CaseConverter />; break
    case "markdown-preview": ToolRenderer = <MarkdownPreview />; break
    case "diff-checker": ToolRenderer = <DiffChecker />; break
    case "json-diff": ToolRenderer = <DiffChecker defaultLanguage="json" />; break
    case "sql-diff": ToolRenderer = <DiffChecker defaultLanguage="sql" />; break
    case "html-formatter": ToolRenderer = <HtmlFormatter />; break
    case "html-preview": ToolRenderer = <HtmlPreview />; break
    case "html-escaper": ToolRenderer = <HtmlEscaper />; break
    case "html-color-palette": ToolRenderer = <HtmlColorPalette />; break
    case "css-formatter": ToolRenderer = <CssFormatter />; break
    case "gradient-generator": ToolRenderer = <GradientGenerator />; break
    case "javascript-beautifier": ToolRenderer = <JavaScriptBeautifier />; break
    case "regex-tester": ToolRenderer = <RegexTester />; break
    case "timestamp-converter": ToolRenderer = <TimestampConverter />; break
    case "color-picker": ToolRenderer = <ColorPicker />; break
    case "mongodb-schema-generator": ToolRenderer = <MongodbSchemaGenerator />; break
    case "prisma-schema-generator": ToolRenderer = <PrismaSchemaGenerator />; break
    case "sql-schema-generator": ToolRenderer = <SqlSchemaGenerator />; break
    case "json-to-dart-model": ToolRenderer = <JsonToDartModel />; break
    case "text-to-binary": ToolRenderer = <TextToBinary />; break
    case "binary-to-text": ToolRenderer = <BinaryToText />; break
    case "url-parser": ToolRenderer = <UrlParser />; break
    case "api-tester": ToolRenderer = <ApiTester />; break
    case "device-mockup-generator": ToolRenderer = <DeviceMockupGenerator />; break
    case "image-compressor": ToolRenderer = <ImageCompressor />; break
    case "image-optimizer": ToolRenderer = <ImageOptimizer />; break
    case "image-resizer": ToolRenderer = <ImageResizer />; break
    case "animated-ascii-portrait": ToolRenderer = <AnimatedAsciiPortrait />; break
    case "website-showcase-studio": ToolRenderer = <WebsiteShowcaseStudio />; break
    default:
      ToolRenderer = (
        <div className="p-12 text-center border border-dashed rounded-xl bg-muted/30">
          <h3 className="text-xl font-medium mb-2">Coming Soon</h3>
          <p className="text-muted-foreground">This tool is currently being built.</p>
        </div>
      )
  }

  const isShowcase = tool.slug === "website-showcase-studio"
  const faqItems = isShowcase ? [
    {
      question: "How do I create a website showcase video?",
      answer: "Upload a full-page PNG, JPG, or WebP screenshot, enter your website address, and choose from seven templates: Studio Laptop, Classic Browser, Aurora, Midnight, Editorial, Desktop Monitor, and Tablet. Adjust duration, scroll depth, and audio, then preview or create your video. The included DevLoom example lets you try it immediately.",
    },
    {
      question: "Are my screenshots and recordings uploaded?",
      answer: "Screenshot uploads, animation, audio synthesis, and video recording run in your browser. Automatic URL capture sends the website address to DevLoom's server, which visits the public website in a fresh, logged-out Chromium browser and returns a screenshot.",
    },
    {
      question: "Which video formats are supported?",
      answer: "The studio exports 1920 × 1080 video using MP4 when your browser supports it, otherwise WebM. Use desktop Chrome or Edge and keep the tab visible until recording finishes. Videos are free to create with no account required.",
    },
  ] : [
    {
      question: `What is the ${tool.name} tool used for?`,
      answer: `The ${tool.name} is a free online utility designed to ${tool.description.toLowerCase()} It processes data fast and runs 100% inside your web browser.`,
    },
    {
      question: `Is my data private and secure when using ${tool.name}?`,
      answer: `Yes, 100%. All processing is performed locally on your device via client-side JavaScript. None of your data, images, files, or text are ever uploaded, saved, or logged on external servers.`,
    },
    {
      question: `Is ${tool.name} free to use?`,
      answer: `Yes! ${tool.name} on DevLoom is completely free with no usage limits, no trial periods, and no account signup required.`,
    },
  ]

  const categorySlug = tool.category.toLowerCase().replace(/\s+/g, "-")

  const jsonLdSoftware = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: `https://devloom.xyz/tools/${tool.slug}`,
    description: tool.description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "All",
    browserRequirements: "Requires HTML5 compatible web browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  }

  const jsonLdBreadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://devloom.xyz" },
      { "@type": "ListItem", position: 2, name: "Categories", item: "https://devloom.xyz/categories" },
      { "@type": "ListItem", position: 3, name: tool.category, item: `https://devloom.xyz/categories/${categorySlug}` },
      { "@type": "ListItem", position: 4, name: tool.name, item: `https://devloom.xyz/tools/${tool.slug}` },
    ],
  }

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }

  return (
    <article className="flex-1 py-12 px-4 md:px-8">
      {/* Structured Data Scripts */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSoftware) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />

      <div className="container max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <header className="space-y-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href={`/categories/${categorySlug}`} className="hover:text-foreground transition-colors">{tool.category}</Link>
            <span>/</span>
            <span className="text-foreground font-medium">{tool.name}</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{tool.name}</h1>
          <p className="text-xl text-muted-foreground">{tool.description}</p>
        </header>

        {/* Tool Workspace */}
        <main className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          {ToolRenderer}
        </main>

        {/* SEO Guide & User Features */}
        <section className="p-8 rounded-2xl border bg-card/40 backdrop-blur-sm space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">How to Use {tool.name}</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            {isShowcase ? <>
              <li>Upload a full-page screenshot, or select Use DevLoom example to try the included sample.</li>
              <li>Enter the website address and choose a template from the gallery, including laptop, browser, monitor, and tablet designs.</li>
              <li>Set video length, scroll depth, and audio. Click a scene to inspect it or Preview to play the sequence.</li>
              <li>Click Create video, keep this tab visible, and download the finished MP4 or WebM recording.</li>
            </> : <>
            <li>Select or input your source files/data into the editor workspace above.</li>
            <li>Customize configuration settings, target formats, quality levels, or parameters.</li>
            <li>Inspect instant live previews, comparisons, or validated outputs.</li>
            <li>Click the download or copy button to export your final processed results.</li>
            </>}
          </ol>

          <h3 className="text-xl font-semibold tracking-tight pt-4 border-t">Why Use DevLoom's {tool.name}?</h3>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-muted-foreground">
            <li><strong>{isShowcase ? "Private Screenshot Workflow:" : "100% Client-Side Privacy:"}</strong> {isShowcase ? "Uploaded screenshots and exported videos stay in your browser. Automatic URL capture visits the public website on DevLoom's server." : "Zero server uploads. Your data stays on your machine."}</li>
            <li><strong>Instant Performance:</strong> Powered by modern Web APIs and WebAssembly.</li>
            <li><strong>Zero Cost:</strong> Forever free, no subscriptions, and no hidden limits.</li>
          </ul>
        </section>

        {/* FAQ Section */}
        <section>
          <FAQSection items={faqItems} />
        </section>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <nav aria-label="Related tools" className="space-y-6 pt-12 border-t">
            <h2 className="text-2xl font-bold">More {tool.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedTools.map((relatedTool) => (
                <RelatedToolCard key={relatedTool.slug} tool={relatedTool} />
              ))}
            </div>
          </nav>
        )}
      </div>
    </article>
  )
}
