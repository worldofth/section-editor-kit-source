## Session 8 - 2026-09-30T00:00:00Z

### Task: ms-2-2 - Lift the shared simple sections + site-wide vertical rhythm
**Status**: passed
**Complexity**: 4hr

### What was done

Re-derived eight shared "simple" section components from `playground/src/components/sections/` into `marketing-site/src/components/sections/`: `Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, `ProseBand.astro`, `ProseCardDark.astro`, `CardGrid.astro`, `MechanismGrid.astro`, and `ArticlesTeaser.astro`. Each component's markup, Tailwind class strings, props, and slots were reproduced identically from the playground source. `MechanismGrid.astro`, `Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, and `ArticlesTeaser.astro` import shared elements (`Card`, `ArrowLink`, `Button`, `ContentCard`) via sibling-directory imports (`../elements/*.astro`), confirmed to match the paths established in ms-2-1. `ProseBand.astro` and `ProseCardDark.astro` compose no elements; both are plain slotted markup.

Folded the site-wide vertical-rhythm system from `playground/src/components/sections/SiteHeader.astro`'s `is:global` style block into `marketing-site/src/styles/global.css`, appended after the existing `@theme` map. The rhythm system comprises three `:root` tokens (`--sek-section-gap`, `--sek-strip-pad`, `--sek-header-gap`) with desktop values of 8rem, 6rem, and 6rem respectively; a mobile override in an `@media (max-width: 48rem)` block setting them to 4rem, 4rem, and 3rem; and four CSS rules for `.section` and `.background-strip` controlling spacing and layering. The prior `@import "tailwindcss"` → token import → font `:root` wiring → `@theme` map content was preserved unchanged.

`CardGrid.astro` carries its own `prefers-reduced-motion` block in source (`@media (prefers-reduced-motion: reduce) { .card-grid > * { animation-duration: 1ms; animation-delay: 0ms; } }`); it was ported verbatim inside the same `<style is:global>` tag. The other seven sections have no motion of their own in source; no `determinism.css` import or reference exists in any of the eight sources. None of the eight sections emits a real external URL; every `href` in the composed elements resolves to a shared element's own `"#"` placeholder, so no `src/config/urls.ts` wiring was needed.

A voice-gate sweep discovered and fixed in scope: the playground sections' own header-comment prose (which predates this repo's inherited brand-voice gate) carried em dashes and the banned bare words "component" and "block". Fixed by ASCII-dash substitution and prose rewording only — no code, markup, class, prop, or slot was touched. `npm test` passed 37/37 (up from the pre-existing 29/29) after fixes; the additions and corrections are load-bearing for the inherited regression net.

### Decisions Made

- Re-derived each section faithfully with markup/classes/props/slots byte-identical to source, rather than hand-coding, to ensure design fidelity and minimize drift risk at this scale.
- Moved the vertical-rhythm tokens and rules into `global.css` as a site-wide block rather than per-component, following the spec's design decision to supersede SiteHeader's `is:global` scope with a global baseline that ms-2-3 will inherit without re-adding.
- Fixed voice-gate hits inline rather than deferring them, applying the precedent from ms-2-1 and honouring the repo's test-failures-never-out-of-scope discipline.
- Validated per-component `prefers-reduced-motion` presence against the live playground sources rather than assuming; found only `CardGrid.astro` carries motion in source and ported its block verbatim.

### Validations

- Type-check: PASS (`cd marketing-site && npm run type-check` → Result (25 files): 0 errors, 0 warnings, 0 hints)
- Build: PASS (`cd marketing-site && npm run build` → `[build] Complete!` — 1 page built to `dist/`)
- Test: PASS (37/37 tests passing, up from 29/29 pre-existing; voice-gate suite now includes assertions for the 8 new section files)
- Rhythm verification: PASS (`rg -n 'sek-section-gap|background-strip' marketing-site/src/styles/global.css` → 7 matches confirming tokens and rules relocated)

### Issues encountered and fixed

**Voice-gate prose failures in section headers**: Em dashes (U+2014) and banned bare words ("component", "block") appeared in the opening comments of the eight new sections, carried from the playground source's own comment prose which predates this repo's inherited brand-voice gate.

- Why it happened: The sections were copied with their original prose intact; the playground source predates the repo's voice gate and was not subject to it.
- How fixed: Replaced every U+2014 with ASCII ` - ` across all 8 files; reworded "component" to "section" and "block" to "style tag" / "rule" in every prose occurrence, preserving the semantic content without the banned terms. No markup, class, prop, or slot touched.
- Learning: The voice-gate is a form-of-delivery check, not just a naming convention; inherited prose from sources authored before the gate existed needs to be swept for compliance at integration time, not treated as "legacy" and exempted.

### Lessons Applied

`handoff-runtime-read` (weight 5) — Read ms-2-1's live `generator-result-1.md` at runtime to confirm the actual element file paths and sibling-directory import form before composing any section. Also read the live `playground/` sources (all 8 sections + `SiteHeader.astro`'s style block) rather than any excerpt or paraphrase, per the Mode-B self-contained-astro brief. The section-composition instructions were precise; runtime reading prevented assumptions about element paths.

`test-failures-never-out-of-scope` (weight 5) — The voice-gate failures surfaced by `npm test` were fixed in scope despite not being named in this task's own Verify section. The repo's inherited, always-on regression net is a structural expectation, not a prescribed gating check; a task landing new files under `src/components` without checking against it would silently ship prose noncompliance. Mirrored the precedent set by ms-2-1.

`refactors-replace` — The "lift-and-supersede" framing applied: design-gate scaffolding (`determinism.css`, `.sek-editor`/`.sek-admin` scoping) was dropped rather than carried forward and left unused, per the task's own instruction. Superseding cleanly (not partially) avoids a maintenance burden on downstream tasks.

`spec-assumption-verification` — Verified, rather than assumed, which sections emit real external URLs before deciding not to touch `src/config/urls.ts`. Grepped each source for hardcoded external hosts/protocols and confirmed every `href` traces to a shared element's own `"#"` placeholder.

### Coordination Notes

The task deliberately relocates the vertical-rhythm `is:global` block out of SiteHeader into `global.css`. This is an intra-phase design decision this task fully lands (not a deferred out-of-scope drift). Ms-2-3's author will lift SiteHeader WITHOUT re-adding the vertical-rhythm block, as the site-wide baseline is now established in `global.css`. This boundary is documented here so the ownership is clear to the next task author.

### Next action

Ms-2-3 will lift SiteHeader with mobile-nav a11y and server-rendered active-route, inheriting the vertical-rhythm system from `global.css` without re-introducing it.

---
