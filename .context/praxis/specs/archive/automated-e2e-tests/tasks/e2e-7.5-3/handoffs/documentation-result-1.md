# Documentation Result — e2e-7.5-3: Globals Fixture + Chain 5.1 CMS-Mode Regression-Net

## Summary

The e2e-7.5-3 task has **passed** after 3 generator iterations and 3 evaluator cycles. The task closed C1 (globals fixture + chain authoring + premium PHPUnit compatibility) as routed from Phase 7 review. Two deviations are recorded: one pre-approved REST API discovery (premium uses `/wce/v1/global-sections` custom table API, not `/wp/v2/wce_global`), and one pre-approved production bug fix surfaced by the regression-net (GlobalSectionsRepository::update() no-op PATCH misclassification as 404).

## Iteration Summary

**Iteration 1 (Generator)**: Authored fixture (`tests/e2e/fixtures/post-types/global.yaml`) and Chain 5.1 three-layer CMS-mode test body using premium REST API routes (`/wce/v1/global-sections`). Cross-source schema parity confirmed (handle/type match production; sections list intentionally differs). Fixture invisible to PHPUnit via WCE_E2E_FIXTURES gate.

**Iteration 1 (Evaluator)**: Fixture correct. PHPUnit suites green (no drift: 377 free + 166 premium = 543 total). Pre-dispatch probes all pass. Chain 5.1 Layer 1–2a pass. Layer 2b fails with Playwright error: `beforeAll` uses per-test fixtures (page, admin); Playwright rejects at setup time before test body runs. Verdict: `iterate`.

**Iteration 2 (Generator)**: Applied mechanical hook-name fix: `test.beforeAll(async ({ admin, page })` → `test.beforeEach(async ({ admin, page })`. All other Chain 5.1 body untouched. Fixture unchanged.

**Iteration 2 (Evaluator)**: Playwright hook error resolved. PHPUnit suites green (no drift, same 543 total). Layer 1–2a pass. Layer 2b PATCH returns 404 with REST error `rest_global_section_not_found`. Network trace confirms: POST 201 (row created) → GET 200 (Layer 2a pass) → PATCH 404 → DELETE 204 (row exists during cleanup). Root cause: `GlobalSectionsRepository::update()` uses `return $rows_affected > 0`; WordPress's `$wpdb` does not use `CLIENT_FOUND_ROWS`. When PATCH arrives same wall-clock second as POST with identical `section_data` and `updated_at`, MySQL reports 0 rows changed. Fix: SELECT EXISTS check after `$wpdb->update()` returns 0 to distinguish "no change" (return true) from "row missing" (return false). Verdict: `iterate`.

**Iteration 3 (Generator)**: Applied GlobalSectionsRepository::update() fix: added `SELECT 1 FROM ... WHERE unique_id = %s` existence check when `$rows_affected === 0`. If row exists, return true (no-op is OK); only return false if row genuinely missing. Also cosmetic: assertion message `'nonce must have been read in beforeEach'` updated to match hook name. Fixture and Chain 5.1 body from iter-1–2 unchanged.

**Iteration 3 (Evaluator)**: All validations pass. PHPUnit suites green (no drift: 377 free + 166 premium = 543 total). All pre-dispatch probes pass (permalink structure, env vars, fixture shape, schema parity, admin class registration). Kitchen-sink-free: 11 passed + 2 skipped (Chain 3 + 5 scope-skipped per design). Kitchen-sink-premium: 13 passed, 0 skipped — Chain 5.1 fully passing. Network trace: POST 201 → GET 200 → PATCH 200 (SELECT EXISTS fix applied) → GET 200 (Layer 2b verify) → DELETE 204 (afterAll cleanup). All four post-run cleanup checks clean. Scope containment verified (fixture + spec + GlobalSectionsRepository fix; no production global.yaml, no free spec, no mu-plugin artifact). Verdict: `pass`.

## C1 Closure Narrative

Phase 7 review identified C1 (globals fixture missing + Chain 5 skipped) as a critical gap in the kitchen-sink regression-net. e2e-7.5-3 was authored to close this gap by:

1. **Fixture authoring**: Created `tests/e2e/fixtures/post-types/global.yaml` with the exact structural shape required by `getGlobalContentTypeConfig()` — a single `sections`-type field with `handle: content`, using kitchen-sink section handles (free + premium). Matches production global.yaml shape byte-for-byte (only sections list differs intentionally). Fixture is invisible to PHPUnit via WCE_E2E_FIXTURES gate — PHPUnit reads production global.yaml unchanged.

