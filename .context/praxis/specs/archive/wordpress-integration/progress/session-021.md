# Session 021 — WordPress Embedding Fixes (Deviation)

## Task
Deviation from task sequence — fixing runtime issues discovered during WordPress admin testing after wi-5-4 browser verification.

## What Was Done

### 1. Removed background color from App
- Removed `bg-background` from both `App.tsx` (className) and `index.css` (.cf-section-editor rule)
- The editor inherits the WordPress admin background, so our own was creating a mismatch

### 2. Portal container for Radix components
- Created `PortalContainerContext.tsx` — provides a DOM container element for Radix portals
- Wired into `App.tsx` using `useState` + `ref` callback pattern
- Updated `dialog.tsx`, `popover.tsx`, `select.tsx` to use `usePortalContainer()`
- Without this, Radix portals render to `document.body` which is outside `.cf-section-editor` scope — no Tailwind styles apply

### 3. CSS cascade strategy for WordPress conflicts
- **Problem**: WordPress `common.css` uses unlayered bare element selectors (e.g. `h1-h6 { display: block; margin: 1em 0 }`). Our Tailwind preflight and utilities live in CSS `@layer`, which always loses to unlayered styles in the cascade.
- **Attempted approaches** (abandoned): removing all layers, wrapping preflight in `:where()`, `@import "tailwindcss" important` — all had cascading side-effects
- **Final approach**: Keep standard Tailwind layering intact. Created `src/css/wp-overrides.css` — an unlayered file imported at the end of `index.css` with targeted overrides scoped to `.cf-section-editor`. WordPress conflicts are fixed surgically as discovered.
- Moved utilities out of `@layer utilities` wrapper (unlayered so they beat our layered preflight), kept preflight in `@layer base`

### 4. Utilities scoping adjustment
- Changed `.cf-section-editor { @tailwind utilities; }` from being wrapped in `@layer utilities` to being unlayered
- This ensures utilities beat our own layered preflight styles
- WordPress conflicts are handled separately by wp-overrides.css

## Key Insight
Trying to make Tailwind's internal cascade mechanics fight WordPress is a losing battle. The clean solution is: keep Tailwind standard, accept WordPress wins some specificity battles, and fix those surgically with a scoped overrides file. Clear upgrade path, no Tailwind maintenance burden.

## Files Changed
- `src/App.tsx` — PortalContainerProvider, removed bg-background
- `src/contexts/PortalContainerContext.tsx` — new file
- `src/components/ui/dialog.tsx` — portal container support
- `src/components/ui/popover.tsx` — portal container support
- `src/components/ui/select.tsx` — portal container support
- `src/index.css` — removed bg-background, unlayered utilities, wp-overrides import
- `src/css/wp-overrides.css` — new file, WordPress-specific CSS overrides

## Status
All changes working. Type check and build pass.
