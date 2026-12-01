# Review: ms-2-review — Phase 2 (Component lift + hardening)

You are conducting the single-phase code review of Phase 2 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `2`
- Phase title: Component lift + hardening
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report exists)

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-2-specific focus areas on top of that spine; they do not replace it.

## Phase 2 tasks under review

Five standard tasks plus this review: ms-2-1 (lift the 5 elements + self-contained icon sprite), ms-2-2 (lift the 8 simple sections + fold site-wide vertical rhythm into global.css), ms-2-3 (lift + harden SiteHeader: accessible mobile nav + server-rendered active-route), ms-2-4 (shared accessible `<dialog>` Lightbox), ms-2-5 (lift the 7 signature/media sections + astro:assets screenshot conversion + Lightbox wiring + per-component motion). Load each task's task-creation-result, generator/evaluator/documentation handoffs, progress sessions, and manifests per the base template's Context Loading Procedure. ms-2-4 uses the deviation documentation variant — check its deviation records specifically.

## Phase-2-specific focus areas (fold into Section 1 findings + the appendices below)

Phase 2 translates the playground design into a hardened production component library, and the spec sets a review trigger after Phase 3 (not here) — but the phase still carries load-bearing hardening + self-containment invariants worth validating now so they don't compound through page assembly. Prioritise:

- **Design-parity of the lift** — the ~15 sections + 5 elements faithfully reproduce their playground sources (markup, classes, props, sanctioned `{expr}`); no gratuitous redesign, no dropped props. Elements are imported (ms-2-1), not re-implemented inline in the sections.
- **Hardening correctness** — the three production-hardening deliverables actually landed and are accessible: the shared `<dialog>` Lightbox (native `.showModal()` focus-trap/Escape/backdrop/focus-restore), the SiteHeader mobile-nav a11y (keyboard-operable, visible focus, reduced-motion-gated), and the server-rendered `aria-current` active-route (zero JS, `/` exact-match). No `client:*` island, no framework, no jQuery anywhere.
- **Vertical-rhythm ownership** — the `is:global` rhythm block (`--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` + `.section`/`.background-strip`) lives in `global.css` (ms-2-2's deliverable), NOT duplicated in SiteHeader or any section (ms-2-3 correctly lifted SiteHeader without it).
- **Per-component reduced-motion** — every component that had a motion block carries it; `determinism.css` and the static-subset fence are absent from the whole tree (the design-gate scaffolding was not carried over).
- **astro:assets conversion** — the three product screenshots live under `src/assets/` and render via imported `<Image>`; ZERO residual absolute `/screenshots/` paths remain in `src/`.
- **Icon-sprite self-containment** — the sprite is a script-emitted artefact regenerable from within the marketing-site tree (`schema-generation-invariant`), not hand-assembled and not reaching outside the tree; if the lighter committed-artifact-only path was taken, it is recorded as a deviation.
- **Config-URL threading** — no external product URL is hardcoded outside `src/config/urls.ts` in any Phase-2 component (SVG/OG namespace URLs and in-site relative/`#` placeholders are fine at this phase; full CTA/nav threading is Phase 3).
- **Cross-task contract seam (ms-2-4 → ms-2-5)** — the Lightbox trigger contract ms-2-4 shipped is exactly what ms-2-5 wired (`data-*` attribute names match); no invented/mismatched scheme.
- **Self-containment held** — nothing under `marketing-site/src` (or its scripts) imports or references anything outside the `marketing-site/` tree (the Phase-8 extraction gate).

## Phase 2-Specific Analyses (appendices — after Section 3, before the Recommendation)

Add these two appendices under a single `## Phase 2-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; these do not compete with it.

### Appendix A — Accessibility & Hardening Audit

Independently verify the three hardening deliverables. Run and record:
- **Lightbox**: `Lightbox.astro` uses native `<dialog>` + `.showModal()` (grep), the trigger contract is real `<button>`s with the documented `data-*` scheme, close restores focus, reduced-motion gates the animation. Where the evaluator captured browser evidence (open/focus-trap/Escape/backdrop/close/focus-restore), cite it; if the live browser evidence is thin, note it as a follow-up for the Phase-3 assembled-page review rather than re-running it here unless a finding demands it.
- **SiteHeader**: no re-introduced rhythm block (`rg -n 'sek-section-gap|background-strip' marketing-site/src/components/sections/SiteHeader.astro` → zero); `aria-current` computed server-side from `Astro.url.pathname` with `/` exact-match; mobile nav keyboard-operable with visible focus and reduced-motion gating; `rg -n 'client:' marketing-site/src/components/sections/SiteHeader.astro` → zero.
- **No framework/island**: `rg -n 'client:' marketing-site/src/components` → zero across the tree.
Verdict: MET / UNMET for "the lightbox, mobile nav, and active-route work and are accessible; all motion respects prefers-reduced-motion; determinism.css is absent".

### Appendix B — Motion & Asset Audit

Independently verify. Run and record:
- **Determinism absent**: `rg -n 'determinism' marketing-site/src` — no `determinism.css` import (a code comment, if any, is not an import); no static-subset fence.
- **Per-component reduced-motion**: enumerate which lifted components carry a `prefers-reduced-motion` block vs which sources had one (`rg -l 'prefers-reduced-motion' marketing-site/src/components`), and reconcile any gap.
- **astro:assets conversion complete**: `rg -n '/screenshots/' marketing-site/src ; echo "SWEEP exit=$?"` → zero hits; the three screenshots live under `marketing-site/src/assets/screenshots/` and are imported.
- **Icon sprite self-contained + generated**: `marketing-site/public/icons/sprite.svg` exists with all 12 `icon-*` symbols; a marketing-local regen path (`scripts/build-icons.mjs` + `src/icons/manifest.json` + `build:icons`) exists OR the committed-artifact-only fallback is recorded as a deviation; no cross-tree escape (`rg -n '\.\./\.\./\.\.' marketing-site/src marketing-site/scripts` → zero).
Verdict: MET / UNMET for "motion respects prefers-reduced-motion; determinism.css absent; screenshots via astro:assets; sprite self-contained".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. Save the report to the output path above.
