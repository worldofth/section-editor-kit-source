# Human Decision Result: e2e-6-review (iteration 1)

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES** — fix all M1–M3 + L1–L5 (M1 via option a, M2 via path 2).

### Per-finding scope and resolution

- **M1: Live-preview spec always skips its postMessage assertion.**
  Apply **option (a)** from review report Section 1 (Medium):
  - Update `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` to add `preview: true`.
  - Re-author `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` to assert against an activated preview panel — remove the `test.skip(...)` early-return at lines 80–86 and the inner-branch silent return at 106–113. The Layer-2 postMessage / fragment-update timing assertion must actively fire; `1 skipped` in the dispatch output must become `1 passed`.

- **M2: `WP_DEBUG_DISPLAY=false` affects all dev sessions.**
  Apply **path (2)** from review report Section 1 (Medium):
  - Make the toggle E2E-conditional in `site/config/environments/development.php` via `getenv('WCE_E2E_FIXTURES')`. Interactive dev sessions keep inline error display; the E2E suite continues to suppress to avoid `getPageError()` crashes from twentytwentyfive deprecations.
  - Errors continue to land in `debug.log` per `WP_DEBUG_LOG` regardless.

- **M3: Vitest exclude for `tests/e2e/**/*.spec.ts` is implicit.**
  Fix now. Add an explicit assertion that the exclude is in force — either an explicit `exclude` glob in `vite.config.ts` (preferred) or a tiny meta-test that fails if any `tests/e2e/**/*.spec.ts` would be picked up by Vitest's default discovery. Goal: future config edits cannot silently regress the boundary.

- **L1: Free + premium post-type spec Layer-2 assertion is permissive.**
  Fix now. Strengthen `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:73-75` and `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:113-117` so the on-disk YAML assertion checks at least one structural marker (e.g. a `fields:` key, `enable_preview:`, or the file-path scalar) in addition to the existing length / no-error checks. Aligns the post-type Layer-2 with the section-spec standard.

- **L2: Hardcoded REST_BASE constants in three specs.**
  Fix now. Refactor:
  - `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:30`
  - `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:26`
  - `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:23`

  Replace the hardcoded `https://...wp-component-editor.dev.tom-hopkins.com/wp-json` constants with relative URLs against the project's `baseURL` (e.g. `page.request.post('/wp-json/wce/v1/clipboard', ...)`) so the specs portably resolve through Playwright's project-level baseURL inheritance.

- **L3: Premium post-type Layer-3 conditional silent-skip.**
  Fix now. In `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:122-136`, when the `if (createdPostId !== null && nonce !== null)` guard short-circuits, surface the skip via `test.info().annotations.push({ type: 'warning', description: '...' })` (and/or `test.skip(true, '<reason>')`) so "Layer 3 skipped because mu-plugin inactive" is distinguishable from "Layer 3 actively passed."

- **L4: `console.warn` in live-preview spec.**
  Fix now. Replace `console.warn` at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:172-175` with `test.info().annotations.push({ type: 'warning', description: '...' })`. Note: M1's resolution may make the surrounding warn-block obsolete; if so, delete it. If a residual warn path remains after M1's re-authoring, convert it to a structured annotation.

- **L5: Documentation result deviation count typo.**
  Fix now. Edit `tasks/e2e-6-1/handoffs/documentation-result-1.md:88-89` to remove the "(D1–D7 is 7 entries; re-count confirms 7 actual entries, not 6 — see note below)" parenthetical and state the count plainly as 7. Pure cosmetic.

---

## Decision 2: Lessons

**Verdict: Approve all** — apply every Section 2 recommendation as written by the review report.

- **L-NEW-1: NEW lesson `host-vs-container-path-discipline`** (medium priority; testing/platform category).
  Apply as written. Distinct from existing `docker-runner-env-var-propagation-is-three-layers` (which covers the var arriving across layers, not the value making sense in the receiving filesystem context).

- **L-NEW-2: NEW lesson `playwright-spec-multi-layer-assertion-shape`** (high priority; testing category).
  Apply as written. Codifies the UI → on-disk YAML → optional REST meta regression-net mechanism the four save-path specs validated.

- **L-WEIGHT-1: Weight increase on `playwright-globalsetup-failure-skips-globalteardown` (3 → 4).**
  Apply. Third concrete application across two phases (e2e-3-3 iter-1→iter-2, e2e-3-3 review-fix, e2e-6-1 iter-3) crosses the established → core threshold.

- **L-WEIGHT-2: Weight increase on `subprocess-injection-via-args-array` (1 → 2).**
  Apply. Second concrete application (e2e-5-1 pwtrace wrapper + e2e-6-1 iter-3 `execFileSync('docker', [...])`) crosses the emerging → repeated threshold.

`out-of-scope-validation` weight stays at the ceiling of 5; the seven applications are an exemplary data point but no weight-6 exists.

---

## Decision 3: Template Catalogue

**Verdict: Approve all** — apply every Section 3 recommendation as written by the review report.

- **T1 (high): NEW `templates/generator/playwright-spec-multi-layer.md`.**
  Author per Recommendation 1. Inherit `generator/playwright-spec.md`'s four invariants verbatim. Add: Multi-Layer Assertion Shape, Fixture-Isolation Runtime Invariant, apiFetch Rejection Shape, Independent-Spec Discipline, Carry-forward Reality Check (genericised). Include cross-reference to the new `playwright-spec-multi-layer-assertion-shape` lesson from Decision 2.

- **T2 (medium): MODIFY `templates/evaluator/prompt.md` Phase 2 (Playwright-dispatch rewrite).**
  Apply per Recommendation 2 — prefer option (a) (modify the existing evaluator prompt to add the Playwright-dispatch variant) over option (b) (new file) unless the rewrite is large enough to warrant a separate file; the review-fix agent picks whichever produces a cleaner template. The variant must cover: pre-dispatch environmental checks (permalink_structure, container env-var, leftover-mu-plugin), per-environment wall-clock measurement using `date +%s%3N`, post-run cleanup verification with three named failure-mode interpretations, sequential-dispatch artefact preservation (`--output=test-results-{project}`).

- **T3 (medium): NEW `templates/evaluator/playwright-failure-taxonomy.md`.**
  Author per Recommendation 3 with the five enumerated failure shapes (`ERR_NETWORK_CHANGED`, `strpos(): Passing null`, `Unexpected token '<'` from REST POST, `wp-login.php 404`, `Target page closed`). Each entry: signature, root-cause class, resolution, sample diagnosis chain. Reference from the Phase 6+ evaluator prompt (T2 above).

- **T4 (low): SHARPEN `templates/generator/playwright-spec.md` selection-guidance block.**
  Apply per Recommendation 4. Add a top-of-template selection-guidance block clarifying: setup specs + project topology → this template; test bodies asserting save round-trips or kitchen-sink scenarios → `playwright-spec-multi-layer.md` (T1).

- **T5 (low, deferred to Phase 8): permalink_structure documentation.**
  Approve in principle but defer to Phase 8 per Recommendation 5's own scoping. No action in this review-fix.

---

## Routing for review-fix

**Code remediation scope**: M1 (option a), M2 (path 2), M3, L1, L2, L3, L4, L5 — fix all.

**Lesson-index edits**: add 2 new lessons + 2 weight increases per Decision 2.

**Template-catalogue edits**: 1 new (T1) + 1 modify (T2) + 1 new (T3) + 1 sharpen (T4); T5 deferred.

The review-fix step receives this artefact + the original review handoff and applies all three categories of changes.
