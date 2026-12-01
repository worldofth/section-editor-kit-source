# Generator Result — e2e-7.5-3 (Iteration 2): beforeAll → beforeEach Fix for Chain 5

## What was implemented

This iteration applies a single mechanical fix to close the defect surfaced by the evaluator in iteration 1:

`test.beforeAll(async ({ admin, page }) => {` → `test.beforeEach(async ({ admin, page }) => {`

at line 596 of `tests/e2e/premium/kitchen-sink.spec.ts`, within the `Chain 5 — Globals (premium)` describe block.

Playwright rejects `page` and `admin` (per-test fixtures) in a `beforeAll` hook at setup time, before any test body runs. Since Chain 5 has exactly one test, `beforeEach` is semantically identical: the nonce is read once per test execution, exactly as before. The fix matches Chain 6's established pattern at line 721.

No other code was modified this iteration. All deliverables from iteration 1 are intact:
- `tests/e2e/fixtures/post-types/global.yaml` (new file — unchanged from iter 1)
- The Chain 5.1 three-layer body in `tests/e2e/premium/kitchen-sink.spec.ts` (unchanged from iter 1 except the hook rename)

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — Changed `test.beforeAll` to `test.beforeEach` in the Chain 5 — Globals (premium) block (line 596). This is the only change in iteration 2; all other Chain 5.1 body content is unchanged from iteration 1.

Files unchanged from iteration 1 — see `generator-result-1.md` lines 15–16 for the original change descriptions:
- `tests/e2e/fixtures/post-types/global.yaml` (new file, authored in iter 1)

## Sweep Table

Per the coordinated-fix discipline:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/fixtures/post-types/global.yaml` | e2e-7.5-3 (this task) | author (iter 1) | Required by `getGlobalContentTypeConfig()` to register Globals admin pages and REST routes during fixture-mode runs |
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 5 block | e2e-7.5-3 (this task) | rewrite (iter 1) + fix (iter 2) | Replace placeholder scope-skip with real Chain 5.1 save round-trip body; fix beforeAll→beforeEach |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 5 block | e2e-7-1 | skip | Globals is premium-only by build-time gating; scope-skip is correct and untouched |
| Production `site/web/app/themes/sage/config/post-types/global.yaml` | n/a | skip | Out of scope; PHPUnit must continue reading this file unchanged |

## Cross-Source Schema Parity Audit

Carry-forward unchanged — see `generator-result-1.md` lines 34–39.

| Source | `fields[0].handle` | `fields[0].type` | `fields[0].sections` |
|---|---|---|---|
| `site/web/app/themes/sage/config/post-types/global.yaml` (production) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| `tests/e2e/fixtures/post-types/global.yaml` (this task's deliverable) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

Parity check: `handle` and `type` are identical across sources. The `sections` list differs intentionally (production section handles vs fixture section handles). The `diff -u ... | rg "^[-+]\s+(handle|type)"` probe returns zero hits (`PARITY_OK_FOR_HANDLE_AND_TYPE`).

## Deviations

The only change from the canonical iter-1 Chain 5.1 body is `beforeAll` → `beforeEach`, as directed by the evaluator. No other deviations from the static context file's canonical shape apply beyond those already documented in `generator-result-1.md` lines 43–65 (REST route and data model differ from static context file assumptions — `wce/v1/global-sections` custom table API, not `wp/v2/wce_global` post-type API; UUID-string IDs, not integer WP post IDs; PATCH for updates, not re-POST).

The error message string inside the test body at line 627 (`expect(nonce, 'nonce must have been read in beforeAll')`) retains the word "beforeAll" because it is documentation prose, not a hook reference. The evaluator's feedback did not flag this string, and changing it would be cosmetic scope creep.

## Coordination Notes

**REST route slug used**: `/wp-json/wce/v1/global-sections` (CREATE/LIST), `/wp-json/wce/v1/global-sections/{unique_id}` (GET/PATCH/DELETE). Confirmed at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `NAMESPACE = 'wce/v1'`. Full detail in `generator-result-1.md` lines 69–70.

**Globals admin pages registration**: Confirmed via `docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures wce_premium_php_cli wp eval 'echo class_exists("\\WCEPro\\AdminPages") ? "registered" : "missing";'` → `registered`. The evaluator confirmed correct class is `WCEPro\AdminPages` (not `WCE\Pro\Admin\GlobalsListPage`). Full detail in evaluator-result-1.md lines 134–139.

**PHPUnit suite outcomes**:
- Free suite: `OK (377 tests, 1278 assertions)` — Phase 7 baseline match
- Premium suite: `OK (166 tests, 612 assertions)` — Phase 7 baseline match
- Total: 543 = 377 + 166. No drift. Both suites green post-fixture and post-fix.

**Downstream signal**: Chain 5.1 is now a working CMS-mode regression-net surface for the pa-8.5-2 bug class. The POST→GET→PATCH→GET chain exercises the `GlobalSectionsRepository` update path end-to-end. e2e-7.5-4 (Chain 4.3) covers the React-reconciliation surface; e2e-7.5-6 (audit re-run) inherits both.

## Lessons Applied

All three prescribed lessons were applied in iteration 1. Carry-forward unchanged — see `generator-result-1.md` lines 84–88.

**`fixture-isolation-for-round-trip-tests` (weight 5)**: Unchanged — `uniqueId` uses `Date.now()` suffix; `afterAll` REST DELETE with `confirm=true`; `git diff tests/e2e/fixtures/` remains empty (the static fixture YAML was not mutated by dispatch).

**`cross-source-schema-parity` (weight 5)**: Unchanged — parity audit table above; `diff -u ... | rg "^[-+]\s+(handle|type)"` returns zero hits.

**`data-layer-context-flow` (weight 5)**: Unchanged — Layer 2b's PATCH→GET shape simulates the React editor's "load + save without edits" pattern. The `beforeEach` fix does not affect this layer's structure: nonce is now read before each test (semantically identical with a single-test block), and the POST→GET→PATCH→GET body remains intact.
