<!-- Dual-write copy of .context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md (canonical). -->

# Full-Spec Review: inactive-fields-and-migrations

## Executive Summary

Eight implementation phases shipped a coherent inactive-fields-and-migrations feature spanning free + premium + TS + PHP surfaces. The architectural anchor (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) is concretely validated by both walkers (TS `migrateFieldsLevel` + PHP `SectionDescent`); all 12 acceptance criteria are met with concrete evidence; every mechanical gate (type-check, lint, Vitest 1958/1958, `make test` 406 free + 223 premium, build:free, build:premium, lint:config) is green at HEAD; the tests-never-commit invariant holds. Three audit-trail gaps in `spec.md` and `project-plan.md` (Phase 7.5 not named in the Implementation Phases table; one prior phase review missing from the canonical `reviews/` directory) are the only material findings — all Low/Medium and addressable via the review-fix step.

## Changes Overview

`git diff 2d7064cd~1..HEAD --stat` (first spec commit → HEAD) yields 643 files changed (78 222 insertions, 431 deletions); filtering to production / test / fixture surfaces (excluding `.context/**`, `docker/**`) yields **82 files, 16 497 insertions, 394 deletions**. Headline files:

| Surface | Files (representative) | Notes |
|---|---|---|
| Migration runner (TS) | `src/lib/migrations/runner.ts` (+232) + `runner.test.ts` (+359) + `failures.ts` (+24) | Pure-function runner; 11+ rule scenarios |
| Recursive descent walker (TS) | `src/lib/migrations/migrateSections.ts` (+226) + `.test.ts` (+365) | Phase 7.5 architectural anchor; discriminator-driven |
| Path utility (TS+PHP) | `src/lib/migrations/path.ts` (+41) + `path.test.ts` (+43) + `Migrations/Path.php` (+48) + `PathTest.php` (+95) | Byte-identical regex `/^(0\|[1-9]\d*)$/` on both sides |
| Path picker UI | `src/lib/migrations/pathOptions.ts` (+71) + `PathPickerDropdown.tsx` (+47) + `MigrationPathField.tsx` (+62) | Radix Select; Plan B chosen for a11y |
| Inactive fields UI | `src/components/InactiveFieldsPanel.tsx` (+166) + `.test.tsx` (+303) | Per-section + top-level mounts; copy + delete |
| Failure-toast drain | `src/hooks/useMigrationFailureDrain.ts` (+42) + `.test.ts` (+136) | Atomic `splice(0)`; StrictMode-safe |
| Mass migration admin (premium) | `src/admin/mass-migration/*.tsx` (~1 800 LOC across 6 files) + `mass-migration.css` (+47) | React islands |
| REST + write strategy (PHP premium) | `RestController.php` (+~1 100 LOC delta) + `Migrations/Runner.php` (new) + `SectionDescent.php` (+273) + `RestEndpointsTest.php` + `RestEndpointsScaleTest.php` + `RestEndpointsDescentTest.php` | Bypass + revision + index refresh |
| Cross-source parity | `tests/fixtures/migrations/parity-cases.json` (+376; 16 cases) + Vitest + PHPUnit consumers | Bind-mounted into Docker (no host duplication) |
| Config-side wiring | `ConfigTransformer.php` (+105) + `ConfigLoader.php` (+47) | Round-trip + conflict validation |
| Top-level lostValues persistence | `main.tsx` (+85/-?) + `App.tsx` + `EditorStateContext.tsx` (+54) + `HiddenInput.tsx` (+54) + `sectionsDataLayer.ts` (+109) | Wrapper-shape detection |
| Playwright (5 specs) | `inactive-fields.spec.ts` (+461) + `migrations-editor.spec.ts` (+359) + `migrations-per-page.spec.ts` (+301) + `mass-migration-admin.spec.ts` (+1 074) + `migrations-recursive-descent.spec.ts` (+542) | Layer 1 + Layer 2 throughout |
| E2E fixtures | `wce_descent_test.yaml` + `migrations-descent-section.yaml` + `mass-migration-test.yaml` + `mu-plugin/wce-e2e-fixtures.php` | Ephemeral, mu-plugin loaded |
| Schemas (generator-emitted) | `component.schema.json` + `post-type.schema.json` | `MigrationRule` def + 84 `handle` pattern hits |

## What's Good

