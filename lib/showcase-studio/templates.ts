export const SHOWCASE_TEMPLATES = [
  {
    id: "studio-laptop", name: "Studio Laptop", view: "laptop", layout: "laptop",
    description: "A photographic laptop, soft daylight, and a cinematic camera push.",
    colors: ["#eeeae5", "#d6d3d1", "#fafaf9"],
  },
  {
    id: "classic-browser", name: "Classic Browser", view: "browser", layout: "classic",
    description: "A floating browser on a soft lavender background.",
    colors: ["#e8eaf6", "#f0eff7", "#d9ddf1"],
  },
  {
    id: "aurora", name: "Aurora", view: "browser", layout: "aurora",
    description: "Pastel color blooms and a floating window with an adjustable angle.",
    colors: ["#c7d2fe", "#fce7f3", "#99f6e4"],
  },
  {
    id: "midnight", name: "Midnight", view: "browser", layout: "midnight",
    description: "A dark grid, neon accents, and a softly glowing browser frame.",
    colors: ["#080d1c", "#17213c", "#312e81"],
  },
  {
    id: "editorial", name: "Editorial", view: "browser", layout: "editorial",
    description: "A warm paper layout with your website address beside the preview.",
    colors: ["#fff9ed", "#f4e7d6", "#f2cdb8"],
  },
  {
    id: "desktop-monitor", name: "Desktop Monitor", view: "monitor", layout: "monitor",
    description: "A widescreen desktop display with a metal stand and a clean studio backdrop.",
    colors: ["#e2e8f0", "#cbd5e1", "#f8fafc"],
  },
  {
    id: "tablet", name: "Tablet", view: "tablet", layout: "tablet",
    description: "A landscape tablet with an adjustable graphite bezel and angle.",
    colors: ["#ffe4e6", "#ffedd5", "#f5d0fe"],
  },
] as const

export type ShowcaseTemplate = typeof SHOWCASE_TEMPLATES[number]
