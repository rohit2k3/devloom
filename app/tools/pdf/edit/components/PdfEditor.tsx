"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MousePointer2,
  Type,
  PenLine,
  Signature,
  ImagePlus,
  Highlighter,
  Eraser,
  Undo2,
  Trash2,
  Download,
  Move,
  Loader2,
  RotateCcw,
  FileUp,
  Minus,
  Plus,
  X,
  FileEdit,
  Bold,
  Italic,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { SignatureModal } from "./SignatureModal";
import {
  Annotation,
  ImageAnnotation,
  PageDims,
  RectAnnotation,
  RENDER_SCALE,
  Stroke,
  TextAnnotation,
  Tool,
} from "../lib/types";
import { exportEditedPdf } from "../lib/exportPdf";
import { PageImage } from "../lib/types";
import { PageTextItem } from "../lib/render";

interface PdfEditorProps {
  file: File;
  pageCount: number;
  dims: Record<number, PageDims>;
  getPageImage: (pageIndex: number) => Promise<PageImage>;
  getPageTextItems?: (pageIndex: number) => Promise<PageTextItem[]>;
  onDone: (url: string, filename: string) => void;
  onReplace: () => void;
}

interface DraftRect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "highlight" | "erase";
  color: string;
  opacity: number;
}

interface DragState {
  id: string;
  pageIndex: number;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  mode: "move" | "resize";
  resizeDir?: "nw" | "ne" | "sw" | "se" | "e" | "w";
}

type ResizeDir = NonNullable<DragState["resizeDir"]>;

let uid = 0;
const makeId = () => `ann_${uid++}`;

