"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Upload,
  Download,
  Trash2,
  Scaling,
  Lock,
  Unlock,
  FileArchive,
  Eye,
  CheckCircle2,
  Sliders,
  ArrowRight,
  Maximize2,
  Percent,
} from "lucide-react"
import { toast } from "sonner"
import JSZip from "jszip"
import { cn } from "@/lib/utils"

export interface ResizedItem {
  id: string
  file: File
  name: string
  originalSize: number
  originalUrl: string
  origWidth: number
  origHeight: number
  newWidth: number
  newHeight: number
  resizedBlob: Blob | null
  resizedUrl: string | null
  resizedSize: number
}

const PRESET_DIMENSIONS = [
  { label: "Full HD (1920 × 1080)", w: 1920, h: 1080 },
  { label: "HD (1280 × 720)", w: 1280, h: 720 },
  { label: "Instagram Square (1080 × 1080)", w: 1080, h: 1080 },
  { label: "Instagram Portrait (1080 × 1350)", w: 1080, h: 1350 },
  { label: "YouTube Thumbnail (1280 × 720)", w: 1280, h: 720 },
  { label: "Twitter Header (1500 × 500)", w: 1500, h: 500 },
  { label: "Favicon / Icon (512 × 512)", w: 512, h: 512 },
]

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function ImageResizer() {
  const [items, setItems] = useState<ResizedItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mode, setMode] = useState<"pixels" | "percentage" | "presets">("pixels")
  
  // Controls
  const [targetWidth, setTargetWidth] = useState<number>(1920)
  const [targetHeight, setTargetHeight] = useState<number>(1080)
  const [lockAspect, setLockAspect] = useState<boolean>(true)
  const [percentage, setPercentage] = useState<number>(50)
  const [format, setFormat] = useState<string>("image/jpeg")
  const [quality, setQuality] = useState<number>(85)
  const [smoothing, setSmoothing] = useState<boolean>(true)
  const [isDragging, setIsDragging] = useState<boolean>(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Handle aspect ratio updates
  const handleWidthChange = (val: number, item?: ResizedItem) => {
    setTargetWidth(val)
    if (lockAspect) {
      const active = item || selectedItem
      if (active && active.origWidth > 0) {
        const ratio = active.origHeight / active.origWidth
        setTargetHeight(Math.round(val * ratio))
      }
    }
  }

  const handleHeightChange = (val: number, item?: ResizedItem) => {
    setTargetHeight(val)
    if (lockAspect) {
      const active = item || selectedItem
      if (active && active.origHeight > 0) {
        const ratio = active.origWidth / active.origHeight
        setTargetWidth(Math.round(val * ratio))
      }
    }
  }

  // Handle percentage change
  const handlePercentageChange = (pct: number) => {
    setPercentage(pct)
    if (selectedItem) {
      const newW = Math.round((selectedItem.origWidth * pct) / 100)
      const newH = Math.round((selectedItem.origHeight * pct) / 100)
      setTargetWidth(newW)
      setTargetHeight(newH)
    }
  }

  // Handle preset selection
  const handlePresetSelect = (w: number, h: number) => {
    setTargetWidth(w)
    setTargetHeight(h)
  }

  // Perform canvas resize
  const resizeSingleFile = useCallback(
    async (
      item: ResizedItem,
      w: number,
      h: number,
      fmt: string,
      q: number,
      smooth: boolean
    ): Promise<{ blob: Blob; url: string; size: number; width: number; height: number }> => {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.src = item.originalUrl
        img.onload = () => {
          let finalW = w
          let finalH = h

          if (mode === "percentage") {
            finalW = Math.max(1, Math.round((item.origWidth * percentage) / 100))
            finalH = Math.max(1, Math.round((item.origHeight * percentage) / 100))
          }

          const canvas = document.createElement("canvas")
          canvas.width = finalW
          canvas.height = finalH
          const ctx = canvas.getContext("2d")
          if (!ctx) {
            reject(new Error("Canvas context missing"))
            return
          }

          ctx.imageSmoothingEnabled = smooth
          ctx.imageSmoothingQuality = smooth ? "high" : "low"
          ctx.drawImage(img, 0, 0, finalW, finalH)

          let mime = fmt
          if (mime === "original") {
            mime = item.file.type || "image/jpeg"
          }

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Resize failed"))
                return
              }
              resolve({
                blob,
                url: URL.createObjectURL(blob),
                size: blob.size,
                width: finalW,
                height: finalH,
              })
            },
            mime,
            q / 100
          )
        }
        img.onerror = () => reject(new Error("Failed to load image"))
      })
    },
    [mode, percentage]
  )

  // Re-resize on changes
  useEffect(() => {
    if (items.length === 0) return
    let isMounted = true

    const updateAll = async () => {
      const updated = await Promise.all(
        items.map(async (item) => {
          try {
            const res = await resizeSingleFile(
              item,
              targetWidth,
              targetHeight,
              format,
              quality,
              smoothing
            )
            return {
              ...item,
              newWidth: res.width,
              newHeight: res.height,
              resizedBlob: res.blob,
              resizedUrl: res.url,
              resizedSize: res.size,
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
  }, [targetWidth, targetHeight, mode, percentage, format, quality, smoothing, resizeSingleFile])

  // Handle files upload
  const handleFiles = async (filesList: FileList | File[]) => {
    const valid = Array.from(filesList).filter((f) => f.type.startsWith("image/"))
    if (valid.length === 0) {
      toast.error("Please upload valid image files.")
      return
    }

    const newItems: ResizedItem[] = []

    for (const file of valid) {
      const id = Math.random().toString(36).substring(2, 9)
      const originalUrl = URL.createObjectURL(file)

      const img = new Image()
      img.src = originalUrl
      await new Promise((r) => {
        img.onload = r
        img.onerror = r
      })

      const origW = img.naturalWidth || 1920
      const origH = img.naturalHeight || 1080

      const newItem: ResizedItem = {
        id,
        file,
        name: file.name,
        originalSize: file.size,
        originalUrl,
        origWidth: origW,
        origHeight: origH,
        newWidth: targetWidth || origW,
        newHeight: targetHeight || origH,
        resizedBlob: null,
        resizedUrl: null,
        resizedSize: 0,
      }

      try {
        const res = await resizeSingleFile(
          newItem,
          targetWidth || origW,
          targetHeight || origH,
          format,
          quality,
          smoothing
        )
        newItem.newWidth = res.width
        newItem.newHeight = res.height
        newItem.resizedBlob = res.blob
        newItem.resizedUrl = res.url
        newItem.resizedSize = res.size
      } catch (e) {
        console.error(e)
      }

      newItems.push(newItem)
    }

    setItems((prev) => [...prev, ...newItems])
    if (!selectedId && newItems.length > 0) {
      setSelectedId(newItems[0].id)
      setTargetWidth(newItems[0].origWidth)
      setTargetHeight(newItems[0].origHeight)
    }
    toast.success(`Loaded ${newItems.length} image(s).`)
  }

  const handleDownloadSingle = (item: ResizedItem) => {
    if (!item.resizedUrl) return
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg"
    const base = item.name.substring(0, item.name.lastIndexOf(".")) || item.name
    const a = document.createElement("a")
    a.href = item.resizedUrl
    a.download = `${base}-${item.newWidth}x${item.newHeight}.${ext}`
    a.click()
  }

  const handleDownloadZip = async () => {
    if (items.length === 0) return
    const zip = new JSZip()
    const folder = zip.folder("resized-images")
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg"

    items.forEach((item, idx) => {
      if (item.resizedBlob) {
        const base = item.name.substring(0, item.name.lastIndexOf(".")) || `image_${idx + 1}`
        folder?.file(`${base}-${item.newWidth}x${item.newHeight}.${ext}`, item.resizedBlob)
      }
    })

    const content = await zip.generateAsync({ type: "blob" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(content)
    a.download = "resized-images.zip"
    a.click()
    toast.success("Downloaded ZIP archive!")
  }

  const selectedItem = items.find((i) => i.id === selectedId) || items[0]

  return (
    <div className="w-full space-y-8">
      {/* Settings Panel */}
      <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Scaling className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Image Resizer & Resolution Changer</h2>
              <p className="text-xs text-muted-foreground">
                Resize image dimensions by pixels, ratio percentage, or preset resolutions
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <button
              onClick={handleDownloadZip}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-sm"
            >
              <FileArchive className="h-4 w-4" /> Download All (ZIP)
            </button>
          )}
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 p-1 bg-muted/60 rounded-xl w-fit">
          <button
            onClick={() => setMode("pixels")}
            className={cn(
              "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              mode === "pixels"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Maximize2 className="h-3.5 w-3.5" /> By Exact Pixels
          </button>
          <button
            onClick={() => setMode("percentage")}
            className={cn(
              "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              mode === "percentage"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Percent className="h-3.5 w-3.5" /> By Ratio Percentage
          </button>
          <button
            onClick={() => setMode("presets")}
            className={cn(
              "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              mode === "presets"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Presets & Profiles
          </button>
        </div>

        {/* Mode Specific Controls */}
        {mode === "pixels" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground block">
                Target Width (px)
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                value={targetWidth}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground block">
                Target Height (px)
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                value={targetHeight}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring font-mono"
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setLockAspect(!lockAspect)}
                className={cn(
                  "h-9 px-4 text-xs font-semibold rounded-xl border flex items-center justify-center gap-2 transition-all w-full",
                  lockAspect
                    ? "bg-primary/10 border-primary/30 text-primary"
                    : "bg-background hover:bg-accent"
                )}
              >
                {lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {lockAspect ? "Aspect Ratio Locked" : "Aspect Ratio Unlocked"}
              </button>
            </div>
          </div>
        )}

        {mode === "percentage" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">Resize Scale: <strong className="text-foreground">{percentage}%</strong></span>
              <span className="text-muted-foreground">
                {selectedItem ? `${Math.round((selectedItem.origWidth * percentage) / 100)} × ${Math.round((selectedItem.origHeight * percentage) / 100)} px` : ""}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={percentage}
                onChange={(e) => handlePercentageChange(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[25, 50, 75, 100, 125, 150, 200].map((pct) => (
                <button
                  key={pct}
                  onClick={() => handlePercentageChange(pct)}
                  className={cn(
                    "px-3 py-1 text-xs font-semibold rounded-lg border transition-colors",
                    percentage === pct
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted"
                  )}
                >
                  {pct}% ({pct / 100}x)
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "presets" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PRESET_DIMENSIONS.map((presetItem) => (
              <button
                key={presetItem.label}
                onClick={() => handlePresetSelect(presetItem.w, presetItem.h)}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all",
                  targetWidth === presetItem.w && targetHeight === presetItem.h
                    ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                    : "bg-background hover:bg-accent/40"
                )}
              >
                <p className="font-semibold text-xs truncate">{presetItem.label}</p>
                <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                  {presetItem.w} × {presetItem.h} px
                </p>
              </button>
            ))}
          </div>
        )}

        {/* Export & Quality Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">Output Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="image/jpeg">JPEG / JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
              <option value="original">Keep Original Format</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <label className="text-muted-foreground">Quality: {quality}%</label>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-2 flex flex-col justify-center">
            <label className="flex items-center gap-3 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={smoothing}
                onChange={(e) => setSmoothing(e.target.checked)}
                className="w-4 h-4 rounded border-input text-primary focus:ring-primary accent-primary"
              />
              <span>Smooth Resampling Interpolation (High Quality)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Upload Zone & Canvas Inspector */}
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
            <h3 className="font-semibold text-lg">Drop your images to resize</h3>
            <p className="text-xs text-muted-foreground">
              Change image resolution, scale dimensions by ratio or exact pixels. 100% private in browser.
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
          {/* File Queue */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Resized Queue ({items.length})</h3>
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
                const isSelected = selectedItem?.id === item.id

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id)
                      setTargetWidth(item.newWidth)
                      setTargetHeight(item.newHeight)
                    }}
                    className={cn(
                      "p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/40"
                        : "bg-card/60 hover:bg-accent/40"
                    )}
                  >
                    <div className="w-12 h-12 rounded-xl border overflow-hidden bg-black/5 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={item.resizedUrl || item.originalUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground font-mono">
                        <span>{item.origWidth}×{item.origHeight}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span className="font-bold text-foreground">
                          {item.newWidth}×{item.newHeight}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-primary/10 text-primary border border-primary/20">
                        {formatBytes(item.resizedSize)}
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

          {/* Interactive Preview Canvas */}
          <div className="lg:col-span-7 space-y-4">
            {selectedItem && (
              <div className="p-6 rounded-2xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" />
                      Resized Canvas Inspector
                    </h3>
                    <p className="text-xs text-muted-foreground truncate max-w-sm">
                      {selectedItem.name}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadSingle(selectedItem)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Resized
                  </button>
                </div>

                <div className="relative w-full h-[380px] rounded-xl overflow-hidden border bg-black/10 flex items-center justify-center p-4">
                  <img
                    src={selectedItem.resizedUrl || selectedItem.originalUrl}
                    alt="Resized Preview"
                    className="max-w-full max-h-full object-contain shadow-md rounded-lg"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1 text-xs font-mono font-bold rounded-lg bg-black/70 text-white backdrop-blur-md">
                    {selectedItem.newWidth} × {selectedItem.newHeight} px ({formatBytes(selectedItem.resizedSize)})
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">Original Resolution</p>
                    <p className="text-xs font-bold font-mono mt-0.5">
                      {selectedItem.origWidth} × {selectedItem.origHeight} px
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">New Resolution</p>
                    <p className="text-xs font-bold font-mono text-primary mt-0.5">
                      {selectedItem.newWidth} × {selectedItem.newHeight} px
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border bg-background/50 text-center">
                    <p className="text-[10px] font-medium text-muted-foreground">New File Size</p>
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {formatBytes(selectedItem.resizedSize)}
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
