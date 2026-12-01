# Session 19 — ftc-8-2

**Task**: ftc-8-2 — Extend premium-tier kitchen-sink with all currently-absent premium-tier field types
**Status**: passed
**Type**: standard
**Failure count**: 1 (one evaluator-triggered iteration)
**Timestamp**: 2026-05-27T17:25:00Z

## Outcome

The generator extended the premium-tier kitchen-sink fixture and test spec with all 10 in-scope premium field types (post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode).

**Iteration 1**: Generator authored three coupled deliverables — `kitchen-sink-premium.yaml` (3 → 13 fields), `kitchen-sink.spec.ts` (Chain 1.0 + Chain 4 coverage layers), `wce-e2e-fixtures.php` (5 mu-plugin fixture-instance registrations). All mechanical checks passed. Playwright dispatch surfaced two real failures: (1) Chain 5.1 404 from `kitchen-sink-premium` being in `global.yaml`'s allowed sections list while now containing a `global-section` field (premium plugin's "globals of globals" guard); (2) Chain 4.3 `null` vs `""` mismatch on `reusable_section` (React reconciliation normalises `null` → `""`).

**Iteration 2**: Generator applied two targeted fixes prescribed by evaluator-result-1:
- Removed `kitchen-sink-premium` from `global.yaml`'s sections list.
- Changed Chain 4.3's `reusable_section: null as unknown` to `'' as unknown`.

Evaluator-result-2 confirms 32/32 Playwright tests passing, all mechanical checks passing, zero critical findings.

## Validation Results

- type-check, lint, test (2037), lint:config, lint:config:field-types (10), build:free, build:premium — all exit 0
- Playwright `kitchen-sink-premium`: 32 passed (41.6s) — up from 21 passing in iteration 1
- Cross-task consistency with ftc-8-1 confirmed (Chain 1 shape, no split, no helper duplication)

## Deviations

Three iteration-1 deviations carried forward, all `pre_approved: false, budget_counted: false`:
1. global-section REST response key discrepancy (`uuid` in briefing vs `unique_id` in live source) — generator authored against live source per `handoff-runtime-read`.
2. global-section creation deferred from `beforeAll` to test 4.1 (nonce availability).
3. Chain 4.3 relational IDs set to `null` (valid `reconcileFields` test data; re-resolution adds complexity without coverage value).

No new deviations introduced by iteration 2.

## Next Actions

- ftc-8-2: PASSED
- ftc-8-review: Ready (depends on ftc-8-1 + ftc-8-2)