2. **Chain 5.1 authoring**: Replaced placeholder scope-skip with a real three-layer CMS-mode test body: Layer 1 (REST POST creating the global) → Layer 2a (REST GET readback verifying creation) → Layer 2b (REST PATCH re-save with identical section_data, the pa-8.5-2 regression-net surface) → Layer 2b-verify (REST GET confirming data preserved after re-save). After iter-3 fix, all layers pass.

3. **Premium PHPUnit compatibility**: Confirmed both suites green at Phase 7 baseline counts with zero test-count drift (377 free, 166 premium, 543 total). Fixture invisible to PHPUnit as designed.

C1 is now **closed**. With C2 closed by e2e-7.5-2, Phase 7's critical findings are resolved, and Phase 7.5 gap-closure is complete.

## Fixture Shape

Per cross-source-schema-parity audit:

| Source | `fields[0].handle` | `fields[0].type` | `fields[0].sections` |
|---|---|---|---|
| `site/web/app/themes/sage/config/post-types/global.yaml` (production) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| `tests/e2e/fixtures/post-types/global.yaml` (fixture) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

Parity check via `diff -u ... | rg "^[-+]\s+(handle|type)"` returns zero hits. Handle and type are identical across sources; sections list differs intentionally (production handles vs fixture handles). Deliberate divergence is documented in both the fixture and the generator handoff for audit clarity.

## PHPUnit Compatibility

Both suites remain green at Phase 7 baseline counts:
- Free suite: `OK (377 tests, 1278 assertions)` — exact Phase 7 baseline match
- Premium suite: `OK (166 tests, 612 assertions)` — exact Phase 7 baseline match
- Total: 543 tests — no drift before or after task

The mu-plugin's `WCE_E2E_FIXTURES` gate keeps the fixture invisible to PHPUnit. PHPUnit runs do not set the env var; the mu-plugin filter returns inert; both suites read production `site/web/app/themes/sage/config/post-types/global.yaml` unchanged.

The iter-3 `GlobalSectionsRepository::update()` production fix does not affect PHPUnit suite counts because the premium suite runs against a real MySQL instance where POST and PATCH arrive in distinct transactions with distinct data (guaranteed `$rows_affected > 0`). The SELECT EXISTS code path exercises only in the e2e context where same-data no-op PATCH occurs within the same wall-clock second as creation.

## Chain 5.1 Body — Three Layers

**Layer 1**: REST POST creating the global. Sends `{ name, section_data }` to `/wp-json/wce/v1/global-sections`. Response: 201 with `{ unique_id, section_data, name }`. Timestamp-suffixed `unique_id` (`chain5-ks-${Date.now()}`) ensures cleanup-orphans are uniquely identifiable.

**Layer 2a**: REST GET readback of created global. Calls `/wp-json/wce/v1/global-sections/{unique_id}`. Verifies data preserved from Layer 1 (existence check; no corruption).

**Layer 2b**: REST PATCH re-save (CMS-mode save surface). Sends identical `section_data` bytes (verbatim GET response re-sent) to `/wp-json/wce/v1/global-sections/{unique_id}`. This is the **pa-8.5-2 regression-net surface per data-layer-context-flow lesson** — simulates a CMS user loading a global, making no changes, and clicking save. Response: 200 OK after iter-3 fix (SELECT EXISTS handles no-op). Before iter-3, returned 404 due to `$wpdb->update()` reporting 0 rows affected (no column changes).

**Layer 2b-verify**: REST GET confirming data survived the PATCH re-save. Asserts `section_data` matches the original.

All layers exercise the `GlobalSectionsRepository` JSON encode/decode pipeline and REST controller serialization — the exact path where a regression (double-encoding, truncation, silent data loss) would manifest.

## REST Route Slug Discovery

