import React from "react";
import { Metadata } from "next";
import { CompressPdfClient } from "./CompressPdfClient";
import { FAQSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { ArrowRight, Minimize, ShieldCheck, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Compress PDF - Reduce PDF file size online | DevLoom",
  description: "Reduce the file size of your PDF documents while maintaining high quality.",
  keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "pdf optimizer", "free pdf tools"],
  openGraph: {
    title: "Compress PDF - Reduce PDF file size online | DevLoom",
    description: "Reduce the file size of your PDF documents while maintaining high quality.",
    url: "https://devloom.xyz/tools/pdf/compress",
  },
  alternates: {
    canonical: '/tools/pdf/compress',
  },
};

export default function CompressPdfPage() {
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
            <span className="text-foreground">Compress PDF</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Compress PDF File</h1>
          <p className="text-xl text-muted-foreground">
            Reduce file size while optimizing for maximal quality.
          </p>
        </div>

        {/* Tool Client */}
        <div className="rounded-2xl border bg-card text-card-foreground shadow-lg overflow-hidden p-6 md:p-12">
          <CompressPdfClient />
        </div>

        {/* Features / How it works */}
        <div className="grid md:grid-cols-3 gap-8 py-8 border-y">
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Minimize className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">Maximum Compression</h3>
            <p className="text-muted-foreground">Significantly reduce your document size, making it perfect for email attachments or web uploads.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">Retain Quality</h3>
            <p className="text-muted-foreground">Our smart compression engine ensures text remains sharp and images look great even at smaller sizes.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">100% Secure</h3>
            <p className="text-muted-foreground">All files are processed on secure isolated servers and automatically deleted immediately after download.</p>
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection items={[
          { question: "How does the compression work?", answer: "We use advanced algorithms to optimize images and remove unnecessary metadata from your PDF, resulting in a much smaller file without noticeable quality loss." },
          { question: "Will my PDF look blurry?", answer: "We offer different compression levels. 'Recommended' balances size and quality perfectly, while 'Extreme' might slightly reduce image sharpness but offers the smallest file size." },
        ]} />

      </div>
    </div>
  );
}
