# Review — skt-4-review: Phase 4 (Canonical vocabulary + shared assets)

You are conducting the single-phase code review for Phase 4 of the `starterkit-themes` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-4-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

Phase 4 is NOT a spec-designated review trigger (the spec's Review Triggers name after-Phase-3 and after-Phase-6). This is a routine per-phase gate. But its weight is real: Phase 4 produces the **shared source-of-truth surfaces** — the vocabulary, the icon pipeline, the demo images, the comment convention — that Phases 5 and 6 both inherit. Any drift baked in here propagates into two themes. Review for correctness of those shared surfaces above all.

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `4`
- `{{phase_title}}` = `Canonical vocabulary + shared assets`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior Phase 4 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-4 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a deliverable-level finding, or routes to Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 4 warrants ONE phase-specific analysis rendered as a `## Phase 4-Specific Analyses` appendix AFTER Section 3 and before the Recommendation: a **Shared-Surface Parity table** — rows are the five shared surfaces (vocabulary data shapes; block-12 field set; icon manifest/sprite; demo images; comment convention), columns are the source-of-truth and the deliverable's realisation of it (e.g. kitchen-sink.blade.php vs the vocabulary doc's shapes; content-hierarchy.md's block-12 vs the reworked three-field set; the manifest vs the emitted sprite). The table makes the parity audit legible at a glance; the per-surface findings still live in Section 1. Do not let the appendix absorb spine content.

## Tasks in scope

- **skt-4-1** — the canonical Fieldwork vocabulary doc (`vocabulary/fieldwork-vocabulary.md`): twelve sections with fields, stored `_sek_data` shapes, and demo content; block 12 reworked to drop `global-section`. Markdown deliverable.
- **skt-4-2** — repointed `build-icons.mjs` to Tabler outline, fixed the fill stamp, curated the ~12-icon manifest, pinned `@tabler/icons`. Build-script + dependency.
- **skt-4-3** — pinned + bundled the Picsum demo image set into `assets/demo-images/` with a manifest. Assets + markdown.
- **skt-4-4** — the commented-template convention doc (`conventions/commented-template-convention.md`). Markdown deliverable.

Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure. Run the open-coordination-note sweep across the Phase 4 progress sessions (`rg 'COORDINATION-NOTE \(open\)'`) and disposition each — a skt-4-1 note naming Phase 5/6 as consumers of a data shape stays `(open)` (its target tasks are in Phases 5/6).

## Phase-4-specific focus areas (fold into the spine)

Validate each against the deliverables and the live tree; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Vocabulary ↔ kitchen-sink data-shape parity (the highest-value correctness check).** Every stored `_sek_data` shape the vocabulary doc pins must match `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (the round-trip-verified source) and the spec's Data Models section. Spot-check the compound/nested shapes — `link`, `gallery`, `file`, `address`/`location`, `map`, `block-padding`, `range` (dual `"min,max"`), `date-range`, `children` (accessed at `values.<handle>`), `sections` (`[{handle, values}]`), `tabs` (nested under tab-handle keys). A wrong nesting level or key name is a High finding: Phases 5/6 `@foreach` against these shapes, so the error propagates into both themes with no compile-time signal.

2. **Block-12 rework is correct and honest (A8).** Block 12 must hold `sections` + `shortcode` + `link` and NOT `global-section`. Confirm the vocabulary doc records `global-section` as intentionally excluded (stays premium) and states the free kit showcases **35** non-`password` field types, not 36. `rg -n -i 'global-section' .context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` — hits should appear only in the exclusion note, never as a block-12 field. A silent carry of content-hierarchy.md's `global-section` block-12 entry, or a drop without the exclusion note + corrected count, is a High finding. Confirm the documentation step recorded A8 as **partially advanced** (paper rework; empirical test is Phase 5), not `Confirmed`.

3. **The fill-stamp fix actually produces outline icons (A-adjacent, the skt-4-2 core).** The whole point of the Tabler switch fails if outline glyphs still flood-fill. Re-run the generator and inspect the emitted sprite yourself rather than trusting the handoff:
   ```
   npm run design:icons
   rg -n 'fill="currentColor"' playground/public/icons/sprite.svg   # expect zero on outline shapes
   rg -c '<symbol' playground/public/icons/sprite.svg               # expect ~12, matching the manifest
   ```
   Confirm `@tabler/icons` is pinned to an exact version in `package.json` (no `^`/`~`) and installed. A surviving flood-fill stamp, an unpinned dependency, or a symbol/manifest count mismatch is a High/Medium finding. Confirm `schema-generation-invariant` was honoured — the sprite was verified by running the script, not hand-edited/committed (it is untracked ephemera).

4. **Demo-image determinism (A4-adjacent).** Every image in `assets/demo-images/` must be a real JPEG (not a 0-byte file or HTML error body) with a manifest entry whose source URL is the pinned `https://picsum.photos/id/{id}/...` form (not the random form). `rg -n 'picsum.photos' .../assets/demo-images/manifest.yaml` — any URL lacking `/id/` is non-reproducible (Medium finding — Phase 7 re-fetch + screenshot stability depend on it). If skt-4-3 hit a network blocker, confirm it was surfaced honestly (per `out-of-scope-validation`), no placeholder binaries were fabricated, and the task's status reflects the incomplete deliverable rather than a false pass.

5. **Convention-doc usability + dual-engine parity (A6 groundwork).** The commented-template convention must be prescriptive enough that a Phase 5/6 author follows it unambiguously (all three parts — config link / field + data-shape list / inline threading — specified in order), and its worked example must appear in BOTH Blade and classic-PHP idioms with identical field/data-shape content (differing only in comment syntax + threading idiom). A field present in one engine's example but missing from the other is a High finding — dual-engine parity is the convention's purpose. Confirm the terseness discipline is stated (A6's only guard, since there is no automated comment checker), and that A6 was recorded as groundwork-only (not validated) by the documentation step.

6. **Cross-deliverable consistency.** The vocabulary doc (skt-4-1), the convention doc (skt-4-4), and the demo-image inventory (skt-4-3) all draw on the same field set + data shapes. Confirm they are mutually consistent — the convention's data-shape vocabulary matches the vocabulary doc's shapes; the demo-image inventory covers the vocabulary's `image`/`gallery` usages. A drift among the three sibling deliverables is a Medium finding (all three ship to Phase 5/6 together).

7. **Validations correctness + scope containment.** Confirm each task's `validations` array matches what it touched: skt-4-1/4-3/4-4 empty (markdown/assets), skt-4-2 `[lint]` (a `.mjs` edit — note that this repo's flat `eslint.config.js` rule-covers only `**/*.{ts,tsx}`, so `eslint .` walks `build-icons.mjs` parse-only with zero rules applied; `[lint]` is a cheap smoke check and skt-4-2's real gate is its evaluator Phase T, not lint). Flag an empty array on a source-touching task or a populated array on a pure-markdown task. Confirm each task stayed in scope — no task authored a theme, section YAML, `.php`, or `.tsx` (all Phase 5/6+ work); no task modified `cta-1.blade.php` or `kitchen-sink.blade.php` (contrast/source references, not edit targets).

## Lesson alignment

skt-4-2 prescribes `schema-generation-invariant` (weight 3) — verify the generator honoured it (run-the-generator verification of the sprite, no hand-editing). skt-4-1, skt-4-3, skt-4-4 have empty `lessons` arrays — note that and do not invent alignment findings for them. Run the three-step lesson-alignment verification (prescribed vs self-reported vs deliverable evidence) per the base template for skt-4-2.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
