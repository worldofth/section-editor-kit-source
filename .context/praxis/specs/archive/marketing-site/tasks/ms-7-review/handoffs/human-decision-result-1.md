# Human Decision Result — ms-7-review (Phase 7)

Recorded by the orchestrator from the main-thread decision gate.

## Decision 1: Code Findings
**Verdict: REQUEST_CHANGES — fix all**

The human directed "fix all", meaning every code finding across all severities is in scope for review-fix. The only finding is:

- **L1 (Low)** — OG re-render is environment-dependent on host-installed fonts. `scripts/build-og-images.mjs` rasterizes SVG `<text>` through sharp→libvips→librsvg→Pango/fontconfig, which resolves `font-family="Bitter"/"Manrope"` against fonts installed on the rasterizing machine, not the project's self-hosted faces. Fix: make the rasterizer self-contained so a re-run in a font-less environment reproduces the on-brand PNGs (embed/reference a bundled font file from the SVGs or the script, per the reviewer's named hardening option). The committed PNGs are already correct; this hardens reproducibility.

Appendix A verdict (instrumentation & deploy-readiness): MET. No red gate; no Critical/High/Medium.

Maker-visible decision points — all accepted (no redo):
- OG-image production approach (SVG + sharp one-shot) — **accepted** (not a visual redo).
- robots.txt as an endpoint (not static file) — **accepted**.
- A5 stays **Pending** with the code side reconciled — **accepted**.

## Decision 2: Lessons
**Approve (no-op).** The review recommended no new lessons, no weight adjustments, no deprecations/merges. The human approved. No lesson-index edits. (Flag-don't-create note retained for a possible future `re-read-globals-replaced-by-late-loading-libraries` lesson on a second occurrence — not created now.)

## Decision 3: Template Catalogue
**Approve both recommendations.** Apply inline via review-fix, both against `.context/praxis/templates/generator/general.md` § Self-Contained Astro Subpackage:

1. **Recommendation 1 (low)** — Add a caveat that rasterizing SVG `<text>` to a bitmap via sharp/satori/libvips resolves `font-family` against the rasterizing environment's installed fonts, not the project's self-hosted faces; the task should install them as a documented prerequisite or embed glyph paths.
2. **Recommendation 2 (low)** — Formalize the three recurring in-prompt customisations (empty `context[]`, annotated runtime-read list, and the "correct the create-tasks validations default to the `marketing-*`/subpackage-scoped tokens; there is no `*-lint` token" note) as first-class sub-profile guidance.

## Routing
- Decision 1 REQUEST_CHANGES → review-fix runs, fixes L1 (fix-all).
- Decision 2 → no lesson edits.
- Decision 3 → review-fix applies both template-catalogue edits.
- documentation step runs afterward to record the outcome and close the review task.
