"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Upload,
  Download,
  Trash2,
  Minimize2,
  FileArchive,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  Sliders,
  Sparkles,
  ArrowRight,
  Eye,
  Info,
} from "lucide-react"
import { toast } from "sonner"
import JSZip from "jszip"
import { cn } from "@/lib/utils"

export interface CompressedFileItem {
  id: string
  file: File
  name: string
  originalSize: number
  originalUrl: string
  width: number
  height: number
  compressedBlob: Blob | null
  compressedUrl: string | null
  compressedSize: number
  quality: number
  format: string // "image/jpeg" | "image/webp" | "image/png" | "original"
  isCompressing: boolean
}

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function ImageCompressor() {
  const [items, setItems] = useState<CompressedFileItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [globalQuality, setGlobalQuality] = useState<number>(80)
  const [globalFormat, setGlobalFormat] = useState<string>("original")
  const [targetKb, setTargetKb] = useState<number>(0) // 0 = off, else target size in KB
  const [maxDimension, setMaxDimension] = useState<number>(0) // 0 = no scale
  const [splitPos, setSplitPos] = useState<number>(50)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const splitRef = useRef<HTMLDivElement>(null)

  // Compress a single file using Canvas
  const compressSingleFile = useCallback(
    async (
      fileItem: CompressedFileItem,
      quality: number,
      targetFormat: string,
      maxDim: number,
      targetKB: number
    ): Promise<{ blob: Blob; url: string; size: number }> => {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.src = fileItem.originalUrl
        img.onload = async () => {
          let w = img.naturalWidth
          let h = img.naturalHeight

          if (maxDim > 0 && (w > maxDim || h > maxDim)) {
            if (w > h) {
              h = Math.round((h * maxDim) / w)
              w = maxDim
            } else {
              w = Math.round((w * maxDim) / h)
              h = maxDim
            }
          }

          const canvas = document.createElement("canvas")
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext("2d")
          if (!ctx) {
            reject(new Error("Canvas 2D context unavailable"))
            return
          }

          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = "high"
          ctx.drawImage(img, 0, 0, w, h)

          let mimeType = targetFormat
          if (mimeType === "original") {
            mimeType = fileItem.file.type || "image/jpeg"
            if (mimeType !== "image/jpeg" && mimeType !== "image/webp" && mimeType !== "image/png") {
              mimeType = "image/jpeg"
            }
          }

          // If target KB specified, binary search quality
          if (targetKB > 0 && mimeType !== "image/png") {
            let low = 0.05
            let high = 0.95
            let bestBlob: Blob | null = null
            const targetBytes = targetKB * 1024

            for (let i = 0; i < 6; i++) {
              const mid = (low + high) / 2
              const b: Blob = await new Promise((r) =>
                canvas.toBlob((res) => r(res || new Blob()), mimeType, mid)
              )
              bestBlob = b
              if (b.size > targetBytes) {
                high = mid
              } else {
                low = mid
              }
            }
            if (bestBlob) {
              resolve({
                blob: bestBlob,
                url: URL.createObjectURL(bestBlob),
                size: bestBlob.size,
              })
              return
            }
          }

          const q = quality / 100
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Compression failed"))
                return
              }
              resolve({
                blob,
                url: URL.createObjectURL(blob),
                size: blob.size,
              })
            },
            mimeType,
            q
          )
        }
        img.onerror = () => reject(new Error("Failed to load image"))
      })
    },
    []
  )

  // Re-compress items when settings change
  useEffect(() => {
    if (items.length === 0) return

    let isMounted = true
    const updateAll = async () => {
      const updated = await Promise.all(
        items.map(async (item) => {
          try {
            const res = await compressSingleFile(
              item,
              globalQuality,
              globalFormat,
              maxDimension,
              targetKb
            )
            return {
              ...item,
              compressedBlob: res.blob,
              compressedUrl: res.url,
              compressedSize: res.size,
              quality: globalQuality,
              format: globalFormat,
              isCompressing: false,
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
  }, [globalQuality, globalFormat, maxDimension, targetKb, compressSingleFile])

  // Handle file uploads
  const handleFiles = async (filesList: FileList | File[]) => {
    const validFiles = Array.from(filesList).filter((f) =>
      f.type.startsWith("image/")
    )
    if (validFiles.length === 0) {
      toast.error("Please select valid image files (JPEG, PNG, WebP, GIF, AVIF).")
      return
    }

    const newItems: CompressedFileItem[] = []

    for (const file of validFiles) {
      const id = Math.random().toString(36).substring(2, 9)
      const originalUrl = URL.createObjectURL(file)

      const img = new Image()
      img.src = originalUrl
      await new Promise((r) => {
        img.onload = r
        img.onerror = r
      })

      const newItem: CompressedFileItem = {
        id,
        file,
        name: file.name,
        originalSize: file.size,
        originalUrl,
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 600,
        compressedBlob: null,
        compressedUrl: null,
        compressedSize: 0,
        quality: globalQuality,
        format: globalFormat,
        isCompressing: true,
      }

      try {
        const res = await compressSingleFile(
          newItem,
          globalQuality,
          globalFormat,
          maxDimension,
          targetKb
        )
        newItem.compressedBlob = res.blob
        newItem.compressedUrl = res.url
        newItem.compressedSize = res.size
        newItem.isCompressing = false
      } catch (e) {
        console.error(e)
        newItem.isCompressing = false
      }

      newItems.push(newItem)
    }

    setItems((prev) => [...prev, ...newItems])
    if (!selectedId && newItems.length > 0) {
      setSelectedId(newItems[0].id)
    }
    toast.success(`Loaded ${newItems.length} image(s).`)
  }

  // Remove file
  const handleRemove = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id)
      if (selectedId === id) {
        setSelectedId(next.length > 0 ? next[0].id : null)
      }
      return next
    })
  }

  // Download single file
  const handleDownloadSingle = (item: CompressedFileItem) => {
    if (!item.compressedUrl) return
    const ext =
      globalFormat === "image/png"
        ? "png"
        : globalFormat === "image/webp"
        ? "webp"
        : globalFormat === "image/jpeg"
        ? "jpg"
        : item.name.split(".").pop() || "jpg"
    const nameWithoutExt = item.name.substring(0, item.name.lastIndexOf(".")) || item.name
    const a = document.createElement("a")
    a.href = item.compressedUrl
    a.download = `${nameWithoutExt}-compressed.${ext}`
    a.click()
  }

  // Download all as ZIP
  const handleDownloadZip = async () => {
    if (items.length === 0) return
    const zip = new JSZip()
    const folder = zip.folder("compressed-images")

    items.forEach((item, index) => {
      if (item.compressedBlob) {
        const ext =
          globalFormat === "image/png"
            ? "png"
            : globalFormat === "image/webp"
            ? "webp"
            : globalFormat === "image/jpeg"
            ? "jpg"
            : item.name.split(".").pop() || "jpg"
        const nameWithoutExt =
          item.name.substring(0, item.name.lastIndexOf(".")) || `image_${index + 1}`
        folder?.file(`${nameWithoutExt}-compressed.${ext}`, item.compressedBlob)
      }
    })

    const content = await zip.generateAsync({ type: "blob" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(content)
    a.download = "compressed-images.zip"
    a.click()
    toast.success("Downloaded ZIP archive!")
  }

  const selectedItem = items.find((i) => i.id === selectedId) || items[0]

  const totalOriginal = items.reduce((acc, i) => acc + i.originalSize, 0)
  const totalCompressed = items.reduce(
    (acc, i) => acc + (i.compressedSize || i.originalSize),
    0
  )
  const totalSavedPercent =
    totalOriginal > 0
      ? Math.max(0, Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100))
      : 0

  return (
    <div className="w-full space-y-8">
      {/* Settings & Toolbar */}
      <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Minimize2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Image Compression Settings</h2>
              <p className="text-xs text-muted-foreground">
                Fine-tune quality, format, and size target for maximum savings
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Total Saved: {totalSavedPercent}% ({formatBytes(totalOriginal - totalCompressed)})
              </span>
              <button
                onClick={handleDownloadZip}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-sm"
              >
                <FileArchive className="h-4 w-4" />
                Download All (ZIP)
              </button>
            </div>
          )}
        </div>

        {/* Global Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Quality Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <label className="text-muted-foreground flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-primary" />
                Quality: <span className="font-bold text-foreground">{globalQuality}%</span>
              </label>
              <span className="text-[10px] text-muted-foreground">
                {globalQuality > 85 ? "High Quality" : globalQuality > 60 ? "Balanced" : "High Compression"}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={1}
              value={globalQuality}
              onChange={(e) => {
                setGlobalQuality(Number(e.target.value))
                setTargetKb(0)
              }}
              className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
            />
          </div>

          {/* Output Format */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">
              Format Conversion
            </label>
            <select
              value={globalFormat}
              onChange={(e) => setGlobalFormat(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="original">Original Format</option>
              <option value="image/webp">WebP (Recommended - Smallest)</option>
              <option value="image/jpeg">JPEG / JPG</option>
              <option value="image/png">PNG (Lossless / High Quality)</option>
            </select>
          </div>

          {/* Max Dimensions */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">
              Max Dimension (Scale)
            </label>
            <select
              value={maxDimension}
              onChange={(e) => setMaxDimension(Number(e.target.value))}
              className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value={0}>Original Dimensions</option>
              <option value={1920}>1920px (Full HD)</option>
              <option value={1280}>1280px (HD Web)</option>
              <option value={1024}>1024px (Standard)</option>
              <option value={800}>800px (Mobile / Thumbnail)</option>
            </select>
          </div>

          {/* Target File Size */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">
              Target File Size (Strict KB)
            </label>
            <div className="flex items-center gap-2">
              <select
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value={0}>Disabled (Quality Controlled)</option>
                <option value={50}>Compress Under 50 KB</option>
                <option value={100}>Compress Under 100 KB</option>
                <option value={200}>Compress Under 200 KB</option>
                <option value={500}>Compress Under 500 KB</option>
                <option value={1000}>Compress Under 1 MB</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Zone & Visual Comparison Area */}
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
            <h3 className="font-semibold text-lg">Drop your images here</h3>
            <p className="text-xs text-muted-foreground">
              Supports JPEG, PNG, WebP, GIF, and AVIF files. Fast, private 100% in-browser processing.
            </p>
          </div>
          <button
            type="button"
            className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-primary text-primary-foreground shadow hover:opacity-90 transition-opacity"
          >
            Browse Image Files
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* File List / Queue */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-primary" />
                Queue ({items.length} Images)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
                >
                  <Upload className="h-3.5 w-3.5" /> Add More
                </button>
                <button
                  onClick={() => setItems([])}
                  className="text-xs text-destructive font-medium hover:underline flex items-center gap-1"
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
                const savedPercent =
                  item.originalSize > 0 && item.compressedSize > 0
                    ? Math.max(
                        0,
                        Math.round(
                          ((item.originalSize - item.compressedSize) /
                            item.originalSize) *
                            100
                        )
                      )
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
                    {/* Thumbnail */}
                    <div className="w-12 h-12 rounded-xl border overflow-hidden bg-black/5 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={item.compressedUrl || item.originalUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                        <span className="line-through">{formatBytes(item.originalSize)}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground/60" />
                        <span className="font-semibold text-foreground">
                          {formatBytes(item.compressedSize)}
                        </span>
                      </div>
                    </div>

                    {/* Savings Badge & Actions */}
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        -{savedPercent}%
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDownloadSingle(item)
                        }}
                        className="p-2 rounded-lg border hover:bg-primary hover:text-primary-foreground transition-colors"
                        title="Download Compressed Image"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemove(item.id)
                        }}
                        className="p-2 rounded-lg border hover:bg-destructive hover:text-destructive-foreground transition-colors text-muted-foreground"
                        title="Remove Image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Split View / Comparison Inspector */}
          <div className="lg:col-span-7 space-y-4">
            {selectedItem && (
              <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" />
                      Interactive Before / After Inspector
                    </h3>
                    <p className="text-xs text-muted-foreground truncate max-w-sm">
                      {selectedItem.name} ({selectedItem.width} × {selectedItem.height} px)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownloadSingle(selectedItem)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                  </div>
                </div>

                {/* Split Comparison Image Container */}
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
                  {/* Compressed Image (Background) */}
                  <img
                    src={selectedItem.compressedUrl || selectedItem.originalUrl}
                    alt="Compressed Preview"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />

                  {/* Original Image (Clipped Overlay) */}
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

                  {/* Split Divider Line */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow-lg pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-black font-bold text-[10px] flex items-center justify-center shadow-md">
                      ↔
                    </div>
                  </div>

                  {/* Floating Badges */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-black/60 text-white backdrop-blur-md">
                    Original ({formatBytes(selectedItem.originalSize)})
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-600/80 text-white backdrop-blur-md">
                    Compressed ({formatBytes(selectedItem.compressedSize)})
                  </span>
                </div>

                {/* Compression Metrics Footer */}
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">Original File</p>
                    <p className="text-sm font-bold mt-0.5">{formatBytes(selectedItem.originalSize)}</p>
                  </div>
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">Compressed File</p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {formatBytes(selectedItem.compressedSize)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">Space Reduction</p>
                    <p className="text-sm font-bold text-primary mt-0.5">
                      -{Math.max(0, Math.round(((selectedItem.originalSize - selectedItem.compressedSize) / selectedItem.originalSize) * 100))}%
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
