import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { PDFToWordClient } from "./client";

export const metadata: Metadata = {
  title: "PDF to Word - Free Online Tool | DevLoom",
  description: "Convert PDF files to editable Word documents (DOCX).",
  alternates: {
    canonical: '/tools/pdf-to-word',
  },
};

export default function PDFtoWordPage() {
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
            <span className="text-foreground">PDF to Word</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">PDF to Word</h1>
          <p className="text-xl text-muted-foreground">Convert PDF files to editable Word documents (DOCX).</p>
        </div>

        <PDFToWordClient />
      </div>
    </div>
  );
}
