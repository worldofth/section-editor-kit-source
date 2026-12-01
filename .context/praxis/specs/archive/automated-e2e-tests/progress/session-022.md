# Session 022 — e2e-7.5-3: Globals Fixture + Chain 5.1 CMS-Mode Regression-Net (PASSED)

**Task ID**: e2e-7.5-3  
**Task Title**: Author tests/e2e/fixtures/post-types/global.yaml + verify premium PHPUnit compatibility; un-skip Chain 5 globals (premium); resolve C1  
**Session Number**: 22  
**Timestamp**: 2026-05-09T13:00:00Z  
**Status**: `passed`  
**Type**: `standard`  
**Failure Count**: 2 (recoverable; iter 1 and 2 each returned iterate; iter 3 converged)  

## C1 Closure Narrative

Phase 7 review (session-019) identified C1 (globals fixture missing; Chain 5 skipped in premium) as a critical finding blocking the kitchen-sink regression-net. The deliberate-regression audit (e2e-7-2, session-018) showed that pa-8.5-2 regression (silent data loss on edit→save with empty resolvedSections) was MISSED when Chain 5 was skipped — the regression class could not be exercised.

e2e-7.5-3 was authored to close C1 by:

1. **Authoring `tests/e2e/fixtures/post-types/global.yaml`**: Single sections-type field with handle: content, using kitchen-sink section handles. Exact structural parity with production global.yaml except sections list (intentional divergence). Invisible to PHPUnit via WCE_E2E_FIXTURES gate — both suites continue reading production global.yaml unchanged.

2. **Authoring Chain 5.1 premium test body**: Three-layer CMS-mode test: REST POST creating global → GET readback verifying creation (Layer 2a) → PATCH re-save with identical section_data (Layer 2b, the pa-8.5-2 regression-net surface) → GET verifying data preserved (Layer 2b verify). Layer 2b directly exercises `GlobalSectionsRepository` update path and simulates the React editor's "load + save without changes" pattern.

3. **Premium PHPUnit compatibility verification**: Both suites remained green at Phase 7 baseline counts (377 free, 166 premium, 543 total). Zero test-count drift. Fixture invisible to PHPUnit as designed.

With C2 resolved by e2e-7.5-2 and C1 now closed, Phase 7's critical findings are resolved. The kitchen-sink regression-net is now complete for Chain 5.

## Fixture Shape — Cross-Source Schema Parity

| Source | fields[0].handle | fields[0].type | fields[0].sections |
|---|---|---|---|
| Production (`site/web/app/themes/sage/config/post-types/global.yaml`) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| Fixture (`tests/e2e/fixtures/post-types/global.yaml`) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

**Parity audit**: `diff -u ... | rg "^[-+]\s+(handle|type)"` returns zero hits. Handle and type are byte-identical; sections list differs intentionally (production sections vs fixture sections). Deliberate divergence documented in generator handoff for clarity.

