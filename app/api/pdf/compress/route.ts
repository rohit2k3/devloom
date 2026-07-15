import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";
import os from "os";

const execAsync = promisify(exec);
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const level = formData.get("level") as string; // low, medium, high

    if (!file || file.type !== "application/pdf") {
      return NextResponse.json({ error: "Please provide a valid PDF file." }, { status: 400 });
    }

    // PDFSETTINGS options for Ghostscript
    // /screen (high) -> 72 dpi
    // /ebook (medium) -> 150 dpi
    // /printer (low) -> 300 dpi
    let pdfSettings = "/ebook";
    if (level === "low") pdfSettings = "/printer";
    if (level === "high") pdfSettings = "/screen";

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const tempId = Math.random().toString(36).substring(7) + Date.now();
    const inputPath = path.join(os.tmpdir(), `input_${tempId}.pdf`);
    const outputPath = path.join(os.tmpdir(), `output_${tempId}.pdf`);

    await fs.writeFile(inputPath, fileBuffer);

    // Try multiple ghostscript command names based on OS
    const gsCmds = process.platform === "win32" 
      ? ["gswin64c", "gswin32c", "gs"] 
      : ["gs"];

    let success = false;
    let gsError = "";

    for (const cmd of gsCmds) {
      try {
        const command = `${cmd} -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${pdfSettings} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${inputPath}"`;
        await execAsync(command);
        success = true;
        break; // Success!
      } catch (err: unknown) {
        gsError = err instanceof Error ? err.message : String(err);
        // Continue to the next command
      }
    }

    if (!success) {
      // Clean up input
      await fs.unlink(inputPath).catch(() => {});
      
      console.error("Ghostscript error:", gsError);
      return NextResponse.json(
        { error: "Ghostscript is not installed on this server or failed to process the PDF. Please install Ghostscript to enable compression." },
        { status: 500 }
      );
    }

    const compressedBuffer = await fs.readFile(outputPath);

    // Clean up
    await Promise.all([
      fs.unlink(inputPath).catch(() => {}),
      fs.unlink(outputPath).catch(() => {})
    ]);

    return new NextResponse(compressedBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="compressed.pdf"',
      },
    });
  } catch (error: unknown) {
    console.error("PDF Compress API Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while compressing the PDF." },
      { status: 500 }
    );
  }
}
