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
// import { DeviceMockupGenerator } from "@/components/tools/device-mockup-generator"
import Link from "next/link"
import * as LucideIcons from "lucide-react"
import { FAQSection } from "@/components/ui/faq-section"
import { DeviceMockupGenerator } from "@/components/tools/device-mockup-generator"

interface ToolPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params
  const tool = getToolBySlug(slug)
  if (!tool) return { title: "Tool Not Found" }
  return {
    title: `${tool.name} - Free Online Tool`,
    description: tool.description,
    keywords: [tool.name.toLowerCase(), `free ${tool.name.toLowerCase()}`, "online tool", "developer tools", tool.category.toLowerCase(), "devloom"],
    openGraph: {
      title: `${tool.name} - Free Online Tool | DevLoom`,
      description: tool.description,
      url: `https://devloom.xyz/tools/${slug}`,
    }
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
    case "json-formatter":          ToolRenderer = <JsonFormatter />; break
    case "json-validator":          ToolRenderer = <JsonValidator />; break
    case "json-minifier":           ToolRenderer = <JsonMinifier />; break
    case "base64-encoder":          ToolRenderer = <Base64Encoder />; break
    case "base64-decoder":          ToolRenderer = <Base64Decoder />; break
    case "url-encoder":             ToolRenderer = <UrlEncoder />; break
    case "url-decoder":             ToolRenderer = <UrlDecoder />; break
    case "jwt-decoder":             ToolRenderer = <JwtDecoder />; break
    case "uuid-generator":          ToolRenderer = <UuidGenerator />; break
    case "qr-code-generator":       ToolRenderer = <QrCodeGenerator />; break
    case "password-generator":      ToolRenderer = <PasswordGenerator />; break
    case "hash-generator":          ToolRenderer = <HashGenerator />; break
    case "lorem-ipsum-generator":   ToolRenderer = <LoremIpsumGenerator />; break
    case "slug-generator":          ToolRenderer = <SlugGenerator />; break
    case "random-string-generator": ToolRenderer = <RandomStringGenerator />; break
    case "word-counter":            ToolRenderer = <WordCounter />; break
    case "case-converter":          ToolRenderer = <CaseConverter />; break
    case "markdown-preview":        ToolRenderer = <MarkdownPreview />; break
    case "diff-checker":            ToolRenderer = <DiffChecker />; break
    case "json-diff":               ToolRenderer = <DiffChecker defaultLanguage="json" />; break
    case "sql-diff":                ToolRenderer = <DiffChecker defaultLanguage="sql" />; break
    case "html-formatter":          ToolRenderer = <HtmlFormatter />; break
    case "html-preview":            ToolRenderer = <HtmlPreview />; break
    case "html-escaper":            ToolRenderer = <HtmlEscaper />; break
    case "html-color-palette":      ToolRenderer = <HtmlColorPalette />; break
    case "css-formatter":           ToolRenderer = <CssFormatter />; break
    case "gradient-generator":      ToolRenderer = <GradientGenerator />; break
    case "javascript-beautifier":   ToolRenderer = <JavaScriptBeautifier />; break
    case "regex-tester":            ToolRenderer = <RegexTester />; break
    case "timestamp-converter":     ToolRenderer = <TimestampConverter />; break
    case "color-picker":            ToolRenderer = <ColorPicker />; break
    case "mongodb-schema-generator":ToolRenderer = <MongodbSchemaGenerator />; break
    case "prisma-schema-generator": ToolRenderer = <PrismaSchemaGenerator />; break
    case "sql-schema-generator":    ToolRenderer = <SqlSchemaGenerator />; break
    case "json-to-dart-model":      ToolRenderer = <JsonToDartModel />; break
    case "text-to-binary":          ToolRenderer = <TextToBinary />; break
    case "binary-to-text":          ToolRenderer = <BinaryToText />; break
    case "url-parser":              ToolRenderer = <UrlParser />; break
    case "api-tester":              ToolRenderer = <ApiTester />; break
    case "device-mockup-generator": ToolRenderer = <DeviceMockupGenerator />; break
    default:
      ToolRenderer = (
        <div className="p-12 text-center border border-dashed rounded-xl bg-muted/30">
          <h3 className="text-xl font-medium mb-2">Coming Soon</h3>
          <p className="text-muted-foreground">This tool is currently being built.</p>
        </div>
      )
  }

  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-5xl mx-auto space-y-12">

        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href={`/categories/${tool.category.toLowerCase().replace(/\s+/g, "-")}`} className="hover:text-foreground transition-colors">{tool.category}</Link>
            <span>/</span>
            <span>{tool.name}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{tool.name}</h1>
          <p className="text-xl text-muted-foreground">{tool.description}</p>
        </div>

        {/* Tool */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          {ToolRenderer}
        </div>

        {/* FAQ Section */}
        <FAQSection items={[
          { question: `What is the ${tool.name} tool used for?`, answer: `The ${tool.name} is a free developer utility designed to ${tool.description.toLowerCase()} It is extremely fast and runs entirely in your browser without requiring any server-side processing.` },
          { question: `Is my data secure when using the ${tool.name}?`, answer: "Absolutely. All processing happens locally within your web browser. We do not send, store, or log any of your input data on our servers, ensuring complete privacy." },
          { question: "Is this tool free to use?", answer: "Yes! All tools on DevLoom are 100% free forever and require no registration or account creation." },
        ]} />

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <div className="space-y-6 pt-12 border-t">
            <h2 className="text-2xl font-bold">More {tool.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedTools.map((relatedTool) => (
                <RelatedToolCard key={relatedTool.slug} tool={relatedTool} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
