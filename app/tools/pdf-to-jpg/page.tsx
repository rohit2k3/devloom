import React from "react";
import { Metadata } from "next";
import { FAQSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { ArrowRight, Image } from "lucide-react";

export const metadata: Metadata = {
  title: "PDF to JPG - Free Online Tool | DevLoom",
  description: "Extract images from PDF files or convert each page to a JPG image.",
  alternates: {
    canonical: '/tools/pdf-to-jpg',
  },
};

export default function PDFtoJPGPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/tools" className="hover:text-foreground transition-colors">Tools</Link>
            <span>/</span>
            <span>PDF Tools</span>
            <span>/</span>
            <span className="text-foreground">PDF to JPG</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">PDF to JPG</h1>
          <p className="text-xl text-muted-foreground">Extract images from PDF files or convert each page to a JPG image.</p>
        </div>

        <div className="rounded-2xl border bg-card text-card-foreground shadow-lg overflow-hidden p-6 md:p-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Coming Soon</h2>
          <p className="text-muted-foreground">The PDF to JPG processing logic is currently being implemented.</p>
        </div>
      </div>
    </div>
  );
}
