# Progress Session 13: ms-3-1 — Assemble Home at /

**Status**: Passed  
**Session Type**: Deviation  
**Timestamp**: 2026-10-01T00:00:00Z

## Summary

Assembled the Home route (`marketing-site/src/pages/index.astro`), replacing the Phase-1 placeholder with a full composition of the Phase-2 component library. The page ports the playground's `design-c` editorial home with all eight sections (SiteHeader, asymmetric hero, CtaBand, ProseBand, ProductShowcase, MechanismGrid, ProseCardDark, ArticlesTeaser, Footer), wrapped in BaseLayout.

All four validation gates passed: type-check (0 errors), test (46 passed, voice gate green), build (1 page, both hero screenshots optimized via astro:assets), and browser road-test (shared Lightbox wiring verified, reduced-motion tested, full-page flow confirmed end-to-end).

## Deviations from Plan

**Deviation 1 — In-scope prerequisite fix: BaseLayout's `<body>` lacked page-chrome styling**

During porting, discovered that `BaseLayout.astro`'s `<body>` tag carried no background/text-color/font-family/font-size classes. In the playground, every `design-c`-descended page set these via per-page `<body class="bg-surface text-on-surface text-[length:var(--sek-font-size-md)]">` plus a global `body { font-family: var(--sek-font-family-body); }` rule in `playground.css`. Neither survived the lift: `BaseLayout.astro` (ms-1-4) was left unclassed, and `global.css` (ms-1-2) never added the font-family body rule (its scope was tokens + Tailwind layer, not body chrome). Without the fix, every page inheriting `BaseLayout` — not just Home — would render with browser default serif/sans body font and black-on-white background instead of the brand surface/on-surface tokens and Manrope body face, visibly breaking the deliverable. Since `BaseLayout` is the single shared shell every page in the site inherits, added the single missing class string to `BaseLayout`'s `<body>` tag rather than duplicating it per page. This is a one-line, additive, non-breaking change (the `<body>` tag had no existing classes to collide with) and is the correct single-owner location per the "lift once, every consumer inherits" discipline Phase 2 established. Confirmed via browser road-test: the built page renders with the warm `--sek-color-surface` background and Manrope body text throughout. This fix is now live site-wide, so downstream page-assembly tasks (ms-3-2 and ms-3-3) inherit it for free with no per-page body styling needed.

**Deviation 2 — In-scope fix: Voice-gate collisions on new comment prose**

Two lines in the authored header comments tripped the mechanical voice gates: the bare term "component" (banned; re-tagged to "elements") and a literal `id="lb-hero"` substring in prose describing the OLD checkbox-hack mechanism being replaced, not live markup (reworded per the Sweep Table to avoid the literal substring, mirroring the ms-2-5 Deviation-2 precedent). Both were fixed by reword before handoff. `npm run test` and the checkbox-hack sweep are both green on the final tree.

**Deviation 3 — Expected per-brief: Split-pane screenshot re-copy and astro:assets conversion**

