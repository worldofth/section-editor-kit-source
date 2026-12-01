# Review: ms-1-review — Phase 1 (Self-contained skeleton)

You are conducting the single-phase code review of Phase 1 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `1`
- Phase title: Self-contained skeleton
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists)

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-1-specific focus areas on top of that spine; they do not replace it.

## Phase 1 tasks under review

Five standard tasks plus this review: ms-1-1 (scaffold + marketing-* commands.json tokens), ms-1-2 (token internalization + Tailwind v4 global layer), ms-1-3 (self-hosted Bitter/Manrope via the Astro Fonts API), ms-1-4 (BaseLayout + external-URL config module), ms-1-5 (brand-conformance test gate). Load each task's task-creation-result, generator/evaluator/documentation handoffs, progress sessions, and manifests per the base template's Context Loading Procedure.

## Phase-1-specific focus areas (fold into Section 1 findings + the appendices below)

Phase 1's whole purpose is a deployable, self-contained skeleton that the rest of the build depends on, and the spec sets an explicit review trigger here to reality-test the skeleton, fonts, and token internalization before that dependency compounds. Prioritise validating:

- **Self-containment** — nothing in `marketing-site/` imports or references anything outside its own tree (the docs-site `skin.css` cross-tree token import is the specific anti-pattern; confirm ms-1-2 did NOT reproduce it). This is the load-bearing architectural decision and the Phase-8 extraction gate.
- **Astro version discipline** — `marketing-site/package.json` pins astro on the `^7.3.2` line, not the root's `6.4.8`; a `6.x` pin drifts the Fonts-API surface and is a High finding.
- **Fonts self-hosting (A2)** — the built `dist/` self-hosts Bitter + Manrope with zero Google Fonts requests, whether via the Fonts API or the documented `@fontsource-variable/*` fallback; if the fallback was taken, confirm it is recorded as a pre-approved deviation.
- **Token internalization (A4)** — `tokens.generated.css` is a byte-faithful copy imported locally; `determinism.css` and the static-subset fence are absent; no `.sek-editor`/`.sek-admin` scoping carried over.
- **Single external-URL surface** — no external product URL is hardcoded outside `src/config/urls.ts`.
- **Brand-gate completeness + non-vacuity (A3)** — ms-1-5's banned set is reconciled against the full `voice.yaml` banned surface (verify the reconcile table against `voice.yaml` independently), the gate is proven non-vacuous, and the em-dash gate references U+2014 only via the Unicode escape, never the glyph.
- **AVL checkpoint** — confirm A2/A3/A4 rows were dispositioned in `spec.md` by the phase's documentation steps (partial-evidence cells are acceptable where the phase only partially exercised the assumption; a row whose evidence landed but still reads `Pending` with empty cells is a Medium finding routed to review-fix).

## Phase 1-Specific Analyses (appendices — after Section 3, before the Recommendation)

Add these two appendices under a single `## Phase 1-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; these do not compete with it.

### Appendix A — Self-Containment & Token-Internalization Audit

Independently verify the skeleton is self-contained. Run and record:
- A grep of `marketing-site/src` (and its config) for any import/path that escapes the tree into the monorepo root (`../../../src/styles`, or any `../` chain reaching outside `marketing-site/`) — zero is the pass condition; make the sweep self-signalling with an `echo "SWEEP exit=$?"` marker.
- A byte-diff of `marketing-site/src/styles/tokens.generated.css` against the canonical `src/styles/tokens.generated.css` (should be identical; a local edit to the generated artefact is a finding).
- Confirmation that `determinism.css` and the static-subset fence are absent from the tree.
- Confirmation that `marketing-site` builds standalone (`marketing-build` green at HEAD).
Verdict: MET / UNMET for the "builds standalone with no reference outside its own tree" acceptance criterion.

### Appendix B — Fonts Self-Hosting Audit (A2)

Independently verify self-hosting. Run and record:
- A grep of the built `dist/` for `fonts.googleapis.com` / `fonts.gstatic.com` — zero hits is the pass condition (self-signalling marker).
- A positive confirmation that `dist/` actually emits self-hosted faces (`.woff2` assets and/or `@font-face` rules) — so "zero Google hits" is not passing merely because no fonts were emitted.
- Whether the Fonts API path or the `@fontsource-variable/*` fallback was used, and if the fallback, that it is recorded as a pre-approved A2 deviation.
Verdict: MET / UNMET for the "fonts self-hosted, no Google request" acceptance criterion, and the corresponding A2 disposition.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. Save the report to the output path above.