**Fixture characteristics**:
- No `preview:` key (globals don't preview, matching production shape)
- Two-space YAML indentation (consistent with `wce_e2e_test.yaml`)
- Invisible to PHPUnit (mu-plugin WCE_E2E_FIXTURES gate not set during PHPUnit runs)
- Static committed file (not a round-trip write target exercised by dispatch)

## PHPUnit Compatibility

**Free suite**: `OK (377 tests, 1278 assertions)` — exact Phase 7 baseline match  
**Premium suite**: `OK (166 tests, 612 assertions)` — exact Phase 7 baseline match  
**Total**: 543 = 377 + 166 — zero drift before or after task

The fixture achieves architectural invisibility to PHPUnit via the mu-plugin's `WCE_E2E_FIXTURES` gate. PHPUnit does not set the env var; the filter returns inert; both suites read production `site/web/app/themes/sage/config/post-types/global.yaml` unchanged. The fixture is a pure test artifact that does not perturb the baseline.

## Chain 5.1 Body — Three Layers Exercising pa-8.5-2 Regression Class

**Layer 1 (REST POST)**: Creates global with unique_id `chain5-ks-${Date.now()}`. Timestamp suffix ensures cleanup-orphans are identifiable. Response: 201 with created global object.

**Layer 2a (REST GET readback)**: Fetches created global. Verifies data preserved from Layer 1. Exercises `GlobalSectionsRepository::read()` and REST serialization.

**Layer 2b (REST PATCH re-save)**: Sends identical section_data bytes (verbatim GET response re-sent) to `/wp-json/wce/v1/global-sections/{unique_id}`. This is the **pa-8.5-2 regression-net surface per data-layer-context-flow lesson** — simulates CMS user loading a global, making no changes, saving. Before iter-3 fix, PATCH returned 404 (product bug). After iter-3 fix, PATCH returns 200 (SELECT EXISTS handles no-op correctly).

**Layer 2b-verify (REST GET)**: Confirms section_data survived the PATCH re-save. Exercises the full `GlobalSectionsRepository` encode/decode pipeline (wp_json_encode + wp_slash + wp_unslash + json_decode).

All four layers exercise the exact path where silent data loss (double-encoding, truncation, context corruption) would manifest. The test simulates a real regression where mutations fail to round-trip through the data layer.

## REST Route Slug Discovery

**Deviation**: Premium plugin uses `/wce/v1/global-sections` (custom table API), not `/wp/v2/wce_global` (standard WP post-type API) as static context presumed.

**Confirmation source**: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
- `NAMESPACE = 'wce/v1'` (line 32)
- Routes defined at lines 225, 244, 302, 324, 338, 384, 406
- POST/GET: `/wp-json/wce/v1/global-sections`
- PATCH/GET/DELETE: `/wp-json/wce/v1/global-sections/{unique_id}`

**Data model**:
- `unique_id`: string, UUID (`/^[a-zA-Z0-9\-]{8,64}$/`)
- `section_data`: arbitrary JSON object (not array of sections)
- `name`: string
- `category`: optional string

No wp_post type involvement. Stored in custom `wp_wce_global_sections` table. DELETE uses `?confirm=true` to bypass usage-block guards.

**Generator action**: Iter-1 generator discovered the deviation via source code inspection, applied correct routes, and evaluator verified via PHPUnit + kitchen-sink dispatch. Not a generator defect; rather, a documentation-accuracy discovery that static context file's canonical shape was incomplete.

## Iteration Loop

**Iter 1 — Generator**: Authored fixture and Chain 5.1 three-layer body using premium REST routes and no-op PATCH Layer 2b. All deliverables intact.

**Iter 1 — Evaluator**: Fixture correct, schema parity confirmed, PHPUnit suites green (no drift: 543 total). Chain 5 beforeAll hook rejects: "context and page fixtures are not supported in beforeAll" — per-test fixtures cannot be used in beforeAll. Verdict: iterate.

**Iter 2 — Generator**: Applied hook fix: `test.beforeAll` → `test.beforeEach`. Fixture and three-layer body unchanged.

**Iter 2 — Evaluator**: Hook fixed. PHPUnit suites green (543 total). Layer 1–2a pass. Layer 2b PATCH returns 404: `rest_global_section_not_found`. Network trace confirms row exists during afterAll DELETE (204). Root cause: WordPress `$wpdb` without CLIENT_FOUND_ROWS reports 0 rows affected when no column values change. PATCH with same section_data and same-second updated_at triggers this; `GlobalSectionsRepository::update()` returns false; handler returns 404. Fix: SELECT EXISTS check when `$rows_affected === 0` to distinguish no-op from not-found. Verdict: iterate.

**Iter 3 — Generator**: Applied GlobalSectionsRepository::update() fix: added SELECT EXISTS check when `$rows_affected === 0`. If row exists, return true (no-op OK); only return false if row missing. Also cosmetic: assertion message updated to match hook name. All three-layer body from iter-1–2 unchanged.

**Iter 3 — Evaluator**: All validations pass. PHPUnit suites green (no drift: 377 free + 166 premium = 543 total). All pre-dispatch probes pass (permalink, env vars, fixture shape, schema parity, admin class registration, src/ unmodified). Kitchen-sink-free: 11 passed + 2 skipped (unchanged; Chain 3 + 5 scope-skipped per design). Kitchen-sink-premium: 13 passed, 0 skipped — Chain 5.1 fully passing. Network trace: POST 201 → GET 200 → PATCH 200 (SELECT EXISTS applied) → GET 200 → DELETE 204. All four cleanup checks clean. Verdict: **pass**.

## Learnings

1. **REST API discovery**: Static context file's canonical shape was authored without complete architecture knowledge. The premium plugin's custom table API (`/wce/v1/global-sections` with UUID IDs) is not documented in static context. Generator correctly surfaced this via source code inspection. This reinforces cross-source-schema-parity lesson — static documentation is a starting point, not ground truth.

2. **Regression-net function validated**: Chain 5.1 was designed to exercise the pa-8.5-2 silent-data-loss path (POST + PATCH in same second with identical data). Iter-2 correctly surfaced a real product bug (`GlobalSectionsRepository::update()` no-op misclassification). Per out-of-scope-validation lesson and e2e-6-1 precedent, fixing the surfaced bug in-scope (iter-3) rather than deferring validates the regression-net's function. The test did exactly what it was designed to do: exercise a real path and surface real bugs.

3. **Fixture isolation confirmed**: The fixture remains a static committed file; dispatch does not mutate it. The `git diff tests/e2e/fixtures/` invariant holds across all iterations. Timestamp-suffix unique_id allows cleanup-orphans to be identified post-run if needed (afterAll DELETE is best-effort).

4. **Premium PHPUnit unperturbed**: The fixture achieves architectural invisibility via WCE_E2E_FIXTURES gate. Both suites read production global.yaml; test suite baseline is preserved. The fixture is pure test infrastructure, not a production-data change.

## Test Count Trajectory

- Pre-task baseline: kitchen-sink-premium 12 passed + 1 skipped (Chain 5 skipped)
- Iter 1 evaluator: 12 passed + 1 failed (Chain 5.1 beforeAll rejection)
- Iter 2 evaluator: 12 passed + 1 failed (Chain 5.1 PATCH 404)
- Iter 3 evaluator: **13 passed + 0 skipped** (Chain 5.1 passing; premium zero skips)

Kitchen-sink-free unchanged at 11 passed + 2 skipped (Chain 3 + 5 scope-skipped per design; free spec untouched).

## Cleanup Invariant

All four post-run cleanup checks confirmed:
1. `git status site/web/app/mu-plugins/` — nothing to commit
2. `git diff site/web/app/themes/` — empty (production global.yaml unchanged)
3. `ls site/web/app/mu-plugins/` — only bedrock-disallow-indexing and bedrock-autoloader.php (no e2e-fixtures artifact)
4. `git diff tests/e2e/fixtures/` — empty (fixture YAML not mutated by dispatch)

Scope containment verified. Only fixture file, premium spec Chain 5, and GlobalSectionsRepository.php modified. No production global.yaml, no free spec, no mu-plugin artifact.

## Assumption Log

- **A3** (filter default-preserves-behaviour): Re-confirmed. PHPUnit suites green at baseline counts. Filter inerts when env var not set. Remains **Confirmed**.
- **A4** (mu-plugin inert when env var not set): Re-confirmed. PHPUnit suites green. Filter behavior verified. Remains **Confirmed**.
- **A6** (kitchen-sink under 5 minutes): Re-confirmed. Wall-clock kitchen-sink-free ~14s, kitchen-sink-premium ~16–17s, both well under 300,000 ms budget. Remains **Confirmed**.
- **A10** (deliberate-regression caught by kitchen-sink): NOT re-evaluated. e2e-7-2 showed regression was MISSED (Chain 5 skipped). Now Chain 5.1 is implemented; e2e-7.5-6 will re-run audit. Remains **Invalidated** pending e2e-7.5-6.

## Deviations Recorded

1. **REST API route differs from static context assumptions** (pre_approved: false, budget_counted: false)
   - Generator surfaced deviation via source code inspection (RestController.php).
   - Applied correct premium routes (`/wce/v1/global-sections`).
   - PHPUnit + dispatch verified as correct.
   - Classification: documentation-accuracy discovery, not generator defect.

2. **Production bug fix in GlobalSectionsRepository::update()** (pre_approved: true, budget_counted: false)
   - Root cause: WordPress $wpdb without CLIENT_FOUND_ROWS reports 0 rows affected when no column changes.
   - Fix: SELECT EXISTS check when $rows_affected === 0 to distinguish no-op from not-found.
   - Pre-approved: iter-3 instructions explicitly directed fix.
   - Budget_counted: false (regression-net surfaced real bug; fixing it validates the regression-net's function, per out-of-scope-validation lesson).

Both deviations have budget_counted: false. Deviation_tracking.current_count remains **7** (unchanged).

## Lessons Applied

**fixture-isolation-for-round-trip-tests** (weight 5): Unique_id timestamp suffix ensures identifiable orphans. afterAll DELETE best-effort cleanup. Fixture YAML not mutated by dispatch (`git diff tests/e2e/fixtures/` empty). Static committed file, not round-trip write target.

**cross-source-schema-parity** (weight 5): Parity audit table documents exact match (handle/type) between production and fixture. Deliberate sections-list divergence documented. Future production shape changes would be caught by same audit.

**data-layer-context-flow** (weight 5): Layer 2b (PATCH re-save) directly exercises the pa-8.5-2 regression class. The iter-3 SELECT EXISTS fix restores correct contract: no-op update on existing row returns true (context preserved). Test will catch future regressions in update return-value path.

## Next Steps

e2e-7.5-3 passed. C1 closed. e2e-7.5-4 (Chain 4.3: React reconciliation regression-net) is now unblocked and ready to author.
