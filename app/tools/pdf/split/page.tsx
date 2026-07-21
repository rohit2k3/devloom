import React from "react";
import { Metadata } from "next";
import { SplitPdfClient } from "./SplitPdfClient";
import { FAQSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { ArrowRight, SplitSquareHorizontal, FileDigit, Scissors } from "lucide-react";

export const metadata: Metadata = {
  title: "Split PDF - Extract pages from PDF online for free | DevLoom",
  description: "Split PDF files into individual pages or extract specific page ranges easily.",
  keywords: ["split pdf", "extract pdf pages", "cut pdf", "pdf splitter", "free pdf tools"],
  openGraph: {
    title: "Split PDF - Extract pages from PDF online for free | DevLoom",
    description: "Split PDF files into individual pages or extract specific page ranges easily.",
    url: "https://devloom.xyz/tools/pdf/split",
  },
  alternates: {
    canonical: '/tools/pdf/split',
  },
};

export default function SplitPdfPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-5xl mx-auto space-y-16">
        
        {/* Header / Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/tools" className="hover:text-foreground transition-colors">Tools</Link>
            <span>/</span>
            <span>PDF Tools</span>
            <span>/</span>
            <span className="text-foreground">Split PDF</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Split PDF Files</h1>
          <p className="text-xl text-muted-foreground">
            Extract pages from your PDF or split it into separate documents.
          </p>
        </div>

        {/* Tool Client */}
        <div className="rounded-2xl border bg-card text-card-foreground shadow-lg overflow-hidden p-6 md:p-12">
          <SplitPdfClient />
        </div>

        {/* Features / How it works */}
        <div className="grid md:grid-cols-3 gap-8 py-8 border-y">
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <SplitSquareHorizontal className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">1. Upload File</h3>
            <p className="text-muted-foreground">Select the PDF document you want to split or extract pages from.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <FileDigit className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">2. Choose Mode</h3>
            <p className="text-muted-foreground">Extract specific ranges (like 1-3, 5) or split all pages into separate files.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Scissors className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">3. Download</h3>
            <p className="text-muted-foreground">Download your new PDF or a ZIP file containing your split pages.</p>
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection items={[
          { question: "How does 'Extract Ranges' work?", answer: "You can specify which pages you want to keep. For example, typing '1-3, 5, 8' will create a new PDF containing only pages 1, 2, 3, 5, and 8." },
          { question: "What happens if I choose 'Split all pages'?", answer: "The tool will create a separate PDF file for every single page in your document and package them together in a convenient ZIP file for you to download." },
        ]} />

      </div>
    </div>
  );
}
