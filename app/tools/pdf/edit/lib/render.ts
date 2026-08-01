import { RENDER_SCALE, PageDims, PageImage } from "./types";

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

function getPdfjs() {
  if (typeof window === "undefined") {
    throw new Error("PDF rendering is only available in the browser.");
  }
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${mod.version}/build/pdf.worker.min.mjs`;
      return mod;
    });
  }
  return pdfjsPromise;
}

export interface LoadedPdf {
  doc: import("pdfjs-dist").PDFDocumentProxy;
  pageCount: number;
  dims: Record<number, PageDims>;
}

export interface PageTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily?: string;
  fontWeight?: "bold" | "normal";
  fontStyle?: "italic" | "normal";
  color?: string;
}

const pageCache = new Map<number, PageImage>();
const textCache = new Map<number, PageTextItem[]>();

export function clearPageCache() {
  pageCache.clear();
  textCache.clear();
}

export async function loadPdf(file: File): Promise<LoadedPdf> {
  const pdfjsLib = await getPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjsLib.getDocument({ data }).promise;
  const pageCount = doc.numPages;
  const dims: Record<number, PageDims> = {};

  for (let i = 0; i < pageCount; i++) {
    const page = await doc.getPage(i + 1);
    const viewport = page.getViewport({ scale: RENDER_SCALE });
    dims[i] = {
      width: Math.ceil(viewport.width),
      height: Math.ceil(viewport.height),
    };
  }

  return { doc, pageCount, dims };
}

export async function renderPageImage(
  doc: import("pdfjs-dist").PDFDocumentProxy,
  pageIndex: number
): Promise<PageImage> {
  const cached = pageCache.get(pageIndex);
  if (cached) return cached;

  await getPdfjs();
  const page = await doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale: RENDER_SCALE });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not supported in this browser.");

  await page.render({ canvas, canvasContext: ctx, viewport }).promise;

  const image: PageImage = {
    index: pageIndex,
    url: canvas.toDataURL("image/png"),
  };
  pageCache.set(pageIndex, image);
  return image;
}

interface RawTextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName?: string;
  hasEOL: boolean;
}

export function parseExactFontInfo(
  rawFontName?: string,
  styleFontFamily?: string,
  pdfFontObj?: any
): { name: string; isBold: boolean; isItalic: boolean } {
  let fontStr = "";
  let isBold = false;
  let isItalic = false;

  if (pdfFontObj) {
    if (pdfFontObj.name) fontStr = pdfFontObj.name;
    if (pdfFontObj.bold !== undefined) isBold = Boolean(pdfFontObj.bold);
    if (pdfFontObj.italic !== undefined) isItalic = Boolean(pdfFontObj.italic);
  }

  if (!fontStr && styleFontFamily) {
    fontStr = styleFontFamily.replace(/,.*$/, "").replace(/['"]/g, "").trim();
  }
  if (!fontStr && rawFontName) {
    fontStr = rawFontName;
  }
  if (!fontStr) return { name: "Helvetica", isBold: false, isItalic: false };

  const rawLower = fontStr.toLowerCase();
  if (!isBold) {
    isBold = /bold|black|heavy|semibold|extrabold|700|800|900|-b$/i.test(rawLower);
  }
  if (!isItalic) {
    isItalic = /italic|oblique|-i$/i.test(rawLower);
  }

  fontStr = fontStr.replace(/^[A-Z]{6}\+/, "").trim();
  fontStr = fontStr.replace(/PSMT$|MT$/i, "");

  if (!fontStr.includes(" ")) {
    fontStr = fontStr.replace(/([a-z])([A-Z])/g, "$1 $2");
  }

  const familyOnly = fontStr
    .replace(/[-,\s]?(Bold|Italic|Oblique|Regular|Medium|Light|Thin|Black|SemiBold|ExtraBold|Heavy|Normal).*/i, "")
    .trim();

  const base = familyOnly || fontStr;

  const lower = base.toLowerCase();
  let name = base;
  if (lower.includes("times") || lower.includes("roman")) name = "Times New Roman";
  else if (lower.includes("courier")) name = "Courier New";
  else if (lower.includes("arial")) name = "Arial";
  else if (lower.includes("calibri")) name = "Calibri";
  else if (lower.includes("georgia")) name = "Georgia";
  else if (lower.includes("garamond")) name = "Garamond";
  else if (lower.includes("verdana")) name = "Verdana";
  else if (lower.includes("trebuchet")) name = "Trebuchet MS";
  else if (lower.includes("tahoma")) name = "Tahoma";
  else if (lower.includes("segoe")) name = "Segoe UI";
  else if (lower.includes("roboto")) name = "Roboto";
  else if (lower.includes("opensans") || lower.includes("open sans")) name = "Open Sans";
  else if (lower.includes("cambria")) name = "Cambria";
  else if (lower.includes("palatino")) name = "Palatino";
  else if (lower.includes("helvetica")) name = "Helvetica";
  else if (lower.includes("comic")) name = "Comic Sans MS";

  return { name, isBold, isItalic };
}

async function extractPageColors(page: any, pdfjsLib: any): Promise<Record<number, string>> {
  const colorMap: Record<number, string> = {};
  try {
    const opList = await page.getOperatorList();
    let currentColor = "#111111";
    let textIdx = 0;
    const { fnArray, argsArray } = opList;

    for (let i = 0; i < fnArray.length; i++) {
      const fn = fnArray[i];
      const args = argsArray[i];

      if (fn === pdfjsLib.OPS.setFillRGBColor && args && args.length >= 3) {
        const r = Math.round(args[0]);
        const g = Math.round(args[1]);
        const b = Math.round(args[2]);
        currentColor = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
      } else if (fn === pdfjsLib.OPS.setFillGray && args && args.length >= 1) {
        const g = Math.round(args[0] * 255);
        currentColor = `#${((1 << 24) + (g << 16) + (g << 8) + g).toString(16).slice(1)}`;
      } else if (
        fn === pdfjsLib.OPS.showText ||
        fn === pdfjsLib.OPS.showSpacedText
      ) {
        colorMap[textIdx] = currentColor;
        textIdx++;
      }
    }
  } catch (e) {}
  return colorMap;
}

