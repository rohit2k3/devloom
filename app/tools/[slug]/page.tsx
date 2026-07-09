import { notFound } from "next/navigation"
import { getToolBySlug, getToolsByCategory, tools } from "@/data/tools"
import { ToolCard } from "@/components/ui/tool-card"
import { Metadata } from "next"

// Import Tool Components
import { JsonFormatter } from "@/components/tools/json-formatter"
import { Base64Encoder } from "@/components/tools/base64-encoder"
import { Base64Decoder } from "@/components/tools/base64-decoder"
import { UrlEncoder } from "@/components/tools/url-encoder"
import { UrlDecoder } from "@/components/tools/url-decoder"
import { JsonValidator } from "@/components/tools/json-validator"
import { JsonMinifier } from "@/components/tools/json-minifier"
import { UuidGenerator } from "@/components/tools/uuid-generator"
import { PasswordGenerator } from "@/components/tools/password-generator"
import { SlugGenerator } from "@/components/tools/slug-generator"
import { WordCounter } from "@/components/tools/word-counter"
import { CaseConverter } from "@/components/tools/case-converter"
import { TimestampConverter } from "@/components/tools/timestamp-converter"
import { HashGenerator } from "@/components/tools/hash-generator"
import { LoremIpsumGenerator } from "@/components/tools/lorem-ipsum-generator"
import { JwtDecoder } from "@/components/tools/jwt-decoder"
import { RandomStringGenerator } from "@/components/tools/random-string-generator"
import { MarkdownPreview } from "@/components/tools/markdown-preview"
import { RegexTester } from "@/components/tools/regex-tester"
import { ColorPicker } from "@/components/tools/color-picker"

interface ToolPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params
  const tool = getToolBySlug(slug)
  
  if (!tool) {
    return { title: "Tool Not Found" }
  }

  return {
    title: `${tool.name} - Free Online Developer Tool`,
    description: tool.description,
  }
}

export function generateStaticParams() {
  return tools.map((tool) => ({
    slug: tool.slug,
  }))
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params
  const tool = getToolBySlug(slug)

  if (!tool) {
    notFound()
  }

  const relatedTools = getToolsByCategory(tool.category)
    .filter(t => t.slug !== tool.slug)
    .slice(0, 4)

  let ToolRenderer: React.ReactNode;
  switch (tool.slug) {
    case "json-formatter": ToolRenderer = <JsonFormatter />; break;
    case "json-validator": ToolRenderer = <JsonValidator />; break;
    case "json-minifier": ToolRenderer = <JsonMinifier />; break;
    case "base64-encoder": ToolRenderer = <Base64Encoder />; break;
    case "base64-decoder": ToolRenderer = <Base64Decoder />; break;
    case "url-encoder": ToolRenderer = <UrlEncoder />; break;
    case "url-decoder": ToolRenderer = <UrlDecoder />; break;
    case "jwt-decoder": ToolRenderer = <JwtDecoder />; break;
    case "uuid-generator": ToolRenderer = <UuidGenerator />; break;
    case "password-generator": ToolRenderer = <PasswordGenerator />; break;
    case "hash-generator": ToolRenderer = <HashGenerator />; break;
    case "lorem-ipsum-generator": ToolRenderer = <LoremIpsumGenerator />; break;
    case "slug-generator": ToolRenderer = <SlugGenerator />; break;
    case "random-string-generator": ToolRenderer = <RandomStringGenerator />; break;
    case "word-counter": ToolRenderer = <WordCounter />; break;
    case "case-converter": ToolRenderer = <CaseConverter />; break;
    case "markdown-preview": ToolRenderer = <MarkdownPreview />; break;
    case "timestamp-converter": ToolRenderer = <TimestampConverter />; break;
    case "color-picker": ToolRenderer = <ColorPicker />; break;
    case "regex-tester": ToolRenderer = <RegexTester />; break;
    default:
      ToolRenderer = (
        <div className="p-12 text-center border border-dashed rounded-xl bg-muted/30">
          <h3 className="text-xl font-medium mb-2">Coming Soon</h3>
          <p className="text-muted-foreground">The implementation for {tool.name} is currently in progress.</p>
        </div>
      );
  }

  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{tool.name}</h1>
          <p className="text-xl text-muted-foreground">{tool.description}</p>
        </div>

        {/* The Tool Itself */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          {ToolRenderer}
        </div>

        {/* SEO Content Section (Usage, Examples, FAQ) */}
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <h2>How to use {tool.name}</h2>
          <p>
            Using the {tool.name} is incredibly simple. Just paste your input into the area above, 
            and the tool will automatically process it. You can copy the result directly to your clipboard.
          </p>
          
          <h3>Why use our {tool.name}?</h3>
          <ul>
            <li><strong>Fast:</strong> Processes entirely in your browser. No server delays.</li>
            <li><strong>Secure:</strong> Your data never leaves your device. We do not store any of your inputs.</li>
            <li><strong>Free:</strong> 100% free with no limits or registration required.</li>
          </ul>
        </div>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <div className="space-y-6 pt-12 border-t">
            <h2 className="text-2xl font-bold">Related {tool.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedTools.map((relatedTool, index) => (
                <ToolCard key={relatedTool.slug} tool={relatedTool} index={index} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
