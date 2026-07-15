import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

export const maxDuration = 60; // 60 seconds max duration

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "Please provide at least 2 PDF files to merge." },
        { status: 400 }
      );
    }

    // Verify all are PDFs
    for (const file of files) {
      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: `File ${file.name} is not a valid PDF.` },
          { status: 400 }
        );
      }
    }

    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      try {
        const fileBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(fileBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      } catch (err) {
        console.error(`Error processing file ${file.name}:`, err);
        return NextResponse.json(
          { error: `Failed to process file ${file.name}. It may be corrupted or password-protected.` },
          { status: 400 }
        );
      }
    }

    const mergedPdfBytes = await mergedPdf.save();

    return new NextResponse(Buffer.from(mergedPdfBytes) as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=merged.pdf",
      },
    });
  } catch (error: unknown) {
    console.error("PDF Merge API Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while merging the PDFs." },
      { status: 500 }
    );
  }
}