export async function getPageTextItems(
  doc: import("pdfjs-dist").PDFDocumentProxy,
  pageIndex: number
): Promise<PageTextItem[]> {
  const cached = textCache.get(pageIndex);
  if (cached) return cached;

  const pdfjsLib = await getPdfjs();
  const page = await doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale: RENDER_SCALE });
  const textContent = await page.getTextContent();

  const colorMap = await extractPageColors(page, pdfjsLib);

  const items: PageTextItem[] = [];
  let rawIdx = 0;
  for (const raw of textContent.items) {
    if (!("str" in raw) || !("transform" in raw)) continue;
    const item = raw as RawTextItem;
    if (!item.str.trim()) {
      rawIdx++;
      continue;
    }

    const [a, b] = item.transform;
    const fontSize = Math.hypot(a, b) || 10;
    const fontSizePx = fontSize * RENDER_SCALE;
    const [vx, vy] = viewport.convertToViewportPoint(
      item.transform[4],
      item.transform[5]
    );

    let fontObj: any = null;
    if (page.commonObjs && item.fontName && page.commonObjs.has(item.fontName)) {
      try {
        fontObj = page.commonObjs.get(item.fontName);
      } catch (e) {}
    }

    const styleObj = textContent.styles && item.fontName ? (textContent.styles[item.fontName] as { fontFamily?: string }) : undefined;
    const fontInfo = parseExactFontInfo(item.fontName, styleObj?.fontFamily, fontObj);
    const exactName = fontInfo.name;
    const lower = exactName.toLowerCase();
    let fallback = "sans-serif";
    if (lower.includes("times") || lower.includes("georgia") || lower.includes("garamond") || lower.includes("serif") || lower.includes("palatino") || lower.includes("cambria")) {
      fallback = "serif";
    } else if (lower.includes("courier") || lower.includes("mono") || lower.includes("code") || lower.includes("console")) {
      fallback = "monospace";
    }
    const fontCss = `"${exactName}", ${fallback}`;

    const itemColor = colorMap[rawIdx] || "#111111";
    rawIdx++;

    items.push({
      str: item.str,
      x: vx,
      y: vy - fontSizePx * 0.8,
      width: item.width * RENDER_SCALE,
      height: Math.max(item.height * RENDER_SCALE, fontSizePx),
      fontSize,
      fontFamily: fontCss,
      fontWeight: fontInfo.isBold ? "bold" : "normal",
      fontStyle: fontInfo.isItalic ? "italic" : "normal",
      color: itemColor,
    });
  }

  textCache.set(pageIndex, items);
  return items;
}
