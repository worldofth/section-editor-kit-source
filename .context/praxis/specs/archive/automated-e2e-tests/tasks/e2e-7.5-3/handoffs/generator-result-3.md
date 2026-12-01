# Generator Result — e2e-7.5-3 (Iteration 3): Production Bug Fix + Cosmetic Assertion Message Fix

## What was implemented

This iteration closes the two items surfaced by the evaluator in iteration 2:

**1. Production bug fix — `GlobalSectionsRepository::update()` no-op PATCH returns false**

`GlobalSectionsRepository::update()` called `return $rows_affected > 0` after `$wpdb->update()`. WordPress's `$wpdb` does not use `CLIENT_FOUND_ROWS`. When a PATCH arrives in the same wall-clock second as the POST that created the row, MySQL reports 0 rows affected (both `updated_at` and `section_data` resolve to identical bytes). `update()` returned false. The REST handler returned 404 `rest_global_section_not_found`. This misclassified a no-op update on a legitimately existing row as "not found".

Fix: after `$wpdb->update()` returns 0 rows affected, add a `SELECT 1 ... WHERE unique_id = %s` existence check. If the row exists, return true (no-op update is acceptable). Only return false if the row genuinely does not exist. If `$wpdb->update()` returns false (a database-level error), the existing `throw new \RuntimeException(...)` path is unchanged.

**2. Cosmetic fix — assertion message at line 627**

`expect(nonce, 'nonce must have been read in beforeAll')` → `expect(nonce, 'nonce must have been read in beforeEach')`. The hook was renamed in iteration 2; this message was documentation-only prose that retained the old name. The evaluator noted it as cosmetically inaccurate (not blocking). The instructions for iteration 3 flag it explicitly.

All deliverables from iterations 1 and 2 are intact and unchanged:
- `tests/e2e/fixtures/post-types/global.yaml` (new file — unchanged from iter 1)
- Chain 5.1 three-layer body in `tests/e2e/premium/kitchen-sink.spec.ts` (unchanged from iter 1/2 except the two edits above)

## Files changed

- `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` — Production bug fix in `update()`: replaced `return $rows_affected > 0` with a conditional SELECT EXISTS check when `$rows_affected === 0` so a no-op PATCH on an existing row returns true instead of false. The `$rows_affected === false` (database error) guard is unchanged.
- `tests/e2e/premium/kitchen-sink.spec.ts` — Cosmetic fix at line 627: `'nonce must have been read in beforeAll'` → `'nonce must have been read in beforeEach'` to match the hook name used in the code.

