# Code Review: automated-e2e-tests — Phase 7.5: Chain-coverage gap closure + A10 validation

## Summary

Phase 7.5 was the chain-coverage gap closure phase that the Phase 7 review surfaced as a precondition before A10 (the spec's central thesis: "a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run") could be validated. Six tasks landed:

- **e2e-7.5-1** activated Sage on the free Docker site (closes H1 architectural gap; `app('view.finder')` now callable on free).
- **e2e-7.5-2** fixed the mu-plugin view-finder singleton binding via the Factory-level `app('view')->addLocation(...)` idiom (closes C2; un-skips Chain 4.2 Layer 3 on both environments). Two iterations: iter-1 applied a container-rebind that did not reach the Factory's owned finder; iter-2 applied the correct Factory-level fix.
- **e2e-7.5-3** authored `tests/e2e/fixtures/post-types/global.yaml` and Chain 5.1 premium body (REST POST→GET→PATCH→GET→DELETE round-trip on the custom-table `/wce/v1/global-sections/{unique_id}` routes). Three iterations; iter-3 fixed a real production bug in `GlobalSectionsRepository::update()` (closes C1).
- **e2e-7.5-4** authored Chain 4.3 (React reconciliation save round-trip) on both environments, with three context-correction deviations (REST meta drop → WP-CLI shell-out; envelope keyed by field handle `content`, not literal `sections`; form-submit via `form.submit()` not `#publish` click).
- **e2e-7.5-5** audited the `[SectionEditor] Container 0: Missing required elements` warning (M2); identified premium `AssetLoader` lacked the screen gate the free plugin already had; applied a small-fix screen gate. Post-fix dispatch shows zero occurrences.
- **e2e-7.5-6** re-ran the e2e-7-2 audit using the same surgical-Edit fallback for pa-8.5-2. **Verdict: MISSED (second consecutive).** Two new structural root causes surfaced: **C3** (Chain 4.3 fixture provides resolvable section handles → the regressed `else` branch in `reconcileFields` is structurally unreachable), and **C4** (the JS bundle is a pre-built untracked artifact never rebuilt by any test-lifecycle step → the surgical TypeScript Edit never reached the bundle the browser executes). Phase 7.6 was carved out and a Phase 7.6 task index entry already exists per the recent commit history.

The Phase 7 critical findings (C1, C2) and the H1, M2 findings are **closed cleanly**. The H2 finding (Chain 4.1 REST POST bypasses React reconciliation) is closed by Chain 4.3's authoring. **A10 remains Invalidated** — the spec's central thesis is unvalidated despite Phase 7.5's effort, because the audit re-run produced a second MISSED verdict on different (and previously-undocumented) structural grounds.

## Re-Review Status

Not applicable — this is the first review of Phase 7.5. No prior `phase-7.5-review.md` exists; no `progress/index.yaml` sessions of `type: review-fix` for Phase 7.5 exist.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/config/environments/development.php` | +1 line (`Config::define('WP_DEFAULT_THEME', 'sage')`) | PASS — minimal, additive, placed among other Config::define lines per file convention; preserves the e2e-6-1 deviation 5 `WP_DEBUG_DISPLAY` conditional unchanged. |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | modified (~12 lines, replacing `app('view.finder')->addLocation(...)` with `app('view')->addLocation(...)` plus comment block explaining the Factory-vs-finder distinction) | PASS — Factory-level addLocation is the structurally correct idiom; the comment documents the Illuminate ViewServiceProvider boot-time semantics so a future maintainer does not regress to the broken pattern. |
| `tests/e2e/fixtures/post-types/global.yaml` | new (+7 lines) | PASS — single sections-type field with kitchen-sink section handles; structural parity with production global.yaml on `handle:`, `type:`; sections list intentionally divergent (test fixtures vs production sections). Invisible to PHPUnit via WCE_E2E_FIXTURES gate. |
| `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` | +18/-1 lines (SELECT EXISTS check after `$wpdb->update` returns 0) | PASS — production-code regression fix surfaced by Chain 5.1 doing exactly what the regression-net is designed to do; same pattern as e2e-6-1 deviations 4–5 (failing tests that surface real product bugs are fixed in scope). The fix is correct: WP `$wpdb->update` does not use `CLIENT_FOUND_ROWS`, so a same-data UPDATE returns 0 rows affected; the SELECT EXISTS check distinguishes "no-op success" from "row missing". |
| `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` | +30 lines (screen gate at start of `enqueue()`) | PASS — mirrors free plugin's gate; explicit allow-list (`wce-config-edit`, `admin_page_wce-global-sections-edit`, `$screen->base === 'post'`); preserves wp_dequeue_* calls so free handles are still cleared on editor screens. The fix is a structural correction, not a silent guard. |
| `tests/e2e/free/kitchen-sink.spec.ts` | +234/-100 lines (Chain 4.2 Layer 3 un-skipped; stale comment block removed; Chain 4.3 added) | PASS — un-skip removes the dead `wce-preview-error` conditional; stale comment paragraph describing the no-Acorn architecture (no longer accurate post Sage activation) is removed cleanly per `refactors-replace` discipline; Chain 4.3 inserted between Chain 4 and Chain 5 with correct `test.describe.configure({ mode: 'serial' })` form. |
| `tests/e2e/premium/kitchen-sink.spec.ts` | +406/-50 lines (Chain 4.2 Layer 3 un-skipped; Chain 4.3 added; Chain 5.1 body authored) | PASS — three coordinated additions in one spec; placement preserves chain ordering; serial-chain discipline preserved; per-chain `afterAll` cleanup uses `?force=true` REST DELETE plus best-effort fallbacks. |
| `tests/e2e/shared/regression-test-evidence-rerun.md` | new (+298 lines) | PASS (with non-blocking documentation findings F1, F2 from the e2e-7.5-6 evaluator) — eight required sections present; MISSED verdict honestly recorded; C3 + C4 root causes documented; comparison to e2e-7-2 explicit; restoration verified clean. F1 (free baseline 1 vs 2 skipped count error) and F2 (C4 mechanism mis-attributed to globalSetup) are documentation-quality issues that do not invalidate the audit's primary deliverable, but should be corrected before this evidence is consumed by Phase 7.6 or Phase 9 reviewers. |
| `tests/e2e/shared/section-editor-warning-diagnosis.md` | new (+220 lines) | PASS — audit-shaped deliverable with full procedure, root-cause analysis, fix application, out-of-scope observations, and git-status confirmation. The deliverable preserves the diagnosis trail per `audit.md` deliverable-first ordering. |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | A10 row updated | PASS — Status correctly recorded as `Invalidated`, `Validated When` updated to `Phase 7.5 (e2e-7.5-6)`, Validation Method documents the C1+C2 closure status and C3+C4 identification, Outcome routes to Phase 7.6. The edit is consistent with the audit's MISSED verdict. |

Bookkeeping (out of code-review scope): `tasks/index.yaml` Phase 7.5 entries (+160 lines), six task folders (handoffs, manifests, prompts, static context files), six progress sessions (session-020 through session-025). All bookkeeping is structured and auditable.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean. |
| Lint | PASS | `eslint .` clean. |
| Test (Vitest) | PASS | 1777 passed across 112 test files, 21.00s. No regression vs Phase 7 baseline. |
| Build:free | PASS | `WCE_BUILD_PROFILE=build-profiles/free.yaml vite build` 2.64s. |
| Build:premium | PASS | `WCE_BUILD_PROFILE=build-profiles/premium.yaml vite build` 2.67s. |
| PHPUnit (make test) | PASS | Free: 377 tests / 1278 assertions. Premium: 166 tests / 612 assertions. Total 543 — exact Phase 7 baseline match (no drift). |
| Kitchen-sink free | PASS | 12 passed + 2 skipped (16.0s); matches Phase 7.5 expected baseline. Chain 3 + Chain 5 are scope-skipped on free per design. |
| Kitchen-sink premium | PASS | 14 passed + 0 skipped (18.7s); matches Phase 7.5 expected baseline. All chains active including Chain 4.2 Layer 3, Chain 4.3, Chain 5.1. |

`git status` post-validation: working tree clean. `test-results-phase-7.5-review*` directories cleaned up post-dispatch.

## What's Good

- **C1 + C2 closures are structurally complete and verified empirically.** The Phase 7 review's two Critical findings are closed by exactly the work the review's Recommendation prescribed: a `global.yaml` fixture authoring task (resolving C1), a mu-plugin singleton fix (resolving C2 premium-side), and a Sage activation on free (resolving the H1 architectural gap that blocked C2 free-side). The closure work is not just "the file exists" — both Chains 4.2 Layer 3 (free + premium) and Chain 5.1 (premium) are now active and pass on every dispatch.
- **The mu-plugin singleton fix is the structurally correct idiom, not a workaround.** Iter-1 applied `$container->instance('view.finder', $finder)` (a container rebind that was structurally plausible but did not reach the Factory's owned `$this->finder`); the evaluator's iter-1 root-cause analysis was precise; iter-2 applied `app('view')->addLocation(...)` which calls `Factory::addLocation()` directly, mutating the exact instance the Factory owns. The inline comment block in `wce-e2e-fixtures.php` documents the Illuminate ViewServiceProvider boot-time semantics that motivate the Factory-level approach — preventing future regressions to the broken pattern.
- **The GlobalSectionsRepository fix is a real production-bug closure.** Chain 5.1's Layer 2b (PATCH re-save with byte-identical data) hit a 404 because WP `$wpdb->update` without `CLIENT_FOUND_ROWS` reports 0 rows affected when no column values change. The fix adds a SELECT EXISTS check that distinguishes "no-op success" from "row missing". This is the regression-net function working as designed — and per `out-of-scope-validation` lesson and e2e-6-1 deviations 4–5 precedent, fixing the surfaced bug in scope (rather than skipping the assertion) preserves the test's ability to catch future regressions of the same class.
- **The AssetLoader screen gate is the canonical fix for the SectionEditor warning.** The fix mirrors the free plugin's existing gate, extends it for the premium global-sections edit screen, and preserves the wp_dequeue_* calls so free handles are still cleared on editor screens. The fix is structural; no `eslint-disable`, no `console.error`-suppression, no log-level downgrade, no runtime guard at the warn site. The `audit.md` deliverable-first ordering is honoured: the diagnosis is written before the fix, then the fix is documented in a "Fix Applied In This Task" section.
- **Cross-source schema parity is preserved across the three new fixture/route surfaces.** `global.yaml` matches production `global.yaml`'s `handle:`/`type:` shape exactly (sections-list intentionally divergent and documented). The premium plugin's `/wce/v1/global-sections/{unique_id}` routes (custom-table API, not the wp/v2/wce_global the static context briefing presumed) were correctly discovered by the iter-1 generator via source code inspection. Chain 4.3's seed-data envelope is keyed by field handle (`content`), not the literal `sections` string the static context assumed.
- **Cleanup invariant held across every Phase 7.5 dispatch.** Per evaluator handoffs and the audit re-run: `git status site/web/app/mu-plugins/` clean, `git diff site/web/app/themes/` empty, `ls site/web/app/mu-plugins/` shows only bedrock files (no leftover `wce-e2e-fixtures.php`), `git diff tests/e2e/fixtures/` empty. The `tests-never-commit` invariant is upheld.
- **Audit no-fix discipline preserved end-to-end in e2e-7.5-6.** The surgical Edit was applied and reverted via `git checkout --`; post-restore `git diff src/lib/sectionsDataLayer.ts` empty; re-run-after-restore both green. The original `tests/e2e/shared/regression-test-evidence.md` (Phase 7 record) is preserved byte-identical; the Phase 7.5 record is a sibling document, not a destructive update.
- **MISSED verdict integrity preserved despite Phase 7.5's investment.** The audit could have fabricated a catch chain to claim CAUGHT (the temptation is real after the team has spent five tasks on closure work); instead, the MISSED verdict is honestly recorded with two new precisely-scoped root causes and an explicit Phase 7.6 follow-up plan. This is the `acceptance-criteria` lesson applied at audit-task scale.
- **Wall-clock budget headroom preserved.** Free 16.0s, premium 18.7s — both at ~5–6% of the 300,000 ms per-environment ceiling, with ~16× headroom. Five additional active assertions across both environments (Chain 4.2 Layer 3 free + premium, Chain 4.3 free + premium, Chain 5.1 premium) added ~3s of wall-clock overhead per environment — well within budget for further chain authoring (Chain 4.4, Chain 5.2, Chain 5.3) before the chain-split heuristic triggers.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially within severity (C1, H1, M1, L1, etc.). All severities are equally actionable.

### Critical (C)

**C1 — A10 remains Invalidated; the spec's central thesis is unvalidated despite Phase 7.5's effort. Two new structural gaps (C3, C4) surfaced by the e2e-7.5-6 audit re-run.**

The spec's load-bearing acceptance criterion #10 reads: "A deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run during Phase 7's deliberate-regression sanity test." Phase 7's audit verdict was MISSED with structural root causes C1 (missing global.yaml fixture) and C2 (mu-plugin view-finder singleton bug). Phase 7.5 closed both — and the audit re-run still produces MISSED.

The two new root causes are scoped, documented, and routable:

- **C3 (chain-coverage)**: Chain 4.3's `wce_e2e_test.yaml` fixture declares `sections: [kitchen-sink-free, kitchen-sink-premium]`, and both section YAML files exist in `tests/e2e/fixtures/sections/`. At dispatch time, `resolveSections()` finds both handles and returns `length=2 > 0`. The `if` branch in `reconcileFields` is always taken; the `else` branch where the pa-8.5-2 regression lives is structurally unreachable. Chain 4.3 catches the happy-path reconciliation but not the null-config-path reconciliation. Phase 7.6 must author a Chain 4.4 with an unresolvable section handle to traverse the `else` branch.

- **C4 (audit procedure)**: The JS bundle in `site/web/app/plugins/*/dist/assets/` is a pre-built untracked artifact. The Playwright globalSetup does Docker checks, mu-plugin copy, env-var setup, and FPM-FPM force-recreate — but no `npm run build` step. The surgical Edit to `src/lib/sectionsDataLayer.ts` (a TypeScript file) never reaches the bundle the browser executes. Phase 7.6 must add an explicit rebuild step to the `playwright-deliberate-regression-audit.md` template between Step 2 (surgical Edit) and Step 3 (kitchen-sink dispatch) for any TypeScript-layer regression. (Note: the e2e-7.5-6 deliverable mis-states the C4 mechanism as "globalSetup pre-builds the bundle"; the actual mechanism is "no test-lifecycle step ever rebuilds the bundle." Both arrive at the same fix recommendation. See M1.)

This finding routes to Phase 7.6 (which has already been scoped and a task-index entry created per the e2e-7.5-6 commit message and the recent commit history). The finding does NOT route to a per-task `failed` status: the six Phase 7.5 implementation tasks all delivered their stated scope cleanly; the gap is in what the kitchen-sink as a whole can validate, not in any single task's deliverable.

The discriminator between BLOCK and REQUEST_CHANGES on this finding hinges on whether A10 Invalidated should default to BLOCK per the prompt's rubric. The Phase 7 review chose REQUEST_CHANGES on the same MISSED verdict because the gaps were precisely scoped and routable; the Phase 7.5 review applies the same reasoning. Both root causes are file-line specific (`src/lib/sectionsDataLayer.ts` else branch; `tests/e2e/shared/global-setup.ts` lifecycle), the Phase 7.6 plan is concrete (Chain 4.4 + audit procedure rebuild step), and the Phase 7.5 implementation work itself is sound. The recommendation lands at REQUEST_CHANGES — see Recommendation section.

If the human-decision step disagrees and treats A10 Invalidated as BLOCK-default per the prompt's rubric, the appropriate phase-level decision is to BLOCK Phase 7.5 closure pending Phase 7.6 completion, not to mark any individual Phase 7.5 task as failed.

### High (H)

**H1 — `tests/e2e/shared/regression-test-evidence-rerun.md` C4 mechanism is factually incorrect (per e2e-7.5-6 evaluator F2)**

The deliverable states: "Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`) BEFORE the kitchen-sink tests run." Reading `tests/e2e/shared/global-setup.ts` confirms this is wrong: globalSetup does Docker accessibility checks, mu-plugin copy-mount, env-var assignment, FPM force-recreate, and readiness wait. There is no `npm run build` step. The bundles in `dist/assets/` are pre-existing untracked artifacts (built by an out-of-band `npm run build:free` / `npm run build:premium` invocation prior to test execution); no test-lifecycle step rebuilds them.

The structural conclusion (the surgical TypeScript Edit is inert in the browser unless the bundle is rebuilt) is valid; the recommendation (add an explicit rebuild between Edit and dispatch) is correct. The error is in the causal description: the deliverable mis-attributes the mechanism, which will mislead a Phase 7.6 generator reading the deliverable to look for the build step in globalSetup that does not exist.

**Suggested fix**: Edit the deliverable's "Critical Observation — JS Bundle Pre-Built Before Regression Edit" section to correct the mechanism from "globalSetup pre-builds" to "no test-lifecycle step rebuilds — the bundle is a pre-existing untracked artifact." The same correction should land in the Phase 7.6 audit-procedure update so it doesn't repeat. Routes to Phase 7.5 review-fix (or Phase 7.6 documentation) as a documentation-accuracy correction. Severity High because the error sits in the load-bearing closure artefact for A10 validation.

**H2 — `tests/e2e/shared/regression-test-evidence-rerun.md` free baseline / restored-tree count internally inconsistent (per e2e-7.5-6 evaluator F1)**

The deliverable's Step 0 baseline and Step 4 re-run-after-restore claims both state "12 passed + 1 skipped" for kitchen-sink-free. The Step 3 regressed-tree dispatch correctly records "12 passed + 2 skipped". The evaluator's own re-verification (and this review's kitchen-sink-free dispatch: 12 passed + 2 skipped) confirms the stable baseline is **2 skipped** — both Chain 3 (live preview, premium-only `test.skip(true, ...)`) and Chain 5 (globals, premium-only `test.skip(true, ...)`) are permanent scope-skips on free.

The MISSED verdict is not affected (regressed and restored counts are comparable; same skips, no failures). But the discrepancy will mislead a Phase 7.6 generator's baseline assertion if it copy-pastes the Step 0 figures verbatim.

**Suggested fix**: Edit Step 0 and Step 4 of the deliverable to state "12 passed + 2 skipped" (matching the regressed-tree count and the evaluator's independent verification). Routes to Phase 7.5 review-fix as a documentation-accuracy correction. Severity High because the closure artefact's count-tables are load-bearing for downstream consumers.

### Medium (M)

**M1 — Phase 7.6 task entry exists but its scope must be authored before A10 can advance**

The recent commit history shows two e2e Phase 7.5 chore commits ("Phase 7.5 to address coverage gaps", "Insert Phase 7.5 task index for chain-coverage gap closure"). The e2e-7.5-6 audit deliverable + the spec.md A10 row both route the C3 + C4 closure to Phase 7.6. Per the e2e-7.5-6 documentation handoff and session-025, Phase 7.6 will "scope Chain 4.4 and audit-procedure revision." However, no Phase 7.6 task index entries exist yet in `tests/index.yaml` — the index ends at e2e-7.5-review with Phase 8 picking up at e2e-8-1 (lessons capture).

**Suggested fix**: Phase 7.5 review-fix should explicitly verify that Phase 7.6 task entries are created (likely e2e-7.6-1 for Chain 4.4 authoring, e2e-7.6-2 for audit-procedure update, e2e-7.6-3 for the audit re-run, and e2e-7.6-review for the rollup). The "closure deferred to Phase 8" anti-pattern (per the prompt's appendix) is being avoided — Phase 7.6 is a structured carve-out — but until task entries exist, the deferral is informal. Severity Medium because the deferral is structured per spec convention (Phase 7.5 itself was a similar carve-out from Phase 8 originally), but the scaffolding for Phase 7.6 has not yet been authored.

**M2 — Documentation handoffs for Phase 7.5 do not add A2 / A8 to the assumption log carry-forward set**

The Phase 7-review M4 + M5 findings recommended explicitly carrying A2 (`pwtrace` sufficiency) and A8 (scope-change-vs-regression heuristic) forward to Phase 9 in the assumption log. Phase 7.5 had multiple opportunities to exercise both (e.g., Phase 7.5-3's three iterations could have produced a trace.zip artefact for A2; the iter-3 production-bug fix's deviation classification could have exercised A8) — but neither assumption is updated, and neither is explicitly flagged in the Phase 7.5 sessions for Phase 9 audit.

**Suggested fix**: Phase 8 documentation pass should explicitly add a "Phase 9 carry-forward audit" subsection naming A2 + A8 + (now) A10's Phase 7.6 closure status as the three load-bearing carry-forwards. Severity Medium because the omission is not a Phase 7.5 defect (these assumptions are not Phase 7.5's primary focus), but the carry-forward visibility recommended by Phase 7-review M4/M5 has not yet been actioned and Phase 7.5 review is the next opportunity to flag it.

**M3 — `GlobalSectionsRepository::update()` SELECT EXISTS query lacks an index hint, but `unique_id` should be uniquely indexed**

The fix in commit 90769e89 adds a SELECT EXISTS query: `SELECT 1 FROM {$table} WHERE unique_id = %s`. This is correct, but the query's performance depends on `unique_id` being indexed. The premium plugin's table schema (in `wce_global_sections`) presumably has a UNIQUE constraint on `unique_id` (the column name implies it), but the fix does not verify or document this. Without a unique index, the SELECT scan grows linearly with the number of globals in the database.

**Suggested fix**: Phase 7.5 review-fix could verify the column is uniquely indexed (via `SHOW INDEX FROM wce_global_sections` in the docker exec); if not, the fix should be amended to add a comment noting the implicit dependency. Severity Medium because the fix is functionally correct but its performance characteristics are implicit. Likely a no-op finding (the column almost certainly has a UNIQUE index per the plugin's design — the route is `/wce/v1/global-sections/{unique_id}` which implies uniqueness as a contract), but worth verifying.

**M4 — Chain 4.3's WP-CLI shell-out via `execFileSync('docker', [...])` couples the spec to the local Docker container naming convention**

`tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4.3 use:

```typescript
execFileSync('docker', [
  'exec', '-w', '/var/www/html', 'wce_{env}_php_cli',
  'wp', '--allow-root', 'post', 'meta', 'update', postId, '_wce_data', JSON.stringify(seedData)
])
```

This is a correct local fix for the REST meta drop (per `_wce_data` registered with `show_in_rest=false`), but it hardcodes the container names `wce_free_php_cli` and `wce_premium_php_cli`. Any future container-rename refactor (e.g., a multi-tenant Docker setup) will silently break Chain 4.3 with a confusing "container not found" error.

**Suggested fix**: Phase 8 documentation should name this coupling explicitly, ideally extracting the container name into a shared `tests/e2e/shared/docker-config.ts` constant or reading from a `process.env.DOCKER_CLI_CONTAINER_*` env var. This is a Phase 8 candidate, not a Phase 7.5 review-fix candidate (the current shape works), but flagging here so it doesn't get lost. Severity Medium because the coupling is real but local and recoverable.

**M5 — Chain 4.3 Layer 2 readback uses DOM hidden-input read, not REST meta read; cross-environment correctness depends on MetaBox.php emitting the hidden input identically**

Chain 4.3 reads the persisted `_wce_data` via `page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value')` rather than REST GET (the REST path is closed by `'show_in_rest' => false`). This is the correct alternative — but it implicitly assumes `MetaBox.php:77` emits the hidden input on every post-edit screen for posts with `_wce_data`, on both environments. If a future refactor changes the hidden-input emission (e.g., conditional on `MetaBox::hasConfig()` returning true, or moving to a React-mounted hidden state), Chain 4.3 silently fails to read the value.

**Suggested fix**: Phase 8 documentation should note this coupling as a "cross-source schema parity" item — the hidden-input shape is a load-bearing contract for Chain 4.3. The MetaBox.php hidden-input emit site should be cross-referenced as a parity assertion in any future refactor. Severity Medium because the coupling is implicit but the contract is stable in the current codebase.

### Low (L)

**L1 — `wce-e2e-fixtures.php` comment block above `app('view')->addLocation(...)` is exemplary documentation, but bears the cost of duplicating Illuminate ViewServiceProvider semantics**

The comment block (~10 lines) explains why Factory-level `addLocation()` is used instead of container rebind. The explanation is correct and load-bearing — without it, a future maintainer reading the code might "simplify" back to `app('view.finder')->addLocation(...)`, regressing C2. The cost is that the explanation duplicates information already documented in the Illuminate / Acorn project documentation. Suggested follow-up: defer; the comment's correctness exceeds the cost of redundancy. Cosmetic.

**L2 — `regression-test-evidence-rerun.md` C3 finding's "Suggested follow-up" alternates between two approaches (unresolvable handle vs modify fixture's sections list) — picking one would simplify Phase 7.6 generator's task**

The C3 finding's Suggested follow-up reads: "Author a Chain 4.4 (or a variant of Chain 4.3) that uses an unresolvable section handle in the seed data... Alternatively: use the existing `kitchen-sink-premium` section handle but modify the `wce_e2e_test.yaml` fixture's sections list to reference only `kitchen-sink-free` ..." The Phase 7.6 generator needs to pick one approach; either is technically valid but they have different audit-trail implications (unresolvable handle is cleaner; fixture modification couples Chain 4.4's behaviour to Chain 4.3's fixture state). Suggested follow-up: Phase 7.5 review-fix (or Phase 7.6 task creation) should pick one approach and revise the deliverable's Suggested follow-up to name only that approach with the rationale. Cosmetic; documentation precision.

**L3 — Chain 4.3 wall-clock measurements vary across iterations (free 2.3–2.7s; premium 2.4–2.7s) — within budget but not measured against the 60s split heuristic baseline**

Chain 4.3 is the new chain authored by e2e-7.5-4. Per session-023 + the kitchen-sink dispatches, Chain 4.3.1 runs ~2.5s per environment. Well within the 60s split heuristic threshold. The measurement is informational; no split needed. Suggested follow-up: defer; Phase 8 documentation can capture wall-clock measurements as part of the lesson capture. Cosmetic.

**L4 — Audit deliverable structure: C4 placed in "Out-of-scope observations" then elevated to a non-standard "## Critical Observation" top-level section, rather than as a `### Critical — C4` finding within `## Findings` (per e2e-7.5-6 evaluator F3)**

The placement is inconsistent with the parent template's `## Findings` section structure; C3 is correctly placed but C4 is structurally orphaned. The information is present and discoverable for downstream consumers, but a Phase 7.6 generator reading the `## Findings` section alone would miss C4. Suggested fix: move C4 into `## Findings` as `### Critical — C4` with the same severity treatment as C3. Routes to Phase 7.5 review-fix or Phase 7.6 documentation. Cosmetic but structural.

### Process Observations

#### Common Friction Points

Aggregated from 13 process-reflection files across e2e-7.5-1 through e2e-7.5-6:

- **Static context briefing inaccuracies dominated iter-1 → iter-2 boundaries** (e2e-7.5-2, e2e-7.5-3, e2e-7.5-4 — three of six tasks). The pattern: static context file documents a canonical shape (REST routes, hook timings, JSON envelopes); generator iter-1 follows the shape; reality differs (Acorn factory vs container; custom-table API vs wp/v2; field-handle envelope vs literal `sections`); evaluator surfaces the discrepancy via empirical evidence; iter-2 (or iter-3) applies the correct shape. This pattern is healthy in that the iteration loop converges; but each iteration costs ~1 dispatch cycle. Per the e2e-7.5-2 generator's Suggestion: enriching static context with the canonical correct idiom (Option d for view.finder) would prevent the iter-1 cycle.
- **`docker exec ... wp eval` permission denials surfaced consistently** (e2e-7.5-1, e2e-7.5-2 generators). The permission system blocks generator-side `wp eval` calls (correctly — they're remote shell writes to a shared service). The fallback per `browser-crash-fallback-via-analysis` lesson is code-analysis evidence; the evaluator runs the authoritative probes with permissions. Recurring across phases (also hit in Phase 6); the workaround is well-documented but the friction recurs because each new generator agent needs to re-discover the permission boundary.
- **Bundle-not-rebuilt structural blind-spot** (e2e-7.5-6). The audit re-run did not consider the JS bundle lifecycle until the MISSED verdict's investigation reached the OPcache-not-applicable branch and the generator reasoned through "TypeScript compiles to JS at build time, not request time." The C4 finding emerged from this reasoning chain. The friction point is that the bundle-build step is implicit in the developer's mental model — the static context briefing did not name it as a precondition. Recurring across audits where the regression target is TypeScript.
- **Sweep-table reads at iteration boundaries** (e2e-7.5-2 iter-2). The iter-2 generator had to verify whether iter-1's spec edits survived (they did) before applying the iter-2 mu-plugin fix. Standard `git diff` resolves this; the friction is that the iter-2 prompt does not always make the resumption state explicit. The pattern is well-managed but the prompt template could explicitly direct iter-N+1 to read git status / git diff before any Edit.
- **Chain 4.3's three context-correction deviations in a single iteration** (e2e-7.5-4 — REST meta drop, envelope shape, form-submit mechanism). The pattern is that the static context briefing was authored from the canonical-WP-pattern perspective, but the `wce_e2e_test` post type's `_wce_data` field (registered with `show_in_rest => false`) and the post-meta envelope shape (keyed by field handle, not literal `sections`) and WP-core's `#publish` click behaviour all diverge from the canonical pattern. The generator's empirical adaptation was correct but cost ~1 hour of trace-zip extraction and DOM inspection.

#### Effective Patterns

- **Iter-N+1 generator reads evaluator-result-N+1 first** (e2e-7.5-2 iter-2, e2e-7.5-3 iter-3). The evaluator's iter-N root-cause analysis is the load-bearing input for the iter-N+1 generator; reading it first eliminates the "what was the actual problem?" rediscovery cycle. The pattern is consistent across all multi-iteration tasks.
- **Production-code regression fixes surfaced by the regression-net's Layer 2** (e2e-7.5-3, e2e-7.5-5). Both tasks surfaced real product bugs (`GlobalSectionsRepository::update()` no-op classification; `WCEPro\AssetLoader` missing screen gate) via the regression-net's Layer 2 readback. The `out-of-scope-validation` lesson's "fail the test rather than skip" discipline + the e2e-6-1 deviations 4–5 precedent ("failing tests that surface real product bugs are fixed in scope") jointly enabled both fixes to land in scope. This is the regression-net function working as designed.
- **Per-task `manifest.yaml` customisation tracking** (all six tasks). The Phase 7.5 task folders consistently include `manifest.yaml` files documenting template customisations with explicit `created_from` lineage and a `customisations:` array. This makes the template-evolution audit (Section 3) tractable.
- **Static context files paired with prompt body** (all six tasks). Per Phase 7's lesson, each Phase 7.5 task's generator prompt is a short focused dispatch instruction + a structured static context file (notes / findings / runbooks). The pattern reduces prompt bloat and makes the load-bearing context rereadable in iter-N+1.
- **Audit-deliverable-first ordering preserved in e2e-7.5-5** (the only audit-shaped Phase 7.5 task). The `[SectionEditor] Container 0` warning audit wrote the diagnosis (lines 0–135 of the deliverable) before applying the fix (lines 136–168). The deliverable preserves the diagnosis trail; the fix is documented in a "Fix Applied In This Task" section. The `audit.md` template's deliverable-first discipline is honoured.

#### Prompt Improvement Recommendations

Based on aggregated reflections:

1. **Add a "static context inaccuracy budget" note to multi-task phase prompts**: Phases that author multiple tasks with shared underlying APIs (Phase 7.5 = Acorn / WP REST / React data layer) should anticipate that the static context briefings may be authored from canonical-pattern presumption rather than per-codebase reality. The phase's prompt should normalise iter-1 → iter-2 cycles for static-context-correction as low-cost-of-iteration deviations rather than generator defects.
2. **Codify the "JS bundle is pre-built untracked artifact" precondition for TypeScript audits**: Add a precondition section to `playwright-deliberate-regression-audit.md` template explicitly stating that TypeScript-layer regressions require a build step between surgical Edit and dispatch (or the Edit must target the compiled bundle directly, not the source). This is the C4 closure.
3. **Add a "fixture trigger condition pre-flight" check to deliberate-regression audit templates**: Before dispatching against a regressed tree, verify (via `rg` on the fixture YAML) that the regressed code path is reachable under the current fixture configuration. This is the C3 closure — a two-line check that would have surfaced C3 before the ~18s suite dispatch produced the same MISSED verdict.
4. **Document the `docker exec ... wp eval` permission boundary in the generator template's "Tool friction" section**: The pattern recurs across phases; documenting it once at the template level (with the canonical fallback to code-analysis evidence) prevents per-agent rediscovery.
5. **Standardise iter-N+1 resumption prompt with mandatory `git status / git diff` read**: The pattern of "iter-2 verifies whether iter-1's edits survived" should be a mandatory first step in the iter-N+1 prompt template, not a generator-discretion check.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application during Phase 7.5, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**e2e-7.5-1 prescribed lessons**: `docker-runner-env-var-propagation-is-three-layers`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `docker-runner-env-var-propagation-is-three-layers` (weight 3) | Applied as informational audit (verified no-modification of docker-compose.yml + yz-custom-pool.conf) | `git diff HEAD -- docker/free-site/` empty post-task | Faithfully applied as a defensive verification. The lesson's negative-form audit (chain remains intact) is the right application for a non-mutative task. |

**e2e-7.5-2 prescribed lessons**: `browser-crash-fallback-via-analysis`, `fixture-isolation-for-round-trip-tests`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `browser-crash-fallback-via-analysis` (weight 4) | Applied during iter-1 when `docker exec wp eval` was blocked; fell back to code-analysis evidence | The iter-1 generator's structural reasoning (Acorn Factory holds $this->finder as constructor argument) was correct and grounded in Illuminate API documentation; iter-2 evaluator's runtime probe confirmed the structural reasoning empirically | Faithfully applied. Iter-1's fallback was the canonical lesson application; iter-2 evaluator's empirical probe (with permissions) closed the loop. |
| `fixture-isolation-for-round-trip-tests` (weight 5) | The mu-plugin fix landed inside the env-gate; spec un-skip changes do not modify fixture YAMLs | `git diff tests/e2e/fixtures/` empty across both iterations | Faithfully applied. The fix preserves the `WCE_E2E_FIXTURES=1` gate and the no-fixture-mutation invariant. |

**e2e-7.5-3 prescribed lessons**: `fixture-isolation-for-round-trip-tests`, `cross-source-schema-parity`, `data-layer-context-flow`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `fixture-isolation-for-round-trip-tests` (weight 5) | Timestamp-suffixed unique_id; afterAll best-effort REST DELETE; static fixture not mutated | `git diff tests/e2e/fixtures/` empty across all three iterations | Faithfully applied. The fixture global.yaml is a static committed file; round-trip writes go to the database via REST, not to disk. |
| `cross-source-schema-parity` (weight 5) | Parity audit table documents handle:/type: byte-identical match between production and fixture; sections-list intentional divergence documented | The deliverable's Cross-Source Schema Parity table is verifiable by `diff -u` between `site/web/app/themes/sage/config/post-types/global.yaml` and `tests/e2e/fixtures/post-types/global.yaml` | Faithfully applied. The parity discipline is the load-bearing constraint for the fixture authoring; the audit table is the canonical evidence. |
| `data-layer-context-flow` (weight 5) | Layer 2b (PATCH re-save) directly exercises the `GlobalSectionsRepository::update()` code path; iter-3 SELECT EXISTS fix restores correct contract | The new SELECT EXISTS check at `GlobalSectionsRepository.php:332-345` is the lesson's "context-preserving update return value" application | Faithfully applied. Chain 5.1 was designed to exercise the pa-8.5-2 silent-data-loss path on the CMS-mode REST API; iter-2 surfaced a real product bug that the regression-net is designed to surface; iter-3 fixed the bug in scope per `out-of-scope-validation`. |

**e2e-7.5-4 prescribed lessons**: `data-layer-context-flow`, `playwright-spec-multi-layer-assertion-shape`, `fixture-isolation-for-round-trip-tests`, `wp-apifetch-parse-false-rejects`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `data-layer-context-flow` (weight 5) | Chain 4.3 is a direct expression of this lesson's silent-data-loss surface; Layer 2 hidden-input readback verifies `currentValue` flows intact | The spec's `expect(sections).toHaveLength(1)` assertion at Chain 4.3 Layer 2 is the canonical regression-net for the pa-8.5-2 class | Applied as designed; however the e2e-7.5-6 audit re-run revealed C3 — Chain 4.3's fixture provides resolvable section handles, so the `else` branch where the regression actually lives is unreachable. The lesson's APPLICATION is correct (the chain's Layer 2 catches the regression IF the trigger condition is met); the trigger condition is the missing piece. The lesson is not invalidated by C3; the chain is. |
| `playwright-spec-multi-layer-assertion-shape` (weight 4 → recommended Phase 7-review increase to 4 already applied) | Layer 1 (UI submit + redirect + notice) + Layer 2 (hidden-input readback); Layer 3 deliberately omitted | Both spec files Chain 4.3.1 carry both layers | Faithfully applied. |
| `fixture-isolation-for-round-trip-tests` (weight 5) | Timestamp-suffixed sectionId; per-chain afterAll REST DELETE with `?force=true`; no fixture YAML mutated; seed via WP-CLI shell-out (in-memory JSON, not persisted to fixtures) | `git diff tests/e2e/fixtures/` empty post-task | Faithfully applied. The WP-CLI shell-out is the in-memory analogue of REST POST and preserves the fixture-isolation invariant. |
| `wp-apifetch-parse-false-rejects` (weight 2) | Applied via existing `postJson` helper for the post-creation REST POST; form submit and Layer 2 readback involve no REST calls | `postJson` helper present in both spec files (free lines 91-115, premium lines 105-129 from Phase 7) | Faithfully applied where applicable. |

**e2e-7.5-5 prescribed lessons**: `out-of-scope-validation`, `browser-crash-fallback-via-analysis`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `out-of-scope-validation` (weight 5) | Forbidden-resolution discipline maintained: no eslint-disable, no console.error suppression, no runtime guard, no log-level downgrade, no comment-only fix | The fix is structural (AssetLoader screen gate), not a silent guard at the warn site (`src/main.tsx` line 38) | Faithfully applied. The audit's resolution path was the upstream structural fix, exactly as the lesson directs. |
| `browser-crash-fallback-via-analysis` (weight 4) | Used during DOM inspection of the Sections list page; diagnosis grounded in code analysis (`src/admin/sections-list/main.tsx` portal creation pattern) plus browser evidence | The deliverable's Step 2 documents the DOM probe's input/output (`{"hasHiddenInput": false, ...}`) plus the code-analysis chain identifying `mountIslands()` as the portal creation site | Faithfully applied. |

**e2e-7.5-6 prescribed lessons**: `acceptance-criteria`, `fixture-isolation-for-round-trip-tests`, `browser-crash-fallback-via-analysis`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `acceptance-criteria` (weight 4) | Audit treated MISSED verdict as a rigorous negative result requiring root-cause analysis, not a failure; both C3 and C4 traced to specific structural causes | The deliverable's Findings + the spec.md A10 row both correctly recorded `Invalidated`; no fabricated catch chain; no glossing over the MISSED verdict | Faithfully applied — this is the lesson's canonical application at audit-task scale. The temptation to fabricate a CAUGHT verdict (after five preceding closure tasks) was resisted. |
| `fixture-isolation-for-round-trip-tests` (weight 5) | Surgical Edit isolated via Edit tool; reverted via `git checkout --`; post-restore diff verified empty; cleanup invariants checked; re-run-after-restore validated | `git status` clean post-audit; `git diff src/lib/sectionsDataLayer.ts` empty | Faithfully applied. The mid-flight working-tree mutation was reversed cleanly. |
| `browser-crash-fallback-via-analysis` (weight 4) | MISSED verdict investigated entirely via code analysis (fixture resolution logic, bundle lifecycle reasoning); no browser crash | The C3 finding emerged from cross-referencing `src/lib/sectionsDataLayer.ts` if/else logic with `wce_e2e_test.yaml` fixture's sections list; the C4 finding emerged from reasoning through the Playwright globalSetup lifecycle | Faithfully applied. The MISSED-verdict investigation pattern (ranked hypothesis enumeration, each with verification method) is the lesson's structured-investigation expression. |

**Implicit/discipline lessons across Phase 7.5 tasks** (per the prompt's mention): `out-of-scope-validation`, `cross-source-schema-parity`, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `playwright-spec-multi-layer-assertion-shape`, `premature-abstraction`.

All six honoured per evaluator and review-side verification:
- **out-of-scope-validation**: Two production bugs surfaced by Phase 7.5 chains were fixed in scope (e2e-7.5-3 GlobalSectionsRepository, e2e-7.5-5 AssetLoader); the fix discipline preserved.
- **cross-source-schema-parity**: global.yaml ↔ production global.yaml; Chain 5.1 routes ↔ WCEPro\RestController; Chain 4.3 envelope shape ↔ MetaBox.php hidden input. All three parity audits documented.
- **handoff-runtime-read**: Per session reflections, every multi-iteration task's iter-N+1 generator read the iter-N evaluator handoff at runtime.
- **test-failures-never-out-of-scope**: The Chain 5.1 PATCH 404, the AssetLoader screen gate, the REST meta drop in Chain 4.3 — all were treated as in-scope failures requiring real fixes, not as out-of-scope passthroughs.
- **playwright-spec-multi-layer-assertion-shape**: Layer 1 + Layer 2 discipline preserved on Chain 4.3 (both environments) and Chain 5.1 (premium). Layer 3 deliberately omitted on Chain 4.3 with rationale recorded.
- **premature-abstraction**: All Phase 7.5 chain authoring stayed inline (no POM extraction); rationale recorded in deviations.

### Suggested Actions

**New lesson — `regression-audit-bundle-lifecycle-precondition`** (recommended weight 4): When a deliberate-regression audit targets a TypeScript layer, the audit procedure must explicitly verify that the JS bundle is rebuilt between the surgical Edit and the kitchen-sink dispatch. Source-level Edits do NOT automatically reach the browser; the bundle is a pre-built untracked artifact. Without an explicit rebuild step, the audit's MISSED verdict may be a procedural artifact (regression never reached the browser) rather than a chain-coverage gap. The lesson's substrate is C4 from e2e-7.5-6's audit re-run. Deserves authoring at lesson-detail level for Phase 8 capture.

**New lesson — `regression-audit-fixture-trigger-condition-pre-flight`** (recommended weight 4): When a deliberate-regression audit targets a code path with a fixture-dependent trigger condition (e.g., `else` branch reached only when `resolvedSections.length === 0`), the audit procedure must verify (via `rg` on the fixture YAML) that the fixture configuration produces the trigger condition. A two-line check would prevent dispatching against a tree where the regressed code path is structurally unreachable. The lesson's substrate is C3 from e2e-7.5-6's audit re-run. Deserves authoring at lesson-detail level for Phase 8 capture.

**New lesson — `static-context-iter-1-correction-as-healthy-deviation`** (recommended weight 3): When a phase authors multiple tasks against shared underlying APIs (Acorn / WP REST / React data layer), the static context briefings authored from canonical-pattern presumption frequently diverge from per-codebase reality. Iter-1 → iter-2 cycles for static-context-correction are HEALTHY (the iteration loop converges) and should not be treated as generator defects or counted toward deviation budgets. The lesson normalises this pattern for future phase planning. Substrate: e2e-7.5-2, e2e-7.5-3, e2e-7.5-4 each had a context-correction deviation in iter-1.

**Weight increase — `out-of-scope-validation` (currently 5, no change recommended)**: Phase 7.5 reinforced this lesson at scale (two production-bug closures in scope). Already at maximum weight; no change.

**Weight increase — `data-layer-context-flow` (currently 5, no change recommended)**: Phase 7.5 reinforced this lesson at scale. Already at maximum weight (per Phase 7-review's recommended increase); no change.

**Weight increase — `acceptance-criteria` (currently 4 → recommended 5)**: Phase 7.5's e2e-7.5-6 audit re-run is the canonical application at audit-task scale (a MISSED verdict honestly recorded after five preceding closure tasks demonstrates the lesson's discipline working under maximum incentive to fabricate a CAUGHT result). The lesson is more important than current weight 4 reflects.

**Weight increase — `handoff-runtime-read` (currently 4, no change recommended)**: Phase 7.5 reinforced this lesson at scale (every multi-iteration task's iter-N+1 generator read the iter-N evaluator handoff). Already at appropriate weight.

**No deprecation candidates**: All currently-prescribed lessons remain active and applied.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality during Phase 7.5 and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**e2e-7.5-1 (Sage activation on free)**:

- **Prompt effectiveness**: High. The task-creation handoff documents two failure modes (E2E-conditional clobber; single-layer activation) with explicit guards in the prompt body and static context. Generator delivered clean; zero iterations.
- **Prompt issues**: Minor. The `docker exec wp eval` permission denial (env var dump) was anticipated and handled via static-file audit fallback. The task's `[browser]` validation slot is aspirational for a config-edit task; the actual verification is mostly `wp eval` probes (which the evaluator can run with permissions).
- **Template catalogue usage**: `generator/general.md` was the right choice — no specialised template fits a config-edit task. The static context file `sage-activation-notes.md` carried the load-bearing "do not clobber the e2e-6-1 conditional" directive prominently.
- **Validations accuracy**: `[browser]` was the only accurate slot; type-check / lint / test / build / php-test all correctly excluded.

**e2e-7.5-2 (mu-plugin singleton fix + Chain 4.2 Layer 3 un-skip)**:

- **Prompt effectiveness**: Medium-high. The prompt enumerated three fix candidates (Option a/b/c) with worked code shapes; iter-1 generator picked Option (a) (container rebind) which was structurally plausible but wrong. Iter-2 evaluator's root-cause analysis was precise; iter-2 generator applied the correct Factory-level fix. The two-iteration cycle was healthy (predictable + bounded), but Option (d) — `app('view')->addLocation(...)` — would have been the right canonical recommendation up-front.
- **Prompt issues**: The static context file's Fix Candidates section did not include the Factory-level Option (d). Per the iter-2 process reflection: "Adding it as Option (d) — or replacing Option (a) with the correct idiom — would prevent a wasted iteration cycle."
- **Template catalogue usage**: `generator/mu-plugin.md` (file-shape backbone) + `generator/coordinated-fix.md` (multi-file scope discipline) was sound. The combination is documented in the manifest customisations.
- **Validations accuracy**: `[browser]` was correct.

**e2e-7.5-3 (global.yaml fixture + Chain 5.1 + GlobalSectionsRepository fix)**:

- **Prompt effectiveness**: Medium. The prompt correctly enumerated five failure modes with guards. Iter-1 surfaced two unanticipated realities (REST routes are custom-table, not wp/v2; `test.beforeAll` rejects per-test fixtures); iter-2 surfaced a real product bug (GlobalSectionsRepository no-op classification); iter-3 fixed the production bug in scope. The three-iteration cycle was healthy (each iteration empirically resolved the previous iter's blocker and uncovered a deeper layer), but the static context file's "Required REST routes" section was authored from canonical-WP-pattern presumption rather than from inspecting WCEPro\RestController.
- **Prompt issues**: Static context file inaccuracy on REST routes (caught by iter-1's source code inspection); `test.beforeAll` vs `test.beforeEach` not anticipated. Both are documentation-accuracy issues; the prompt's discipline framing was sound.
- **Template catalogue usage**: `generator/playwright-spec-multi-layer.md` (Chain 5.1 body) + `generator/general.md` (YAML fixture authoring). The combination is documented in the manifest customisations. The `playwright-kitchen-sink.md` template was correctly NOT selected (this task adds one chain body, not a full kitchen-sink scenario).
- **Validations accuracy**: `[php-test, browser]` was correct. The `php-test` check was load-bearing (premium PHPUnit suite must continue reading production global.yaml) and validated cleanly across all three iterations.

**e2e-7.5-4 (Chain 4.3 React reconciliation regression-net)**:

- **Prompt effectiveness**: Medium-high. The prompt correctly enumerated five failure modes and used `generator/playwright-kitchen-sink.md` as backbone. Iter-1 surfaced three context-correction deviations (REST meta drop, envelope shape, form-submit) all empirically fixed in the same iteration. The opus model assignment was load-bearing (the conceptual reasoning required to discriminate Chain 4.3 React-mode from Chain 5.1 CMS-mode and Chain 4.1 REST-mode is non-trivial).
- **Prompt issues**: The static context file's "Canonical Chain 4.3 body" section was authored from canonical-WP-pattern presumption; the three context corrections (WP-CLI shell-out, field-handle envelope, form.submit() over #publish click) were not anticipated. The static context is now corrected per the deliverable; future tasks targeting `_wce_data` post-meta should reference Chain 4.3's discoveries.
- **Template catalogue usage**: `generator/playwright-kitchen-sink.md` was the right primary choice. The kitchen-sink template's serial-chain discipline, chain-split heuristic, and per-chain afterAll cleanup pattern all applied verbatim.
- **Validations accuracy**: `[type-check, lint, test, build, browser]` (full suite) was correct — the new TypeScript code requires full mechanical sweep.

**e2e-7.5-5 (SectionEditor warning audit + AssetLoader fix)**:

- **Prompt effectiveness**: High. The audit-shaped task with explicit small-fix opt-in delivered a clean diagnosis + bounded fix in one iteration. The forbidden-resolution list (no eslint-disable, no console.error suppression, etc.) was applied strictly. The deliverable-first ordering preserved the diagnosis trail.
- **Prompt issues**: One minor (per evaluator F1): the deliverable's pseudocode for the screen gate inverted the null-screen guard direction relative to the actual code. Documentation-accuracy only; the actual code is correct.
- **Template catalogue usage**: `generator/audit.md` + small-fix exception was sound. The static context file `m2-finding-and-investigation-runbook.md` is the canonical audit-procedure pattern.
- **Validations accuracy**: `[type-check, lint, test, browser]` was correct. PHP-test correctly excluded (the AssetLoader fix is bounded to a render-path file unlikely to require full PHPUnit re-run; premium PHPUnit suite was already validated by e2e-7.5-3).

**e2e-7.5-6 (audit re-run)**:

- **Prompt effectiveness**: Medium. The prompt correctly used `generator/playwright-deliberate-regression-audit.md` and adapted e2e-7-2's audit-procedure with three substitutions (mandate pa-8.5-2; mandate surgical Edit; flip catch expectation to CAUGHT-required). The post-review-fix MISSED-verdict inline summary with four ranked hypotheses was load-bearing — when the audit hit MISSED, the generator had a structured starting point.
- **Prompt issues**: The audit-procedure template (and the static context file) did NOT name C4 (bundle pre-built before Edit) as a precondition. The C4 finding emerged from the generator's reasoning chain; future audits would benefit from the precondition being explicit. Also: the audit-procedure's "Step 0 — Sanity baseline" section did not include a fixture-trigger-condition pre-flight check (would have surfaced C3 at zero cost before the suite dispatch).
- **Template catalogue usage**: `generator/playwright-deliberate-regression-audit.md` was the right choice (apples-to-apples comparison with e2e-7-2). The template's eight-section deliverable structure was honoured (with the L4 finding's structural inconsistency on C4 placement).
- **Validations accuracy**: `[type-check, lint, browser]` was correct. The test/build/php-test exclusions were correctly justified (no production code survives in the diff post-restore).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-7.5-1 | standard-pipeline.yaml | 4 customisations | Generator: `general.md` + `sage-activation-notes.md` static context. Evaluator: stripped Phase 1 (no code changes); six-probe runtime verification protocol + admin smoke test. Documentation: `documentation/standard.md`. |
| e2e-7.5-2 | standard-pipeline.yaml | 4 customisations | Generator: combined `mu-plugin.md` (file-shape) + `coordinated-fix.md` (multi-file scope) + `c2-finding-and-singleton-bug.md` static context. Evaluator: Playwright-Dispatch Variant kitchen-sink flavour + spl_object_hash probe. Documentation: deviation-variant fallback. |
| e2e-7.5-3 | standard-pipeline.yaml | 4 customisations | Generator: combined `playwright-spec-multi-layer.md` (Chain 5.1 body) + `general.md` (YAML fixture) + `c1-finding-and-globals-fixture-shape.md` static context. Evaluator: Phase 1 php-test + Phase 2 Playwright-Dispatch Variant. Documentation: deviation-variant fallback. |
| e2e-7.5-4 | standard-pipeline.yaml | 4 customisations | Generator: `playwright-kitchen-sink.md` + `chain-4.3-react-reconciliation.md` static context. Evaluator: full Phase 1 (all five mechanical channels) + Phase 2 Playwright-Dispatch Variant. Documentation: deviation-variant fallback. |
| e2e-7.5-5 | standard-pipeline.yaml | 4 customisations | Generator: `audit.md` + small-fix exception + `m2-finding-and-investigation-runbook.md` static context. Evaluator: `evaluator/prompt-markdown-only.md` + Phase 1 conditional + Phase 2 kitchen-sink-premium dispatch + Phase 3 silent-guard audit. Documentation: deviation-variant fallback. |
| e2e-7.5-6 | standard-pipeline.yaml | 4 customisations | Generator: `playwright-deliberate-regression-audit.md` + `audit-procedure.md` static context (adapted from e2e-7-2 with three substitutions). Evaluator: narrowed Phase 1 (only type-check + lint) + Phase 2 verdict-confirmation + Phase 3 deliverable structural review. Documentation: deviation-variant fallback. |
| e2e-7.5-review | review-pipeline.yaml | 3 customisations | Review prompt adds Phase-7.5-Specific Analyses appendix AFTER Section 3, BEFORE Recommendation, per the parent template's appendix layering rule. Three-section spine preserved verbatim. Human-decision and review-fix prompts adapted minimally; documentation prompt uses `documentation/review.md` standard variant. |

### Pattern Observations

**Customisation candidates** (templates that needed customisation in 2+ tasks):

- **`playwright-deliberate-regression-audit.md` needs C3 + C4 preconditions**: e2e-7.5-6's audit re-run surfaced both C3 (fixture trigger condition pre-flight) and C4 (bundle rebuild between Edit and dispatch) as missing preconditions. The template needs a "Preconditions for TypeScript-layer audits" section explicitly enumerating both. The Phase 7-review's recommended new template (`playwright-deliberate-regression-audit.md`) is now in active use; this is the second-iteration evolution.

- **`playwright-spec-multi-layer.md` (and its kitchen-sink variant) needs a "static context iter-1 correction" framing**: e2e-7.5-2, e2e-7.5-3, e2e-7.5-4 all surfaced static-context inaccuracies in iter-1. The template should normalise this as a healthy iteration pattern rather than a generator defect.

- **`generator/audit.md`'s small-fix exception is well-defined post Phase 7.5**: e2e-7.5-5's small-fix path delivered a clean bounded fix in one iteration; the post-review-fix budget definition (≤ 5 distinct files modified per `git status` count) eliminated the prior ambiguity. No further customisation needed.

**Context removal candidates** (context files unused by generators): None. All Phase 7.5 static context files were used heavily; the documentation reflections cite them as friction-reducing.

**Optional step candidates** (pipeline steps skipped in 2+ tasks): None. All four pipeline steps (generator, evaluator, documentation, [review]) ran in every task.

**Handoff format candidates** (handoff formats causing downstream problems): None. The downstream documentation and review steps parsed Phase 7.5 handoffs cleanly.

### Specific Recommendations

**Modification — `generator/playwright-deliberate-regression-audit.md` Add Preconditions section** (priority high): Add a "Preconditions for TypeScript-layer audits" section enumerating: (1) the JS bundle is a pre-built untracked artifact; no test-lifecycle step rebuilds it; the audit must `npm run build:free && npm run build:premium` between surgical Edit and kitchen-sink dispatch; (2) the chain's seed data must use a section handle that reaches the regressed code path under the current fixture configuration — verify via `rg` on the relevant fixture YAML before dispatch. Evidence: e2e-7.5-6's C3 + C4 root causes; both were unanticipated in the e2e-7-2 audit-procedure that this template inherited. The template update is the canonical Phase 7.6 closure for the audit-procedure side of the C3 + C4 gap.

**Modification — `generator/playwright-spec-multi-layer.md` Add static-context-iter-1-correction framing** (priority medium): Add a "Static Context Iteration Discipline" subsection acknowledging that static context briefings are authored from canonical-pattern presumption and may diverge from per-codebase reality; iter-1 → iter-2 cycles for context corrections are healthy and should not be treated as generator defects or counted toward deviation budgets. Evidence: e2e-7.5-2, e2e-7.5-3, e2e-7.5-4 all surfaced static-context inaccuracies in iter-1 (Acorn factory binding, REST routes, JSON envelope shape).

**Modification — `generator/mu-plugin.md` Add Acorn idioms cheatsheet** (priority medium): Add a "Common Acorn idioms" subsection with the canonical patterns: `app('view')->addLocation(...)` for Factory-level path mutation (NOT `app('view.finder')->addLocation(...)` which doesn't reach the Factory's owned finder); `function_exists('app')` guard for WP-CLI compatibility; `getenv()` (not `$_ENV`) for FPM-reliable env var reads. Evidence: e2e-7.5-2's iter-1 → iter-2 cycle on the Factory-vs-finder distinction; the lesson would have prevented the iteration.

**Modification — `evaluator/prompt.md` Phase 2 (Browser Testing) block — add fixture trigger condition pre-flight** (priority medium): The Playwright-Dispatch Variant should include a pre-dispatch check that the chain's seed data triggers the assertion's expected code path. For deliberate-regression audits, this is load-bearing (per C3 from e2e-7.5-6); for general kitchen-sink dispatches, it is a low-cost safety net.

**Modification — Phase 7.5 task creation prompt template — add "expected static-context inaccuracies" subsection** (priority low): Phase 7.5's task creation handoffs (especially e2e-7.5-2, -3, -4) cited specific anticipated failure modes (e.g., "REST route slug ambiguity"). Promoting this pattern to a template-level section would help future task creators systematically anticipate static-context divergences. Evidence: three of six Phase 7.5 tasks had explicit "concerns and risks" entries naming static-context inaccuracies that did materialise in iter-1.

**No template deprecation candidates**: All Phase 7.5-active templates remain in use.

---

## Phase 7.5-Specific Analyses

This appendix layers Phase-specific verifications on top of the three-section spine. The spine's Section 1 / 2 / 3 above are the structural backbone; this appendix carries the analyses unique to Phase 7.5's scope.

### Chain-Coverage Closure Verification

Trace each Phase 7 review finding to its Phase 7.5 closure task. For each, confirm the closure landed and was verified empirically.

| Phase 7 Finding | Severity | Closure Task | Closure Status | Evidence |
|-----------------|----------|--------------|----------------|----------|
| C1 (Chain 5 globals skip on both environments — missing global.yaml premium; premium-only architectural on free) | Critical | e2e-7.5-3 | **Closed** | `tests/e2e/fixtures/post-types/global.yaml` authored (parity with production global.yaml on handle:/type:); Chain 5.1 premium body active in `tests/e2e/premium/kitchen-sink.spec.ts:834`; kitchen-sink-premium 14 passed (vs Phase 7's 11 passed + 2 skipped — net +3 passes); GlobalSectionsRepository::update() no-op classification bug fixed in scope; PHPUnit baseline preserved (377 + 166 = 543, no drift). Free Chain 5 stays scope-skipped per design (premium-only feature). |
| C2 (Chain 4.2 Layer 3 fragments-render skip on both environments — singleton bug premium; no-Acorn free) | Critical | e2e-7.5-1 + e2e-7.5-2 | **Closed** | e2e-7.5-1: Sage activated on free Docker site (`Config::define('WP_DEFAULT_THEME', 'sage')` + runtime activation); `wp eval 'function_exists("app")'` returns `callable`; `wp eval 'app("view.finder")'` resolves cleanly. e2e-7.5-2: Factory-level `app('view')->addLocation(...)` fix in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (replacing the broken `app('view.finder')->addLocation(...)` factory-binding pattern); Chain 4.2 Layer 3 active in both spec files; both kitchen-sink runs include Chain 4.2 passing (free 4.2 at line 357 with 52ms; premium 4.2 at line 489 with 64ms). |
| H1 (Free-site no-Acorn architectural gap) | High | e2e-7.5-1 | **Closed** | Same evidence as C2 free-side: Sage runtime activation + durable WP_DEFAULT_THEME config persistence; `wp theme list --status=active --field=name` returns `sage`; admin smoke test loaded with WCE Free branding confirming Sage active; E2E-conditional WP_DEBUG_DISPLAY block from e2e-6-1 preserved unchanged. |
| H2 (Chain 4.1 REST POST bypasses React reconciliation) | High | e2e-7.5-4 | **Closed** | Chain 4.3 authored on both environments (free + premium kitchen-sink specs); Chain 4.3.1 exercises React reconciliation save round-trip via wp-admin post-edit screen; Layer 1 (UI submit + redirect + notice) + Layer 2 (hidden-input readback `expect(sections).toHaveLength(1)` + `toMatchObject(sectionValues)`); both environments pass at 2.4s wall-clock per chain. The H2 chain-coverage gap (no chain in the kitchen-sink exercises React reconciliation with existing data) is closed by Chain 4.3's authoring. (Note: the e2e-7.5-6 audit re-run subsequently surfaced C3 — Chain 4.3 covers happy-path reconciliation, not null-config-path; this is a *new* gap, not an H2 unclosure.) |
| M2 (SectionEditor warning recurrence) | Medium | e2e-7.5-5 | **Closed** | Audit deliverable `tests/e2e/shared/section-editor-warning-diagnosis.md` with full procedure + root-cause analysis (premium AssetLoader missing screen gate that free plugin already had); small-fix screen gate added to `WCEPro\AssetLoader::enqueue()` (mirrors free plugin's gate, extends for global-sections edit page); post-fix kitchen-sink-premium dispatch shows zero `[SectionEditor] Container 0: Missing required elements` occurrences (confirmed by e2e-7.5-6's regression-test-evidence-rerun.md Out-of-scope observation: "premium kitchen-sink runs produced zero occurrences of this warning during both the regressed dispatch and the restored-tree dispatch"). |

**No closure was incomplete; no closure introduced new gaps to the Phase 7 finding set.** All five Phase 7 findings (C1, C2, H1, H2, M2) are closed cleanly. The "closure deferred to Phase 8 without a structured task entry" anti-pattern (per the prompt's appendix) is avoided — all five closures landed in Phase 7.5 with empirical verification.

The C3 + C4 root causes from e2e-7.5-6 are NEW Phase 7.5 findings, not unclosure of Phase 7 findings. They route to Phase 7.6 (which has been informally scoped per session-025; formal task entries are pending — see M1 in Section 1).

### A10 Validation Outcome

The spec's load-bearing acceptance criterion: "a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run." Phase 7's audit verdict was MISSED; Phase 7.5's audit re-run (e2e-7.5-6) is the validation.

**Cited from `tests/e2e/shared/regression-test-evidence-rerun.md`**:

- **Catch verdict**: **MISSED** (second consecutive). Kitchen-sink-free 12 passed + 2 skipped (16,129 ms); kitchen-sink-premium 14 passed + 0 skipped (18,546 ms). Neither environment failed.
- **Catch chain + environment**: NONE / NONE.
- **Failing assertion text**: NONE — no chain failed against the regressed tree.
- **Time-to-catch**: N/A — regression was NOT caught.
- **Restoration verified clean**: Yes — `git diff src/lib/sectionsDataLayer.ts` empty post `git checkout -- src/lib/sectionsDataLayer.ts`; `git status` clean (excluding deliverable).
- **Re-run-after-restore verdict**: PASS on both environments (free 12 passed + 1 skipped per the deliverable, actually 12 passed + 2 skipped per evaluator F1 + this review's independent verification; premium 14 passed).

**Cited from `spec.md`**:

- **Current A10 Status**: `Invalidated` — consistent with MISSED verdict.
- **Validated When**: `Phase 7.5 (e2e-7.5-6)`.
- **Validation Method**: Documents the re-run findings — Phase 7.5 closure work fully in place at dispatch time, regression applied via surgical Edit, kitchen-sink dispatched with no failures, root-cause analysis (C3 fixture trigger condition + implicitly C4 via the spec.md text not naming C4 explicitly but referencing the structural unreachability), restoration clean, re-run-after-restore both green.
- **Outcome consistency**: The spec.md row's Outcome correctly records `Invalidated (second audit, MISSED)` and explicitly names C3 as the new structural gap requiring Phase 7.6. The C4 mechanism error from the deliverable is also reflected in the spec.md row (the row does not mention C4, but the deliverable does — see H1 below). The spec.md edit is consistent with the audit's MISSED verdict.

**No mismatch between deliverable verdict and spec.md edit — both consistently record MISSED → Invalidated.** No fabricated catch chain (per `acceptance-criteria` lesson at audit-task scale). 

The MISSED verdict is documented as a **Critical finding (C1 in Section 1)** routing to Phase 7.6 follow-up, per the prompt's rubric: "For MISSED: this is a Critical finding requiring BLOCK or REQUEST_CHANGES with a Phase 7.6 follow-up plan." The Phase 7.6 plan is concrete (Chain 4.4 + audit-procedure update for bundle rebuild) and informally scoped via session-025 + the e2e-7.5-6 commit message; formal task index entries are pending (M1).

### Cross-Task Coordination Audit

Each Phase 7.5 task carries dependency assumptions from its Coordination notes section. Verify each:

| Task | Dependency Assumption | Verified by | Status |
|------|----------------------|-------------|--------|
| e2e-7.5-2 | Sage active on free; `app('view.finder')` callable | Coordination note from e2e-7.5-1 (`function_exists('app')` verified callable; `wp eval 'app("view.finder")'` resolves) + Step 0 of e2e-7.5-2's prompt | **OK** — verified by e2e-7.5-1's Probe 2 + 3; e2e-7.5-2 iter-1 + iter-2 dispatches both confirmed Acorn callable on free. |
| e2e-7.5-3 | View-finder is singleton on premium (Factory-level addLocation persists) | Coordination note from e2e-7.5-2 (post-fix singleton probe identical hashes both environments) + post-fix Factory-level path count probe | **OK** — verified by e2e-7.5-2 evaluator iter-2 dispatch's spl_object_hash probes (identical hashes on both environments) + Factory-level path count baseline + dispatch confirmed Chain 4.2 Layer 3 passing both environments. |
| e2e-7.5-4 | Chain 5.1 premium body authored; PHPUnit suites green | Coordination note from e2e-7.5-3 (PHPUnit 543 total preserved; Chain 5.1 13 passed + 0 skipped premium) + post-task kitchen-sink dispatch | **OK** — verified by e2e-7.5-3 iter-3 evaluator's `make test` (377 free + 166 premium = 543, no drift) + kitchen-sink-premium dispatch (Chain 5.1 passing). e2e-7.5-4 dispatched cleanly against this baseline. |
| e2e-7.5-5 | Chain 4.3 in place on both environments | Coordination note from e2e-7.5-4 (Chain 4.3 active in both spec files; +1 test per environment) + dispatch console-output capture | **OK** — verified by e2e-7.5-4 evaluator dispatch (12 passed + 2 skipped free; 14 passed premium). e2e-7.5-5's dispatch confirmed zero `[SectionEditor] Container 0` occurrences post-fix. |
| e2e-7.5-6 | All Phase 7.5 chains in place; baseline kitchen-sink green | Coordination notes across e2e-7.5-1 through e2e-7.5-5 + Step 0 baseline | **OK** — verified by e2e-7.5-6 Step 0 baseline (free 12 passed + 1 skipped per deliverable, actually 12 passed + 2 skipped per F1; premium 14 passed). All Phase 7.5 closure work in place at dispatch time per the deliverable's "Phase 7.5 closure work in place" header field. |

**All five coordination assumptions verified OK.** No dependency assumption failed; no Medium-or-higher finding surfaces from this audit.

### Kitchen-Sink Growth Analysis

Compare the kitchen-sink's pre-Phase-7.5 baseline (Phase 7 close) to the post-Phase-7.5 state:

| Metric | Phase 7 baseline | Phase 7.5 post-close | Delta |
|--------|------------------|----------------------|-------|
| kitchen-sink-free passed | 10 | 12 | +2 |
| kitchen-sink-free skipped | 3 (Chain 3, Chain 4.2 Layer 3, Chain 5) | 2 (Chain 3, Chain 5) | −1 |
| kitchen-sink-premium passed | 11 | 14 | +3 |
| kitchen-sink-premium skipped | 2 (Chain 4.2 Layer 3, Chain 5) | 0 | −2 |
| kitchen-sink-free wall-clock (ms) | ~15,356 | 16,008 (this review's dispatch) | +652 (~+4%) |
| kitchen-sink-premium wall-clock (ms) | ~15,412 | 18,672 (this review's dispatch) | +3,260 (~+21%) |
| Per-environment budget headroom (×) | 19.5 | 18.7 (free) / 16.1 (premium) | reduced ~1× |

**Notes**:

- **Free passed delta of +2** = Chain 4.2 Layer 3 (now active) + Chain 4.3 (newly authored). Chain 5 stays scope-skipped on free per design (premium-only feature).
- **Premium passed delta of +3** = Chain 4.2 Layer 3 (now active) + Chain 4.3 (newly authored) + Chain 5.1 (newly authored).
- **Wall-clock growth is expected and within budget**: free +4% (one new Chain 4.3 plus Chain 4.2 Layer 3 unblock); premium +21% (Chain 4.2 Layer 3 unblock + Chain 4.3 new + Chain 5.1 new — three additions). Both environments remain at 5–6% utilisation of the 300,000 ms per-environment ceiling, with ~16–19× headroom.
- **No wall-clock approach to budget ceiling** — the 80% utilisation threshold (240,000 ms) is not approached. Both environments have substantial headroom for further chain authoring.
- **No significant unexplained wall-clock regression** — premium's +21% growth is fully attributed to three new active assertions (one previously-skipped, two newly-authored). No flakiness; e2e-7.5-6's audit reports wall-clock consistency across the three runs (baseline, regressed, restored): free 15.5–16.1s, premium 17.9–18.5s.

**No findings from this analysis.** The kitchen-sink growth is healthy and within budget.

---

## Recommendation: REQUEST_CHANGES

**Rationale**:

The Phase 7.5 deliverables are sound at the implementation level. All six implementation tasks delivered their stated scope cleanly:

- e2e-7.5-1 (Sage activation) — zero iterations, all eight verification probes passed first attempt.
- e2e-7.5-2 (mu-plugin singleton fix) — two iterations (healthy: iter-1 surfaced a structurally plausible but wrong fix; iter-2 applied the correct Factory-level idiom); C2 closed.
- e2e-7.5-3 (global.yaml + Chain 5.1 + GlobalSectionsRepository fix) — three iterations (healthy: iter-1 surfaced REST route reality; iter-2 surfaced Playwright fixture-scope; iter-3 surfaced + fixed a real production bug); C1 closed.
- e2e-7.5-4 (Chain 4.3) — one iteration with three context-correction deviations (all empirically resolved); H2 closed.
- e2e-7.5-5 (SectionEditor warning audit + AssetLoader fix) — one iteration with small-fix opt-in; M2 closed.
- e2e-7.5-6 (audit re-run) — one iteration; MISSED verdict honestly recorded with C3 + C4 root causes documented.

All five Phase 7 findings (C1, C2, H1, H2, M2) are CLOSED cleanly. Validation results green across all eight channels (type-check, lint, Vitest 1777 passed, build:free, build:premium, PHPUnit 543 total no drift, kitchen-sink-free 12+2, kitchen-sink-premium 14+0). Cross-task coordination assumptions all verified OK. Kitchen-sink growth healthy (+5 active assertions across both environments; wall-clock growth +4–21% per environment, well within the 16–19× headroom). Cleanup invariant held end-to-end.

**However, A10 remains Invalidated.** The audit re-run produced a second consecutive MISSED verdict on different (and previously-undocumented) structural grounds. C3 (Chain 4.3's fixture provides resolvable section handles → regressed `else` branch unreachable) and C4 (JS bundle is pre-built untracked artifact → surgical TypeScript Edit never reaches the bundle the browser executes) are precisely scoped, file-line specific, and routable to Phase 7.6.

The discriminator between REQUEST_CHANGES and BLOCK on A10 Invalidated:

- **BLOCK** if the kitchen-sink fundamentally cannot catch the regression class it was designed for, OR if Phase 7 Critical findings regressed during Phase 7.5 work.
- **REQUEST_CHANGES** if A10 Invalidation is structurally precise, scoped, and routable; if Phase 7 Critical findings are closed cleanly; if the Phase 7.5 implementation work itself is sound.

The Phase 7 review faced the same MISSED verdict and chose REQUEST_CHANGES with the same reasoning. The Phase 7.5 review applies the same reasoning: the gaps are scoped, the closure plan is concrete (Chain 4.4 + audit-procedure update), Phase 7 Critical findings are closed (verified by Chain 4.2 Layer 3 active, Chain 5.1 active), and the Phase 7.5 implementation work is sound. The recommendation lands at REQUEST_CHANGES.

**Phase 7.6 carve-out** is the canonical handling pattern (Phase 7.5 itself was a similar carve-out from Phase 8 originally). The pattern is sound — the spec's central thesis is being validated empirically rather than asserted, and each iteration of the audit surfaces deeper structural insights. Phase 7.6 must:

1. Author Chain 4.4 with an unresolvable section handle (closes C3).
2. Update `playwright-deliberate-regression-audit.md` template to require bundle rebuild between Edit and dispatch (closes C4).
3. Re-run the audit with both fixes in place; expected verdict: CAUGHT.

If Phase 7.6's audit re-run produces CAUGHT, A10 advances to Confirmed and the spec's central thesis is validated. If it produces MISSED a third time, the spec's testing strategy needs deeper architectural review — but Phase 7.5's pattern of "each iteration surfaces deeper structural insight" suggests the convergence is approaching.

**Specific actions for review-fix**:

1. **Critical (C1 routing)**: Author formal Phase 7.6 task index entries (e2e-7.6-1 Chain 4.4 authoring; e2e-7.6-2 audit-procedure update; e2e-7.6-3 audit re-run; e2e-7.6-review). Per M1, the carve-out is informally scoped via session-025 + e2e-7.5-6 commit message but lacks formal task entries. The "closure deferred to Phase 8" anti-pattern is being avoided — but until task entries exist, the deferral is informal.

2. **High (H1 + H2 documentation accuracy)**: H1 — Edit `tests/e2e/shared/regression-test-evidence-rerun.md`'s "Critical Observation — JS Bundle Pre-Built Before Regression Edit" section to correct the C4 mechanism description from "globalSetup pre-builds the bundle" to "no test-lifecycle step rebuilds the bundle — bundle is a pre-existing untracked artifact." H2 — Edit the deliverable's Step 0 baseline and Step 4 re-run-after-restore claims to record "12 passed + 2 skipped" for kitchen-sink-free (matching the regressed-tree count and this review's independent verification).

3. **Medium (M1-M5)**: M1 — Author Phase 7.6 task entries (most material). M2 — Add Phase 9 carry-forward audit subsection naming A2 + A8 + A10's Phase 7.6 closure status. M3 — Verify wce_global_sections.unique_id has UNIQUE index (likely no-op finding). M4 — Document Chain 4.3's Docker container name coupling for Phase 8 cleanup. M5 — Document Chain 4.3's MetaBox.php hidden-input contract as cross-source-schema-parity item for Phase 8.

4. **Low (L1-L4)**: Defer L1 (mu-plugin comment) — correctness exceeds redundancy cost. Defer L2 (C3 follow-up alternates) — pick approach at Phase 7.6 task creation. Defer L3 (Chain 4.3 wall-clock measurements) — Phase 8 documentation can capture. L4 — Move C4 finding from "Critical Observation" top-level section into `## Findings` as `### Critical — C4` for structural consistency (Phase 7.5 review-fix or Phase 7.6 documentation).

5. **Section 2 — Lessons**: Author three new lesson-detail files (`regression-audit-bundle-lifecycle-precondition`, `regression-audit-fixture-trigger-condition-pre-flight`, `static-context-iter-1-correction-as-healthy-deviation`) in Phase 8. Increase `acceptance-criteria` weight from 4 → 5.

6. **Section 3 — Templates**: Add Preconditions section to `playwright-deliberate-regression-audit.md` (high priority, closes C4 procedurally). Add static-context-iter-1-correction framing to `playwright-spec-multi-layer.md` and its kitchen-sink variant (medium priority). Add Acorn idioms cheatsheet to `mu-plugin.md` (medium priority). Add fixture trigger condition pre-flight to `evaluator/prompt.md` Phase 2 (medium priority). All template updates are Phase 8 candidates.

7. **Process improvements** (cross-task): Codify the static-context-iter-1-correction pattern as a healthy deviation class. Add bundle-lifecycle and fixture-trigger-condition preconditions to deliberate-regression audit templates. Document the `docker exec wp eval` permission boundary at the generator-template level. Standardise iter-N+1 resumption with mandatory `git status / git diff` read.
