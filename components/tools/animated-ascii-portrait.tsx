"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Upload,
  Crosshair,
  Sun,
  Moon,
  Download,
  Share2,
  RotateCcw,
  Bug,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Copy,
  Check,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

// ---------- Constants ----------
const RAMP = "  .:-~=+*?!7%8@0"
const BG_RAMP = " .,:;~-"
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%@$&01"
const FONT = "'Courier New', ui-monospace, Menlo, monospace"
const CHAR_ASPECT = 0.6
const REVEAL_SECONDS = 3.4

interface EyeSetting {
  x: number
  y: number
  w: number
  h: number
}

interface FaceSetting {
  x: number
  y: number
  w: number
  h: number
}

interface PortraitSettings {
  eyes?: EyeSetting[]
  face?: FaceSetting
  wind?: { x: number; y: number }
  body?: [number, number][][]
  hand?: [number, number][]
  fingers?: [number, number][][]
}

interface Cell {
  c: number
  r: number
  R: number
  G: number
  B: number
  lum: number
  hair: number
  body: number
  delay: number
  seed: number
  fade: number
  ink: number
  ch: string
  color: string
  wisp?: string
  strand?: number
  windSide?: number
  sPhase?: number
  sSpeed?: number
  sAmp?: number
  finger?: number
  along?: number
  crease?: boolean
  core?: boolean
  hand?: boolean
  eye?: {
    u: number
    v: number
    lid?: Cell
  }
}

interface EyeGroup {
  cells: Cell[]
  cx: number
  cy: number
  rx: number
  ry: number
}

interface SharePayload {
  v: number
  i: string
  t: "dark" | "paper"
  s: PortraitSettings
}

const DEFAULT_SETTINGS: PortraitSettings = {
  eyes: [
    { x: 0.4, y: 0.36, w: 0.07, h: 0.04 },
    { x: 0.56, y: 0.36, w: 0.07, h: 0.04 },
  ],
  face: { x: 0.48, y: 0.45, w: 0.16, h: 0.28 },
  wind: { x: 1, y: -0.2 },
  body: [],
  hand: [],
  fingers: [],
}

// ---------- Helpers ----------
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 3)

const hash = (a: number, b: number, c = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return s - Math.floor(s)
}

const pointInPoly = (x: number, y: number, poly: [number, number][]) => {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let bin = ""
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)))
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(b64: string): string {
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : ""
  const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/") + pad)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

function encodeImageForShare(img: HTMLImageElement): string {
  const maxDim = 260
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const off = document.createElement("canvas")
  off.width = w
  off.height = h
  const octx = off.getContext("2d", { willReadFrequently: true })
  if (!octx) return ""
  octx.imageSmoothingQuality = "high"
  octx.drawImage(img, 0, 0, w, h)

  const data = octx.getImageData(0, 0, w, h).data
  let hasAlpha = false
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 250) {
      hasAlpha = true
      break
    }
  }

  const webp = off.toDataURL("image/webp", 0.78)
  if (hasAlpha) {
    return webp.startsWith("data:image/webp") ? webp : off.toDataURL("image/png")
  }
  const jpeg = off.toDataURL("image/jpeg", 0.78)
  return webp.startsWith("data:image/webp") && webp.length < jpeg.length ? webp : jpeg
}

const CALIB_PROMPTS = [
  "Click the centre of the eye on the LEFT of the screen",
  "Click the centre of the eye on the RIGHT of the screen",
  "Click the BOTTOM of the chin",
]

interface AnimatedAsciiPortraitProps {
  initialShare?: {
    i: string
    t: "dark" | "paper"
    s: PortraitSettings
  }
  standalone?: boolean
}

