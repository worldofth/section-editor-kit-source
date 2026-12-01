# Human Decision — skt-6.5-review (Phase 6.5)

Decision recorded by the human at the in-pipeline `type: human` gate, routing from
`reviews/phase-6.5-review.md` (reviewer recommendation: APPROVE).

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

Verdict: **REQUEST_CHANGES — fix all** (every severity, including Low, per `review-fix-all-scope`).

The human authorizes the review-fix step to remediate both findings the reviewer flagged as
out-of-scope residue. The review task carries the edit authority the individual Phase 6.5 tasks
lacked (YAML-data fields and build/asset source headers), so these fixes land here rather than being
deferred to full-spec review.

- **M1 (Medium)** — Strip the build-narration clause (`"Block 12 reworked per assumption A8
  (global-section dropped, stays premium)"`) from the `description:` YAML data field in BOTH
  `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` and
  `site/web/app/themes/fieldwork-classic/blocks/callout.yaml`, keeping the functional editor-facing
  copy (the "full-bleed dark closing-CTA band…" description).
- **L1 (Low)** — Sweep residual `skt-*` task-id / build archaeology from the build-tooling and
  asset source headers the surface map never enumerated, rewriting to teaching voice or removing:
  - `site/web/app/themes/fieldwork/bin/build-icons.mjs` and `fieldwork-classic/bin/build-icons.mjs` (`skt-4-2` refs)
  - `site/web/app/themes/fieldwork/resources/css/tokens.css` (`"Discovered missing during skt-5-2"` + `.astro`/precedent narration)
  - `site/web/app/themes/fieldwork-classic/resources/css/app.css` (`skt-6-2…skt-6-5` / `spec A5`)
  - `site/web/app/themes/fieldwork/resources/js/app.js` (`skt-5-2…skt-5-6`)
  - `site/web/app/themes/fieldwork-classic/public/js/app.js` (`skt-6-2…skt-6-5`)

  Preserve any load-bearing facts; cut only the build archaeology. Comment/data-only edits — no
  behavioural change. Close the six open session-040 coordination-note tokens once the fixes land.

Routing: Decision 1 REQUEST_CHANGES → **review-fix step runs**.

## Decision 2 — Lessons: Approve

Verdict: **Approve** the reviewer's Section 2 recommendation. Per the reviewer's own note and the
orchestrator's recommendation, apply it as a **sharpening of the existing
`discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson** (adding the map-completeness
precondition: a sweep driven by a pre-computed surface map must classify every comment/narration-
bearing file in the tree as in-scope or explicitly out-of-scope with an owner, so residue in an
un-enumerated file is a recorded deferral, not a downstream surprise) rather than adding a net-new
lesson — avoiding lesson sprawl. No weight adjustments, deprecations, or merges.

Routing: review-fix applies the lesson-index edit inline.

## Decision 3 — Template Catalogue: Approve

Verdict: **Approve both** Section 3 recommendations.

- **Rec 1** — Codify a named "comment-only / behaviour-preserving phase" validation profile
  (deterministic anti-pattern grep gate + `php -l`/parse check + narrow render-regression guard) in
  the base pipeline / evaluator template guidance.
- **Rec 2** — Require the surface-map recon to enumerate the entire target tree once and classify
  every comment/narration-bearing file as HEAVY / MILD / CLEAN / OUT-OF-SCOPE(owner), in the
  generator static-context guidance.

Routing: review-fix applies the template-catalogue edits inline.

## Overall routing

review-fix step runs (Decision 1 REQUEST_CHANGES + approved Decision 2/3 edits) → documentation.
No BLOCK; no task marked failed.
