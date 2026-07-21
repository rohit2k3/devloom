import React from "react";
import { Metadata } from "next";
import { MergePdfClient } from "./MergePdfClient";
import { FAQSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { ArrowRight, FilePlus, Layers, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Merge PDF - Combine PDF files online for free | DevLoom",
  description: "Merge multiple PDF files into one easily. Fast, secure, and free online PDF combiner.",
  keywords: ["merge pdf", "combine pdf", "join pdf", "pdf merger", "free pdf tools"],
  openGraph: {
    title: "Merge PDF - Combine PDF files online for free | DevLoom",
    description: "Merge multiple PDF files into one easily. Fast, secure, and free online PDF combiner.",
    url: "https://devloom.xyz/tools/pdf/merge",
  },
  alternates: {
    canonical: '/tools/pdf/merge',
  },
};

export default function MergePdfPage() {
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
            <span className="text-foreground">Merge PDF</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Merge PDF Files</h1>
          <p className="text-xl text-muted-foreground">
            Combine multiple PDFs into a single document seamlessly.
          </p>
        </div>

        {/* Tool Client */}
        <div className="rounded-2xl border bg-card text-card-foreground shadow-lg overflow-hidden p-6 md:p-12">
          <MergePdfClient />
        </div>

        {/* Features / How it works */}
        <div className="grid md:grid-cols-3 gap-8 py-8 border-y">
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <FilePlus className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">1. Select Files</h3>
            <p className="text-muted-foreground">Upload the PDF files you want to combine. You can select multiple files at once.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">2. Reorder</h3>
            <p className="text-muted-foreground">Drag and drop to rearrange the order of the files exactly how you want them.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">3. Merge & Download</h3>
            <p className="text-muted-foreground">Click merge and download your combined PDF instantly in high quality.</p>
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection items={[
          { question: "Is it safe to merge my PDFs here?", answer: "Yes, your files are processed securely. We process everything locally or on secure isolated servers. Your files are never stored or shared with third parties." },
          { question: "Is there a limit to how many files I can merge?", answer: "Currently, you can merge up to 20 files at once, with a maximum total size of 50MB." },
          { question: "Can I reorder the files before merging?", answer: "Yes, once you upload the files, you can drag and drop them to change their order before clicking the Merge button." },
        ]} />

        {/* CTA */}
        <div className="bg-primary/5 rounded-3xl p-8 md:p-12 text-center space-y-6 border">
          <h2 className="text-3xl font-bold">Ready to combine your files?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Our tool is free, fast, and easy to use. No registration required.
          </p>
          <button 
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Start Merging <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