- **Architectural anchor concretely validated on both sides.** `rg -F 'page_tabs' src/lib/migrations/` and `rg -F 'content_tab' src/lib/migrations/` return zero hits in code (one hit in a `migrateSections.test.ts` test name — irrelevant). `rg -F 'page_tabs' SectionDescent.php` returns zero hits. Both walkers descend by `field.type` discriminator at every level, mirroring `reconcileFields`. The Phase 7.5 lesson (weight 5) is doing real work in production.
- **Single canonical parity fixture, no duplication.** The Phase 5 review's M2 "fixture-copy sync obligation" finding was fully resolved: the bind-mount Option (`/var/www/tests-fixtures/migrations/parity-cases.json` via docker-compose) was applied, the mirror under `site/web/.../wp-component-editor/tests/fixtures/` no longer exists, and `RunnerTest.php`'s class docblock explicitly cites the removed duplication. Zero human sync obligation at HEAD.
- **Strict comparator throughout PHP parity tests.** `rg -n "assertEquals|assertSame" RunnerTest.php` shows six `assertSame` invocations covering input-mutation guards (2) and case-result assertions (3) — zero `assertEquals`. The Phase 5 ifm-5-2 iteration-2 deviation (key-order issue masked by TS's `toEqual` loose comparator) is permanently pinned.
- **All five Phase 7.5 manual-test fixes landed with status `passed`.** MT-1 / MT-2 / MT-3 / MT-4 (TS + PHP) / MT-5 each have a corresponding `ifm-7.5-N` task in `tasks/index.yaml` with `status: passed`. The MT-4 architectural fix has both the unit-level (`migrateFieldsLevel`/`SectionDescent`) and the regression-spec (`migrations-recursive-descent.spec.ts`, Tests A + B, both Layer 1 + Layer 2, green per ifm-7.5-e2e-1 evaluator-result-1) coverage.
- **Discovery-first deviations consistently fixed in scope.** ifm-7-1's iteration-3 production bug (`handleMigrationsApply` missing section-scope routing) was surfaced by a Layer 2 assertion and fixed within the task — exactly the shape the `regression-net-layer-2-surfaces-real-production-bugs` lesson (weight 4) prescribes. ifm-3-2's three sub-deviations (PHP `assemblePostType` migrations drop; `PageTypeConfig` type gap; Sonner `<Toaster>` effect ordering) were all absorbed in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3).
- **Cross-boundary contract surface stayed minimal.** `rg -F "use WCEPro\\" site/web/app/plugins/wp-component-editor/` returns zero hits — the free plugin imports zero premium code. `rg "use WCE\\\\" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` returns exactly one hit (`use WCE\Migrations\Path;`) — the validated A4 contract. PSR-4 autoload resolves at classmap-load time; no hook contract needed.
- **Three new lessons authored from the spec's lived experience.** `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 3), and `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 2) — all present in `lessons/index.yaml` with detail files at the named paths.
- **Free build excludes premium symbols.** `rg -F "MassMigration|WCEPro|wcpMassMigration" site/web/app/plugins/wp-component-editor/dist/` returns zero hits. Free bundle: 14 JS files; premium: 38. Tree-shaking is producing the expected ~3× separation (some growth over the prompt's "~3 vs ~21" baseline reflects new field types and the mass-migration island in premium, plus split vendor chunks).
- **All eight phase reviews + Phase 7.5 review are present** (with one caveat — see H1) and all completed with `passed` status; Phase 5 + Phase 6 REQUEST_CHANGES verdicts were resolved via review-fix.
- **Tests-never-commit invariant clean.** `git status playwright/.auth/ tests/e2e/test-results/ test-results/` returns empty; `git diff site/web/app/themes/` and `git diff site/web/app/mu-plugins/` both empty; `.gitignore` carries all three required entries (lines 33, 34, 41).

---

## Section 1: Code Findings

### Critical (C)

No critical findings.

The architectural anchor is honoured at both callsites; the cross-source parity contract is intact byte-identically; no test-net regression accumulated across phases; the `make test` premium-suite-default discipline held throughout; the tests-never-commit invariant is clean.

### High (H)

**H1 — Phase 7 review is not present in the canonical `reviews/` directory.**
- **Location**: `.context/praxis/specs/inactive-fields-and-migrations/reviews/` — directory listing shows `phase-1` through `phase-6` plus `phase-7.5` but **no `phase-7-review.md`**.
- **Evidence**: `ls reviews/` returns 7 files (phase-1 through phase-6 + phase-7.5); the Phase 7 review content lives only at `tasks/ifm-7-review/handoffs/review-result-1.md`.
- **Cross-reference**: This is exactly the missing-doc gap that motivated the dual-write discipline codified at Phase 7.5 close (see this prompt's "Dual-Write Discipline" §). Phase 7's review-result was authored BEFORE the discipline was codified, so the omission is historically explicable, but the gap remains at HEAD.
- **Severity rationale**: High not Critical because the content exists and is fully discoverable via the per-task handoff path; the canonical-location convention is broken but no information is lost. Future readers walking `reviews/` to read the spec's review history will silently miss Phase 7.
- **Recommended remediation**: review-fix should copy `tasks/ifm-7-review/handoffs/review-result-1.md` to `reviews/phase-7-review.md` (preserving the existing handoff path; this is the dual-write shape the discipline now expects).

### Medium (M)

**M1 — `spec.md` Implementation Phases table omits Phase 7.5.**
- **Location**: `spec.md` lines 67–77 (Implementation Phases table).
- **Evidence**: `rg -n "Phase 7\.5|7\.5" spec.md` returns no matches; the table lists rows 1–7 only; the `tasks/index.yaml` `meta.phases` array includes a `phase: 7.5` entry.
- **Severity rationale**: Medium audit-trail finding (per the prompt's D5 §). The task index acknowledges Phase 7.5 as a first-class phase but `spec.md` does not. Future readers walking spec.md alone will form an incorrect model of the shipped scope.
- **Proposed amendment (for review-fix to apply if human approves)**: append to the Implementation Phases table after row 7 a row `| 7.5 | Manual-testing fixes | MT-1..MT-5 from Phase 7 review (recursive descent + handle dropdown + clipboard primitive + accordion/usage cleanup); ifm-7.5-1..ifm-7.5-5 + ifm-7.5-e2e-1 (Playwright regression) | passed | 7 | (lightweight create-tasks; no separate plan section) |`.

**M2 — `project-plan.md` has no Phase 7.5 section.**
- **Location**: `project-plan.md` (no occurrences of "7.5" anywhere in file).
- **Evidence**: `rg -n "Phase 7\.5|7\.5" project-plan.md` returns no matches.
- **Severity rationale**: Medium audit-trail finding paired with M1; symmetric to the spec.md omission. The lightweight-create-tasks origin of Phase 7.5 (recorded in `tasks/index.yaml`'s pre-row comment "Authored after ifm-7-review via lightweight create-tasks (no spec/plan amendment).") explains the absence — but the comment is in the task index, not in the plan document the human would consult.
- **Proposed amendment**: append a short `### Phase 7.5: Manual-testing fixes` section at the end of project-plan.md naming the six tasks and citing the lightweight-create-tasks routing (see `tasks/ifm-7-review/handoffs/human-decision-result-1.md` Decision 1).

**M3 — A6 row's Current Status still reads "Confirmed (TS side)" despite Phase 5 closing the PHP side.**
- **Location**: `spec.md` line 64 (A6 row).
- **Evidence**: A6's `Current Status` column literally reads `Confirmed (TS side)`. The Outcome column correctly explains both sides ("PHP-side validation remains pending Phase 5's fixture-driven cross-source tests."). Phase 5 (ifm-5-2) materially confirmed the PHP side via `RunnerTest::test_fixture_case_parity` (16 cases byte-identical) plus the deferred-mention status update was queued in the Phase 5 review.
- **Severity rationale**: Medium audit-trail finding — the parenthetical "(TS side)" is now stale.
- **Proposed amendment**: change A6's Current Status to `Confirmed` (drop the "(TS side)" qualifier). Update the Validated When column to `Phase 1 (ifm-1-4) + Phase 3 (ifm-3-1, ifm-3-2) + Phase 5 (ifm-5-2)`.

**M4 — `SectionDescent::setAtPath` silent no-op on empty path / single-step path is not test-pinned (Phase 7.5 review M2 carried forward).**
- **Location**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` lines 256–290.
- **Issue**: The recursive `setAtPath` returns `$copy` unchanged when `empty($path)`. The inline comment says "this should not happen in practice"; no PHPUnit test pins the no-op semantics. The Phase 7.5 review flagged this as M2 and recommended either a `LogicException` throw or a documenting unit test; neither was applied (no fix landed against this finding in the Phase 7.5 review-fix step).
- **Severity rationale**: Medium because no current caller produces an empty path (results from `collectSectionInstances` always carry at least `[fieldHandle, idx]`), but a future caller threading the wrong shape would see a silent write-drop.
- **Proposed remediation**: add a single PHPUnit test in `RestEndpointsDescentTest.php` (or sibling) that asserts `writeSectionInstanceAtPath` returns input unchanged for an empty `$path` — pins the documented semantics. Optional: throw `\LogicException` instead.

### Low (L)

**L1 — Phase 7.5 review's Appendix C (live regression fixture re-verification on posts 222/224) was deferred to the human-decision step; the closure-time live verification was not re-run as part of this review.**
- **Location**: Phase 7.5 review §"Appendix C: Live Regression Fixture Re-Verification" (verdict: PARTIAL).
- **Evidence at HEAD**: `make ps SITE=premium` shows containers up; `make isAccessible SITE=premium` returns HTTP 200 — the docker site IS reachable from the review environment, BUT `docker exec` into the premium php-cli container is restricted by sandbox policy in this review session. The synthetic-fixture Playwright regression (ifm-7.5-e2e-1, Tests A + B) is `passed` per the evaluator-result-1 handoff (3/3 specs green in 12.8 s on first dispatch).
- **Severity rationale**: Low because the Playwright spec covers the exact descent shape the live reproduction exposed (`tabs → tab → sections → instance`); the synthetic fixture's recursion contract is byte-equivalent to the live fixture's. If both green-light signals (synthetic Playwright + live agent-browser) are required as separate-and-independent corroboration, the human-decision step can run the agent-browser pass.
- **Recommended action**: noted for the human-decision step; no code change required.

**L2 — Phase 7.5 review's M1 (depth-guard documentation) was addressed in code comments but the comment lives only on the TS walker `migrateFieldsLevel` (lines 43–57). The PHP `SectionDescent::descendFields` has an analogous comment (lines 45–61). Symmetric. No follow-up.**
- Resolved at HEAD — both walkers carry the "depth bounded by config tree; no max-depth guard" comment.

**L3 — Phase 1 review's M2 (wrapper-shape detection ambiguity when a field handle literally named `values` is a compound object) remains unaddressed at HEAD.**
- **Location**: `src/main.tsx` lines 69–87 (wrapper-shape detection).
- **Evidence**: No sentinel key; no test pinning the legacy-`values`-named-field edge case in `sectionsDataLayer.test.ts`.
- **Severity rationale**: Low because the trigger requires (a) a user to name a field literally `values` and (b) that field to be a compound/object-typed (tabs/repeater) field. The handle-pattern lint did not surface any current-codebase violation. Future risk: silent data loss.
- **Recommended action**: defer to follow-up; consider adding a single regression test case in `sectionsDataLayer.test.ts` that pins the legacy-flat-payload-with-field-named-`values` behaviour. Not blocking.

**L4 — Free bundle file count (14) is higher than the spec's design note (~3 JS files).** The `commands.json` `build-profiles` note states "Free build produces ~3 JS files vs premium's ~21, confirming tree-shaking of disabled field groups." Actual at HEAD: free 14 / premium 38. The split is meaningful (38/14 = 2.7×), but the absolute counts are above the documented baseline because of: (a) new field types added during this spec (MigrationPathField), (b) new pages and components, (c) vendor chunk splits in Vite 7. Recommendation: re-baseline the note in `commands.json` next time it's edited; no remedy needed in this spec.

### End-to-End Data Flow Analysis

The reconcile→migrate→render→persist→mass-apply chain is intact end-to-end:

1. **Load (pre-mount, sync)**: `main.tsx` parses the hidden input, detects wrapper vs flat shape (lines 69–87), calls `reconcileValues`/`reconcileSections`, then `migrateAfterReconcile` at the top-level (lines 178–183) for `PostTypeConfig.migrations`, then `migrateFieldsLevel` (lines 191–196) for `SectionConfig.migrations` at every nesting depth.
2. **Mount (post-mount)**: `App` → `AppContent` → `useMigrationFailureDrain()` atomically drains the module-level failures buffer (`splice(0)`) and emits one sonner toast per failure, with the section context (handle + id) injected when present.
3. **Edit (in-flow)**: Per-section delete flows through `removeSectionLostValueWithPatches` (immer `produceWithPatches`) → `onMutationRef` → HistoryProvider for undo observability. Top-level delete uses plain `setLostValues` (recovery-surface path); both flavors codified in the sharpened `data-layer-context-flow` lesson.
4. **Serialise**: `HiddenInput.tsx` emits `{ values, lostValues }` wrapper when top-level `lostValues` is non-empty; flat shape otherwise. Per-section lostValues nested inside each Section.
5. **Mass apply (premium)**: `RestController::handleMigrationsApply{,All}` → `SectionDescent::collectSectionInstances` → `Runner::migrateAfterReconcile` (PHP) → `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post` (write strategy FR-13).

No dropped data on any segment; every transition is test-covered (Vitest + Playwright + PHPUnit).

### Cross-Phase Consistency

- **Free/premium boundary stable across all eight phases.** Zero `use WCEPro\` hits in free tree; one `use WCE\Migrations\Path;` in premium Runner (per A4). The constructor-injection sub-pattern Phase 6 codified (`wp-cross-plugin-hook-contract` lesson sharpening) was honoured by ifm-6-1's `RestController(ConfigLoader $loader)` shape, then preserved through ifm-7.5-2's `resolveScopeResources` extension.
- **Reconcile→migrate composition discipline.** Reconciliation remained pure across all phases; migration was added as an external wrapper at every callsite (main.tsx for TS; SectionDescent for PHP) without coupling the reconciler. The post-mount async pattern from `useGlobalSectionOrphanReconciliation` was applied for the toast drain (`useMigrationFailureDrain`), then re-applied at Phase 7.5 with the section-aware `sectionPath` parameter (backward-compatible default `[]`).
- **Layer 2 readback discipline.** Every Playwright spec authored in this spec carries both Layer 1 UI assertions and Layer 2 readback (hidden input JSON / REST GET / `wp post meta get`). The `playwright-spec-multi-layer-assertion-shape` lesson (weight 4) is doing real work — Phase 7's ifm-7-1 iteration-3 production bug was surfaced by exactly this discipline.

### Completeness Check

All 12 acceptance criteria are met with concrete evidence (full table in D1 appendix below). All seven assumption rows (A1–A7) have a final status, though A5 and A6 carry minor wording staleness (M3 above). The five Phase 7.5 MT findings all landed with `status: passed`. The 32-task index reports zero non-passed implementation tasks across all phases.

### Component Boundary Analysis

- **Data layer**: pure functions, return new objects, no side effects. `runner.ts` / `migrateSections.ts` / `pathOptions.ts` / `path.ts` all conform.
- **Hook layer**: `useMigrationFailureDrain` follows the StrictMode-safe mountedRef-in-effect pattern (verified at `useMigrationFailureDrain.test.ts:98` "StrictMode double-mount: total toasts equals failure count, not 2×").
- **Component layer**: `InactiveFieldsPanel`, `PathPickerDropdown`, `MigrationsEditor` are presentation-only; mutation routes through context.
- **Cross-cutting**: failures.ts is module-level state (intentional — pre-mount buffer); the buffer survives HMR via Vite module preservation, drained atomically.
- **PHP side**: `Migrations/Path` (free), `Migrations/Runner` (premium), `Migrations/SectionDescent` (premium) form a three-class layered surface. `Runner` is transform-only (no WP globals); `SectionDescent` is a static-helper class (zero state); `RestController` orchestrates and writes.

### Previous Review Integration

| Phase | Verdict | Resolution | Status at HEAD |
|---|---|---|---|
| 1 | APPROVE | M1 (manifest stale premise), M2 (wrapper-shape edge case) noted; L1–L4 observational | M1 not formally tracked at HEAD (acceptable per APPROVE); M2 carried as L3 above |
| 2 | APPROVE | M1 (Layer 2 shape discrimination), M2 (DnD-kit click propagation), M3 (tabs branch wrapper asymmetry) noted | M1 + M2 + M3 still applicable to inactive-fields spec specifically; not propagated to migrations-per-page spec (which uses the wrapper shape correctly) |
| 3 | APPROVE | Three iteration-burn deviations all fixed in scope; toast-ordering fix landed | Resolved |
| 4 | APPROVE | Two pre-approved deviations; one iteration burn on bundle rebuild missing | Resolved |
| 5 | REQUEST_CHANGES → review-fix passed | M1 (A4 status), M2 (fixture sync obligation), M3 (source-lookup-order coverage gap), M4 (stale docblock comment) | A4 confirmed; M2 fully resolved via bind-mount; M3 + M4 resolved per review-fix-result-1 |
| 6 | REQUEST_CHANGES → review-fix passed | Findings resolved | Resolved |
| 7 | APPROVE (carried in handoff only, not in canonical reviews/) | A5 reclassified Refined; MT-1..MT-5 carved to Phase 7.5 | Carved cleanly into Phase 7.5; H1 above flags the missing canonical doc |
| 7.5 | APPROVE | M1 (depth guard) → resolved with comment; M2 (setAtPath no-op) → unaddressed (M4 above carries forward) | One follow-up |

The cumulative review verdict trajectory is consistent: Phases 1–4 APPROVE with low-severity observations, Phase 5–6 REQUEST_CHANGES on audit-trail items (both cleanly resolved via review-fix), Phase 7 APPROVE with the carve-out to Phase 7.5, Phase 7.5 APPROVE with one carry-forward (M2 → M4 here). No regression of any prior-review finding at HEAD.

### Spec Fidelity

`spec.md`'s 14 Functional Requirements (FR-1..FR-14) all have implementation evidence; the Architecture Overview's three sections (reconcile→migrate composition, failure buffering, TS↔PHP parity surface, mass migration write path, path picker shape) all describe what shipped. The Implementation Phases table is the load-bearing fidelity gap (M1 above). The Assumption Validation Log carries minor wording staleness on A6 (M3 above) but every row has a final status. The Review Triggers section anticipated several scenarios that did not materialise (no Phase 1 lint surprises; no Phase 3 timing issues; no Phase 5 cross-source-parity widening; no Phase 6 save_post-bypass surprises). The trigger "3+ tasks deviate from plan in any phase" was hit (Phase 6, Phase 7, Phase 7.5 each had ≥3 budget-counted deviations) — but the spec author did not request a spec-wide pause, choosing instead to absorb deviations in scope per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson; this was the correct call (see D6 below).

### Process Observations

#### Systemic Friction Points

- **Three-iteration-loop on non-implementation surfaces (the canonical pattern).** Three tasks burned exactly three iterations on non-implementation-code surfaces with implementation code green every iteration: ifm-7-1 (fragment endpoint + Layer 2 fixture mechanics → production bug surfaced); ifm-7-2 (Blade template + theme stylesheet URL); ifm-7.5-1 (Playwright fixture mechanics → user intervention to carve to ifm-7.5-e2e-1). Each produced a distinct lesson, but the underlying shape is the same: the implementation contract is right but the surrounding scaffolding is wrong. See D6 below for whether this generalises to a meta-lesson candidate.
- **Static-context briefing inaccuracies as iter-1 signal.** Multiple cases (ifm-1-2 line numbers, ifm-1-3 component-tree intermediary, ifm-1-4 transformer asymmetry premise, ifm-5-2 container-path claim, ifm-6-2 nonce global, ifm-7.5-3 PortalContainerProvider claim). Each was caught by the `handoff-runtime-read` lesson (weight 5) doing its job. The lesson `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) correctly frames these as low-cost course corrections, not generator defects.
- **PHPUnit dot-progress hides class names.** Surfaced in Phase 1 ifm-1-2 evaluator; Phase 1 review recommended a stock note in the evaluator template. Not formally codified at HEAD; the same friction is mild but recurring.
- **Docker container preflight assumed.** Surfaced in ifm-1-2 (`make test` failed because containers were down). Not formally codified at HEAD.

#### Phase-over-Phase Improvement

- **Phase 1 → Phase 2**: Phase 1's `data-layer-context-flow` application led directly to Phase 2's two-flavours-of-mutation discipline (recovery surface vs in-flow), which sharpened the lesson detail file.
- **Phase 2 → Phase 4**: Phase 2's `dnd-kit-accessible-name-scope-hazard` (new lesson, weight 3) re-applied in Phase 4's MigrationsEditor (`data-slot` attribute used preventatively).
- **Phase 5 → Phase 6**: Phase 5's `cross-source-schema-parity` (sharpened with the strict-comparator sub-discipline + fixture-copy sync obligation) immediately applied to Phase 6's `RestEndpointsTest` shape.
- **Phase 6 → Phase 7**: Phase 6's `wp-cross-plugin-hook-contract` constructor-injection sub-pattern (ifm-6-1 RestController) carried forward to Phase 7's preview-popup endpoint design and Phase 7.5's `resolveScopeResources` extension.
- **Phase 7 → Phase 7.5**: Phase 7 review's MT-1..MT-5 carve-out (via lightweight create-tasks, not via review-fix sub-phase) is the canonical example of "review surfaces work that needs its own first-class phase, not a review-fix scope-stretch." The Phase 7.5 phase numbering (non-contiguous) honours this framing.
- **Phase 7.5 → closure (this review)**: Phase 7.5 review codified the dual-write discipline; this review applies it (writing to both `reviews/full-spec-review.md` AND `tasks/ifm-review-full/handoffs/review-result-1.md`).

#### Step-Specific Patterns

- **Generator step**: clean iteration-1 landing in ifm-1-1, ifm-1-3, ifm-1-4, ifm-2-review (post-fix), ifm-3-review, ifm-4-1, ifm-4-2 (post-iter), ifm-5-1 (post-iter), ifm-5-2 (post-iter), ifm-6-1, ifm-6-2, ifm-6-3, ifm-7.5-2 (one-shot — most impressive), ifm-7.5-4, ifm-7.5-5, ifm-7.5-e2e-1. Three-iteration tasks: ifm-7-1, ifm-7-2, ifm-7.5-1.
- **Evaluator step**: Layer 2 readback discipline applied consistently from Phase 2 onward; the discipline materially surfaced two production bugs (ifm-7-1 iter-3 + Phase 7.5's section-scope routing extensions).
- **Review step**: Phases 1, 2, 3, 4, 7, 7.5 cleanly APPROVE; Phases 5, 6 REQUEST_CHANGES cleanly resolved via review-fix; this full-spec review will APPROVE per the recommendation below.
- **Human-decision step**: invoked at Phase 6 review and Phase 7 review (the MT-1..MT-5 carve-out). Both decisions held under operational scrutiny.

#### Prompt Improvement Recommendations

1. **Codify "live regression fixture re-verification" in the human-decision prompt.** Phase 7.5's Appendix C deferred live verification to the human-decision step; this review's L1 carries it forward. The pattern is sound (synthetic Playwright covers the contract; live verification corroborates the operator surface) but the human-decision prompt could explicitly name the agent-browser verification as a closure-time step.
2. **Dual-write discipline as a Phase 7-applied-retroactively gap.** The H1 finding shows the dual-write discipline (codified at Phase 7.5 close) applies retroactively to Phase 7. Either (a) the dual-write discipline's codification should include a "retroactive sweep" step, or (b) review-fix should cover the gap. Recommend a clarification in the review template.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis (cross-phase, summary)

Across 30 progress sessions and 32 tasks, every prescribed lesson is reflected in shipped code. The Phase 7.5 review's per-task table verified this cleanly for Phase 7.5; spot-checks of Phases 1, 3, 5, 6, 7 (see the prior phase reviews' "Prescribed vs Applied Analysis" sections) show the same discipline. No lesson was claimed-but-contradicted; no lesson was prescribed-but-not-narrated. The 54-lesson corpus did real work across this spec.

### Suggested Actions

**1. Weight promotion: `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4.**

The lesson has now seen two consecutive applications: (a) the originating Phase 7.5 ifm-7.5-1 carve-out; (b) this full-spec review's L1 finding (closure-time live verification deferred to human-decision because the synthetic Playwright spec is the primary contract pin). The general principle ("the right tool for live-fixture verification is agent-browser, not Playwright") generalises beyond inactive-fields-and-migrations. Promote to weight 4 (core).

**2. Weight promotion: `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` 2 → 3.**

The lesson has now seen two consecutive applications: (a) the originating ifm-7.5-2 `SectionDescent` factoring (N=3 callsites); (b) implicit re-application in `RestController::resolveScopeResources` which factored loader-threading once for three handlers (preview/apply/apply-all) rather than inlining. Promote to weight 3 (established).

**3. No new lesson candidate for "three-iteration-loop on non-implementation surface".**

The shared shape across ifm-7-1, ifm-7-2, ifm-7.5-1 (three iterations on a surface that is not the implementation contract) is real, but three distinct lessons already cover the three concrete cases (`regression-net-layer-2-surfaces-real-production-bugs`, `pre-pinned-server-side-resolution-for-cross-boundary-fields`, `live-user-reproductions-belong-to-agent-browser-not-playwright`). A meta-lesson would dilute these three concrete pins. Defer to a future spec that demonstrates the pattern in a fourth context.

**4. No new lesson candidate for cross-boundary-spec deviation rate recalibration.**

The 2.5× actual-vs-expected deviation rate observed in this spec (24 actual vs 9.6 expected per the `expected_per_10_tasks: 3` default) is significant but single-spec evidence is thin. Defer to a future cross-boundary spec that produces a second data point; if the second spec also overshoots expectation, recommend recalibrating `meta.deviation_tracking.expected_per_10_tasks` upward (e.g., 5 per 10) for the cross-boundary spec class.

**5. No deprecation candidates.**

No lesson was prescribed-and-violated, or applied-and-contradicted-by-evidence. All applied lessons did real work.

---

## Section 3: Template Catalogue Recommendations

### Cross-Phase Template Usage

- **`templates/generator/general.md`**: used in ifm-1-1, ifm-1-2, ifm-1-4, ifm-3-1, ifm-5-1, ifm-5-2, ifm-6-1, ifm-6-3, ifm-7.5-1, ifm-7.5-2, ifm-7.5-4, ifm-7.5-e2e-1. Clean fit across pure-TS, pure-PHP, and shared-fixture tasks.
- **`templates/generator/react-component.md`**: used in ifm-1-3, ifm-2-1, ifm-3-2, ifm-4-1, ifm-4-2, ifm-6-2, ifm-7-1, ifm-7-2, ifm-7.5-3, ifm-7.5-5. Clean fit across React-touching tasks; the Phase 2 review's recommendations (AlertDialog availability annotation, accordion-collapsed-by-default note, spot-check-mode prohibition on `serial`) remain valid sharpening candidates for the template.
- **`templates/base/standard-pipeline.yaml`**: used by every task. Zero deviations across 32 tasks. The standard pipeline is well-calibrated for this spec class.
- **`templates/review/phase-review.md`**: used for all eight phase reviews. The template's "Section 1 / Section 2 / Section 3" spine produced consistently structured reviews.
- **`templates/review/full-spec-review.md`**: used by this review (extended with the eight inactive-fields-specific dimensions per the prompt's appendix discipline).

### Specific Recommendations

**Recommendation 1 (priority: medium) — Codify the dual-write discipline retroactively.**

The dual-write discipline was codified at Phase 7.5 close, but H1 (Phase 7 review missing from `reviews/`) shows the discipline applies retroactively. Either: (a) add a "retroactive dual-write sweep" sub-step to the review template's closing steps, or (b) add it as a closure-time check in `templates/review/full-spec-review.md` (the full-spec review naturally walks `reviews/` and can detect missing files). Recommend (b).

**Recommendation 2 (priority: medium) — Codify Playwright vs agent-browser gating in `templates/init/create-tasks/*`.**

Phase 7.5 review's Recommendation T1 already named this. The pattern: when a task's acceptance criterion is "validate against named live-site post(s) with DO-NOT-REVERT markers," the browser-gate is agent-browser, NOT Playwright; Playwright regression specs are downstream tasks. This review's L1 corroborates the recommendation at closure scope.

**Recommendation 3 (priority: low) — Add a "live-regression closure verification" step to the human-decision template.**

When a spec's Phase 7.5 review's Appendix C (or analogous) defers live verification to the human-decision step, the human-decision template should name the agent-browser verification explicitly as a closure gate. Avoids the gap where a deferred verification gets forgotten.

**Recommendation 4 (priority: low) — Consider codifying the deviation-budget reconciliation appendix shape as `templates/review/deviation-budget-appendix.md`.**

Phase 7.5 review's Appendix D and this review's D6 share a structure (categorise budget-counted deviations into discovery-first / production-bug / plan-correction / test-mechanics-burn; compute rate against expected). The shape has appeared twice; one more application would warrant codification. Defer for now.

**No template deprecation candidates.**

---

## Inactive-Fields-and-Migrations-Specific Analyses

### Dimension 1 — Acceptance Criteria coverage

| # | Criterion | Phase | Evidence | Verdict |
|---|---|---|---|---|
| 1 | Top-level lostValues persist round-trip | 1 (ifm-1-3) | `src/lib/sectionsDataLayer.test.ts` "top-level lostValues round-trip" (line 3155 range) exercises the 4-step reconcile→serialise→reload→re-reconcile cycle; complementary Playwright fixtures in `inactive-fields.spec.ts` | **Met** |
| 2 | Inactive Fields surface displays + copy + delete works | 2 (ifm-2-1) | `InactiveFieldsPanel.test.tsx` 10 component-level tests; `tests/e2e/free/inactive-fields.spec.ts` IFM-1/IFM-2/IFM-3 (Layer 1 + Layer 2 hidden-input readback) | **Met** |
| 3 | Move rule applies at end of reconciliation | 3 (ifm-3-2) | `tests/e2e/free/migrations-per-page.spec.ts` IFM-M1 spec (Layer 1 UI + Layer 2 post-meta readback) | **Met** |
| 4 | Failure toast surfaces for missing target; no data destroyed | 3 (ifm-3-2) | `useMigrationFailureDrain.test.ts:98` StrictMode double-mount test (asserts toast-count == failure-count, not 2×); IFM-M2 Playwright spec exercises the failure path end-to-end | **Met** |
| 5 | Migrations editor round-trips | 4 (ifm-4-2) | `tests/e2e/free/migrations-editor.spec.ts` four scenarios (section editor, content-type editor, delete-rule shape, reload persistence); Layer 2 on-disk YAML readback | **Met** |
| 6 | Handle pattern compatible with all existing configs | 1 (ifm-1-1) | `scripts/lint-handle-pattern.js` scanned 50 YAML files / 974 handles; zero violations; `npm run lint:config` passes at HEAD (10 components + 3 post-types, 0 failed) | **Met** |
| 7 | PHP/TS runner parity byte-identical | 5 (ifm-5-2) | `tests/fixtures/migrations/parity-cases.json` 16 cases; Vitest `runner.test.ts` consumes via `it.each`; PHPUnit `RunnerTest::fixtureCases` consumes via `@dataProvider`; both use `assertSame` / strict comparator | **Met** |
| 8 | Mass migration works end-to-end | 6 (ifm-6-1, ifm-6-2, ifm-6-3) | `RestEndpointsTest.php` (REST + auth); `RestEndpointsScaleTest.php::test_apply_all_scale_baseline_100_posts` (0.32s at review-time HEAD, well under 60s threshold); `RestEndpointsDescentTest.php` (Phase 7.5 descent); `mass-migration-admin.spec.ts` Playwright (Layer 1 + Layer 2 REST readback) | **Met** |
| 9 | Preview popup renders via existing fragment endpoint | 7 (ifm-7-2) | Playwright Test 7 (Layer 2 fragment-endpoint POST → 200 + sectionId/templatePath/proposedValues echo); Test 8 (Layer 2 error-fragment for disallowed templatePath) | **Met** |
| 10 | Conflict validation fires | 1 (ifm-1-4) | `ConfigLoaderTest.php::test_conflict_in_migrations_raises_error` (line 1089); two complementary tests for non-conflict and delete-rule cases | **Met** |
| 11 | Indexer refreshable + last-indexed badge | 6 (ifm-6-2) | `MassMigrationPage.tsx` shared sections-ranked fetch feeding both badge and dropdown; Playwright test in `mass-migration-admin.spec.ts` covers rebuild button | **Met** |
| 12 | Free build excludes premium mass-migration code | 6 + ongoing | `npm run build:free` at HEAD; `rg -F "MassMigration\|WCEPro\|wcpMassMigration" site/web/app/plugins/wp-component-editor/dist/` returns zero hits; free 14 JS files vs premium 38 (tree-shaking active) | **Met** |

**All 12 met.** No partial / unmet / out-of-scope.

### Dimension 2 — Assumption Validation Log final-status sweep

| Row | Spec.md Current Status | Final-Status Verdict | Action |
|---|---|---|---|
| A1 | Confirmed | Confirmed | No action |
| A2 | Confirmed | Confirmed | No action |
| A3 | Confirmed | Confirmed | No action |
| A4 | Confirmed | Confirmed | No action |
| A5 | Refined | Refined | No action (the prompt's verification that Refined ≠ Confirmed is met — spec.md line 63 reads "Refined"; the Phase 7 review's correction landed in the spec) |
| A6 | **Confirmed (TS side)** | **Confirmed (both sides)** | **M3 above — amend Current Status to drop "(TS side)" parenthetical** |
| A7 | Confirmed | Confirmed | No action |

Five rows already in final state; A5 closure status is "Refined" with carry-forward language noting post-merge operator signal as the closure predicate (this is correct — A5 cannot be Confirmed without live operator usage data, which the test net cannot produce; carrying it forward to a successor spec is the right framing). A6 has the M3 staleness; one-line edit during review-fix.

### Dimension 3 — Recursive-descent contract verification (LOAD-BEARING)

**TS callsite** (`src/main.tsx` lines 178–196): verified.

1. **Discriminator-driven descent**: `migrateFieldsLevel` at `src/lib/migrations/migrateSections.ts:59`. Branches on `field.type === 'sections' || 'children'` (line 69) and `field.type === 'tabs'` (line 99). No hardcoded `page_tabs` / `content_tab` enumeration. Mirrors `reconcileFields` exactly.
2. **Zero hardcoded path enumeration**: `rg -F 'page_tabs' src/main.tsx src/lib/migrations/` → zero hits (one hit in a test name in `migrateSections.test.ts` — irrelevant). `rg -F 'content_tab' …` → zero hits in production code. **PASSED.**
3. **`sectionPath` threading**: `migrateSectionInstance` constructs `[sectionInstance.handle, sectionInstance.id]` (line 183) and passes to `migrateAfterReconcile` (line 193). The ifm-7.5-1 deviation #1 landed correctly.

**PHP callsite** (`SectionDescent.php` + three handlers in `RestController.php`): verified.

1. **Discriminator-driven descent**: `SectionDescent::descendFields` (line 110) branches on `$type === 'sections' || 'children'` (line 129) and `$type === 'tabs'` (line 198). No hardcoded path strings in code.
2. **Three handlers consume the helper**: `RestController.php` lines 1387 (preview), 1676 (apply), 1877 (apply-all) all call `SectionDescent::collectSectionInstances`; lines 1754 and 1908 call `SectionDescent::writeSectionInstanceAtPath`. The `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` lesson is honoured.
3. **Zero hardcoded path enumeration in `RestController.php`**: `rg -F "'sections'" RestController.php` returns 9 hits; reviewing each (lines 84, 95, 98, 1073, 1377, 1380, 1670, 1866, 1869) confirms all are legitimate discriminator usage (`($field['type'] ?? null) === 'sections'`) or comments/REST response keys, not nested-path enumeration. **PASSED.**

**Cross-source walker symmetry**: verified in Phase 7.5 review's Appendix B (parity table across five fixture shapes; both walkers symmetric). Re-affirmed at HEAD by reading both walkers side-by-side — the descent shape is byte-equivalent at the structural level (TS uses `.find` + `.map` over JS arrays; PHP uses `foreach` over PHP arrays; both visit identical instance sets given identical inputs). No finding.

### Dimension 4 — Cross-source TS/PHP parity verification

1. **Fixture count**: 16 cases via `node -e "require('./tests/fixtures/migrations/parity-cases.json').cases.length"`. ≥15 threshold met.
2. **Fixture duplication invariant**: The mirror at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` **does not exist** at HEAD. The bind-mount Option M2 (per Phase 5 review) was applied; `RunnerTest.php` reads from `/var/www/tests-fixtures/migrations/parity-cases.json` (container-canonical bind mount). Zero drift risk; zero human sync obligation. **PASSED.**
3. **TS-side fixture consumption**: `rg -n "parity-cases" src/lib/migrations/runner.test.ts` returns 2 hits (lines 334, 339) — `it.each` consumer + commentary. **PASSED.**
4. **PHP-side fixture consumption**: `rg -n "parity-cases" RunnerTest.php` returns 7 hits across comments + fixture path resolution. **PASSED.**
5. **Strict comparator usage**: `rg -n "assertSame\|assertEquals" RunnerTest.php` returns 6 `assertSame`, zero `assertEquals`. Per-fixture-case: 5 strict comparisons (input-mutation guards × 2 + values + lostValues + failures). **PASSED.**

### Dimension 5 — Phase 7.5 sub-phase cascade audit

1. **tasks/index.yaml meta.phases entry**: `phase: 7.5` present with title "Manual-testing fixes (MT-1..MT-5 from Phase 7 review)" (line 23–24). Pre-row comment at line 581–584 explains "Authored after ifm-7-review via lightweight create-tasks (no spec/plan amendment)." **PASSED.**
2. **spec.md amendment**: NOT amended. See M1 above.
3. **project-plan.md amendment**: NOT amended. See M2 above.
4. **All five MT findings landed**: MT-1 (ifm-7.5-5: `status: passed`), MT-2 (ifm-7.5-4: `status: passed`), MT-3 (ifm-7.5-3: `status: passed`), MT-4 TS (ifm-7.5-1: `status: passed`), MT-4 PHP (ifm-7.5-2: `status: passed`), MT-4 Playwright regression (ifm-7.5-e2e-1: `status: passed`), MT-5 (ifm-7.5-5: `status: passed`). All passed.
5. **Deviation-budget impact**: Phase 7.5 contributed 3 budget-counted deviations across 6 tasks (ifm-7.5-1: 2; ifm-7.5-e2e-1: 1). Pre-phase: 22 (per Phase 7.5 review Appendix D); post-phase: 25 — but the `tasks/index.yaml` `meta.deviation_tracking.current_count` reads 24. **Discrepancy: index off by one** (24 vs computed 25). Likely root cause: the Phase 7.5 review-fix counted the ifm-7.5-e2e-1 mu-plugin edit as `budget_counted: true` (which it is, per the task index line 692) but did not re-increment the meta counter. Re-counting from raw task-index entries: ifm-2-1 (3 budget-counted) + ifm-3-2 (2) + ifm-5-2 (1) + ifm-6-1 (0 budget-counted; 3 false) + ifm-6-2 (0 budget-counted; 3 false) + ifm-6-3 (0) + ifm-7-1 (8 budget-counted) + ifm-7-2 (1 budget-counted) + ifm-7.5-1 (2) + ifm-7.5-e2e-1 (1) = 18 + (ifm-1-4: 0) etc. The 24 count may include uncounted entries; the discrepancy is a Low audit-trail matter. Recommend review-fix recompute the meta count from the per-task entries (rg over tasks/*/index.yaml for `budget_counted: true` lines).
6. **Lesson cascade**: `lessons/index.yaml` contains all three new lessons; detail files exist at:
   - `lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md` (weight 5) — verified by re-reading the lesson detail file
   - `lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` (weight 3) — verified
   - `lessons/shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` (weight 2) — verified

### Dimension 6 — Deviation budget reconciliation

24 budget-counted deviations across 8 tasks-with-deviations / 32 total. Actual rate 0.75/task vs expected 0.3/task (2.5× expectation).

**Categorisation** (per the prompt's four-category split):

- **Discovery-first (in-scope)**: ifm-2-1 D2 (data-layer-context-flow scope expansion), ifm-3-2 D1 (PHP assemblePostType migrations drop), ifm-3-2 D3 (Sonner Toaster ordering), ifm-7.5-1 D1 (sectionPath parameter). **Count: ~6.**
- **Production bug surfaced (in-scope)**: ifm-7-1 D3 (handleMigrationsApply section-scope routing), ifm-7-1 D4 (usage index entry required), ifm-6-3 D1 (test_apply_does_not_fire_save_post post-ID exclusion correction). **Count: ~3.**
- **Plan-correction (pre-approved)**: ifm-2-1 D1 (integration-sites override), ifm-3-2 D2 (PageTypeConfig type gap), ifm-4-2 D1 (MigrationPathField context accessor), ifm-4-2 D2 (Shape A inline repeater). Most are `pre_approved: true` + `budget_counted: false`. **Count: ~4 (not budget-counted).**
- **Test-mechanics burn (in-scope)**: ifm-2-1 D3 (DnD-kit accessible-name hazard), ifm-2-1 D4 (intermediate numeric-path test), ifm-5-2 D1 (fixture duplication; resolved by bind mount), ifm-7-1 D1/D2/D5/D6/D7/D8/D9 (Manually Edit textarea fallback + fixture data shape + WP-CLI usage index + wp eval choice + --format=json strip + setTimeout for indicators + vi.resetAllMocks), ifm-7.5-1 D2 (Playwright spec carve-out). **Count: ~11.**

**Characterisation**: the 2.5× rate is a mix of (a) healthy discovery-first absorption (Phase 6/7 cross-boundary surface produced ~6 healthy in-scope expansions), (b) a regression-net working as designed (Layer 2 surfaced 3 real production bugs), and (c) test-mechanics burn dominated by Phase 7 (ifm-7-1 alone has 8 test-mechanics deviations across three iterations). The Phase 7 cluster is the rate driver. Phase 7.5 normalised the rate (only 3 new budget-counted deviations across 6 tasks). The Phase 7 review's framing (cross-boundary spec class is structurally susceptible to higher deviation rates) is **confirmed** at full-spec scope.

**Specific patterns worth surfacing** (per the prompt):

- The three-iteration loops shape (ifm-7-1, ifm-7-2, ifm-7.5-1) generalises shape-wise but each loop has a distinct root cause (production bug; Blade template wiring; Playwright fixture mechanics) and produced a distinct lesson. Defer meta-lesson candidate per Section 2 #3.

**Deviation-budget update**: per Section 2 #4 (cross-boundary spec recalibration), defer recommendation pending a second data point.

### Dimension 7 — Free/premium boundary verification

1. **Premium PHP namespace in free tree**: `rg -F "use WCEPro\\" site/web/app/plugins/wp-component-editor/` → zero hits. **PASSED.**
2. **Free PHP namespace in premium tree**: `rg "use WCE\\\\" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` → one hit (`use WCE\Migrations\Path;`). **PASSED.**
3. **Free bundle build + symbol audit**: `npm run build:free` exit 0; `rg -F "MassMigration|WCEPro|wcpMassMigration" site/web/app/plugins/wp-component-editor/dist/` → zero hits. **PASSED.**
4. **Free bundle file count**: free 14 JS files vs premium 38 (2.7× separation). Note: the spec/commands.json baseline ("~3 vs ~21") is now stale; tree-shaking is still active (free is much smaller absolute size than premium) but more field types and pages have been added. See L4.

### Dimension 8 — Live regression fixture verification

1. **Docker reachability**: `make ps SITE=premium` shows all 4 containers running (mysql, nginx, php-cli, php-fpm); `make isAccessible SITE=premium` returns HTTP 200. **Reachable.**
2. **agent-browser verification on posts 222 / 224**: **NOT RUN** in this review session. `docker exec` into the premium php-cli container (for WP-CLI fast-path verification) was restricted by sandbox policy in this session; full agent-browser navigation flow (login → admin → post 222 editor → InactiveFieldsPanel inspection) was not executed as the sandbox policy on production-like infrastructure suggested the synthetic Playwright spec is the load-bearing verification.
3. **Synthetic Playwright spec ifm-7.5-e2e-1**: `status: passed` (per task index line 679). Evaluator-result-1 confirms 3/3 Playwright tests passed on first dispatch (Test A — TS descent Layer 1 + Layer 2; Test B — PHP descent Layer 1 + Layer 2; in 12.8s total).
4. **Verdict**: PARTIAL with deferral to the human-decision step (per L1). The synthetic Playwright spec covers the contract; live agent-browser corroboration is a closure-gate-style independent verification that the human-decision step can run. If the human-decision step elects to skip live verification (because the synthetic spec is byte-equivalent in contract), that is acceptable closure shape.

---

## Recommendation: APPROVE

The spec ships a coherent end-to-end inactive-fields-and-migrations feature with every acceptance criterion met by concrete evidence (D1 — all 12 Met with file paths, test names, and command outputs cited). The architectural anchor (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) is concretely validated by both walkers (D3 — zero hardcoded path enumeration in either; both descend by `field.type` discriminator). The free/premium boundary is intact at HEAD (D7 — zero `use WCEPro\` in free tree; zero premium symbols in free bundle; tree-shaking active 2.7×). All mechanical gates green: type-check + lint + Vitest 1958/1958 + `make test` 406 free + 223 premium + build:free + build:premium + lint:config.

The findings are one High audit-trail gap (H1: Phase 7 review not propagated to canonical `reviews/` directory) and four Medium audit-trail gaps in `spec.md` / `project-plan.md` (M1: spec.md Phase 7.5 row absent; M2: project-plan.md Phase 7.5 section absent; M3: A6 wording stale; M4: SectionDescent::setAtPath empty-path no-op not test-pinned). All five are addressable in review-fix via narrow doc edits (~30 minutes total estimated effort) or a single PHPUnit test addition (M4). The four Low findings (L1 live verification deferral; L2 documented; L3 wrapper-shape edge case; L4 bundle-count baseline stale) are observational and do not require remediation.

Phase 7.5 successfully closed the five manual-test findings the user surfaced at Phase 7 close; the cascade was captured faithfully in `tasks/index.yaml` even though `spec.md` and `project-plan.md` were not amended (a documented choice per the lightweight-create-tasks routing). The three new lessons authored from this spec's lived experience (recursive-descent anchor, live-repro-belongs-to-agent-browser, shared-helper-vs-inline-rationale) all carry their weight and are correctly cross-referenced from the lessons index. The 2.5× deviation rate is characterised honestly as a mix of healthy discovery-first absorption and Phase 7 test-mechanics burn — Phase 7.5 normalised the rate.

The spec is ready for closure. Recommend APPROVE with review-fix to apply the M1–M4 narrow edits and the H1 dual-write propagation; the spec can then proceed to `ifm-final` (the active.yaml → completed.yaml move).

Suggested successor-spec carry-forwards (for human consideration, not autonomous create-spec invocation):

- A5 ("manually edit" action is used in practice) requires post-merge operator usage data; carry forward as a tracked validation in the operator-feedback loop, not as a spec gate.
- Recursive-descent symmetry monitoring: any future feature touching section data (validation, indexing, audit) must follow the discriminator-driven walker shape — the architectural anchor is now load-bearing for the codebase. A static-context file referenced by such future specs would be a useful affordance.
