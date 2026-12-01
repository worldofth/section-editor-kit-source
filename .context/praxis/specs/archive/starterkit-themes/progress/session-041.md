# Session 41: skt-6.5-review Review-Fix

**Task:** skt-6.5-review — review-fix step (Phase 6.5, teaching-voice header comments)

**Status:** passed

**Type:** review-fix

**Timestamp:** 2026-09-09

## Summary

Remediated the two code findings the Phase 6.5 review flagged as out-of-scope residue
(the human decision was REQUEST_CHANGES — fix all) and applied the approved lesson and
template-catalogue edits inline. The review task carries the edit authority the individual
Phase 6.5 tasks lacked (YAML-data fields and build/asset source headers), so the fixes land
here rather than being deferred to full-spec review. All code changes are comment/data-only
with no behavioural change; the six open session-040 coordination-note tokens are now closed.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: callout.yaml `description:` carries "Block 12 reworked per assumption A8" build narration | Medium | Fixed | Stripped the assumption-A8 clause from the top-level `description:` in both themes' `callout.yaml`, keeping the functional "Full-bleed dark closing-CTA band…" editor copy. |
| L1: `skt-*` task-id / build archaeology in build-tooling and asset source headers | Low | Fixed | Rewrote/removed archaeology in six files: both `bin/build-icons.mjs`, `fieldwork/resources/css/tokens.css`, `fieldwork-classic/resources/css/app.css`, `fieldwork/resources/js/app.js`, `fieldwork-classic/public/js/app.js`. Load-bearing facts preserved; teaching voice applied. |

### D1-M1 — files changed

- `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` — top-level `description:` data field; assumption-A8 clause removed.
- `site/web/app/themes/fieldwork-classic/blocks/callout.yaml` — same.

The nested `embeddedCta` field descriptions ("ConfigLoader only discovers sections in the
active theme") were left untouched: they are a separate, functional editor-facing data field
that the M1 decision did not target (M1 scoped precisely to the top-level `description:`
assumption-A8 clause).

### D1-L1 — files changed

- `site/web/app/themes/fieldwork/bin/build-icons.mjs` — dropped `skt-4-2` task-id and the "mirror of the project's scripts/build-icons.mjs (playground icon pipeline)" precedent narration; kept the icon-set list, Tabler source, fill/stroke re-stamp note, and regenerate instructions.
- `site/web/app/themes/fieldwork-classic/bin/build-icons.mjs` — dropped `skt-4-2` task-id, the mirror-chain precedent narration, and the `spec A5` clause; kept the build-optional / committed-sprite fact and all functional notes.
- `site/web/app/themes/fieldwork/resources/css/tokens.css` — dropped the "Discovered missing during skt-5-2 (skt-5-1's scaffold…)" build-history sentence, the Phase-5 narration, the `.astro` design-source path, and the theme-local-copy precedent citation; kept the committed-mirror source-of-truth statement and the RESYNC instructions verbatim.
- `site/web/app/themes/fieldwork-classic/resources/css/app.css` — dropped `spec A5`, the `skt-6-2…skt-6-5` task-ids, and the `playground.css` "mirrors/matches … exactly" precedent citations (top header, `@theme` mapping comment, and body-default-font comment); kept the build-optional-CLI-vs-Vite structural fact, the token/font/Relume layer description, the utility-mapping purpose, and the unset-means-Manrope rule.
- `site/web/app/themes/fieldwork/resources/js/app.js` — dropped the `skt-5-2 … skt-5-6` task-ids and the "per the fieldwork vocabulary doc" process cross-ref; kept the preview-hook contract and the statically-rendered fact.
- `site/web/app/themes/fieldwork-classic/public/js/app.js` — dropped the `skt-6-2 … skt-6-5` task-ids and the `spec A5` clause; kept the shipped-assets / no-build-step fact and the preview-hook contract.

## Deferred Findings

None. The human decision was fix-all; both findings addressed.

## Verification (comment-only / behaviour-preserving profile)

- **Residual-narration grep gate:** broadened archaeology-token sweep (`skt-N`, `assumption aN`,
  `spec aN`, `per assumption`, `block 12`, `discovered missing/live`, `iteration N`, `phase N`,
  `.astro`, `reworked`, `vocabulary doc`, `playground`, `precedent`, `ConfigLoader`,
  `kitchen-sink`, `Parity source`) across all eight edited files → zero hits in the swept
  surfaces (the only remaining `ConfigLoader` hits are the two out-of-scope nested `embeddedCta`
  functional field descriptions, deliberately untouched).
- **Parse-safety:** `node --check` clean on both `build-icons.mjs` and both `app.js`; both
  `callout.yaml` parse clean (js-yaml). No PHP files were edited (no `php -l` needed).
- **Comment/data-only confirmation:** `git diff` filtered for non-comment content shows no
  added/removed source line in the `.mjs`/`.js`/`.css` files (all added lines are comments); the
  only `.css`/`.mjs`/`.js` rule/declaration/import lines are unchanged. The `callout.yaml`
  changes are a single data-field value edit each, as authorized by the M1 decision. No markup,
  helper body, loop logic, or code value changed → no behavioural change. No browser
  render-regression run was required (no runtime-executed logic touched; the M1 editor-picker
  description change is a copy edit, not a render-path change).

## Lesson Changes Applied

- **Sharpened** existing lesson `discovery-first-scope-expansion-vs-phase-boundary-deferral`
  (weight 3, unchanged) with the map-completeness precondition: a sweep driven by a pre-computed
  surface map must enumerate and classify every comment/narration-bearing file in the tree as
  in-scope or explicitly out-of-scope (with an owner), so residue in an un-enumerated file is a
  recon-time recorded deferral, not a downstream surprise. Updated both the index `summary` and
  the detail file (`lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`, new
  "Map-completeness precondition" section + Validation addendum). No net-new lesson;
  `total_lessons` stays 75.

## Template Catalogue Changes Applied

- **Rec 1** — Codified the named "comment-only / behaviour-preserving phase" validation profile:
  added a `### Comment-Only / Behaviour-Preserving Phase Profile` subsection to
  `templates/evaluator/prompt.md` (Phase 1 — Mechanical Checks) defining the triad
  (deterministic anti-pattern grep gate + per-file parse check + narrow render-regression
  browser guard), and added a cross-referencing validation-scoping note to the header comment of
  `templates/base/standard-pipeline.yaml`.
- **Rec 2** — Added a `**Surface-map recon must enumerate the whole tree**` guidance block to
  `templates/generator/general.md` (static-context guidance) requiring the recon to enumerate
  the entire target tree once and classify every comment/narration-bearing file as
  HEAVY / MILD / CLEAN / OUT-OF-SCOPE (owner: …), cross-linked to the sharpened lesson.
- **Composition diagram sync:** reviewed `templates/composition-diagram.md`, no change needed —
  these edits add guidance *within* existing template files; no template file was added, renamed,
  removed, or had its purpose/applicability/selection-criteria changed.

## Coordination Notes

All six open session-040 coordination-note tokens are now **closed** — the fixes that were
deferred at task time (M1 callout.yaml, L1 build/asset headers) have landed here under the review
task's edit authority. session-040's six `COORDINATION-NOTE (open)` markers were flipped to
`(closed)` with a reference to this session.

The three older standing notes (session-021 ×2, session-023 ×1) remain out of Phase 6.5 scope and
are correctly re-carried to full-spec review, untouched.

## Recommendation

Recommend a re-review to confirm the remediation. The next spec-designated trigger is the
full-spec review (`skt-review-full`) at spec close; the two Phase 6.5 findings are now resolved
and their coordination-note tokens closed.
