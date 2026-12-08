# Align `Header` mobile navigation active states and weights

Written against: 61f0a3fef6262ff2db8be2ecad1ff9d8566a9305

## Evidence chain

- Surface: Global site header (`components/layout/header.tsx`), rendered on all non-standalone routes via `components/layout/layout-shell.tsx`
- Problem: In `components/layout/header.tsx`, all 6 desktop `<nav>` links (lines 25-77) use `font-medium` and active `text-foreground bg-muted/50` (inactive `text-foreground/60`). In the mobile menu (lines 98-164), `Tools`, `Categories`, and `About` use `font-medium` and active `text-foreground` (inactive `text-foreground/60`), whereas `Playground`, `Dummy APIs`, and `API Tester` (lines 120-148) use `font-semibold` and active `text-emerald-600 dark:text-emerald-400`.
- Design evidence: `components/layout/header.tsx` desktop `<nav>` (lines 25-77) and sibling mobile links (`Tools`, `Categories`, `About` at lines 101-118, 149-157).
- Owner: `components/layout/header.tsx` (`Header`)
- Scope and affected surfaces: Mobile navigation drawer in `components/layout/header.tsx` across all routes wrapped by `LayoutShell` (`/`, `/categories`, `/categories/[category]`, `/playground`, `/dummy-apis`, `/tools/api-tester`, `/about`).
- Uncertainty: none

## Design decision

Update the `Playground`, `Dummy APIs`, and `API Tester` links in the mobile menu of `components/layout/header.tsx` to use `font-medium` and `text-foreground` when active (with `text-foreground/60` when inactive and `hover:text-foreground/80`), matching the sibling mobile links and the neutral active-state treatment of the desktop `<nav>`.

## Reuse

- Existing mobile link styling pattern in `components/layout/header.tsx` (`Tools` at lines 101-109, `Categories` at lines 110-118, `About` at lines 149-157)
- Exemplar: `components/layout/header.tsx` (lines 101-118)

## Changes

1. `components/layout/header.tsx`
   - Change: In the mobile menu (`md:hidden`, lines 120-148), update the `className` on the `Playground`, `Dummy APIs`, and `API Tester` `<Link>` elements:
     - Replace `font-semibold` with `font-medium` (keeping `flex w-fit items-center gap-1.5 text-sm font-medium transition-colors` or `transition-all`).
     - Replace active `text-emerald-600 dark:text-emerald-400` with `text-foreground` and inactive `text-foreground/60 hover:text-foreground/80` with `hover:text-foreground/80` + active `text-foreground` / inactive `text-foreground/60` (matching lines 104-106).
   - Preserve: The `DevLoom` brand pill emerald styling (lines 19-22), the icons (`Code2`, `Wrench`, `Network`) inside `Playground`, `Dummy APIs`, and `API Tester`, `onClick={() => setIsOpen(false)}`, and all desktop `<nav>` classes.
   - Verify: All 6 mobile menu links share `text-sm font-medium` and highlight active routes with `text-foreground` in both light and dark themes.

## Scope

- Inherit: All routes wrapped by `LayoutShell` (`components/layout/layout-shell.tsx`) when viewed below the `md` breakpoint
- Verify: Mobile menu open state on `/`, `/playground`, `/dummy-apis`, and `/tools/api-tester`
- Exclude: Desktop `<nav>` (lines 25-77), `DevLoom` brand badge (lines 19-22), and `/s/*` standalone portrait routes (which bypass `LayoutShell` header)

## Validation

- Product: Opening the mobile navigation menu on any route shows consistent active-route highlighting and typography across all 6 top-level links.
- Interface: Inspect the mobile menu (`< 768px` viewport) in light and dark themes while active on `/`, `/playground`, `/dummy-apis`, and `/tools/api-tester`.
- System: Confirm no `text-emerald-600` or `font-semibold` remains on the mobile nav links in `components/layout/header.tsx` (only on the `DevLoom` brand badge).
- Repository: `npm run lint` and `npm run build` → exit code `0`.

## Stop conditions

- Stop if `Header` is refactored to extract a shared link list or if any route-matching condition (`pathname.startsWith(...)`) needs behavioral changes.

## Design documentation

- After acceptance and validation: none (no `DESIGN.md` exists in the repository).
