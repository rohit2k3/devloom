import { PDFDocument, PDFFont, StandardFonts, rgb } from "pdf-lib";
import { Annotation, PageDims, Stroke } from "./types";

interface ExportResult {
  bytes: Uint8Array;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const value = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  const num = parseInt(value, 16);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

function strokeToSvg(strokes: Stroke[], width: number, height: number): string {
  const parts = strokes.map((stroke) => {
    const points: string[] = [];
    for (let i = 0; i < stroke.points.length; i += 2) {
      points.push(`${stroke.points[i]},${stroke.points[i + 1]}`);
    }
    return `<polyline points="${points.join(" ")}" fill="none" stroke="${stroke.color}" stroke-width="${stroke.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join("")}</svg>`;
}

function svgToPng(svg: string, width: number, height: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(width);
      canvas.height = Math.ceil(height);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas 2D context is not supported."));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Failed to rasterize drawing."));
    img.src = url;
  });
}

function drawTextLines(
  page: import("pdf-lib").PDFPage,
  font: PDFFont,
  text: string,
  opts: { x: number; baseline: number; size: number; color: string; width: number }
) {
  const lines = text.split("\n");
  const lineHeight = opts.size * 1.2;
  let y = opts.baseline;

  for (const line of lines) {
    if (!line) {
      y -= lineHeight;
      continue;
    }
    const maxWidth = Math.max(opts.width, opts.size);
    page.drawText(line, {
      x: opts.x,
      y,
      size: opts.size,
      font,
      color: hexToRgb(opts.color),
      maxWidth,
    });
    y -= lineHeight;
  }
}

export async function exportEditedPdf(
  file: File,
  annotations: Annotation[],
  strokes: Stroke[],
  dims: Record<number, PageDims>
): Promise<ExportResult> {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());
  const pdfDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });

  const fontCache: Record<string, PDFFont> = {
    helvetica: await pdfDoc.embedFont(StandardFonts.Helvetica),
    helveticaBold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    helveticaOblique: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
    helveticaBoldOblique: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
    times: await pdfDoc.embedFont(StandardFonts.TimesRoman),
    timesBold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
    timesItalic: await pdfDoc.embedFont(StandardFonts.TimesRomanItalic),
    timesBoldItalic: await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic),
    courier: await pdfDoc.embedFont(StandardFonts.Courier),
    courierBold: await pdfDoc.embedFont(StandardFonts.CourierBold),
    courierOblique: await pdfDoc.embedFont(StandardFonts.CourierOblique),
    courierBoldOblique: await pdfDoc.embedFont(StandardFonts.CourierBoldOblique),
  };

  const getFont = (family?: string, weight?: string, style?: string): PDFFont => {
    const lower = (family || "").toLowerCase();
    const isBold = weight === "bold" || /bold|black|heavy|semibold|extrabold/i.test(lower);
    const isItalic = style === "italic" || /italic|oblique/i.test(lower);

    if (lower.includes("times") || lower.includes("serif") || lower.includes("roman") || lower.includes("georgia") || lower.includes("garamond") || lower.includes("palatino") || lower.includes("cambria")) {
      if (isBold && isItalic) return fontCache.timesBoldItalic;
      if (isBold) return fontCache.timesBold;
      if (isItalic) return fontCache.timesItalic;
      return fontCache.times;
    }

    if (lower.includes("courier") || lower.includes("mono") || lower.includes("code") || lower.includes("console")) {
      if (isBold && isItalic) return fontCache.courierBoldOblique;
      if (isBold) return fontCache.courierBold;
      if (isItalic) return fontCache.courierOblique;
      return fontCache.courier;
    }

    if (isBold && isItalic) return fontCache.helveticaBoldOblique;
    if (isBold) return fontCache.helveticaBold;
    if (isItalic) return fontCache.helveticaOblique;
    return fontCache.helvetica;
  };

  const pageAnnotations: Record<number, Annotation[]> = {};
  for (const ann of annotations) {
    (pageAnnotations[ann.pageIndex] ||= []).push(ann);
  }

  const pageStrokes: Record<number, Stroke[]> = {};
  for (const stroke of strokes) {
    (pageStrokes[stroke.pageIndex] ||= []).push(stroke);
  }

  const pageIndices = new Set([
    ...Object.keys(pageAnnotations).map(Number),
    ...Object.keys(pageStrokes).map(Number),
  ]);

  for (const pageIndex of pageIndices) {
    const page = pdfDoc.getPage(pageIndex);
    const dim = dims[pageIndex];
    const pageWidth = page.getWidth();
    const pageHeight = page.getHeight();
    const scale = dim && dim.width > 0 ? dim.width / pageWidth : 1;

    const currentStrokes = pageStrokes[pageIndex] || [];
    if (currentStrokes.length > 0 && dim) {
      const svg = strokeToSvg(currentStrokes, dim.width, dim.height);
      const png = await svgToPng(svg, dim.width, dim.height);
      const img = await pdfDoc.embedPng(png);
      page.drawImage(img, { x: 0, y: 0, width: pageWidth, height: pageHeight });
    }

    for (const ann of pageAnnotations[pageIndex] || []) {
      if (ann.type === "text") {
        if (ann.cover) {
          page.drawRectangle({
            x: ann.cover.x / scale,
            y: pageHeight - (ann.cover.y + ann.cover.height) / scale,
            width: ann.cover.width / scale,
            height: ann.cover.height / scale,
            color: hexToRgb("#ffffff"),
            opacity: 1,
          });
        }
        if (ann.text) {
          const fontToUse = getFont(ann.fontFamily, ann.fontWeight, ann.fontStyle);
          drawTextLines(page, fontToUse, ann.text, {
            x: ann.x / scale,
            baseline: pageHeight - ann.y / scale - ann.fontSize * 0.8,
            size: ann.fontSize,
            color: ann.color,
            width: ann.width / scale,
          });
        }
      } else if (ann.type === "image") {
        const img = await pdfDoc.embedPng(ann.src);
        page.drawImage(img, {
          x: ann.x / scale,
          y: pageHeight - (ann.y + ann.height) / scale,
          width: ann.width / scale,
          height: ann.height / scale,
        });
      } else {
        page.drawRectangle({
          x: ann.x / scale,
          y: pageHeight - (ann.y + ann.height) / scale,
          width: ann.width / scale,
          height: ann.height / scale,
          color: hexToRgb(ann.color),
          opacity: ann.opacity,
        });
      }
    }
  }

  const bytes = await pdfDoc.save();
  return { bytes };
}
