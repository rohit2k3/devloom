import React from "react";
import { Metadata } from "next";
import { EditPdfClient } from "./EditPdfClient";
import { FAQSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { ArrowRight, FileEdit, PenLine, Signature } from "lucide-react";

export const metadata: Metadata = {
  title: "Edit PDF - Add Text, Signature & Annotate online | DevLoom",
  description:
    "Edit PDF files online for free. Add text, drawings, highlights, images and signatures to any page, then download the edited PDF instantly.",
  keywords: [
    "edit pdf",
    "add text to pdf",
    "add signature to pdf",
    "annotate pdf",
    "pdf editor online",
    "free pdf tools",
  ],
  openGraph: {
    title: "Edit PDF - Add Text, Signature & Annotate online | DevLoom",
    description:
      "Edit PDF files online for free. Add text, drawings, highlights, images and signatures to any page, then download the edited PDF instantly.",
    url: "https://devloom.xyz/tools/pdf/edit",
  },
  alternates: {
    canonical: "/tools/pdf/edit",
  },
};

export default function EditPdfPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-5xl mx-auto space-y-16">
        {/* Header / Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-foreground transition-colors">Tools</Link>
            <span>/</span>
            <Link href="/tools/pdf-tools" className="hover:text-foreground transition-colors">PDF Tools</Link>
            <span>/</span>
            <span className="text-foreground">Edit PDF</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Edit PDF Files</h1>
          <p className="text-xl text-muted-foreground">
            Edit existing text, add new text, signatures, drawings, highlights and images to your PDF — right in your browser.
          </p>
        </div>

        {/* Tool Client */}
        <EditPdfClient />

        {/* Features / How it works */}
        <div className="grid md:grid-cols-3 gap-8 py-8 border-y">
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <FileEdit className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">1. Upload</h3>
            <p className="text-muted-foreground">Upload any PDF file. Every page is rendered right inside your browser — nothing is ever sent to a server.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <PenLine className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">2. Edit & Replace</h3>
            <p className="text-muted-foreground">Use 'Edit Existing Text' to click and replace existing PDF text inline, or add new text, drawings, highlights, signatures, and images.</p>
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="mx-auto md:mx-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Signature className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">3. Sign & Download</h3>
            <p className="text-muted-foreground">Create a signature by drawing, typing or uploading, place it on the page, and download your edited PDF instantly.</p>
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection items={[
          { question: "Is it safe to edit my PDFs here?", answer: "Yes. Everything happens locally in your browser using client-side libraries. Your file is never uploaded, stored, or shared with anyone." },
          { question: "Can I edit the existing text of a PDF?", answer: "Yes! Select the 'Edit Existing Text' tool to click any existing text block in your document, modify the text, adjust its font size and color, or replace it seamlessly." },
          { question: "Can I add my signature?", answer: "Absolutely. Use the Signature button to draw a signature with your mouse or finger, type your name in a handwriting font, or upload a saved signature image, then position it anywhere on the document." },
          { question: "What happens to the rest of my PDF when I edit it?", answer: "Nothing. Existing content outside of your edits is preserved. Edited text is masked and overlaid cleanly in the downloaded PDF." },
          { question: "Is there a limit on file size?", answer: "You can edit PDFs up to 50MB and up to 100 pages. Larger files may take a little longer to load in the browser." },
        ]} />

        {/* CTA */}
        <div className="bg-primary/5 rounded-3xl p-8 md:p-12 text-center space-y-6 border">
          <h2 className="text-3xl font-bold">Ready to edit your PDF?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Add text, signatures, and annotations to your document in seconds. Free, private, and no registration required.
          </p>
          <button
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Start Editing <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