## Sweep Table

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/fixtures/post-types/global.yaml` | e2e-7.5-3 (this task) | author (iter 1) | Required by `getGlobalContentTypeConfig()` to register Globals admin pages and REST routes during fixture-mode runs |
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 5 block | e2e-7.5-3 (this task) | rewrite (iter 1) + fix (iter 2) + cosmetic fix (iter 3) | Replace placeholder scope-skip with real Chain 5.1 save round-trip body; fix beforeAll→beforeEach; fix assertion message |
| `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` `update()` | e2e-7.5-3 (iter 3 scope expansion) | bug fix | `$wpdb->update()` without `CLIENT_FOUND_ROWS` returns 0 on no-op PATCH; SELECT EXISTS check distinguishes "not found" from "no values changed" |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 5 block | e2e-7-1 | skip | Globals is premium-only by build-time gating; scope-skip is correct and untouched |
| Production `site/web/app/themes/sage/config/post-types/global.yaml` | n/a | skip | Out of scope; PHPUnit must continue reading this file unchanged |

## Cross-Source Schema Parity Audit

Per the prescribed `cross-source-schema-parity` lesson (weight 5):

| Source | `fields[0].handle` | `fields[0].type` | `fields[0].sections` |
|---|---|---|---|
| `site/web/app/themes/sage/config/post-types/global.yaml` (production) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| `tests/e2e/fixtures/post-types/global.yaml` (this task's deliverable) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

Parity check: `handle` and `type` are identical across sources. The `sections` list differs intentionally (production section handles vs fixture section handles). The `diff -u ... | rg "^[-+]\s+(handle|type)"` probe returns zero hits (`PARITY_OK_FOR_HANDLE_AND_TYPE`).

## Deviations

**Scope expansion — production plugin bug fix (pre_approved: true, budget_counted: false)**

The Chain 5.1 Layer 2b test correctly surfaced a real product bug in `GlobalSectionsRepository::update()`. Per the out-of-scope-validation lesson and the e2e-6-1 deviations 4–5 precedent: failing tests that surface real product bugs must be fixed in scope, not deferred. The fix is one method in one PHP file, semantically minimal, and does not alter any test body.

This deviation is classified `pre_approved: true` because the task's iteration-3 instructions explicitly direct the generator to apply this fix. `budget_counted: false` because the fix resolves a bug the regression-net itself found — it is the regression-net doing its job, not scope creep.

All other deviations carry forward unchanged from `generator-result-1.md` (REST route slug uses `wce/v1/global-sections` custom table API; UUID-string IDs, not WP post integer IDs; PATCH for updates, not re-POST). See iter-1 handoff lines 43–65 for detail.

## Coordination Notes

**REST route slug used**: `/wp-json/wce/v1/global-sections` (CREATE/LIST), `/wp-json/wce/v1/global-sections/{unique_id}` (GET/PATCH/DELETE). Confirmed at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `NAMESPACE = 'wce/v1'`. Full detail in `generator-result-1.md` lines 69–70.

**Globals admin pages registration**: Confirmed in iter-2 — `docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures wce_premium_php_cli wp eval 'echo class_exists("\\WCEPro\\AdminPages") ? "registered" : "missing";'` → `registered`. The actual class is `WCEPro\AdminPages` (not `WCE\Pro\Admin\GlobalsListPage` as the static context speculated).

**PHPUnit suite outcomes** (post-iter-3 run):
- Free suite: `OK (377 tests, 1278 assertions)` — Phase 7 baseline match
- Premium suite: `OK (166 tests, 612 assertions)` — Phase 7 baseline match
- Total: 543 = 377 + 166. No drift. Both suites green.

The production bug fix in `GlobalSectionsRepository::update()` does not affect the PHPUnit suite because the premium PHPUnit tests exercise this method against a real MySQL instance with a distinct row per test; row-affecting updates reliably return `$rows_affected > 0` in those cases. The no-op path (same data, same second) only arises in the e2e context where POST and PATCH arrive within the same wall-clock second.

**Downstream signal**: Chain 5.1 is now a working CMS-mode regression-net surface. After this iteration's fix, the full POST→GET→PATCH→GET chain exercises `GlobalSectionsRepository` end-to-end and correctly handles no-op updates. e2e-7.5-4 (Chain 4.3) covers the React-reconciliation surface; e2e-7.5-6 (audit re-run) inherits both.

**Note for e2e-7.5-6 (audit re-run)**: The `GlobalSectionsRepository::update()` fix means the pa-8.5-2 regression class is now catchable by Chain 5.1 Layer 2b. A future regression that re-introduces the `return $rows_affected > 0` pattern (or any equivalent that drops no-op updates) will produce a 404 on the PATCH and fail the test.

## Lessons Applied

**`fixture-isolation-for-round-trip-tests` (weight 5)**: Unchanged from iter 1. `uniqueId` uses `Date.now()` suffix; `afterAll` REST DELETE with `confirm=true`; `git diff tests/e2e/fixtures/` remains empty (the static fixture YAML was not mutated by dispatch). The production bug fix does not affect fixture isolation.

**`cross-source-schema-parity` (weight 5)**: Unchanged from iter 1. Parity audit table above; `diff -u ... | rg "^[-+]\s+(handle|type)"` returns zero hits.

**`data-layer-context-flow` (weight 5)**: The production bug fix directly validates this lesson. The PATCH→GET round-trip (Layer 2b) is the canonical surface where "context must flow through the data layer at every entry point" is tested. `GlobalSectionsRepository::update()` was not preserving the context when MySQL reported 0 rows affected — the SELECT EXISTS fix restores the correct contract: a no-op update on an existing row returns true, meaning the data is preserved. Layer 2b's POST→GET→PATCH→GET shape now correctly exercises the full load + save cycle and will catch any future regression in the update return-value contract.