const strokePoints = (s: Stroke) => {
  const parts: string[] = [];
  for (let i = 0; i < s.points.length; i += 2) {
    parts.push(`${s.points[i]},${s.points[i + 1]}`);
  }
  return parts.join(" ");
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const FONT_OPTIONS = [
  { label: "Sans-Serif (Helvetica / Arial)", value: '"Helvetica", Arial, sans-serif' },
  { label: "Serif (Times New Roman)", value: '"Times New Roman", Times, serif' },
  { label: "Monospace (Courier New)", value: '"Courier New", Courier, monospace' },
  { label: "Calibri", value: '"Calibri", sans-serif' },
  { label: "Georgia", value: '"Georgia", serif' },
  { label: "Verdana", value: '"Verdana", sans-serif' },
  { label: "Trebuchet MS", value: '"Trebuchet MS", sans-serif' },
  { label: "Segoe UI", value: '"Segoe UI", sans-serif' },
  { label: "Garamond", value: '"Garamond", serif' },
  { label: "Palatino", value: '"Palatino", serif' },
  { label: "Roboto", value: '"Roboto", sans-serif' },
];

function renderFontOptions(currentFont: string) {
  const cleanCurrent = currentFont.trim();
  const cleanName = cleanCurrent.replace(/['"]/g, "").replace(/,.*$/, "");
  const exists = FONT_OPTIONS.some(
    (opt) => opt.value.toLowerCase() === cleanCurrent.toLowerCase() ||
             opt.label.toLowerCase().startsWith(cleanName.toLowerCase())
  );

  return (
    <>
      {!exists && cleanName && (
        <option value={currentFont}>{cleanName} (Original Font)</option>
      )}
      {FONT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </>
  );
}

export function PdfEditor({
  file,
  pageCount,
  dims,
  getPageImage,
  getPageTextItems,
  onDone,
  onReplace,
}: PdfEditorProps) {
  const [tool, setTool] = useState<Tool>("select");
  const [currentPage, setCurrentPage] = useState(0);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [draftRect, setDraftRect] = useState<DraftRect | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [showSignature, setShowSignature] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pageImages, setPageImages] = useState<Record<number, string>>({});
  const [viewWidth, setViewWidth] = useState(0);
  const [undoStack, setUndoStack] = useState<
    { annotations: Annotation[]; strokes: Stroke[] }[]
  >([]);

  const [pageTextMap, setPageTextMap] = useState<Record<number, PageTextItem[]>>({});
  const [loadingTextMap, setLoadingTextMap] = useState<Record<number, boolean>>({});

  const [strokeColor, setStrokeColor] = useState("#1a1a2e");
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const [textColor, setTextColor] = useState("#111111");
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState("Helvetica, Arial, sans-serif");
  const [highlightColor, setHighlightColor] = useState("#fde047");
  const [highlightOpacity, setHighlightOpacity] = useState(0.45);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const pagesScrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const imageInputRef = useRef<HTMLInputElement>(null);

  const pageIndices = useMemo(
    () => Array.from({ length: pageCount }, (_, i) => i),
    [pageCount]
  );

  const getFitScale = useCallback(
    (pageIndex: number) => {
      const dim = dims[pageIndex];
      if (!dim) return 1;
      if (viewWidth <= 48) return 1;
      return Math.min(1, (viewWidth - 48) / dim.width);
    },
    [dims, viewWidth]
  );

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ensurePageLoaded = useCallback(
    (index: number) => {
      getPageImage(index)
        .then((img) => {
          setPageImages((prev) =>
            prev[index] ? prev : { ...prev, [index]: img.url }
          );
        })
        .catch(() => {});
    },
    [getPageImage]
  );

  useEffect(() => {
    const start = Math.max(0, currentPage - 1);
    const end = Math.min(pageCount - 1, currentPage + 2);
    for (let i = start; i <= end; i++) {
      ensurePageLoaded(i);
    }
  }, [currentPage, pageCount, ensurePageLoaded]);

  const ensurePageTextLoaded = useCallback(
    (index: number) => {
      if (!getPageTextItems || pageTextMap[index] || loadingTextMap[index]) return;
      setLoadingTextMap((prev) => ({ ...prev, [index]: true }));
      getPageTextItems(index)
        .then((items) => {
          setPageTextMap((prev) => ({ ...prev, [index]: items }));
        })
        .catch((err) => {
          console.error("Error loading page text items:", err);
        })
        .finally(() => {
          setLoadingTextMap((prev) => ({ ...prev, [index]: false }));
        });
    },
    [getPageTextItems, pageTextMap, loadingTextMap]
  );

  useEffect(() => {
    if (tool === "edit-text") {
      ensurePageTextLoaded(currentPage);
      if (currentPage + 1 < pageCount) ensurePageTextLoaded(currentPage + 1);
    }
  }, [tool, currentPage, pageCount, ensurePageTextLoaded]);

  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [...prev, { annotations, strokes }].slice(-50));
  }, [annotations, strokes]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setAnnotations(last.annotations);
      setStrokes(last.strokes);
      return prev.slice(0, -1);
    });
    setSelectedId(null);
    setEditingTextId(null);
  }, []);

  const handleSelectExistingText = useCallback(
    (pageIndex: number, item: PageTextItem) => {
      pushUndo();
      const id = makeId();
      const fontPt = Math.max(6, Math.min(96, Math.round(item.fontSize)));
      const ann: TextAnnotation = {
        id,
        type: "text",
        pageIndex,
        x: item.x,
        y: item.y,
        width: Math.max(item.width + 16, 120),
        text: item.str,
        fontSize: fontPt,
        fontFamily: item.fontFamily || "Helvetica, Arial, sans-serif",
        fontWeight: item.fontWeight || "normal",
        fontStyle: item.fontStyle || "normal",
        color: item.color || textColor || "#111111",
        cover: {
          x: Math.max(0, item.x - 2),
          y: Math.max(0, item.y - 2),
          width: item.width + 6,
          height: item.height + 4,
        },
      };
      if (item.fontFamily) setFontFamily(item.fontFamily);
      if (item.color) setTextColor(item.color);
      setAnnotations((prev) => [...prev, ann]);
      setSelectedId(id);
      setEditingTextId(id);
      setTool("select");
    },
    [pushUndo, textColor]
  );

  const deleteById = useCallback((id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (!selectedId) return;
    pushUndo();
    deleteById(selectedId);
    setSelectedId(null);
    setEditingTextId(null);
  }, [selectedId, pushUndo, deleteById]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedId &&
        editingTextId !== selectedId
      ) {
        const el = document.activeElement;
        if (
          el &&
          (el.tagName === "INPUT" ||
            el.tagName === "TEXTAREA" ||
            el.tagName === "SELECT")
        ) {
          return;
        }
        e.preventDefault();
        handleDeleteSelected();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, editingTextId, handleDeleteSelected]);

  const toPagePoint = useCallback(
    (e: React.PointerEvent, pageIndex: number) => {
      const el = pageRefs.current[pageIndex];
      const dim = dims[pageIndex];
      if (!el || !dim) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      const fs = getFitScale(pageIndex);
      return {
        x: (e.clientX - rect.left) / fs,
        y: (e.clientY - rect.top) / fs,
      };
    },
    [dims, getFitScale]
  );

  const handlePagePointerDown = useCallback(
    (e: React.PointerEvent, pageIndex: number) => {
      if (tool === "select") {
        setSelectedId(null);
        setEditingTextId(null);
        return;
      }
      const { x, y } = toPagePoint(e, pageIndex);
      const dim = dims[pageIndex];
      if (!dim) return;

      if (tool === "text") {
        pushUndo();
        const id = makeId();
        const ann: TextAnnotation = {
          id,
          type: "text",
          pageIndex,
          x: clamp(x, 0, dim.width - 10),
          y: clamp(y, 0, dim.height - 10),
          width: 220,
          text: "",
          fontSize,
          fontFamily,
          color: textColor,
        };
        setAnnotations((prev) => [...prev, ann]);
        setSelectedId(id);
        setEditingTextId(id);
        setTool("select");
        return;
      }

      if (tool === "highlight" || tool === "erase") {
        const kind = tool;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDraftRect({
          x,
          y,
          w: 0,
          h: 0,
          kind,
          color: kind === "highlight" ? highlightColor : "#ffffff",
          opacity: kind === "highlight" ? highlightOpacity : 1,
        });
        return;
      }

      if (tool === "draw") {
        e.currentTarget.setPointerCapture(e.pointerId);
        setActiveStroke({
          id: makeId(),
          pageIndex,
          color: strokeColor,
          width: strokeWidth,
          points: [x, y],
        });
      }
    },
    [
      tool,
      toPagePoint,
      dims,
      pushUndo,
      fontSize,
      textColor,
      highlightColor,
      highlightOpacity,
      strokeColor,
      strokeWidth,
    ]
  );

  const handlePagePointerMove = useCallback(
    (e: React.PointerEvent, pageIndex: number) => {
      const { x, y } = toPagePoint(e, pageIndex);
      setActiveStroke((prev) =>
        prev && prev.pageIndex === pageIndex
          ? { ...prev, points: [...prev.points, x, y] }
          : prev
      );
      setDraftRect((prev) =>
        prev ? { ...prev, w: x - prev.x, h: y - prev.y } : prev
      );
    },
    [toPagePoint]
  );

  const handlePagePointerUp = useCallback(
    (_e: React.PointerEvent, pageIndex: number) => {
      if (activeStroke && activeStroke.pageIndex === pageIndex) {
        if (activeStroke.points.length >= 4) {
          pushUndo();
          setStrokes((s) => [...s, activeStroke]);
        }
        setActiveStroke(null);
      }

      if (draftRect) {
        const nx = draftRect.w >= 0 ? draftRect.x : draftRect.x + draftRect.w;
        const ny = draftRect.h >= 0 ? draftRect.y : draftRect.y + draftRect.h;
        const w = Math.abs(draftRect.w);
        const h = Math.abs(draftRect.h);
        if (w > 4 && h > 4) {
          pushUndo();
          const id = makeId();
          const ann: RectAnnotation = {
            id,
            type: "rect",
            pageIndex,
            x: nx,
            y: ny,
            width: w,
            height: h,
            color: draftRect.color,
            opacity: draftRect.opacity,
            kind: draftRect.kind,
          };
          setAnnotations((a) => [...a, ann]);
          setSelectedId(id);
        }
        setDraftRect(null);
      }
    },
    [activeStroke, draftRect, pushUndo]
  );

  const handleAnnotationPointerDown = useCallback(
    (e: React.PointerEvent, ann: Annotation) => {
      e.stopPropagation();
      setSelectedId(ann.id);
      setEditingTextId(null);
      setDragState({
        id: ann.id,
        pageIndex: ann.pageIndex,
        startX: e.clientX,
        startY: e.clientY,
        origX: ann.x,
        origY: ann.y,
        origW: (ann as ImageAnnotation | RectAnnotation).width ?? 0,
        origH: (ann as ImageAnnotation | RectAnnotation).height ?? 0,
        mode: "move",
      });
    },
    []
  );

  const handleTextPointerDown = useCallback(
    (e: React.MouseEvent, ann: Annotation) => {
      e.stopPropagation();
      setSelectedId(ann.id);
      if (editingTextId === ann.id) {
        setEditingTextId(null);
        return;
      }
      setEditingTextId(ann.id);
    },
    [editingTextId]
  );

  const handleResizeHandleDown = useCallback(
    (e: React.PointerEvent, ann: Annotation, dir: ResizeDir) => {
      e.stopPropagation();
      e.preventDefault();
      setSelectedId(ann.id);
      setEditingTextId(null);
      setDragState({
        id: ann.id,
        pageIndex: ann.pageIndex,
        startX: e.clientX,
        startY: e.clientY,
        origX: ann.x,
        origY: ann.y,
        origW: ann.width ?? 30,
        origH: (ann as ImageAnnotation | RectAnnotation).height ?? 20,
        mode: "resize",
        resizeDir: dir,
      });
    },
    []
  );

  useEffect(() => {
    if (!dragState) return;
    const onMove = (e: PointerEvent) => {
      const dim = dims[dragState.pageIndex];
      const fs = getFitScale(dragState.pageIndex);
      const dx = (e.clientX - dragState.startX) / fs;
      const dy = (e.clientY - dragState.startY) / fs;

      setAnnotations((prev) =>
        prev.map((a) => {
          if (a.id !== dragState.id) return a;
          if (dragState.mode === "move") {
            const w = a.width ?? 20;
            const h = (a as ImageAnnotation | RectAnnotation).height ?? 20;
            return {
              ...a,
              x: clamp(dragState.origX + dx, 0, Math.max(0, dim.width - w)),
              y: clamp(dragState.origY + dy, 0, Math.max(0, dim.height - h)),
            };
          }
          const dir = dragState.resizeDir!;
          let nx = dragState.origX;
          let ny = dragState.origY;
          let nw = dragState.origW;
          let nh = dragState.origH;
          if (dir.includes("e")) nw = dragState.origW + dx;
          if (dir.includes("w")) {
            nw = dragState.origW - dx;
            nx = dragState.origX + dx;
          }
          if (dir.includes("s")) nh = dragState.origH + dy;
          if (dir.includes("n")) {
            nh = dragState.origH - dy;
            ny = dragState.origY + dy;
          }
          nw = clamp(nw, 30, dim.width);
          nh = clamp(nh, 12, dim.height);
          if (a.type === "text") {
            return { ...a, x: nx, y: ny, width: nw };
          }
          return { ...a, x: nx, y: ny, width: nw, height: nh };
        })
      );
    };
    const onUp = () => setDragState(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragState, dims, getFitScale]);

  const updateText = useCallback((id: string, text: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id && a.type === "text" ? { ...a, text } : a))
    );
  }, []);

  const handleAddSignature = useCallback(
    (src: string) => {
      setShowSignature(false);
      const img = new Image();
      img.onload = () => {
        pushUndo();
        const dim = dims[currentPage];
        if (!dim) return;
        const w = Math.min(dim.width * 0.5, img.width);
        const h = Math.max(12, w * (img.height / img.width));
        const id = makeId();
        const ann: ImageAnnotation = {
          id,
          type: "image",
          pageIndex: currentPage,
          x: (dim.width - w) / 2,
          y: dim.height * 0.12,
          width: w,
          height: h,
          src,
          kind: "signature",
        };
        setAnnotations((prev) => [...prev, ann]);
        setSelectedId(id);
        setTool("select");
      };
      img.src = src;
    },
    [currentPage, dims, pushUndo]
  );

  const handleAddImageFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      e.target.value = "";
      if (!selected) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          pushUndo();
          const dim = dims[currentPage];
          if (!dim) return;
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const w = Math.min(dim.width * 0.6, img.width);
          const h = Math.max(12, w * (img.height / img.width));
          const id = makeId();
          const ann: ImageAnnotation = {
            id,
            type: "image",
            pageIndex: currentPage,
            x: (dim.width - w) / 2,
            y: (dim.height - h) / 2,
            width: w,
            height: h,
            src: canvas.toDataURL("image/png"),
            kind: "upload",
          };
          setAnnotations((prev) => [...prev, ann]);
          setSelectedId(id);
          setTool("select");
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(selected);
    },
    [currentPage, dims, pushUndo]
  );

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const { bytes } = await exportEditedPdf(file, annotations, strokes, dims);
      const blob = new Blob([bytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const name = file.name.replace(/\.pdf$/i, "") + "_edited.pdf";
      onDone(url, name);
    } catch (err) {
      console.error("PDF export error:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to export PDF. Please try again."
      );
    } finally {
      setExporting(false);
    }
  }, [file, annotations, strokes, dims, onDone]);

  const scrollToPage = useCallback((index: number) => {
    setCurrentPage(index);
    const el = pageRefs.current[index];
    const container = pagesScrollRef.current;
    if (el && container) {
      container.scrollTo({
        top: el.offsetTop - container.offsetTop - 8,
        behavior: "smooth",
      });
    }
  }, []);

  const handleScroll = useCallback(() => {
    const container = pagesScrollRef.current;
    if (!container) return;
    const top = container.scrollTop + 80;
    let best = 0;
    const sorted = Object.keys(pageRefs.current)
      .map(Number)
      .sort((a, b) => a - b);
    for (const idx of sorted) {
      const el = pageRefs.current[idx];
      if (el && el.offsetTop <= top) best = idx;
    }
    setCurrentPage(best);
  }, []);

  const selectedAnnotation = useMemo(
    () => annotations.find((a) => a.id === selectedId) || null,
    [annotations, selectedId]
  );

  const hasAnnotations = annotations.length > 0 || strokes.length > 0;

  const tools: {
    key: Tool;
    label: string;
    icon: typeof MousePointer2;
  }[] = [
    { key: "select", label: "Select / Move", icon: MousePointer2 },
    { key: "edit-text", label: "Edit Existing Text", icon: FileEdit },
    { key: "text", label: "Add Text", icon: Type },
    { key: "draw", label: "Draw", icon: PenLine },
    { key: "highlight", label: "Highlight", icon: Highlighter },
    { key: "erase", label: "Erase", icon: Eraser },
  ];

  return (
    <div className="w-full">
      {showSignature && (
        <SignatureModal
          onAdd={handleAddSignature}
          onClose={() => setShowSignature(false)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b bg-muted/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
            <FileUp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {pageCount} page{pageCount > 1 ? "s" : ""} · Changes are applied
              over the original file
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="flex items-center gap-1.5 px-3 h-10 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
            Undo
          </button>
          <button
            type="button"
            onClick={onReplace}
            className="flex items-center gap-1.5 px-3 h-10 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors"
            title="Choose a different file"
          >
            <RotateCcw className="w-4 h-4" />
            Replace
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-4 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {exporting ? "Exporting..." : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 border-b">
        <div className="flex items-center gap-1.5">
          {tools.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTool(key);
                setEditingTextId(null);
              }}
              className={cn(
                "flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium transition-colors",
                tool === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              title={label}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden md:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-border hidden sm:block" />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSignature(true)}
            className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium border border-input bg-background hover:bg-muted transition-colors"
            title="Add a signature"
          >
            <Signature className="w-4 h-4" />
            <span className="hidden md:inline">Signature</span>
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium border border-input bg-background hover:bg-muted transition-colors"
            title="Add an image"
          >
            <ImagePlus className="w-4 h-4" />
            <span className="hidden md:inline">Image</span>
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAddImageFile}
          />
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={!selectedId}
            className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium text-destructive border border-destructive/30 bg-background hover:bg-destructive/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete selected element (Del)"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden md:inline">Delete</span>
          </button>
        </div>
      </div>

      {(tool === "draw" ||
        tool === "text" ||
        tool === "highlight" ||
        selectedAnnotation) && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 border-b bg-muted/10">
          {selectedAnnotation?.type === "text" && (
            <>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Font
                <select
                  value={selectedAnnotation.fontFamily || fontFamily}
                  onChange={(e) => {
                    const newFont = e.target.value;
                    setFontFamily(newFont);
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId && a.type === "text"
                          ? { ...a, fontFamily: newFont }
                          : a
                      )
                    );
                  }}
                  className="h-8 px-2 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {renderFontOptions(selectedAnnotation.fontFamily || fontFamily)}
                </select>
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId && a.type === "text"
                          ? { ...a, fontWeight: a.fontWeight === "bold" ? "normal" : "bold" }
                          : a
                      )
                    )
                  }
                  className={cn(
                    "w-8 h-8 rounded-md border border-input flex items-center justify-center transition-colors",
                    selectedAnnotation.fontWeight === "bold"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "bg-background hover:bg-muted"
                  )}
                  title="Toggle Bold"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId && a.type === "text"
                          ? { ...a, fontStyle: a.fontStyle === "italic" ? "normal" : "italic" }
                          : a
                      )
                    )
                  }
                  className={cn(
                    "w-8 h-8 rounded-md border border-input flex items-center justify-center transition-colors",
                    selectedAnnotation.fontStyle === "italic"
                      ? "bg-primary text-primary-foreground italic"
                      : "bg-background hover:bg-muted"
                  )}
                  title="Toggle Italic"
                >
                  <Italic className="w-4 h-4" />
                </button>
              </div>

              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Font size
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? { ...a, fontSize: Math.max(6, a.fontSize - 1) }
                            : a
                        )
                      )
                    }
                    className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    value={selectedAnnotation.fontSize}
                    onChange={(e) =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? {
                                ...a,
                                fontSize: Math.max(
                                  4,
                                  Math.min(96, Number(e.target.value) || 4)
                                ),
                              }
                            : a
                        )
                      )
                    }
                    className="w-16 h-8 px-2 text-sm rounded-md border border-input bg-background text-center focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? { ...a, fontSize: Math.min(96, a.fontSize + 1) }
                            : a
                        )
                      )
                    }
                    className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Box width
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? { ...a, width: Math.max(30, a.width - 20) }
                            : a
                        )
                      )
                    }
                    className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    value={Math.round(selectedAnnotation.width)}
                    onChange={(e) =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? {
                                ...a,
                                width: Math.max(30, Number(e.target.value) || 30),
                              }
                            : a
                        )
                      )
                    }
                    className="w-16 h-8 px-2 text-sm rounded-md border border-input bg-background text-center focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAnnotations((prev) =>
                        prev.map((a) =>
                          a.id === selectedId && a.type === "text"
                            ? { ...a, width: a.width + 20 }
                            : a
                        )
                      )
                    }
                    className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Color
                <input
                  type="color"
                  value={selectedAnnotation.color}
                  onChange={(e) =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId && a.type === "text"
                          ? { ...a, color: e.target.value }
                          : a
                      )
                    )
                  }
                  className="w-8 h-8 rounded-md border border-input bg-background cursor-pointer"
                />
              </label>
            </>
          )}

          {(selectedAnnotation?.type === "image" ||
            selectedAnnotation?.type === "rect") && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              {selectedAnnotation.type === "image" ? "Width" : "Size"}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId
                          ? {
                              ...a,
                              width: Math.max(12, a.width - 10),
                              height: Math.max(
                                12,
                                (a as ImageAnnotation | RectAnnotation).height -
                                  10
                              ),
                            }
                          : a
                      )
                    )
                  }
                  className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  value={Math.round(
                    (selectedAnnotation as ImageAnnotation | RectAnnotation)
                      .width
                  )}
                  onChange={(e) => {
                    const ratio =
                      (selectedAnnotation as ImageAnnotation | RectAnnotation)
                        .height /
                      (selectedAnnotation as ImageAnnotation | RectAnnotation)
                        .width;
                    const w = Math.max(12, Number(e.target.value) || 12);
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId
                          ? { ...a, width: w, height: w * ratio }
                          : a
                      )
                    );
                  }}
                  className="w-16 h-8 px-2 text-sm rounded-md border border-input bg-background text-center focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId
                          ? {
                              ...a,
                              width: a.width + 10,
                              height:
                                (a as ImageAnnotation | RectAnnotation).height +
                                10,
                            }
                          : a
                      )
                    )
                  }
                  className="w-7 h-8 rounded-md border border-input bg-background flex items-center justify-center hover:bg-muted"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </label>
          )}

          {selectedAnnotation?.type === "rect" &&
            selectedAnnotation.kind === "highlight" && (
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Color
                <input
                  type="color"
                  value={selectedAnnotation.color}
                  onChange={(e) =>
                    setAnnotations((prev) =>
                      prev.map((a) =>
                        a.id === selectedId
                          ? { ...a, color: e.target.value }
                          : a
                      )
                    )
                  }
                  className="w-8 h-8 rounded-md border border-input bg-background cursor-pointer"
                />
              </label>
            )}

          {tool === "draw" && (
            <>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Pen color
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  className="w-8 h-8 rounded-md border border-input bg-background cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Thickness
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="w-32 accent-primary"
                />
                <span className="text-xs w-8">{strokeWidth}px</span>
              </label>
            </>
          )}

          {tool === "text" && !selectedAnnotation && (
            <>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Default font
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="h-8 px-2 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {renderFontOptions(fontFamily)}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Default font size
                <input
                  type="number"
                  value={fontSize}
                  onChange={(e) =>
                    setFontSize(
                      Math.max(4, Math.min(96, Number(e.target.value) || 4))
                    )
                  }
                  className="w-16 h-8 px-2 text-sm rounded-md border border-input bg-background text-center focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Color
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-8 h-8 rounded-md border border-input bg-background cursor-pointer"
                />
              </label>
            </>
          )}

          {tool === "highlight" && (
            <>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Highlight color
                <input
                  type="color"
                  value={highlightColor}
                  onChange={(e) => setHighlightColor(e.target.value)}
                  className="w-8 h-8 rounded-md border border-input bg-background cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Opacity
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={highlightOpacity}
                  onChange={(e) => setHighlightOpacity(Number(e.target.value))}
                  className="w-32 accent-primary"
                />
              </label>
            </>
          )}

          {selectedAnnotation?.type === "text" && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium text-destructive border border-destructive/30 bg-background hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete text
            </button>
          )}
        </div>
      )}

      <div className="flex" style={{ height: "min(72vh, 760px)", minHeight: 480 }}>
        <div className="w-24 sm:w-28 shrink-0 overflow-y-auto border-r bg-muted/10 p-2 space-y-3">
          {pageIndices.map((index) => {
            const dim = dims[index];
            const active = index === currentPage;
            return (
              <Thumbnail
                key={index}
                index={index}
                dim={dim}
                active={active}
                url={pageImages[index]}
                needsLoad={!pageImages[index]}
                load={() => ensurePageLoaded(index)}
                onClick={() => scrollToPage(index)}
              />
            );
          })}
        </div>

        <div
          ref={pagesScrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-auto bg-muted/40 p-4 sm:p-6"
        >
          <div ref={workspaceRef} className="mx-auto max-w-[900px]">
            {pageIndices.map((index) => {
              const dim = dims[index];
              const fs = getFitScale(index);
              const pageAnnotations = annotations.filter(
                (a) => a.pageIndex === index
              );
              const pageStrokes = strokes.filter((s) => s.pageIndex === index);
              const displayFont = (pt: number) => pt * RENDER_SCALE * fs;

              return (
                <div key={index} className="mb-6 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Page {index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAnnotations((prev) => prev.filter((a) => a.pageIndex !== index))}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                        title="Clear this page"
                      >
                        Clear page
                      </button>
                    </div>
                  </div>

                  <div
                    ref={(el) => {
                      pageRefs.current[index] = el;
                    }}
                    onPointerDown={(e) => handlePagePointerDown(e, index)}
                    onPointerMove={(e) => handlePagePointerMove(e, index)}
                    onPointerUp={(e) => handlePagePointerUp(e, index)}
                    className={cn(
                      "relative mx-auto rounded-sm bg-white shadow-xl overflow-hidden select-none",
                      tool === "select" ? "cursor-default" : "cursor-crosshair"
                    )}
                    style={{
                      width: dim.width * fs,
                      height: dim.height * fs,
                    }}
                  >
                    <img
                      src={pageImages[index] || undefined}
                      alt={`Page ${index + 1}`}
                      draggable={false}
                      className="w-full h-full object-fill select-none pointer-events-none"
                      style={{ opacity: pageImages[index] ? 1 : 0 }}
                    />
                    {!pageImages[index] && (
                      <div className="absolute inset-0 flex items-center justify-center bg-muted">
                        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
                      </div>
                    )}

                    <svg
                      width={dim.width * fs}
                      height={dim.height * fs}
                      viewBox={`0 0 ${dim.width} ${dim.height}`}
                      className="absolute inset-0 pointer-events-none"
                    >
                      {pageStrokes.map((stroke) => (
                        <polyline
                          key={stroke.id}
                          points={strokePoints(stroke)}
                          fill="none"
                          stroke={stroke.color}
                          strokeWidth={stroke.width}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {activeStroke && activeStroke.pageIndex === index && (
                        <polyline
                          points={strokePoints(activeStroke)}
                          fill="none"
                          stroke={activeStroke.color}
                          strokeWidth={activeStroke.width}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                    </svg>

                    {draftRect && (
                      <div
                        className="absolute pointer-events-none border border-primary/60"
                        style={{
                          left: (draftRect.w >= 0 ? draftRect.x : draftRect.x + draftRect.w) * fs,
                          top: (draftRect.h >= 0 ? draftRect.y : draftRect.y + draftRect.h) * fs,
                          width: Math.abs(draftRect.w) * fs,
                          height: Math.abs(draftRect.h) * fs,
                          backgroundColor: draftRect.color,
                          opacity: draftRect.opacity,
                        }}
                      />
                    )}

                    {pageAnnotations.map((ann) => {
                      if (ann.type === "text") {
                        const isEditing = editingTextId === ann.id;
                        return (
                          <React.Fragment key={ann.id}>
                            {ann.cover && (
                              <div
                                className="absolute bg-white pointer-events-none"
                                style={{
                                  left: ann.cover.x * fs,
                                  top: ann.cover.y * fs,
                                  width: ann.cover.width * fs,
                                  height: ann.cover.height * fs,
                                  zIndex: 1,
                                }}
                              />
                            )}
                            <div
                              className="absolute"
                              style={{
                                left: ann.x * fs,
                                top: ann.y * fs,
                                width: ann.width * fs,
                                zIndex: 2,
                              }}
                            >
                              {isEditing ? (
                                <textarea
                                  value={ann.text}
                                  onChange={(e) => {
                                    updateText(ann.id, e.target.value);
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                  }}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onBlur={() => setEditingTextId(null)}
                                  autoFocus
                                  placeholder="Type here..."
                                  className="w-full resize-none bg-transparent outline-none overflow-hidden"
                                  style={{
                                    fontSize: displayFont(ann.fontSize),
                                    fontFamily: ann.fontFamily || "Helvetica, Arial, sans-serif",
                                    fontWeight: ann.fontWeight || "normal",
                                    fontStyle: ann.fontStyle || "normal",
                                    color: ann.color,
                                    lineHeight: 1.2,
                                    minHeight: displayFont(ann.fontSize) * 1.3,
                                  }}
                                />
                              ) : (
                                <div
                                  onPointerDown={(e) =>
                                    handleAnnotationPointerDown(e, ann)
                                  }
                                  onDoubleClick={(e) =>
                                    handleTextPointerDown(e, ann)
                                  }
                                  className={cn(
                                    "whitespace-pre-wrap break-words cursor-move",
                                    selectedId === ann.id &&
                                      "ring-1 ring-primary/70 rounded-sm"
                                  )}
                                  style={{
                                    fontSize: displayFont(ann.fontSize),
                                    fontFamily: ann.fontFamily || "Helvetica, Arial, sans-serif",
                                    fontWeight: ann.fontWeight || "normal",
                                    fontStyle: ann.fontStyle || "normal",
                                    color: ann.color,
                                    lineHeight: 1.2,
                                  }}
                                >
                                  {ann.text || (
                                    <span className="text-muted-foreground italic">
                                      (Erased)
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </React.Fragment>
                        );
                      }
                      if (ann.type === "image") {
                        return (
                          <div
                            key={ann.id}
                            onPointerDown={(e) =>
                              handleAnnotationPointerDown(e, ann)
                            }
                            className={cn(
                              "absolute cursor-move",
                              selectedId === ann.id &&
                                "ring-1 ring-primary/70"
                            )}
                            style={{
                              left: ann.x * fs,
                              top: ann.y * fs,
                              width: ann.width * fs,
                              height: ann.height * fs,
                            }}
                          >
                            <img
                              src={ann.src}
                              alt=""
                              draggable={false}
                              className="w-full h-full object-contain pointer-events-none"
                            />
                          </div>
                        );
                      }
                      return (
                        <div
                          key={ann.id}
                          onPointerDown={(e) =>
                            handleAnnotationPointerDown(e, ann)
                          }
                          className={cn(
                            "absolute cursor-move",
                            selectedId === ann.id && "ring-1 ring-primary"
                          )}
                          style={{
                            left: ann.x * fs,
                            top: ann.y * fs,
                            width: ann.width * fs,
                            height: ann.height * fs,
                            backgroundColor: ann.color,
                            opacity: ann.opacity,
                          }}
                        />
                      );
                    })}

                    {tool === "edit-text" && (
                      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
                        {loadingTextMap[index] && (
                          <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background/90 text-xs font-medium text-muted-foreground shadow border backdrop-blur-sm pointer-events-auto">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                            Detecting text...
                          </div>
                        )}
                        {!loadingTextMap[index] &&
                          (pageTextMap[index] || []).map((item, itemIdx) => {
                            const isCovered = pageAnnotations.some(
                              (a) =>
                                a.type === "text" &&
                                a.cover &&
                                Math.abs(a.cover.x - item.x) < 8 &&
                                Math.abs(a.cover.y - item.y) < 8
                            );
                            if (isCovered) return null;

                            return (
                              <button
                                key={itemIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectExistingText(index, item);
                                }}
                                className="absolute pointer-events-auto border border-dashed border-primary/70 hover:border-solid hover:border-primary bg-primary/10 hover:bg-primary/25 transition-all rounded-sm cursor-text group"
                                style={{
                                  left: item.x * fs,
                                  top: item.y * fs,
                                  width: Math.max(item.width * fs, 14),
                                  height: Math.max(item.height * fs, 14),
                                }}
                                title={`Click to edit: "${item.str}"`}
                              >
                                <span className="sr-only">Edit text: {item.str}</span>
                              </button>
                            );
                          })}
                      </div>
                    )}

                    {selectedAnnotation &&
                      selectedAnnotation.pageIndex === index &&
                      (() => {
                        const sel = selectedAnnotation;
                        const boxLeft = sel.x * fs;
                        const boxTop = sel.y * fs;
                        const boxW =
                          (sel.type === "text"
                            ? sel.width
                            : (sel as ImageAnnotation | RectAnnotation).width) *
                          fs;
                        const boxH =
                          sel.type === "text"
                            ? displayFont(sel.fontSize) * 1.4
                            : (sel as ImageAnnotation | RectAnnotation).height *
                              fs;

                        const handleBtn: React.CSSProperties = {
                          position: "absolute",
                          width: 10,
                          height: 10,
                          background: "white",
                          border: "2px solid hsl(var(--primary))",
                          borderRadius: 2,
                          cursor: "nwse-resize",
                          zIndex: 20,
                        };

                        return (
                          <div
                            className="absolute pointer-events-none"
                            style={{
                              left: boxLeft - 2,
                              top: boxTop - 2,
                              width: boxW + 4,
                              height: boxH + 4,
                            }}
                          >
                            <div
                              className="absolute inset-0 border-2 border-primary"
                              style={{ pointerEvents: "none" }}
                            />
                            {(
                              [
                                ["nw", "nwse-resize"],
                                ["ne", "nesw-resize"],
                                ["sw", "nesw-resize"],
                                ["se", "nwse-resize"],
                                ["e", "ew-resize"],
                                ["w", "ew-resize"],
                              ] as [ResizeDir, string][]
                            ).map(([dir, cursor]) => (
                              <div
                                key={dir}
                                onPointerDown={(e) =>
                                  handleResizeHandleDown(e, sel, dir)
                                }
                                className="pointer-events-auto"
                                style={{
                                  ...handleBtn,
                                  cursor,
                                  ...(dir.includes("n")
                                    ? { top: -5 }
                                    : dir.includes("s")
                                    ? { bottom: -5 }
                                    : { top: "calc(50% - 5px)" }),
                                  ...(dir.includes("w")
                                    ? { left: -5 }
                                    : dir.includes("e")
                                    ? { right: -5 }
                                    : { left: "calc(50% - 5px)" }),
                                }}
                              />
                            ))}
                            {sel.type === "text" && (
                              <>
                                <div
                                  onPointerDown={(e) =>
                                    handleAnnotationPointerDown(e, sel)
                                  }
                                  className="pointer-events-auto absolute -top-9 left-0 flex items-center gap-1 px-2 h-7 rounded-md bg-primary text-primary-foreground text-xs font-medium cursor-move shadow"
                                >
                                  <Move className="w-3.5 h-3.5" />
                                  Move
                                </div>
                                <button
                                  type="button"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={() => {
                                    pushUndo();
                                    deleteById(sel.id);
                                    setSelectedId(null);
                                    setEditingTextId(null);
                                  }}
                                  className="pointer-events-auto absolute -top-9 right-0 flex items-center justify-center w-7 h-7 rounded-md bg-destructive text-white shadow hover:bg-destructive/90"
                                  title="Delete"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        );
                      })()}
                  </div>
                </div>
              );
            })}

            {!hasAnnotations && (
              <div className="text-center text-sm text-muted-foreground mt-4">
                Select a tool above to add text, drawings, highlights, signatures
                or images to your PDF. Drag elements to position them.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Thumbnail({
  index,
  dim,
  active,
  url,
  needsLoad,
  load,
  onClick,
}: {
  index: number;
  dim: PageDims;
  active: boolean;
  url?: string;
  needsLoad: boolean;
  load: () => void;
  onClick: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!needsLoad) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [needsLoad, load]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-lg border-2 overflow-hidden bg-white transition-colors",
        active
          ? "border-primary shadow-md"
          : "border-border hover:border-primary/50"
      )}
      title={`Page ${index + 1}`}
    >
      <div
        ref={ref}
        className="w-full flex items-center justify-center"
        style={{ aspectRatio: `${dim.width} / ${dim.height}` }}
      >
        {url ? (
          <img
            src={url}
            alt={`Page ${index + 1}`}
            draggable={false}
            className="w-full h-full object-contain"
          />
        ) : (
          <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
        )}
      </div>
    </button>
  );
}
