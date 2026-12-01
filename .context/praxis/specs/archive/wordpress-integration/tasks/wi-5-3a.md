---
id: wi-5-3a
title: Create scoped preflight CSS for WordPress embedding
phase: 5
status: passed
complexity: 1hr
dependencies: [wi-5-3]
validations: [type-check, lint, test, build]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Tailwind's default preflight resets global styles (body, *, headings, links, form elements) which clobbers WordPress admin CSS when the editor assets are enqueued. The fix is to scope the preflight under `.cf-section-editor` so resets only affect elements inside the editor container.

Reference implementation exists at `/data/projects/wordpress/edit-app/src/css/preflight.css` — this is Tailwind v4's preflight with every rule nested inside `.cf-section-editor { ... }`. Copy and adapt this file.

### Steps

1. Create `src/css/preflight.css` — scoped version of Tailwind's preflight, all rules nested under `.cf-section-editor`. Use the reference file as the starting point.

2. Restructure `src/index.css` to import Tailwind as individual layers instead of the all-in-one `@import "tailwindcss"`:
   - `@layer theme, base, components, utilities;`
   - `@import 'tailwindcss/theme.css' layer(theme);` — Tailwind's theme layer
   - `@import './css/preflight.css' layer(base);` — our scoped preflight replaces Tailwind's global one
   - `@import 'tailwindcss/utilities.css' layer(utilities);` — Tailwind's utility classes

3. Move the existing `@theme { ... }` block and custom variables from `index.css` into a `src/css/theme.css` file that gets imported as `layer(theme)`, OR keep them inline after the imports. The key constraint is: no global body/root styles that would affect WordPress admin — scope everything app-specific under `.cf-section-editor` or `.cf-section-editor__root`.

4. The `body { @apply bg-background text-foreground; }` rule in current `index.css` must be removed or scoped under `.cf-section-editor`. In WordPress, the body is the admin page — we don't control it.

5. The `@layer base { * { @apply border-border outline-ring/50; } }` rule must similarly be scoped under `.cf-section-editor`.

6. Ensure `@import "tw-animate-css"` and `@import "shadcn/tailwind.css"` still work — they may need to be included within the appropriate layer.

### Files to examine
- `src/index.css` (current global Tailwind setup with preflight)
- `/data/projects/wordpress/edit-app/src/css/preflight.css` (reference scoped preflight)
- `/data/projects/wordpress/edit-app/src/index.css` (reference layer structure)

### Patterns to follow
- All reset/normalize rules scoped under `.cf-section-editor` selector
- Layer-by-layer Tailwind imports: theme, base (scoped preflight), utilities
- No global body or * selectors that would affect WordPress admin

### Testing considerations
- `npm run build` must succeed (Vite/Tailwind compilation)
- `npm run type-check` must pass
- `npm run test -- --run` must pass (832 tests)
- Dev harness (`npm run dev:harness`) must still work — the scoped preflight should not break standalone usage since the dev harness wraps content in `.cf-section-editor` containers