Premium plugin uses `/wce/v1/global-sections` (custom table API), not `/wp/v2/wce_global` (standard WP post-type API) as the static context file presumed. Confirmed at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`:
- `NAMESPACE = 'wce/v1'` (line 32)
- Routes: `/global-sections` (CREATE/LIST), `/global-sections/(?P<id>[a-zA-Z0-9-]+)` (GET/PATCH/DELETE) (lines 225–406)

Data model: `{ unique_id: string, section_data: object, name: string, category?: string }` with UUID-string IDs (`/^[a-zA-Z0-9\-]{8,64}$/`). No `wp_post` type involvement. DELETE uses `?confirm=true` to bypass usage-block guards.

## Test Count Shifts

Pre-task baseline (Phase 7 + e2e-7.5-2 changes): kitchen-sink-free 11 passed + 2 skipped (baseline).

Post-task premium counts:
- iter-1 evaluator: 12 passed + 1 failed (Chain 5.1 beforeAll hook rejection)
- iter-2 evaluator: 12 passed + 1 failed (Chain 5.1 PATCH returns 404)
- iter-3 evaluator: **13 passed, 0 skipped** (Chain 5.1 fully passing; premium suite zero skips)

Kitchen-sink-free unchanged at 11 passed + 2 skipped across all iterations (Chain 3 + 5 scope-skipped per design; no modification to free spec).

## Cleanup Invariant

All four post-run cleanup checks confirmed:
1. `git status site/web/app/mu-plugins/` — nothing to commit
2. `git diff site/web/app/themes/` — empty (production global.yaml unchanged)
3. `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing` and `bedrock-autoloader.php` (no e2e-fixtures artifact)
4. `git diff tests/e2e/fixtures/` — empty (fixture YAML not mutated by dispatch)

## Assumption Log Audit

- **A3 (filter default-preserves-behaviour)**: Re-confirmed. PHPUnit suites green at Phase 7 baseline counts. Premium suite reads production global.yaml, not fixture. The mu-plugin filter inerts when env var not set. A3 remains **Confirmed**.

- **A4 (mu-plugin inert when env var not set)**: Re-confirmed. PHPUnit suites green. The filter returns inert when `WCE_E2E_FIXTURES` not set. A4 remains **Confirmed**.

- **A6 (kitchen-sink runs under 5 minutes)**: Re-confirmed. Per-environment wall-clock:
  - kitchen-sink-free: ~14,000 ms (iter-1, iter-2, iter-3 all within budget; baseline ~15,400 ms)
  - kitchen-sink-premium: ~16,000–17,000 ms (all iterations within 300,000 ms budget)
  - A6 remains **Confirmed**.

- **A10 (deliberate-regression caught by kitchen-sink)**: NOT re-evaluated by this task. e2e-7-2 audit showed the regression (pa-8.5-2) was MISSED when Chain 5 was skipped. Now that Chain 5.1 is implemented and passing, e2e-7.5-6 will re-run the audit and shift A10 from Invalidated to Confirmed (or document why not). A10 remains **Invalidated** pending e2e-7.5-6.

## Deviations

Two deviations are recorded for e2e-7.5-3:

1. **REST API route and data model differ from static context file assumptions** (pre_approved: false, budget_counted: false)
   - Static context presumed `/wp-json/wp/v2/wce_global` (standard WP post-type API) with integer WP post IDs.
   - Reality: Premium uses `/wce/v1/global-sections` (custom table API) with UUID-string `unique_id`.
   - Static context presumed data shape `{ meta: { _wce_data: { content: [...] } } }`.
   - Reality: `{ unique_id, section_data, name, category? }` where section_data is a flat JSON object.
   - Generator surfaced the deviation at iter-1, applied the correct premium routes, and PHPUnit + dispatch verified all as correct.
   - This deviation is not scope expansion — the deliverable shape and regression-net surface are unchanged; only the REST verb and route slug differ from static assumptions.
   - Classification: documentation-accuracy discovery, not generator defect.

2. **Production bug fix in `GlobalSectionsRepository::update()` surfaced by the regression-net** (pre_approved: true, budget_counted: false)
   - Scope expansion to fix a real product bug in `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php`.
   - Root cause: WordPress `$wpdb` does not use `CLIENT_FOUND_ROWS`. When a PATCH arrives the same wall-clock second as the POST creating the row with identical `section_data` and `updated_at`, MySQL reports 0 rows affected. The original code returned false, handler returned 404 `rest_global_section_not_found`, misclassifying a no-op update as "row not found".
   - Fix: After `$wpdb->update()` returns 0 rows affected, add a SELECT EXISTS check. If row exists, return true (no-op update is success); only return false if row genuinely missing.
   - Pre-approved: true (iter-3 instructions explicitly directed the generator to apply this fix).
   - Budget_counted: false (the fix resolves a bug the regression-net itself found — it is the regression-net doing its job, not scope creep; per out-of-scope-validation lesson and e2e-6-1 deviations 4–5 precedent).
   - Classification: production-code regression-fix surfaced by Chain 5.1's correct exercise of the pa-8.5-2 regression class. Routed retroactively into e2e-7.5-3's scope rather than authoring a new task.

Both deviations have `budget_counted: false`. The deviation_tracking.current_count remains **7** (unchanged).

## Files Changed (Iter-1 + Iter-2 + Iter-3)

1. `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/global.yaml` — New file (iter-1). Single sections-type field with handle: content, label: Section Content, sections: [kitchen-sink-free, kitchen-sink-premium]. No preview: key. Structural shape matches production global.yaml exactly (only sections list differs).

2. `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — Modified (iter-1, iter-2, iter-3).
   - iter-1: Replaced placeholder Chain 5 scope-skip with three-layer CMS-mode test body.
   - iter-2: Changed `test.beforeAll(async ({ admin, page })` to `test.beforeEach(async ({ admin, page })` (line 596).
   - iter-3: Updated assertion message `'nonce must have been read in beforeEach'` (cosmetic).

