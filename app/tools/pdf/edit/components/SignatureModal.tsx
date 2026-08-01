"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Eraser, Type, PenLine, ImagePlus, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignatureModalProps {
  onAdd: (src: string) => void;
  onClose: () => void;
}

type Tab = "draw" | "type" | "upload";

const CANVAS_W = 600;
const CANVAS_H = 240;

const FONTS = [
  { label: "Cursive", value: "'Segoe Script', 'Brush Script MT', cursive" },
  { label: "Classic", value: "'Great Vibes', 'Brush Script MT', cursive" },
  { label: "Bold", value: "'Georgia', 'Times New Roman', serif" },
];

export function SignatureModal({ onAdd, onClose }: SignatureModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<Tab>("draw");
  const [color, setColor] = useState("#1a1a2e");
  const [typedText, setTypedText] = useState("");
  const [fontFamily, setFontFamily] = useState(FONTS[0].value);
  const [hasContent, setHasContent] = useState(false);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    setHasContent(false);
  }, [tab]);

  const drawTypedText = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (!typedText.trim()) {
      setHasContent(false);
      return;
    }

    let size = 64;
    ctx.font = `${size}px ${fontFamily}`;
    let width = ctx.measureText(typedText).width;
    while (width > CANVAS_W - 80 && size > 16) {
      size -= 2;
      ctx.font = `${size}px ${fontFamily}`;
      width = ctx.measureText(typedText).width;
    }

    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(typedText, (CANVAS_W - width) / 2, CANVAS_H / 2 + size * 0.15);
    setHasContent(true);
  };

  useEffect(() => {
    if (tab === "type") {
      const timer = setTimeout(drawTypedText, 30);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typedText, fontFamily, color, tab]);

  const getPointerPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const startDraw = (e: React.PointerEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    setDrawing(true);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    setHasContent(true);
  };

  const moveDraw = (e: React.PointerEvent) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    setDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    setHasContent(false);
    setTypedText("");
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        const ratio = Math.min((CANVAS_W - 40) / img.width, (CANVAS_H - 40) / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        ctx.drawImage(img, (CANVAS_W - w) / 2, (CANVAS_H - h) / 2, w, h);
        setHasContent(true);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const addSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onAdd(canvas.toDataURL("image/png"));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border bg-card shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">Create Signature</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "draw", label: "Draw", icon: PenLine },
                { key: "type", label: "Type", icon: Type },
                { key: "upload", label: "Upload", icon: ImagePlus },
              ] as { key: Tab; label: string; icon: typeof PenLine }[]
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  tab === key
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/40 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full cursor-crosshair touch-none"
              style={{ height: "auto" }}
              onPointerDown={tab === "draw" ? startDraw : undefined}
              onPointerMove={tab === "draw" ? moveDraw : undefined}
              onPointerUp={tab === "draw" ? endDraw : undefined}
              onPointerLeave={tab === "draw" ? endDraw : undefined}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {tab === "type" && (
              <>
                <input
                  type="text"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder="Type your name"
                  className="flex-1 min-w-[180px] h-11 px-4 rounded-lg border border-input bg-background text-base focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="h-11 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {FONTS.map((font) => (
                    <option key={font.label} value={font.value}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </>
            )}

            {tab === "upload" && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 h-11 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors"
              >
                <ImagePlus className="w-4 h-4" />
                Choose Image
              </button>
            )}

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              Color
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-9 h-9 rounded-lg border border-input bg-background cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={clearCanvas}
              className="flex items-center gap-2 px-4 h-11 rounded-lg border border-input bg-background text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Eraser className="w-4 h-4" />
              Clear
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-muted/30">
          <button
            type="button"
            onClick={onClose}
            className="px-5 h-11 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={addSignature}
            disabled={!hasContent}
            className="flex items-center gap-2 px-5 h-11 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            Add Signature
          </button>
        </div>
      </div>
    </div>
  );
}
