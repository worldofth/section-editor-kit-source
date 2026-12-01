# Documentation Result: ifm-7.6-4

## Summary

Task ifm-7.6-4 (Missing-source-field silent-skip behaviour — Vitest + PHPUnit parity case + Playwright assertion) completed successfully with no deviations. All validation gates passed. Three Vitest explicit-named tests, three PHPUnit test methods, and one Playwright test were authored to pin the silent-skip behaviour when migration rules have source fields absent from input data.

## Status

- **Overall**: `passed`
- **Validation gates**: All four gates clean (type-check, lint, test, php-test)
- **Deviations**: None

## Implementation Audit

### Vitest Tests (3 added)

File: `src/lib/migrations/runner.test.ts` (lines 245–305)

Three explicit-named tests added to the `migrateAfterReconcile` describe block:

1. **`source-missing move rule: zero failures, values and lostValues byte-identical to input`** — Verifies that when a move rule's source field is absent from both values and lostValues, zero failures are emitted and the destination field is not written. Uses `peekFailures()` to confirm empty failures buffer.

2. **`source-missing delete rule: zero failures, values and lostValues byte-identical to input`** — Pins the delete-rule code path where the source field is absent. Asserts zero failures and input data pass-through unchanged.

3. **`source-missing rule among multiple rules: missing rule is no-op; present rules apply normally`** — Realistic scenario with three rules: one applies from lostValues, one is source-missing (silent skip), one applies from values. Confirms zero failures and that the source-missing rule's destination is never written.

Test isolation is maintained via `beforeEach(() => drainFailures())` cleanup. All three use `peekFailures()` to avoid draining the buffer during assertion.

### PHPUnit Tests (3 added)

File: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` (lines 312–420)

Three explicit-named test methods added to the RunnerTest class:

1. **`test_source_missing_move_rule_produces_zero_failures`**
2. **`test_source_missing_delete_rule_produces_zero_failures`**
3. **`test_source_missing_rule_is_no_op_among_multiple_rules`**

All three use `assertSame` throughout per the `cross-source-schema-parity` lesson (weight 5). The failures array is double-asserted: both `count($result['failures']) === 0` and `assertSame([], $result['failures'])` to catch regressions where the runner returns null or an associative array instead of an indexed empty array.

Cross-source parity is intact: input shapes, rule configurations, and output assertions are byte-equivalent across TS and PHP implementations.

### Playwright Test (1 added)

File: `tests/e2e/free/migrations-per-page.spec.ts` (line 240)

Test `IFM-M3 source-missing: no toast; destination absent; source key absent from lostValues` positioned between IFM-M1 and IFM-M2.

**Scenario design**: Seed `ifm_no_rule_key` (a field with no matching migration rule). All three declared migration rules (`ifm_migrate_ok`, `ifm_migrate_fail`, `ifm_mass_migrate_ok`) have their source keys absent — all are source-missing no-ops.

**Layer 1 (UI)**: Wait 1.5 seconds post-editor-mount for React effects to settle; assert `[data-sonner-toast]` count is 0 (no migration failure toast emitted).

**Layer 2 (hidden-input readback)**: Verify `values.newHandle` and `values.massNewHandle` are absent; `lostValues['ifm_no_rule_key']` equals the seeded value; `lostValues` does not contain any of the three migration source keys (never seeded, so reconcile could not orphan them).

No `wce_e2e_test.yaml` mutations were needed — the existing fixture's three-rule config is sufficient.

## Lessons Applied

**`cross-source-schema-parity`** (weight 5) — PHP tests use `assertSame` throughout (not `assertEquals`), ensuring type-safe equality on both the dual failures assertions and the round-trip mutations. Lesson weight 5 emphasis on explicit assertion rigour across language boundaries applied directly to test authoring.

**`test-failures-never-out-of-scope`** (weight 5) — No production bug surfaced during test authoring. Validation gates confirmed clean before writing the handoff result. Any red gate would have required in-scope fix as part of the task. Tests themselves pin existing correct behaviour (source-missing rules are silent no-ops).

## Validation Results

All four required gates pass:

| Gate | Command | Result |
|------|---------|--------|
| type-check | `npm run type-check` | Clean (no output) |
| lint | `npm run lint` | Clean (no output) |
| test | `npm run test --` | 1964 tests, 123 files — all pass |
| php-test | `make test` | 406 free + 230 premium — all pass |

## Diagrams

No diagrams associated with this task. No diagram updates required.

## Commit Message

```
[ifm-7.6-4]: test - Pin silent-skip behaviour for source-missing migration rules across Vitest, PHPUnit, and Playwright

Added three explicit-named Vitest tests for move-rule, delete-rule, and multi-rule source-missing scenarios in runner.test.ts. Mirrored with three PHPUnit test methods using assertSame throughout per cross-source-schema-parity lesson. Added Playwright test IFM-M3 validating that source-missing rules emit no toast and pass through input data unchanged. All validation gates pass; no production code changes.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Files Modified

| File | Status |
|------|--------|
| `src/lib/migrations/runner.test.ts` | Modified (+3 tests) |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` | Modified (+3 methods) |
| `tests/e2e/free/migrations-per-page.spec.ts` | Modified (+1 test) |
| `.context/praxis/specs/inactive-fields-and-migrations/progress/session-037.md` | Created |
| `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml` | Modified |
| `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml` | Modified |

## Task Status Update

- **Status transition**: `pending` → `passed`
- **Failure count**: 0 (no failures)
- **Phase**: 7.6 (no phase completion — remaining tasks in Phase 7.6 still pending)
- **Next task**: `ifm-7.6-5` (Orphaned section instance — mass-migration preview enumeration robustness)
