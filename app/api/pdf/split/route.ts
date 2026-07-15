import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export const maxDuration = 60; // 60 seconds max duration

// Helper to parse page ranges like "1-3, 5, 8-10" into 0-indexed array
function parseRanges(rangesStr: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = rangesStr.split(",").map(p => p.trim());
  
  for (const part of parts) {
    if (part.includes("-")) {
      const [start, end] = part.split("-").map(n => parseInt(n, 10));
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = start; i <= end; i++) {
          if (i >= 1 && i <= maxPages) pages.add(i - 1);
        }
      }
    } else {
      const num = parseInt(part, 10);
      if (!isNaN(num) && num >= 1 && num <= maxPages) pages.add(num - 1);
    }
  }
  
  return Array.from(pages).sort((a, b) => a - b);
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const mode = formData.get("mode") as string; // "extract" | "split_all"

    if (!file || file.type !== "application/pdf") {
      return NextResponse.json({ error: "Please provide a valid PDF file." }, { status: 400 });
    }

    const fileBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(fileBuffer);
    const totalPages = pdf.getPageCount();

    if (mode === "extract") {
      const rangesStr = formData.get("ranges") as string;
      if (!rangesStr) {
        return NextResponse.json({ error: "Ranges required for extract mode." }, { status: 400 });
      }

      const pageIndices = parseRanges(rangesStr, totalPages);
      if (pageIndices.length === 0) {
        return NextResponse.json({ error: "Invalid or out-of-bounds page ranges." }, { status: 400 });
      }

      const extractedPdf = await PDFDocument.create();
      const copiedPages = await extractedPdf.copyPages(pdf, pageIndices);
      copiedPages.forEach((page) => extractedPdf.addPage(page));

      const pdfBytes = await extractedPdf.save();

      return new NextResponse(Buffer.from(pdfBytes) as unknown as BodyInit, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="extracted_pages.pdf"',
        },
      });
    } else if (mode === "split_all") {
      const zip = new JSZip();

      for (let i = 0; i < totalPages; i++) {
        const singlePdf = await PDFDocument.create();
        const [copiedPage] = await singlePdf.copyPages(pdf, [i]);
        singlePdf.addPage(copiedPage);
        const singlePdfBytes = await singlePdf.save();
        
        // Pad page number with zeros for nice sorting (e.g., page_01.pdf)
        const pageNum = String(i + 1).padStart(String(totalPages).length, "0");
        zip.file(`page_${pageNum}.pdf`, singlePdfBytes);
      }

      const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

      return new NextResponse(zipBuffer as unknown as BodyInit, {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": 'attachment; filename="split_pages.zip"',
        },
      });
    } else {
      return NextResponse.json({ error: "Invalid split mode." }, { status: 400 });
    }
  } catch (error: unknown) {
    console.error("PDF Split API Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while splitting the PDF." },
      { status: 500 }
    );
  }
}
