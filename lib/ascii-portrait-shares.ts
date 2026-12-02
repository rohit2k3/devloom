import { promises as fs } from "node:fs"
import path from "node:path"
import crypto from "node:crypto"

export interface PortraitShareEntry {
  i: string
  t: "dark" | "paper"
  s: {
    eyes?: { x: number; y: number; w: number; h: number }[]
    face?: { x: number; y: number; w: number; h: number }
    wind?: { x: number; y: number }
    body?: [number, number][][]
    hand?: [number, number][]
    fingers?: [number, number][][]
  }
  expiresAt: number
}

const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "ascii-portrait-shares.json")
const MAX_ITEMS = 500
const TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const ID_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

let writeChain: Promise<void> = Promise.resolve()

function generateShortId(length = 5): string {
  const bytes = crypto.randomBytes(length)
  let id = ""
  for (let i = 0; i < length; i++) {
    id += ID_ALPHABET[bytes[i] % ID_ALPHABET.length]
  }
  return id
}

async function readStore(): Promise<Map<string, PortraitShareEntry>> {
  const map = new Map<string, PortraitShareEntry>()
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8")
    const parsed = JSON.parse(raw) as Record<string, PortraitShareEntry>
    if (!parsed || typeof parsed !== "object") return map
    const now = Date.now()
    for (const [id, entry] of Object.entries(parsed)) {
      if (entry && typeof entry.i === "string" && (!entry.expiresAt || entry.expiresAt > now)) {
        map.set(id, entry)
      }
    }
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code !== "ENOENT") {
      console.error("Failed to read ascii-portrait-shares.json:", err)
    }
  }
  return map
}

function writeStore(map: Map<string, PortraitShareEntry>): Promise<void> {
  const obj = Object.fromEntries(map)
  writeChain = writeChain
    .then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true })
      const tmp = `${DATA_FILE}.tmp`
      await fs.writeFile(tmp, JSON.stringify(obj), "utf8")
      await fs.rename(tmp, DATA_FILE)
    })
    .catch((err) => {
      console.error("Failed to write ascii-portrait-shares.json:", err)
    })
  return writeChain
}

export async function createPortraitShare(payload: {
  i: string
  t?: string
  s?: PortraitShareEntry["s"]
}): Promise<string> {
  const map = await readStore()
  const now = Date.now()

  while (map.size >= MAX_ITEMS) {
    const oldestKey = map.keys().next().value
    if (oldestKey === undefined) break
    map.delete(oldestKey)
  }

  let id = generateShortId(5)
  while (map.has(id)) {
    id = generateShortId(6)
  }

  map.set(id, {
    i: payload.i,
    t: payload.t === "paper" ? "paper" : "dark",
    s: payload.s || {},
    expiresAt: now + TTL_MS,
  })

  await writeStore(map)
  return id
}

export async function getPortraitShare(id: string): Promise<PortraitShareEntry | null> {
  if (!/^[A-Za-z0-9_-]{3,32}$/.test(id)) return null
  const map = await readStore()
  const entry = map.get(id)
  if (!entry) return null
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    map.delete(id)
    await writeStore(map)
    return null
  }
  return entry
}
