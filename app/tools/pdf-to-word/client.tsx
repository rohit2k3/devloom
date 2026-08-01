"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Download, Loader2 } from "lucide-react";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

interface PdfTextItem {
  str: string;
  width?: number;
  transform: number[];
}

function getPdfjs() {
  if (typeof window === "undefined") {
    throw new Error("PDF conversion is only available in the browser.");
  }
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${mod.version}/build/pdf.worker.min.mjs`;
      return mod;
    });
  }
  return pdfjsPromise;
}

export function PDFToWordClient() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [docxUrl, setDocxUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setDocxUrl(null);
    } else if (selectedFile) {
      toast.error("Please select a valid PDF file.");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile);
      setDocxUrl(null);
    } else if (droppedFile) {
      toast.error("Please drop a valid PDF file.");
    }
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsConverting(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfjsLib = await getPdfjs();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      const paragraphs: Paragraph[] = [];
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Group items by line based on Y coordinate
        const lines: { [y: number]: PdfTextItem[] } = {};
        
        textContent.items.forEach((raw) => {
          const item = raw as PdfTextItem;
          // transform[5] is the y-coordinate. 
          // We round it to the nearest multiple of 5 to account for slight baseline variations in PDFs
          const y = Math.round(item.transform[5] / 5) * 5; 
          if (!lines[y]) {
            lines[y] = [];
          }
          lines[y].push(item);
        });

        // PDF coordinates are from bottom to top, so higher Y is higher on the page.
        // We sort Y coordinates descending.
        const sortedY = Object.keys(lines)
          .map(Number)
          .sort((a, b) => b - a);

        for (const y of sortedY) {
          const lineItems = lines[y];
          // Sort items in the line by X coordinate (transform[4])
          lineItems.sort((a, b) => a.transform[4] - b.transform[4]);
          
          let lineText = "";
          let lastX = -1;
          let lastWidth = 0;
          
          for (const item of lineItems) {
            const x = item.transform[4];
            // If there's a significant gap between the last item and this one, add a space
            if (lastX !== -1 && (x - (lastX + lastWidth)) > 5) {
                lineText += " ";
            }
            lineText += item.str;
            lastX = x;
            // approximation of item width, transform[0] is often scale/width
            lastWidth = item.width || (item.str.length * 5); 
          }
          
          if (lineText.trim()) {
            paragraphs.push(
              new Paragraph({
                children: [new TextRun(lineText)],
              })
            );
          }
        }
        
        // Add a simple paragraph break between pages
        if (i < pdf.numPages) {
           paragraphs.push(new Paragraph(""));
        }
      }

      const doc = new Document({
        sections: [{
          properties: {},
          children: paragraphs.length > 0 ? paragraphs : [new Paragraph("No text found in PDF.")],
        }],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      setDocxUrl(url);
      toast.success("Conversion successful!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to convert PDF. Please try another file.");
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 w-full">
      {!file ? (
        <div 
          className="border-2 border-dashed border-border rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary/50 transition-colors bg-card"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Upload your PDF</h3>
          <p className="text-muted-foreground mb-4">Drag and drop your file here or click to browse</p>
          <Button variant="secondary">Select File</Button>
        </div>
      ) : (
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <FileText className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold truncate">{file.name}</h3>
              <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setFile(null); setDocxUrl(null); }}>
              Change File
            </Button>
          </div>

          {!docxUrl ? (
            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleConvert}
              disabled={isConverting}
            >
              {isConverting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Converting...
                </>
              ) : (
                "Convert to Word"
              )}
            </Button>
          ) : (
            <Button 
              className="w-full" 
              size="lg" 
              // asChild
            >
              <a href={docxUrl} download={file.name.replace(".pdf", ".docx")}>
                <Download className="w-5 h-5 mr-2" />
                Download Word Document
              </a>
            </Button>
          )}
        </div>
      )}
      
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="application/pdf"
        onChange={handleFileChange}
      />
    </div>
  );
}