export function AnimatedAsciiPortrait({
  initialShare,
  standalone = false,
}: AnimatedAsciiPortraitProps = {}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [hasImage, setHasImage] = useState(false)
  const [portraitTheme, setPortraitTheme] = useState<"dark" | "paper">("dark")
  const [renderMode, setRenderMode] = useState<"dots" | "ascii">("dots")
  const [charSize, setCharSize] = useState(9.5)
  const [debug, setDebug] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [calibStep, setCalibStep] = useState<number | null>(null)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const [copiedShare, setCopiedShare] = useState(false)

  // Mutable simulation state stored in refs for 60fps canvas loop
  const simRef = useRef({
    image: null as HTMLImageElement | null,
    settings: { ...DEFAULT_SETTINGS } as PortraitSettings,
    theme: "dark" as "dark" | "paper",
    renderMode: "dots" as "dots" | "ascii",
    charSize: 9.5,
    debug: false,
    cells: [] as Cell[],
    grid: [] as (Cell | null)[][],
    eyes: [] as EyeGroup[],
    cols: 0,
    rows: 0,
    cellW: 0,
    cellH: 0,
    offsetX: 0,
    offsetY: 0,
    stage: { x: 0, y: 0, w: 0, h: 0 },
    bg: { cols: 0, rows: 0, w: 0, h: 0, skip: null as Uint8Array | null },
    mouseRadius: 180,
    grain: null as CanvasPattern | null,
    bloomCanvas: null as HTMLCanvasElement | null,
    startTime: 0,
    reduceMotion: false,
    mouse: { x: 0, y: 0, sx: 0, sy: 0, active: false, presence: 0 },
    gaze: { x: 0, y: 0 },
    ripples: [] as { x: number; y: number; t: number }[],
    dust: Array.from({ length: 90 }, (_, i) => ({
      x: hash(i, 1),
      y: hash(i, 2),
      s: 0.2 + hash(i, 3) * 0.8,
      p: hash(i, 4) * 6.28,
    })),
    calibPts: null as [number, number][] | null,
  })

  const applyThemeToCells = useCallback(() => {
    const sim = simRef.current
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const currentTheme = sim.theme
    for (const cell of sim.cells) {
      const { lum, R, G, B } = cell
      const n = clamp(((currentTheme === "dark" ? lum : 1 - lum) - 0.04) / 0.92, 0, 1)
      const ink = (0.2 + 0.8 * Math.pow(n, 0.85)) * (0.45 + 0.55 * cell.fade)
      cell.ink = ink
      cell.ch =
        cell.wisp || RAMP[clamp(Math.round(ink * (RAMP.length - 1)), 0, RAMP.length - 1)]

      const grey = (R + G + B) / 3
      const sat = 1.35
      let r = grey + (R - grey) * sat
      let g = grey + (G - grey) * sat
      let b = grey + (B - grey) * sat
      const m = Math.max(r, g, b, 1)
      const value =
        currentTheme === "dark"
          ? sim.stage.w < 640
            ? 150 + ink * 105
            : 120 + ink * 135
          : 110 - ink * 100
      r = clamp((r / m) * value, 0, 255) | 0
      g = clamp((g / m) * value, 0, 255) | 0
      b = clamp((b / m) * value, 0, 255) | 0
      cell.color = `rgb(${r},${g},${b})`
    }

    const grainCanvas = document.createElement("canvas")
    grainCanvas.width = 160
    grainCanvas.height = 160
    const gctx = grainCanvas.getContext("2d")
    if (gctx) {
      const img = gctx.createImageData(160, 160)
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255
        img.data[i] = v
        img.data[i + 1] = v
        img.data[i + 2] = v
        img.data[i + 3] = 255
      }
      gctx.putImageData(img, 0, 0)
      sim.grain = ctx.createPattern(grainCanvas, "repeat")
    }
  }, [])

  const buildPortrait = useCallback(() => {
    const sim = simRef.current
    const stageEl = stageRef.current
    const canvas = canvasRef.current
    if (!stageEl || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const rect = stageEl.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = Math.max(1, Math.floor(rect.width))
    const H = Math.max(1, Math.floor(rect.height))

    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sim.stage = { x: 0, y: 0, w: W, h: H }

    const image = sim.image
    if (!image) return

    const imgAspect = image.width / image.height
    const portraitH =
      W >= H
        ? sim.stage.h * (imgAspect > 1 ? 1.0 : 1.1)
        : Math.min(sim.stage.h * 0.94, (sim.stage.w * 0.96) / imgAspect)

    const effectiveCharSize =
      W < 640 ? Math.min(sim.charSize, Math.max(5.2, portraitH / 72)) : sim.charSize
    const rows = clamp(Math.round(portraitH / effectiveCharSize), 48, 130)
    const cols = Math.max(1, Math.round((rows * imgAspect) / CHAR_ASPECT))
    const cellH = portraitH / rows
    const cellW = cellH * CHAR_ASPECT
    const offsetX = sim.stage.x + (sim.stage.w - cols * cellW) / 2
    const offsetY =
      W >= H
        ? sim.stage.y + sim.stage.h * 0.04
        : sim.stage.y + (sim.stage.h - rows * cellH) / 2

    sim.rows = rows
    sim.cols = cols
    sim.cellH = cellH
    sim.cellW = cellW
    sim.offsetX = offsetX
    sim.offsetY = offsetY
    sim.mouseRadius = Math.max(100, sim.stage.h * 0.16)

    const off = document.createElement("canvas")
    off.width = cols
    off.height = rows
    const octx = off.getContext("2d", { willReadFrequently: true })
    if (!octx) return
    octx.imageSmoothingQuality = "high"
    octx.drawImage(image, 0, 0, cols, rows)
    const px = octx.getImageData(0, 0, cols, rows).data

    const lumAt = (c: number, r: number) => {
      const j = (clamp(r, 0, rows - 1) * cols + clamp(c, 0, cols - 1)) * 4
      return (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255
    }

    const localMean = (c: number, r: number) => {
      let sum = 0
      let n = 0
      for (let y = r - 2; y <= r + 2; y++) {
        for (let x = c - 4; x <= c + 4; x++) {
          sum += lumAt(x, y)
          n++
        }
      }
      return sum / n
    }

    const isBackdrop = (c: number, r: number) => {
      const j = (r * cols + c) * 4
      if (px[j + 3] < 200) return true
      const sat = Math.max(px[j], px[j + 1], px[j + 2]) - Math.min(px[j], px[j + 1], px[j + 2])
      return lumAt(c, r) > 0.8 && sat < 30
    }

    const bgMask = new Uint8Array(cols * rows)
    const stack: number[] = []
    for (let c = 0; c < cols; c++) stack.push(c, 0, c, rows - 1)
    for (let r = 0; r < rows; r++) stack.push(0, r, cols - 1, r)
    while (stack.length) {
      const r = stack.pop()!
      const c = stack.pop()!
      if (c < 0 || r < 0 || c >= cols || r >= rows || bgMask[r * cols + c] || !isBackdrop(c, r)) {
        continue
      }
      bgMask[r * cols + c] = 1
      stack.push(c + 1, r, c - 1, r, c, r + 1, c, r - 1)
    }

    const bgAt = (c: number, r: number) =>
      c < 0 || r < 0 || c >= cols || r >= rows ? r < rows : bgMask[r * cols + c]

    const settings = sim.settings
    const hand = settings.hand && settings.hand.length > 2 ? settings.hand : null
    const fingers = (settings.fingers || []).map((line) =>
      line.map(([x, y]) => [x * cols, y * rows] as [number, number])
    )

    const distToLine = (c: number, r: number, pts: [number, number][]) => {
      let best = 1e9
      let bestU = 0
      let total = 0
      let run = 0
      for (let i = 1; i < pts.length; i++) {
        total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
      }
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1]
        const [bx, by] = pts[i]
        const dx = bx - ax
        const dy = by - ay
        const len2 = dx * dx + dy * dy
        const len = Math.sqrt(len2)
        const k = len2 > 0 ? clamp(((c - ax) * dx + (r - ay) * dy) / len2, 0, 1) : 0
        const d = Math.hypot((ax + dx * k - c) * CHAR_ASPECT, ay + dy * k - r)
        if (d < best) {
          best = d
          bestU = total > 0 ? (run + k * len) / total : 0
        }
        run += len
      }
      return [best, bestU] as const
    }

    const face = settings.face || { x: 0.5, y: 0.35, w: 0.22, h: 0.28 }
    const fcx = face.x * cols
    const fcy = face.y * rows
    const cells: Cell[] = []
    const grid: (Cell | null)[][] = Array.from({ length: rows }, () => new Array(cols).fill(null))

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4
        if (bgAt(c, r) || bgAt(c - 1, r) || bgAt(c + 1, r) || bgAt(c, r - 1) || bgAt(c, r + 1)) {
          continue
        }
        const R = px[i]
        const G = px[i + 1]
        const B = px[i + 2]
        const base = lumAt(c, r)
        const detail = base - localMean(c, r)
        const inHand = hand ? pointInPoly(c / cols, r / rows, hand) : false
        const lum = clamp(base + detail * 1.6, 0, 1)

        const fd = Math.hypot((c - fcx) / (face.w * cols), (r - fcy) / (face.h * rows))
        const onBody = (settings.body || []).some((poly) => pointInPoly(c / cols, r / rows, poly))
        const hair =
          fd > 1 && lum < 0.33 && !onBody
            ? clamp((fd - 1) * 1.4, 0, 1) * smooth(fcy - face.h * rows, rows * 0.7, r)
            : 0

        const cell: Cell = {
          c,
          r,
          R,
          G,
          B,
          lum,
          hair,
          body: r / rows,
          delay: 0.4 + clamp(fd / 3.2, 0, 1) * (REVEAL_SECONDS - 1.2) + hash(c, r) * 0.6,
          seed: hash(r, c, 7),
          fade: 1,
          ink: 1,
          ch: " ",
          color: "#fff",
        }

        if (inHand && fingers.length) {
          let d1 = 1e9
          let d2 = 1e9
          let best = -1
          let along = 0
          fingers.forEach((line, fi) => {
            const [d, u] = distToLine(c, r, line)
            if (d < d1) {
              d2 = d1
              d1 = d
              best = fi
              along = u
            } else if (d < d2) {
              d2 = d
            }
          })
          if (d1 < 2.2) {
            cell.finger = best
            cell.along = along
            cell.crease = d2 - d1 < 0.6
            cell.core = d1 < 0.7
          }
        }

        if (cell.hair) {
          const strand = Math.floor((c + Math.sin(r * 0.08) * 2.5) / 1.5)
          cell.sPhase = hash(strand, 1) * 6.283
          cell.sSpeed = 0.6 + hash(strand, 2) * 0.8
          cell.strand = strand
          cell.windSide = smooth(face.x - 0.05, face.x + 0.3, c / cols)
        }

        cells.push(cell)
        grid[r][c] = cell
      }
    }

    // Backdrop grid
    const bgH = cellH * 2
    const bgW = bgH * CHAR_ASPECT
    const bgCols = Math.ceil(sim.stage.w / bgW)
    const bgRows = Math.ceil(sim.stage.h / bgH)
    const bgSkip = new Uint8Array(bgCols * bgRows)
    for (let r = 0; r < bgRows; r++) {
      for (let c = 0; c < bgCols; c++) {
        const gc = Math.floor((sim.stage.x + (c + 0.5) * bgW - offsetX) / cellW)
        const gr = Math.floor((sim.stage.y + (r + 0.5) * bgH - offsetY) / cellH)
        if (grid[gr]?.[gc]) bgSkip[r * bgCols + c] = 1
      }
    }
    sim.bg = { cols: bgCols, rows: bgRows, w: bgW, h: bgH, skip: bgSkip }

    // Stretch tones
    const sorted = cells.map((k) => k.lum).sort((a, b) => a - b)
    const lo = sorted[Math.floor(sorted.length * 0.03)] || 0
    const hi = sorted[Math.floor(sorted.length * 0.97)] || 1
    for (const k of cells) {
      if (!k.hand) k.lum = clamp((k.lum - lo) / (hi - lo || 1), 0, 1)
    }

    // Feather edge (scaled proportionally so small mobile portraits don't over-fade)
    const minPortraitDim = Math.min(cols * cellW, rows * cellH)
    const featherPx = Math.min(60, minPortraitDim * 0.08)
    const FEATHER = Math.max(1, Math.round(featherPx / cellH))
    const dist = new Float32Array(cols * rows).fill(FEATHER)
    const queue: number[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        if (bgMask[i]) {
          dist[i] = 0
          queue.push(i)
        } else {
          const edge = Math.min(c + 1, cols - c, r + 1, rows - r)
          if (edge < FEATHER) {
            dist[i] = edge
            queue.push(i)
          }
        }
      }
    }
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q]
      const c = i % cols
      const r = (i / cols) | 0
      const d = dist[i] + 1
      if (d >= FEATHER) continue
      const neighbors = [
        c > 0 ? i - 1 : -1,
        c < cols - 1 ? i + 1 : -1,
        r > 0 ? i - cols : -1,
        r < rows - 1 ? i + cols : -1,
      ]
      for (const j of neighbors) {
        if (j >= 0 && dist[j] > d) {
          dist[j] = d
          queue.push(j)
        }
      }
    }
    for (const k of cells) {
      const f = smooth(0, FEATHER, dist[k.r * cols + k.c])
      k.fade = f
      if (k.hair && k.strand !== undefined && k.windSide !== undefined) {
        const loose = f < 0.9
        const active = hash(k.strand, 4) > 0.75 || (loose && hash(k.strand, 5) > 0.4)
        k.sAmp = active ? (0.6 + hash(k.strand, 3) * 0.9) * (0.3 + 0.7 * k.windSide) : 0.08
      }
    }

    // Add flyaways
    const SUB = 4
    const fw = cols * SUB
    const fh = rows * SUB
    const hiCanvas = document.createElement("canvas")
    hiCanvas.width = fw
    hiCanvas.height = fh
    const hctx = hiCanvas.getContext("2d", { willReadFrequently: true })
    if (hctx) {
      hctx.drawImage(image, 0, 0, fw, fh)
      const d = hctx.getImageData(0, 0, fw, fh).data
      const dark = new Uint8Array(fw * fh)
      for (let i = 0; i < fw * fh; i++) {
        const j = i * 4
        if (d[j + 3] < 128) continue
        if ((0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]) / 255 < 0.8) dark[i] = 1
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c]) continue
          let touching = false
          for (let y = r - 1; y <= r + 1 && !touching; y++) {
            for (let x = c - 1; x <= c + 1; x++) {
              if (grid[y]?.[x]) {
                touching = true
                break
              }
            }
          }
          if (touching) continue
          let n = 0
          let R = 0
          let G = 0
          let B = 0
          for (let y = r * SUB; y < (r + 1) * SUB; y++) {
            for (let x = c * SUB; x < (c + 1) * SUB; x++) {
              const i = y * fw + x
              if (dark[i]) {
                n++
                R += d[i * 4]
                G += d[i * 4 + 1]
                B += d[i * 4 + 2]
              }
            }
          }
          const cover = n / (SUB * SUB)
          if (cover < 0.06 || cover > 0.55) continue
          let m = 0
          let sx = 0
          let sy = 0
          let sxx = 0
          let syy = 0
          let sxy = 0
          for (let y = (r - 1) * SUB; y < (r + 2) * SUB; y++) {
            for (let x = (c - 1) * SUB; x < (c + 2) * SUB; x++) {
              if (x < 0 || y < 0 || x >= fw || y >= fh || !dark[y * fw + x]) continue
              const X = x * CHAR_ASPECT
              const Y = y
              m++
              sx += X
              sy += Y
              sxx += X * X
              syy += Y * Y
              sxy += X * Y
            }
          }
          const mx = sx / m
          const my = sy / m
          const cxx = sxx / m - mx * mx
          const cyy = syy / m - my * my
          const cxy = sxy / m - mx * my
          const angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy)
          const spread = Math.sqrt((cxx - cyy) ** 2 + 4 * cxy * cxy) / (cxx + cyy + 1e-6)
          let ch = "~"
          if (spread > 0.35) {
            const a = ((angle % Math.PI) + Math.PI) % Math.PI
            ch =
              a < Math.PI / 8 || a > (7 * Math.PI) / 8
                ? "-"
                : a < (3 * Math.PI) / 8
                  ? "\\"
                  : a < (5 * Math.PI) / 8
                    ? "|"
                    : "/"
          }
          const strand = Math.floor((c + Math.sin(r * 0.08) * 2.5) / 1.5)
          cells.push({
            c,
            r,
            R: R / n,
            G: G / n,
            B: B / n,
            lum: 0.3,
            wisp: ch,
            fade: clamp(cover * 2.2, 0.25, 0.85),
            hair: 1,
            strand,
            body: r / rows,
            sPhase: hash(strand, 1) * 6.283,
            sSpeed: 0.6 + hash(strand, 2) * 0.8,
            sAmp:
              (0.7 + hash(strand, 3) * 0.8) *
              (0.4 + 0.6 * smooth(face.x - 0.05, face.x + 0.3, c / cols)),
            delay: 0.4 + (REVEAL_SECONDS - 1.2) + hash(c, r) * 0.6,
            seed: hash(r, c, 7),
            ink: 0.3,
            ch,
            color: "#fff",
          })
        }
      }
    }

    sim.cells = cells
    sim.grid = grid
    applyThemeToCells()

    // Build eyes
    sim.eyes = (settings.eyes || []).map((e) => {
      const cx = e.x * cols
      const cy = e.y * rows
      const rx = (e.w * cols) / 2
      const ry = Math.max((e.h * rows) / 2, 1.5)
      const list: Cell[] = []
      for (let r = Math.floor(cy - ry); r <= Math.ceil(cy + ry); r++) {
        for (let c = Math.floor(cx - rx); c <= Math.ceil(cx + rx); c++) {
          const cell = grid[r]?.[c]
          if (!cell) continue
          const u = (c - cx) / rx
          const v = (r - cy) / ry
          if (u * u + v * v <= 1) {
            cell.eye = { u, v }
            list.push(cell)
          }
        }
      }
      const lid = grid[Math.round(cy - ry - 1.5)]?.[Math.round(cx)] || list[0]
      for (const cell of list) {
        if (cell.eye) cell.eye.lid = lid
      }
      return { cells: list, cx, cy, rx, ry }
    })
  }, [applyThemeToCells])

  const loadSrc = useCallback(
    (src: string, newSettings?: PortraitSettings) => {
      const img = new Image()
      img.onload = () => {
        const sim = simRef.current
        sim.image = img
        if (newSettings) sim.settings = newSettings
        sim.startTime = performance.now()
        sim.calibPts = null
        setCalibStep(null)
        setHasImage(true)
        setShareUrl(null)
        buildPortrait()
      }
      img.src = src
    },
    [buildPortrait]
  )

  const loadFile = useCallback(
    (file?: File | null) => {
      if (!file || !file.type.startsWith("image/")) {
        toast.error("Please select a valid image file (PNG, JPG, WebP, etc.)")
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result !== "string") return
        loadSrc(reader.result, {
          face: DEFAULT_SETTINGS.face,
          wind: DEFAULT_SETTINGS.wind,
        })
        if (window.location.hash.startsWith("#p=")) {
          history.replaceState(null, "", window.location.pathname)
        }
        toast.success("Photo loaded! Click Calibrate (or press C) to set eyes and chin.")
      }
      reader.readAsDataURL(file)
    },
    [loadSrc]
  )

  const toggleTheme = useCallback(() => {
    setPortraitTheme((prev) => {
      const next = prev === "dark" ? "paper" : "dark"
      simRef.current.theme = next
      localStorage.setItem("devloom-ascii-portrait-theme", next)
      applyThemeToCells()
      return next
    })
  }, [applyThemeToCells])

  const downloadPng = useCallback(() => {
    const sim = simRef.current
    const canvas = canvasRef.current
    if (!sim.image || !canvas) return
    const a = document.createElement("a")
    a.download = "animated-ascii-portrait.png"
    a.href = canvas.toDataURL("image/png")
    a.click()
    toast.success("Downloaded PNG snapshot")
  }, [])

  const startCalib = useCallback(() => {
    const sim = simRef.current
    if (!sim.image) return
    sim.calibPts = []
    sim.startTime = performance.now() - 60000
    setCalibStep(0)
  }, [])

  const cancelCalib = useCallback(() => {
    simRef.current.calibPts = null
    setCalibStep(null)
  }, [])

  const replayReveal = useCallback(() => {
    simRef.current.startTime = performance.now()
  }, [])

  const toggleDebug = useCallback(() => {
    setDebug((prev) => {
      const next = !prev
      simRef.current.debug = next
      return next
    })
  }, [])

  const handleShare = useCallback(async () => {
    const sim = simRef.current
    if (!sim.image) return
    cancelCalib()
    const payload: SharePayload = {
      v: 1,
      i: encodeImageForShare(sim.image),
      t: sim.theme,
      s: {
        eyes: sim.settings.eyes,
        face: sim.settings.face,
        wind: sim.settings.wind,
        body: sim.settings.body?.length ? sim.settings.body : undefined,
        hand: sim.settings.hand?.length ? sim.settings.hand : undefined,
        fingers: sim.settings.fingers?.length ? sim.settings.fingers : undefined,
      },
    }
    let url = ""
    try {
      const res = await fetch("/api/ascii-portrait/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        const data = (await res.json()) as { url?: string }
        if (data?.url) {
          url = window.location.origin + data.url
        }
      }
    } catch {
      // Fall back to hash URL if API is unavailable
    }

    if (!url) {
      const hashStr = "#p=" + toBase64Url(JSON.stringify(payload))
      history.replaceState(null, "", window.location.pathname + hashStr)
      url = window.location.href.split("#")[0] + hashStr
    }

    setShareUrl(url)
    setCopiedShare(false)

    try {
      await navigator.clipboard.writeText(url)
      setCopiedShare(true)
      toast.success("Sharable link copied to clipboard!")
    } catch {
      toast.info("Sharable link ready to copy below")
    }
  }, [cancelCalib])

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current
    if (!el) return
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      toast.error("Fullscreen mode is not supported in this browser")
    }
  }, [])

  // Initialize theme, reduced motion, hash sharing, and ResizeObserver + animation loop
  useEffect(() => {
    const sim = simRef.current
    sim.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    sim.startTime = performance.now()

    if (initialShare) {
      sim.theme = initialShare.t === "paper" ? "paper" : "dark"
      queueMicrotask(() => setPortraitTheme(sim.theme))
      loadSrc(initialShare.i, initialShare.s || {})
    } else {
      const savedTheme = localStorage.getItem("devloom-ascii-portrait-theme")
      if (savedTheme === "dark" || savedTheme === "paper") {
        sim.theme = savedTheme
        queueMicrotask(() => setPortraitTheme(savedTheme))
      }
    }

    const loadFromHash = () => {
      const h = window.location.hash
      if (!h || !h.startsWith("#p=")) return
      try {
        const parsed = JSON.parse(fromBase64Url(h.slice(3))) as SharePayload
        if (!parsed || typeof parsed.i !== "string" || !parsed.i.startsWith("data:image/")) return
        if (parsed.t === "dark" || parsed.t === "paper") {
          sim.theme = parsed.t
          setPortraitTheme(parsed.t)
          localStorage.setItem("devloom-ascii-portrait-theme", parsed.t)
        }
        loadSrc(parsed.i, parsed.s || {})
      } catch {
        // Ignore invalid hash
      }
    }

    if (!initialShare) {
      loadFromHash()
    }
    window.addEventListener("hashchange", loadFromHash)

    const stageEl = stageRef.current
    const ro = stageEl
      ? new ResizeObserver(() => {
          buildPortrait()
        })
      : null
    if (stageEl && ro) ro.observe(stageEl)

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
      setTimeout(buildPortrait, 50)
    }
    document.addEventListener("fullscreenchange", onFsChange)

    buildPortrait()

    // Animation loop
    let rafId = 0
    const blinkAmount = (t: number) => {
      const period = 4.2
      const n = Math.floor(t / period)
      const local = t - n * period - hash(n, 3) * 1.5
      const one = (x: number) => (x > 0 && x < 0.22 ? Math.sin((x / 0.22) * Math.PI) : 0)
      return Math.max(one(local), hash(n, 9) > 0.7 ? one(local - 0.3) : 0)
    }

    const drawBackdrop = (
      ctx: CanvasRenderingContext2D,
      t: number,
      motion: number,
      dark: boolean
    ) => {
      const S = sim.stage
      if (!sim.bg.skip) return
      ctx.font = `${sim.bg.h * 0.95}px ${FONT}`
      ctx.textBaseline = "top"
      ctx.fillStyle = dark ? "rgb(200,200,200)" : "rgb(90,90,90)"
      const tm = t * motion
      const fade = smooth(0, 1.5, t)
      for (let r = 0; r < sim.bg.rows; r++) {
        for (let c = 0; c < sim.bg.cols; c++) {
          if (sim.bg.skip[r * sim.bg.cols + c]) continue
          const n =
            Math.sin(c * 0.09 + tm * 0.35) +
            Math.sin(r * 0.15 - tm * 0.25 + c * 0.03) +
            Math.sin((c + r) * 0.05 + tm * 0.2)
          const v = (n + 3) / 6
          const u = c / sim.bg.cols
          const w = r / sim.bg.rows
          const beam = Math.exp(-Math.pow((u - 0.15 - w * 0.55) * 4.2, 2)) * (1 - w * 0.5)
          const level = v * (0.35 + beam * 0.9)
          if (level < 0.26) continue
          ctx.globalAlpha = fade * clamp((level - 0.26) * (dark ? 0.9 : 0.6), 0, 0.45)
          if (sim.renderMode === "dots") {
            const bgDotR = Math.max(0.7, sim.bg.w * 0.28 * level)
            ctx.beginPath()
            ctx.arc(S.x + (c + 0.5) * sim.bg.w, S.y + (r + 0.5) * sim.bg.h, bgDotR, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillText(
              BG_RAMP[clamp(Math.floor(level * BG_RAMP.length), 1, BG_RAMP.length - 1)],
              S.x + c * sim.bg.w,
              S.y + r * sim.bg.h
            )
          }
        }
      }
      ctx.globalAlpha = 1

      ctx.fillStyle = dark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.2)"
      for (const d of sim.dust) {
        const x = S.x + ((d.x + t * 0.004 * d.s) % 1) * S.w
        const y = S.y + ((d.y - t * 0.006 * d.s + 1) % 1) * S.h + Math.sin(t * 0.5 + d.p) * 8
        ctx.fillRect(x, y, d.s * 1.8, d.s * 1.8)
      }
    }

    const drawBloom = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, W: number, H: number) => {
      if (!sim.bloomCanvas) sim.bloomCanvas = document.createElement("canvas")
      const bloom = sim.bloomCanvas
      const bw = Math.max(1, Math.ceil(W / 3))
      const bh = Math.max(1, Math.ceil(H / 3))
      if (bloom.width !== bw || bloom.height !== bh) {
        bloom.width = bw
        bloom.height = bh
      }
      const bctx = bloom.getContext("2d")
      if (!bctx) return
      bctx.drawImage(canvas, 0, 0, bw, bh)
      ctx.save()
      ctx.globalCompositeOperation = "lighter"
      ctx.globalAlpha = 0.6
      ctx.filter = "blur(5px)"
      ctx.drawImage(bloom, 0, 0, W, H)
      ctx.restore()
    }

    const drawLens = (ctx: CanvasRenderingContext2D, t: number, dark: boolean) => {
      const S = sim.stage
      const cx = S.x + S.w / 2
      const cy = S.y + S.h / 2
      const innerR = Math.min(S.w, S.h) * 0.35
      const outerR = Math.hypot(S.w, S.h) * 0.58
      const vig = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR)
      vig.addColorStop(0, "rgba(0,0,0,0)")
      vig.addColorStop(1, dark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.22)")
      ctx.fillStyle = vig
      ctx.fillRect(S.x, S.y, S.w, S.h)

      if (sim.grain) {
        ctx.save()
        ctx.globalAlpha = dark ? 0.05 : 0.06
        ctx.globalCompositeOperation = "overlay"
        ctx.translate(Math.random() * 160, Math.random() * 160)
        ctx.fillStyle = sim.grain
        ctx.fillRect(S.x - 160, S.y - 160, S.w + 160, S.h + 160)
        ctx.restore()
      }

      const fadeIn = 1 - smooth(0, 1.2, t)
      if (fadeIn > 0) {
        ctx.fillStyle = `rgba(0,0,0,${fadeIn})`
        ctx.fillRect(S.x, S.y, S.w, S.h)
      }
    }

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame)
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const S = sim.stage
      const W = S.w
      const H = S.h
      if (W <= 0 || H <= 0) return

      const t = (now - sim.startTime) / 1000
      const motion = sim.calibPts !== null ? 0 : sim.reduceMotion ? 0.2 : 1
      const dark = sim.theme === "dark"

      ctx.fillStyle = dark ? "#050505" : "#f2f2f2"
      ctx.fillRect(0, 0, W, H)

      if (!sim.cells.length) return

      const mouse = sim.mouse
      mouse.sx += (mouse.x - mouse.sx) * 0.14
      mouse.sy += (mouse.y - mouse.sy) * 0.14
      mouse.presence += ((mouse.active ? 1 : 0) - mouse.presence) * 0.06

      drawBackdrop(ctx, t, motion, dark)

      const face = sim.settings.face || { x: 0.5, y: 0.35, w: 0.22, h: 0.28 }
      const eyeY = sim.eyes.length ? sim.eyes[0].cy / sim.rows : face.y
      const intro = easeOut(t / (REVEAL_SECONDS + 1.6))
      const fx = sim.offsetX + face.x * sim.cols * sim.cellW
      const fy = sim.offsetY + (eyeY + (face.y - eyeY) * intro) * sim.rows * sim.cellH
      const zoom =
        (1 + (1 - intro) * 0.9 * motion) *
        (1 +
          motion *
            0.05 *
            smooth(REVEAL_SECONDS, REVEAL_SECONDS + 5, t) *
            (0.5 - 0.5 * Math.cos(t * 0.14)))
      const driftX = Math.sin(t * 0.21) * 8 * motion
      const driftY = Math.cos(t * 0.17) * 5 * motion
      const breathe = Math.sin(t * 1.25) * motion

      ctx.save()
      ctx.translate(fx + driftX, fy + driftY)
      ctx.scale(zoom, zoom)
      ctx.translate(-fx, -fy)

      const toWorld = (sx: number, sy: number): [number, number] => [
        (sx - fx - driftX) / zoom + fx,
        (sy - fy - driftY) / zoom + fy,
      ]
      const [mx, my] = toWorld(mouse.sx, mouse.sy)
      const R = sim.mouseRadius / zoom
      const pres = mouse.presence

      if (pres > 0.01) {
        const spot = ctx.createRadialGradient(mx, my, 0, mx, my, R * 1.3)
        spot.addColorStop(
          0,
          dark ? `rgba(255,255,255,${0.12 * pres})` : `rgba(255,255,255,${0.5 * pres})`
        )
        spot.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = spot
        ctx.fillRect(mx - R * 1.3, my - R * 1.3, R * 2.6, R * 2.6)
      }

      const eyeMidX =
        sim.offsetX +
        (sim.eyes.length ? sim.eyes.reduce((s, e) => s + e.cx, 0) / sim.eyes.length : 0) * sim.cellW
      const eyeMidY = sim.offsetY + (sim.eyes.length ? sim.eyes[0].cy : 0) * sim.cellH
      const wanderX = Math.sin(t * 0.4) * 0.4
      const wanderY = Math.sin(t * 0.3) * 0.2
      const targetX = wanderX + (clamp((mx - eyeMidX) / 300, -1, 1) - wanderX) * pres
      const targetY = wanderY + (clamp((my - eyeMidY) / 300, -1, 1) - wanderY) * pres
      sim.gaze.x += (targetX - sim.gaze.x) * 0.08
      sim.gaze.y += (targetY - sim.gaze.y) * 0.08

      const blink = blinkAmount(t)
      const wind = sim.settings.wind || { x: 1, y: 0 }
      const chestX = sim.offsetX + sim.cols * sim.cellW * 0.5

      for (let i = sim.ripples.length - 1; i >= 0; i--) {
        if (t - sim.ripples[i].t > 2.5) sim.ripples.splice(i, 1)
      }
      const rippleWorld = sim.ripples.map((rp) => {
        const [x, y] = toWorld(rp.x, rp.y)
        return { x, y, age: t - rp.t }
      })

      const isDots = sim.renderMode === "dots"
      const maxDotR = sim.cellW * 0.62
      if (!isDots) {
        ctx.font = `bold ${sim.cellH * 1.1}px ${FONT}`
        ctx.textBaseline = "top"
      }
      let lastStyle = ""
      const glowing: (string | number)[] = []

      for (const cell of sim.cells) {
        const p = (t - cell.delay) / 0.7
        if (p <= 0) continue
        let ch = cell.ch
        let ink = cell.ink
        let color = cell.color
        let alpha = cell.fade
        if (p < 1) {
          alpha *= p
          if (isDots) {
            ink = clamp(ink * (0.35 + 0.65 * hash(cell.c, cell.r, Math.floor(t * 24))), 0.1, 1)
          } else {
            ch = SCRAMBLE[Math.floor(t * 30 + cell.seed * 100) % SCRAMBLE.length]
          }
        }

        let x = sim.offsetX + cell.c * sim.cellW
        let y = sim.offsetY + cell.r * sim.cellH
        let glow = 0

        const lower = smooth(0.45, 1, cell.body)
        y -= breathe * 3.2 * lower
        x += (x - chestX) * 0.006 * breathe * lower + Math.sin(t * 0.55) * 1.6 * lower * motion

        if (cell.hair && cell.sSpeed !== undefined && cell.sPhase !== undefined && cell.sAmp !== undefined) {
          const w = cell.hair * motion * cell.sAmp
          const sp = cell.sSpeed
          const ph = cell.sPhase
          const gust = Math.pow(0.5 + 0.5 * Math.sin(t * sp + ph - cell.r * 0.09), 2)
          const flutter = Math.sin(t * sp * 3.1 + cell.r * 0.35 + ph * 2) * 0.25
          x += (wind.x * gust * 2.4 + flutter) * w * sim.cellW
          y += wind.y * gust * 2.4 * w * sim.cellH * 0.6
        }

        if (cell.finger !== undefined && p >= 1 && cell.along !== undefined) {
          if (cell.crease) {
            ch = ":"
            ink *= 0.35
            alpha *= 0.5
          } else {
            if (cell.core) {
              ch = "@"
              ink = Math.max(ink, 0.9)
            }
            const wave = (t * 0.7 - cell.finger * 0.18) % 2.5
            const glint = 1 - Math.abs(wave * 1.6 - cell.along) * 4
            glow = Math.max(glow, cell.core ? 0.25 : 0.1, glint > 0 ? glint * 0.9 : 0)
          }
        }

        if (cell.eye && p >= 1) {
          const src =
            sim.grid[cell.r - Math.round(sim.gaze.y)]?.[cell.c - Math.round(sim.gaze.x * 2)]
          if (src && src.eye && Math.abs(cell.eye.u) < 0.85) {
            ch = src.ch
            ink = src.ink
            color = src.color
          }
          const lidLine = -1 + 2.2 * blink
          if (cell.eye.v < lidLine - 0.35 && cell.eye.lid) {
            ch = cell.eye.lid.ch
            ink = cell.eye.lid.ink
            color = cell.eye.lid.color
          } else if (cell.eye.v < lidLine + 0.35 && blink > 0.05) {
            ch = "-"
            ink = 0.75
            color = dark ? "#2a2a2a" : "#111"
          }
        }

        if (pres > 0.01) {
          const dx = x - mx
          const dy = y - my
          const d2 = dx * dx + dy * dy
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1
            const f = Math.pow(1 - d2 / (R * R), 2) * pres
            const wave = Math.sin(d * 0.09 - t * 6)
            const push = wave * f * 4.5 * motion
            x += (dx / d) * push
            y += (dy / d) * push
            glow = Math.max(0, wave) * f * 0.6
          }
        }

        for (const rp of rippleWorld) {
          const radius = rp.age * 420
          const rdx = x - rp.x
          const rdy = y - rp.y
          const rd = Math.hypot(rdx, rdy)
          const band = 1 - Math.abs(rd - radius) / 50
          if (band > 0) {
            const k = band * band * (1 - rp.age / 2.5)
            x += (rdx / (rd || 1)) * k * 10
            y += (rdy / (rd || 1)) * k * 10
            glow = Math.max(glow, k)
          }
        }

        if (p >= 1 && hash(cell.c, cell.r, Math.floor(t * 4)) > 0.996) {
          glow = Math.max(glow, 0.6)
        }

        if (isDots) {
          if (ink <= 0.04) continue
          const styleKey = `${color}|${alpha}`
          if (styleKey !== lastStyle) {
            ctx.fillStyle = color
            ctx.globalAlpha = alpha
            lastStyle = styleKey
          }
          const dotR = Math.max(0.65, maxDotR * (0.2 + 0.8 * Math.sqrt(ink)))
          const dotX = x + sim.cellW * 0.5
          const dotY = y + sim.cellH * 0.5
          ctx.beginPath()
          ctx.arc(dotX, dotY, dotR, 0, Math.PI * 2)
          ctx.fill()
          if (glow > 0.03) glowing.push(dotX, dotY, dotR * 1.15, glow * cell.fade)
        } else {
          if (ch === " ") continue
          const styleKey = `${color}|${alpha}`
          if (styleKey !== lastStyle) {
            ctx.fillStyle = color
            ctx.globalAlpha = alpha
            lastStyle = styleKey
          }
          ctx.fillText(ch, x, y)
          if (glow > 0.03) glowing.push(ch, x, y, glow * cell.fade)
        }
      }

      ctx.fillStyle = dark ? "#ffffff" : "#000000"
      for (let i = 0; i < glowing.length; i += 4) {
        ctx.globalAlpha = Math.min(1, (glowing[i + 3] as number) * 0.8)
        if (isDots) {
          ctx.beginPath()
          ctx.arc(
            glowing[i] as number,
            glowing[i + 1] as number,
            glowing[i + 2] as number,
            0,
            Math.PI * 2
          )
          ctx.fill()
        } else {
          ctx.fillText(glowing[i] as string, glowing[i + 1] as number, glowing[i + 2] as number)
        }
      }
      ctx.globalAlpha = 1

      if (sim.calibPts !== null && sim.image) {
        ctx.save()
        ctx.globalAlpha = 0.25
        ctx.drawImage(sim.image, sim.offsetX, sim.offsetY, sim.cols * sim.cellW, sim.rows * sim.cellH)
        ctx.globalAlpha = 1
        ctx.strokeStyle = "#22c55e"
        ctx.fillStyle = "#22c55e"
        ctx.lineWidth = 2
        for (const [pxFrac, pyFrac] of sim.calibPts) {
          const cx = sim.offsetX + pxFrac * sim.cols * sim.cellW
          const cy = sim.offsetY + pyFrac * sim.rows * sim.cellH
          ctx.beginPath()
          ctx.arc(cx, cy, 6, 0, Math.PI * 2)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(cx, cy, 2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      if (sim.debug && sim.image) {
        ctx.globalAlpha = 0.4
        ctx.drawImage(sim.image, sim.offsetX, sim.offsetY, sim.cols * sim.cellW, sim.rows * sim.cellH)
        ctx.globalAlpha = 1
        ctx.strokeStyle = "lime"
        ctx.lineWidth = 1
        const f = sim.settings.face
        if (f) {
          ctx.beginPath()
          ctx.ellipse(
            sim.offsetX + f.x * sim.cols * sim.cellW,
            sim.offsetY + f.y * sim.rows * sim.cellH,
            f.w * sim.cols * sim.cellW,
            f.h * sim.rows * sim.cellH,
            0,
            0,
            6.29
          )
          for (const e of sim.eyes) {
            ctx.moveTo(sim.offsetX + (e.cx + e.rx) * sim.cellW, sim.offsetY + e.cy * sim.cellH)
            ctx.ellipse(
              sim.offsetX + e.cx * sim.cellW,
              sim.offsetY + e.cy * sim.cellH,
              e.rx * sim.cellW,
              e.ry * sim.cellH,
              0,
              0,
              6.29
            )
          }
          ctx.stroke()
        }
      }

      ctx.restore()

      if (dark) drawBloom(ctx, canvas, W, H)
      drawLens(ctx, t, dark)
    }

    rafId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("hashchange", loadFromHash)
      document.removeEventListener("fullscreenchange", onFsChange)
      ro?.disconnect()
    }
  }, [buildPortrait, loadSrc, initialShare])

  // Keyboard shortcuts when portrait is loaded
  useEffect(() => {
    if (standalone) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return
      const k = e.key.toLowerCase()
      if (k === "t") toggleTheme()
      if (k === "s" && simRef.current.image) {
        e.preventDefault()
        downloadPng()
      }
      if (k === "r" && simRef.current.image) replayReveal()
      if (k === "d" && simRef.current.image) toggleDebug()
      if (k === "c" && simRef.current.image) startCalib()
      if (k === "escape") cancelCalib()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [standalone, toggleTheme, downloadPng, replayReveal, toggleDebug, startCalib, cancelCalib])

  // Update charSize dynamically
  const handleCharSizeChange = (val: number) => {
    setCharSize(val)
    simRef.current.charSize = val
    if (simRef.current.image) buildPortrait()
  }

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top] as const
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = getLocalCoords(e)
    const mouse = simRef.current.mouse
    if (!mouse.active && mouse.presence < 0.05) {
      mouse.sx = x
      mouse.sy = y
    }
    mouse.x = x
    mouse.y = y
    mouse.active = true
  }

  const handlePointerLeave = () => {
    simRef.current.mouse.active = false
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = getLocalCoords(e)
    const sim = simRef.current

    if (sim.calibPts !== null && sim.image) {
      sim.calibPts.push([
        (x - sim.offsetX) / (sim.cols * sim.cellW),
        (y - sim.offsetY) / (sim.rows * sim.cellH),
      ])
      const n = sim.calibPts.length
      if (n < 3) {
        setCalibStep(n)
        return
      }
      const [[lx, ly], [rx, ry], [, chinY]] = sim.calibPts
      const dx = Math.abs(rx - lx)
      const eyeY = (ly + ry) / 2
      const aspect = sim.image.width / sim.image.height
      const r3 = (v: number) => Math.round(v * 1000) / 1000
      const ew = r3(dx * 0.45)
      const eh = r3(dx * 0.45 * aspect * 0.42)
      const eyesSet: EyeSetting[] = [
        { x: r3(lx), y: r3(ly), w: ew, h: eh },
        { x: r3(rx), y: r3(ry), w: ew, h: eh },
      ]
      const faceSet: FaceSetting = {
        x: r3((lx + rx) / 2),
        y: r3(eyeY + (chinY - eyeY) * 0.25),
        w: r3(dx),
        h: r3((chinY - eyeY) * 0.83),
      }
      sim.settings = { ...sim.settings, eyes: eyesSet, face: faceSet }
      sim.calibPts = null
      setCalibStep(null)
      buildPortrait()
      toast.success("Calibration complete! Blinking and eye-tracking are now active.")
      return
    }

    handlePointerMove(e)
    sim.ripples.push({
      x,
      y,
      t: (performance.now() - sim.startTime) / 1000,
    })
  }

  return (
    <div
      ref={stageRef}
      onDragOver={
        standalone
          ? undefined
          : (e) => {
              e.preventDefault()
              setIsDragging(true)
            }
      }
      onDragLeave={standalone ? undefined : () => setIsDragging(false)}
      onDrop={
        standalone
          ? undefined
          : (e) => {
              e.preventDefault()
              setIsDragging(false)
              loadFile(e.dataTransfer.files[0])
            }
      }
      className={cn(
        "relative w-full overflow-hidden select-none transition-colors",
        standalone
          ? "fixed inset-0 h-dvh w-screen"
          : isFullscreen
            ? "h-screen w-screen"
            : "h-[480px] sm:h-[580px] md:h-[660px]",
        portraitTheme === "dark" ? "bg-[#050506] text-[#e9e9e9]" : "bg-[#f2f2f2] text-[#1a1a1a]"
      )}
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        aria-label="An animated portrait drawn with ASCII characters"
        className={cn(
          "block w-full h-full touch-none",
          calibStep !== null ? "cursor-crosshair" : hasImage ? "cursor-crosshair" : "cursor-default"
        )}
      />

      {!standalone && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            loadFile(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      )}

      {/* Welcome / Dropzone Overlay */}
      {!standalone && !hasImage && (
        <div
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center p-6 text-center transition-colors",
            isDragging && "ring-2 ring-inset ring-primary bg-primary/10"
          )}
        >
          <div className="max-w-md space-y-4 font-mono">
            <h2 className="text-2xl md:text-3xl font-bold tracking-wider">
              Animated ASCII Portrait
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              Turn any photo into a living, breathing portrait made of glowing ASCII characters.
              It blinks, follows your cursor, and sways in the wind — 100% in your browser.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "inline-flex items-center gap-2 px-6 py-2.5 rounded-full border text-sm font-medium transition-colors cursor-pointer",
                  portraitTheme === "dark"
                    ? "border-[#e9e9e9] hover:bg-[#e9e9e9] hover:text-black"
                    : "border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white"
                )}
              >
                <Upload className="h-4 w-4" />
                Choose a photo
              </button>
            </div>
            <p className="text-xs opacity-60">or drag &amp; drop an image anywhere here</p>
          </div>
        </div>
      )}

      {/* Dragging overlay when image is already loaded */}
      {!standalone && hasImage && isDragging && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-xs border-2 border-dashed border-primary pointer-events-none">
          <p className="font-mono text-sm font-semibold text-white">Drop photo to replace portrait</p>
        </div>
      )}

      {/* Floating Toolbar */}
      {!standalone && hasImage && (
        <div
          className={cn(
            "absolute top-3 right-3 z-10 flex flex-wrap items-center justify-end gap-1 max-w-[calc(100%-24px)] p-1.5 rounded-full border backdrop-blur-md",
            portraitTheme === "dark"
              ? "bg-black/70 border-white/15 text-[#e9e9e9]"
              : "bg-white/80 border-black/15 text-[#1a1a1a]"
          )}
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload a new photo"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono hover:bg-current/10 transition-colors cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          <button
            type="button"
            onClick={startCalib}
            title="Calibrate eyes & chin (C)"
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer",
              calibStep !== null ? "bg-emerald-500/20 text-emerald-400" : "hover:bg-current/10"
            )}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Calibrate</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title="Switch dark / paper theme (T)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono hover:bg-current/10 transition-colors cursor-pointer"
          >
            {portraitTheme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">
              {portraitTheme === "dark" ? "Paper" : "Dark"}
            </span>
          </button>

          <button
            type="button"
            onClick={replayReveal}
            title="Replay reveal animation (R)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono hover:bg-current/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleDebug}
            title="Toggle calibration overlay (D)"
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer",
              debug ? "bg-lime-500/20 text-lime-400" : "hover:bg-current/10"
            )}
          >
            <Bug className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            title="ASCII Detail Settings"
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer",
              showSettings ? "bg-current/15" : "hover:bg-current/10"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono hover:bg-current/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={downloadPng}
            title="Download current frame as PNG (S)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono hover:bg-current/10 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            title="Copy a sharable link to this portrait"
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer",
              portraitTheme === "dark"
                ? "bg-[#e9e9e9] text-[#050506] hover:bg-white"
                : "bg-[#1a1a1a] text-[#f2f2f2] hover:bg-black"
            )}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      )}

      {/* Detail Slider Popover */}
      {!standalone && hasImage && showSettings && (
        <div
          className={cn(
            "absolute top-16 right-3 z-10 w-60 p-3.5 rounded-xl border backdrop-blur-md font-mono text-xs space-y-2.5 shadow-lg",
            portraitTheme === "dark"
              ? "bg-black/85 border-white/15 text-[#e9e9e9]"
              : "bg-white/90 border-black/15 text-[#1a1a1a]"
          )}
        >
          <div className="flex items-center justify-between">
            <span>Style</span>
            <div className="inline-flex rounded-lg border border-current/20 p-0.5">
              {(["dots", "ascii"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setRenderMode(m)
                    simRef.current.renderMode = m
                  }}
                  className={cn(
                    "px-2 py-0.5 rounded-md text-[11px] capitalize cursor-pointer transition-colors",
                    renderMode === m ? "bg-current/20 font-semibold" : "opacity-65 hover:opacity-100"
                  )}
                >
                  {m === "dots" ? "Dots" : "ASCII"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span>Dot / Grid Size</span>
            <span className="opacity-70">{charSize}px</span>
          </div>
          <input
            type="range"
            min={6}
            max={14}
            step={0.5}
            value={charSize}
            onChange={(e) => handleCharSizeChange(parseFloat(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <p className="text-[11px] opacity-65">
            Smaller = higher detail. Shortcuts: C calibrate, T theme, R replay, D debug, S save.
          </p>
        </div>
      )}

      {/* Calibration Banner */}
      {!standalone && calibStep !== null && (
        <div
          className={cn(
            "absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 px-4 py-2.5 rounded-xl border backdrop-blur-md font-mono text-xs shadow-lg max-w-[92%]",
            portraitTheme === "dark"
              ? "bg-black/85 border-white/15 text-[#eee]"
              : "bg-white/90 border-black/15 text-[#1a1a1a]"
          )}
        >
          <span>
            <strong>Set-up {calibStep + 1}/3:</strong> {CALIB_PROMPTS[calibStep]}
          </span>
          <button
            type="button"
            onClick={cancelCalib}
            className="p-1 rounded-md hover:bg-current/10 cursor-pointer"
            title="Cancel calibration (Esc)"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Share Link Banner */}
      {!standalone && shareUrl && calibStep === null && (
        <div
          className={cn(
            "absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md font-mono text-xs shadow-lg w-[min(520px,92%)]",
            portraitTheme === "dark"
              ? "bg-black/85 border-white/15 text-[#eee]"
              : "bg-white/90 border-black/15 text-[#1a1a1a]"
          )}
        >
          <input
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className={cn(
              "flex-1 min-w-0 px-2.5 py-1 rounded border text-xs select-all outline-none",
              portraitTheme === "dark"
                ? "bg-black/60 border-white/20 text-[#eee]"
                : "bg-white border-black/20 text-[#1a1a1a]"
            )}
          />
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(shareUrl)
                setCopiedShare(true)
                toast.success("Copied!")
              } catch {
                toast.error("Failed to copy")
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-current/20 hover:bg-current/10 cursor-pointer shrink-0"
          >
            {copiedShare ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedShare ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={() => setShareUrl(null)}
            className="p-1 rounded hover:bg-current/10 cursor-pointer shrink-0"
            title="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
