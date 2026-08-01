"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Upload,
  Download,
  Trash2,
  Sparkles,
  FileArchive,
  Eye,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  Zap,
  ArrowRight,
  Layers,
} from "lucide-react"
import { toast } from "sonner"
import JSZip from "jszip"
import { cn } from "@/lib/utils"

export interface OptimizedItem {
  id: string
  file: File
  name: string
  originalSize: number
  originalUrl: string
  width: number
  height: number
  optimizedBlob: Blob | null
  optimizedUrl: string | null
  optimizedSize: number
  preset: string
  format: string
  stripMetadata: boolean
}

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function ImageOptimizer() {
  const [items, setItems] = useState<OptimizedItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [preset, setPreset] = useState<string>("balanced")
  const [format, setFormat] = useState<string>("image/webp")
  const [quality, setQuality] = useState<number>(75)
  const [stripMetadata, setStripMetadata] = useState<boolean>(true)
  const [splitPos, setSplitPos] = useState<number>(50)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const splitRef = useRef<HTMLDivElement>(null)

  // Apply preset configs
  const handlePresetChange = (presetKey: string) => {
    setPreset(presetKey)
    if (presetKey === "balanced") {
      setFormat("image/webp")
      setQuality(75)
    } else if (presetKey === "max-quality") {
      setFormat("image/webp")
      setQuality(92)
    } else if (presetKey === "extreme") {
      setFormat("image/webp")
      setQuality(55)
    }
  }

  // Optimize a single file
  const optimizeSingleFile = useCallback(
    async (
      item: OptimizedItem,
      q: number,
      fmt: string
    ): Promise<{ blob: Blob; url: string; size: number }> => {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.src = item.originalUrl
        img.onload = () => {
          const canvas = document.createElement("canvas")
          canvas.width = img.naturalWidth
          canvas.height = img.naturalHeight
          const ctx = canvas.getContext("2d")
          if (!ctx) {
            reject(new Error("Canvas context missing"))
            return
          }

          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = "high"
          ctx.drawImage(img, 0, 0)

          let mime = fmt
          if (mime === "original") {
            mime = item.file.type || "image/webkit"
            if (mime !== "image/jpeg" && mime !== "image/webp" && mime !== "image/png") {
              mime = "image/webp"
            }
          }

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Optimization failed"))
                return
              }
              resolve({
                blob,
                url: URL.createObjectURL(blob),
                size: blob.size,
              })
            },
            mime,
            q / 100
          )
        }
        img.onerror = () => reject(new Error("Failed to load image"))
      })
    },
    []
  )

  // Re-optimize on settings change
  useEffect(() => {
    if (items.length === 0) return
    let isMounted = true

    const updateAll = async () => {
      const updated = await Promise.all(
        items.map(async (item) => {
          try {
            const res = await optimizeSingleFile(item, quality, format)
            return {
              ...item,
              optimizedBlob: res.blob,
              optimizedUrl: res.url,
              optimizedSize: res.size,
              preset,
              format,
              stripMetadata,
            }
          } catch {
            return item
          }
        })
      )
      if (isMounted) setItems(updated)
    }

    updateAll()
    return () => {
      isMounted = false
    }
  }, [quality, format, preset, stripMetadata, optimizeSingleFile])

  // Handle files
  const handleFiles = async (filesList: FileList | File[]) => {
    const valid = Array.from(filesList).filter((f) => f.type.startsWith("image/"))
    if (valid.length === 0) {
      toast.error("Please upload valid image files.")
      return
    }

    const newItems: OptimizedItem[] = []

    for (const file of valid) {
      const id = Math.random().toString(36).substring(2, 9)
      const originalUrl = URL.createObjectURL(file)

      const img = new Image()
      img.src = originalUrl
      await new Promise((r) => {
        img.onload = r
        img.onerror = r
      })

      const newItem: OptimizedItem = {
        id,
        file,
        name: file.name,
        originalSize: file.size,
        originalUrl,
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 600,
        optimizedBlob: null,
        optimizedUrl: null,
        optimizedSize: 0,
        preset,
        format,
        stripMetadata,
      }

      try {
        const res = await optimizeSingleFile(newItem, quality, format)
        newItem.optimizedBlob = res.blob
        newItem.optimizedUrl = res.url
        newItem.optimizedSize = res.size
      } catch (e) {
        console.error(e)
      }

      newItems.push(newItem)
    }

    setItems((prev) => [...prev, ...newItems])
    if (!selectedId && newItems.length > 0) {
      setSelectedId(newItems[0].id)
    }
    toast.success(`Loaded ${newItems.length} image(s).`)
  }

  const handleDownloadSingle = (item: OptimizedItem) => {
    if (!item.optimizedUrl) return
    const ext = format === "image/webp" ? "webp" : format === "image/png" ? "png" : "jpg"
    const base = item.name.substring(0, item.name.lastIndexOf(".")) || item.name
    const a = document.createElement("a")
    a.href = item.optimizedUrl
    a.download = `${base}-optimized.${ext}`
    a.click()
  }

  const handleDownloadZip = async () => {
    if (items.length === 0) return
    const zip = new JSZip()
    const folder = zip.folder("optimized-images")
    const ext = format === "image/webp" ? "webp" : format === "image/png" ? "png" : "jpg"

    items.forEach((item, idx) => {
      if (item.optimizedBlob) {
        const base = item.name.substring(0, item.name.lastIndexOf(".")) || `image_${idx + 1}`
        folder?.file(`${base}-optimized.${ext}`, item.optimizedBlob)
      }
    })

    const content = await zip.generateAsync({ type: "blob" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(content)
    a.download = "optimized-images.zip"
    a.click()
    toast.success("Downloaded ZIP archive!")
  }

  const selectedItem = items.find((i) => i.id === selectedId) || items[0]

  const totalOrig = items.reduce((acc, i) => acc + i.originalSize, 0)
  const totalOpt = items.reduce((acc, i) => acc + (i.optimizedSize || i.originalSize), 0)
  const totalSavings = totalOrig > 0 ? Math.max(0, Math.round(((totalOrig - totalOpt) / totalOrig) * 100)) : 0

  return (
    <div className="w-full space-y-8">
      {/* Header & Settings */}
      <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Web Image Optimizer</h2>
              <p className="text-xs text-muted-foreground">
                Optimize web performance with WebP encoding, EXIF metadata stripping, and preset profiles
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Savings: {totalSavings}% ({formatBytes(totalOrig - totalOpt)})
              </span>
              <button
                onClick={handleDownloadZip}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-sm"
              >
                <FileArchive className="h-4 w-4" /> Download All (ZIP)
              </button>
            </div>
          )}
        </div>

        {/* Preset Profiles Buttons */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground block">
            Select Optimization Preset
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handlePresetChange("balanced")}
              className={cn(
                "p-3.5 rounded-xl border text-left transition-all flex items-start gap-3",
                preset === "balanced"
                  ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-sm"
                  : "bg-background hover:bg-accent/40"
              )}
            >
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-semibold text-xs">Balanced Web (Recommended)</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  WebP format, 75% quality — best balance of size & visual clarity
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handlePresetChange("max-quality")}
              className={cn(
                "p-3.5 rounded-xl border text-left transition-all flex items-start gap-3",
                preset === "max-quality"
                  ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-sm"
                  : "bg-background hover:bg-accent/40"
              )}
            >
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-semibold text-xs">Maximum Quality</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  WebP format, 92% quality — ideal for photography & graphics
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handlePresetChange("extreme")}
              className={cn(
                "p-3.5 rounded-xl border text-left transition-all flex items-start gap-3",
                preset === "extreme"
                  ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-sm"
                  : "bg-background hover:bg-accent/40"
              )}
            >
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-semibold text-xs">Extreme Compression</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  WebP format, 55% quality — maximum bandwidth reduction
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Fine Tuning Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t">
          {/* Format */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">Target Format</label>
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value)
                setPreset("custom")
              }}
              className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="image/webp">WebP (Modern Web Standard)</option>
              <option value="image/jpeg">JPEG / JPG</option>
              <option value="image/png">PNG</option>
              <option value="original">Original Format</option>
            </select>
          </div>

          {/* Quality */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <label className="text-muted-foreground">Quality Level: {quality}%</label>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => {
                setQuality(Number(e.target.value))
                setPreset("custom")
              }}
              className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
            />
          </div>

          {/* EXIF Metadata Stripping */}
          <div className="space-y-2 flex flex-col justify-center">
            <label className="flex items-center gap-3 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => setStripMetadata(e.target.checked)}
                className="w-4 h-4 rounded border-input text-primary focus:ring-primary accent-primary"
              />
              <span>Strip EXIF & Location Metadata (Privacy Guard)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Upload Zone & Inspector */}
      {items.length === 0 ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            if (e.dataTransfer.files) handleFiles(e.dataTransfer.files)
          }}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "p-12 md:p-16 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-4 bg-card/40 hover:bg-accent/40",
            isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <div className="p-4 rounded-2xl bg-primary/10 text-primary">
            <Upload className="h-8 w-8" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h3 className="font-semibold text-lg">Drop images to optimize</h3>
            <p className="text-xs text-muted-foreground">
              Automated WebP conversion and lossless EXIF metadata stripping. 100% in-browser.
            </p>
          </div>
          <button
            type="button"
            className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-primary text-primary-foreground shadow hover:opacity-90 transition-opacity"
          >
            Select Images
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* File Queue */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Optimized Queue ({items.length})</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
                >
                  <Upload className="h-3.5 w-3.5" /> Add
                </button>
                <button
                  onClick={() => setItems([])}
                  className="text-xs text-destructive font-medium hover:underline"
                >
                  Clear All
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
              />
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {items.map((item) => {
                const saved =
                  item.originalSize > 0 && item.optimizedSize > 0
                    ? Math.max(0, Math.round(((item.originalSize - item.optimizedSize) / item.originalSize) * 100))
                    : 0
                const isSelected = selectedItem?.id === item.id

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/40"
                        : "bg-card/60 hover:bg-accent/40"
                    )}
                  >
                    <div className="w-12 h-12 rounded-xl border overflow-hidden bg-black/5 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={item.optimizedUrl || item.originalUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                        <span className="line-through">{formatBytes(item.originalSize)}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span className="font-semibold text-foreground">
                          {formatBytes(item.optimizedSize)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        -{saved}%
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDownloadSingle(item)
                        }}
                        className="p-2 rounded-lg border hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Inspector */}
          <div className="lg:col-span-7 space-y-4">
            {selectedItem && (
              <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" />
                      Before / After Split Comparison
                    </h3>
                    <p className="text-xs text-muted-foreground truncate max-w-sm">
                      {selectedItem.name}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadSingle(selectedItem)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>

                <div
                  ref={splitRef}
                  className="relative w-full h-[380px] rounded-xl overflow-hidden border bg-black/10 select-none group cursor-ew-resize"
                  onPointerMove={(e) => {
                    if (e.buttons === 1 && splitRef.current) {
                      const rect = splitRef.current.getBoundingClientRect()
                      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
                      setSplitPos((x / rect.width) * 100)
                    }
                  }}
                >
                  <img
                    src={selectedItem.optimizedUrl || selectedItem.originalUrl}
                    alt="Optimized Preview"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                  <div
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${splitPos}%` }}
                  >
                    <img
                      src={selectedItem.originalUrl}
                      alt="Original Preview"
                      className="absolute top-0 left-0 w-full h-full max-w-none object-contain pointer-events-none"
                      style={{
                        width: splitRef.current ? `${splitRef.current.clientWidth}px` : "100%",
                        height: splitRef.current ? `${splitRef.current.clientHeight}px` : "100%",
                      }}
                    />
                  </div>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow-lg pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-black font-bold text-[10px] flex items-center justify-center shadow-md">
                      ↔
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-black/60 text-white backdrop-blur-md">
                    Original ({formatBytes(selectedItem.originalSize)})
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-600/80 text-white backdrop-blur-md">
                    Optimized ({formatBytes(selectedItem.optimizedSize)})
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
