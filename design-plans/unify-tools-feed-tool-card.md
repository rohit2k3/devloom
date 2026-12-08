# Unify `ToolsFeed` on the shared `ToolCard` primitive

Written against: 61f0a3fef6262ff2db8be2ecad1ff9d8566a9305

## Evidence chain

- Surface: `/` (`app/page.tsx` -> `components/tools-feed.tsx`) and `/categories/[category]` (`app/categories/[category]/page.tsx`)
- Problem: `components/tools-feed.tsx` defines and renders a private `ToolCard` function (lines 14-43, used at line 136) that uses a plain `<Link>` with `border`, `p-5`, `shadow-sm`, a `text-base` `<h3>` title, raw `<span>` tags, and no footer. On `/categories/[category]`, the exact same `Tool` items render the shared `ToolCard` from `components/ui/tool-card.tsx`, which composes `Card` (`ring-1 ring-foreground/10`), `CardTitle` (`text-xl`), `Badge` (`secondary` / `outline`), and `CardFooter` (`"Use Tool"` with `ChevronRight`).
- Design evidence: `components/ui/tool-card.tsx` (lines 17-54), `components/ui/card.tsx` (lines 5-103), `components/ui/badge.tsx` (lines 30-50), and `app/categories/[category]/page.tsx` (lines 5, 68).
- Owner: `components/ui/tool-card.tsx` (`ToolCard`)
- Scope and affected surfaces: `components/tools-feed.tsx` (rendered on `/`), aligning with `app/categories/[category]/page.tsx`
- Uncertainty: none

## Design decision

Remove the duplicate local `ToolCard` implementation from `components/tools-feed.tsx` and import the shared `ToolCard` from `@/components/ui/tool-card`. This ensures every `Tool` item across the directory (`/`) and category views (`/categories/[category]`) shares the same `Card` surface, `Badge` styling, typography, and `"Use Tool"` footer without introducing any new primitive.

## Reuse

- `ToolCard` from `components/ui/tool-card.tsx` (composed from `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` in `components/ui/card.tsx` and `Badge` in `components/ui/badge.tsx`)
- Exemplar: `app/categories/[category]/page.tsx` (lines 5, 67-69)

## Changes

1. `components/tools-feed.tsx`
   - Change:
     - Import `ToolCard` from `@/components/ui/tool-card`.
     - Remove the unused `import * as LucideIcons from "lucide-react"` (line 6) and the private `function ToolCard` definition (lines 14-43).
     - Keep `<ToolCard key={tool.slug} tool={tool} />` in the grid (line 136).
   - Preserve: Search input, URL `?q=` query parameter initialization, category filter pills with counts, results count summary, empty-state block, and the grid container (`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5`).
   - Verify: Every card in `ToolsFeed` renders with `data-slot="card"`, `Badge` for `Popular` and `tool.category`, `text-xl` title, and `"Use Tool"` footer matching `/categories/[category]`.

## Scope

- Inherit: `/` (`app/page.tsx`) via `ToolsFeed`
- Verify: `app/page.tsx`, `app/categories/[category]/page.tsx`
- Exclude: `app/tools/[slug]/page.tsx` (`RelatedToolCard`, separate tool-detail surface), `components/ui/tool-card.tsx` (no edits needed)

## Validation

- Product: Browsing and filtering tools on `/` displays the same tool card presentation and `"Use Tool"` affordance as `/categories/[category]`.
- Interface: Check `/` in light and dark themes across mobile (`375px`) and desktop (`1280px`) viewports, including cards with `popular: true`, long descriptions (`line-clamp-2`), and filtered states.
- System: Confirm `components/tools-feed.tsx` imports `@/components/ui/tool-card` and no private `ToolCard` remains in `components/tools-feed.tsx`.
- Repository: `npm run lint` and `npm run build` → exit code `0` with no TypeScript or ESLint errors (including unused-import checks for `LucideIcons`).

## Stop conditions

- Stop if `components/ui/tool-card.tsx` requires visual or prop changes to render inside `ToolsFeed`, or if `npm run build` reports errors in unrelated routes.

## Design documentation

- After acceptance and validation: none (no `DESIGN.md` exists in the repository).