The brief named the screenshot re-copy (the image ms-2-review L1 deleted) as the "likely deviation surface" and explicitly scoped it as an adaptation point. Performed exactly as specified: byte-identical re-copy from the playground source (`playground/public/screenshots/editor-live-preview-split-pane.png` to `marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png`), astro:assets conversion (imported via `import heroShot from '../assets/screenshots/editor-live-preview-split-pane.png'` and rendered through `astro:assets`'s `<Image>`), and lightbox-trigger-button adaptation (the checkbox-hack enlarger converted to the shared Lightbox's `<button type="button" data-lightbox-full={heroShot.src} data-lightbox-alt="...">` pattern, mirroring `ProductShowcase.astro`'s existing shape). `npm run build` optimized the screenshot to a WebP (306 KB → 56 KB) alongside the ProductShowcase asset, confirming the import resolves at build time. Zero absolute `/screenshots/` paths remain — the residual-path sweep is clean.

## Disposition Shifts

**Reinforced patterns**:
- The "lift once, every consumer inherits" discipline from Phase 2 is the correct model for shared shell styling — a single additive edit to the shared `<body>` tag beats per-page re-declaration.
- The Lightbox trigger contract (button + data attributes) is now proven twice (ProductShowcase + Home hero), establishing a reusable pattern for ms-3-2 and ms-3-3.
- Mechanical voice gates (banned-term, em-dash, residual-path sweeps) surface real prose collisions early and are worth the discipline cost; all four gate failures were caught and fixed before road-test.

**Challenged patterns**:
- The task brief's Verify-section assumption ("`aria-current="page"` is present on the Home nav item") does not hold against live SiteHeader — Home has no nav entry with `href="/"` at all because the wordmark is plain text, not a link. This is a SiteHeader behaviour from ms-2-3 (unchanged by this task) and is correctly out of scope for this task's Boundaries ("Do NOT re-implement or restyle the shared sections/elements"). The assumption was self-disclosed by the generator during road-test and is correctly documented as a non-regression observation (the mechanism is pre-existing, not introduced here).

**New patterns**:
- Page-owned, non-extracted hero sections (like this Home hero) are now available as a composition surface — the hero was ported verbatim from `design-c.astro` with only the enlarger mechanism replaced (checkbox hack → shared Lightbox button trigger). Downstream pages in ms-3-2 / ms-3-3 can follow the same pattern.

## Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5) — all four gates (type-check, test, build, browser road-test) run to green on the final tree; two gate failures were discovered during the session (the "component" banned-term hit and the `BaseLayout` body-chrome gap) and both fixed in scope rather than deferred or caveated.
- **`handoff-runtime-read`** (weight 5) — read the live `ms-2-4`, `ms-2-5`, and `ms-2-review` handoffs plus every composed component's live source before drafting, per the task brief's own instruction that "the live trees are authoritative over any excerpt quoted here." This caught the exact current line numbers for the existing `block` allowlist entries (27/32, post-ms-2-review's M1 line-shift) and confirmed the Lightbox hoist was already live.
- **`spec-assumption-verification`** — did not assume the task brief's "`aria-current="page"` on the Home nav item" claim held without checking; read `SiteHeader.astro` live and the rendered DOM, found Home has no nav item at all, and documented the discrepancy explicitly rather than fabricating a passing assertion or silently omitting the check.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** — the `BaseLayout` body-chrome gap was a genuine prerequisite discovered mid-implementation (not named in the task brief); per the lesson's "bounded-fix-as-Deviation" pattern, fixed it in scope (a single additive class string on a file this task was already reasonably touching the page-shell contract of) and recorded it as Deviation 1 rather than deferring to a successor phase.
- **`enumerate-then-reconcile-for-completeness-contracts`** — ran the full banned-term + em-dash sweep (`npm run test`) and both named sweep commands before calling the task done, reconciling every hit (one real fix, one comment-prose reword, two expected allowlist additions) rather than relying on a single pass.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** — the browser road-test used `agent-browser` directly against the built `dist/` via `npm run preview`, per the brief's explicit Verify-section instruction and this lesson's precedent from `ms-2-5`.

## Assumption Validation Log Audit

The marketing-site spec carries an Assumption Validation Log (confirmed via `rg -n 'Assumption Validation Log' spec.md` → hit). Assembling the Home page exercises no A1–A6 assumption directly for closure:

- **A1** (brand surface renders cross-site) — Home hero now provides grounded evidence (the warm surface background and Manrope body text render live on the home page via the Deviation 1 fix to `BaseLayout`'s `<body>` styling), but this is Home-page only. Stays Pending — the comprehensive evidence across all pages is the Phase-4 editorial pass (ms-4-1).
- **A2–A6** (downstream phases' assumptions) — out of scope for ms-3-1. Home's assembly exercises the mechanics of the component library and the shared Lightbox (A3 — banned-word gate over-trigger risk — accrues evidence as real page copy lands, but the row's closure is the Phase-4 editorial pass). No row closes for ms-3-1.

**Explicit disposition**: No AVL row closes for ms-3-1. Partial evidence accrues against A1 (warm surface + Manrope body now render live on Home; sufficient for one page, not comprehensive site-wide); A3 evidence accrues from the voice-gate fixes (two comment-prose rewording operations, no corpus allowlist entries added for Home's own copy) — both rows remain Pending, closure deferred to Phase 4 editorial pass.

## Process Reflection

See `handoffs/process-reflection-documentation.md`.