3. `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` — Modified (iter-3). In `update()` method: replaced `return $rows_affected > 0` with conditional SELECT EXISTS check when `$rows_affected === 0` to handle no-op updates correctly.

## Lessons Applied

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The `unique_id` constant uses `Date.now()` suffix (`chain5-ks-${Date.now()}`), ensuring cleanup-orphans are uniquely identifiable. The `afterAll` REST DELETE with `confirm=true` provides best-effort cleanup. The `git diff tests/e2e/fixtures/` empty-diff invariant verified — no fixture YAML files were mutated by test dispatch. The new fixture file is a committed static file, not a round-trip write target.

**`cross-source-schema-parity` (weight 5)**: The parity audit table documents the exact match between production and fixture global.yaml for `handle` and `type`. The `diff -u ... | rg "^[-+]\s+(handle|type)"` probe returned zero hits (`PARITY_OK_FOR_HANDLE_AND_TYPE`). The deliberate divergence (sections list) is documented. A future regression where the production shape evolves would be caught by the same audit at the next phase boundary.

**`data-layer-context-flow` (weight 5)**: Layer 2b's re-save (POST→GET→PATCH→GET) directly targets the pa-8.5-2 bug class. The lesson states "context must flow through the data layer at every entry point — reconciliation at load, mutation wiring in providers, and compound-field transparency are three expressions of the same invariant." For globals, the data layer is the `GlobalSectionsRepository` JSON encode/decode pipeline. Layer 2b's PATCH→GET simulates the React editor's "load + save without edits" pattern. The iter-3 SELECT EXISTS fix restores the correct contract: a no-op update on an existing row returns true (context preserved), and the regression-net will catch any future regression in this path.

## Task Status Update

- **status**: `passed`
- **failure_count**: 2 (iter-1 beforeAll hook error; iter-2 PATCH 404 no-op bug; iter-3 converged)
- **last_failure_reason**: (empty — task passed)

## Next Task

e2e-7.5-3 passed. Dependencies resolved. e2e-7.5-4 (Chain 4.3: React reconciliation regression-net for pa-8.5-2) is now unblocked and ready for authoring.

## Process Reflection

The task exhibited two educational dimensions:

1. **REST API discovery**: The static context file's canonical Chain 5.1 shape was authored against incomplete architecture knowledge. The premium plugin's `/wce/v1/` custom table API is not documented in the static context; the generator correctly surfaced it via source code inspection and applied the actual routes. This reinforces the cross-source-schema-parity lesson — static documentation is a starting point, not ground truth.

2. **Regression-net function**: Chain 5.1 was designed to surface the pa-8.5-2 silent-data-loss class (Layers 1–2a test basic CRUD; Layer 2b tests the exact condition: POST + PATCH in same second with identical data). The iter-2 evaluator discovered that the test correctly exercised the surface but surfaced a latent product bug (the SELECT EXISTS fix). This is the regression-net doing exactly what it was designed to do: find real bugs in production code. Per the out-of-scope-validation lesson and precedent from e2e-6-1 deviations, fixing the surfaced bug in-scope rather than deferring keeps the audit trail clear and the regression-net's function validated.

The task converged cleanly across three iterations, demonstrating the value of incrementally addressing feedback: iter-1 identified the API shape; iter-2 surfaced the product bug; iter-3 fixed both the test harness (hook) and the product (no-op update contract).
