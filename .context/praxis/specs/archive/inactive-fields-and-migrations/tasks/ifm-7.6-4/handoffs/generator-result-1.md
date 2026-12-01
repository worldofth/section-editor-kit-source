# Generator result — ifm-7.6-4

## What was implemented

### 1. Vitest explicit-named tests (3 new tests)

Added to `src/lib/migrations/runner.test.ts` inside the existing `describe('migrateAfterReconcile', ...)` block, immediately after test 5 (the existing implicit case):

- **`source-missing move rule: zero failures, values and lostValues byte-identical to input`** — pins the move-rule branch: `ghost_key` absent from both values and lostValues, destination `target` field exists in fieldConfigs, yet zero failures are emitted and `target` is not written.
- **`source-missing delete rule: zero failures, values and lostValues byte-identical to input`** — pins the delete-rule branch: `does_not_exist` absent from both, zero failures, inputs unchanged.
- **`source-missing rule among multiple rules: missing rule is no-op; present rules apply normally`** — the realistic production scenario (some rules already applied on a previous save). Three rules: one from lostValues (applies), one source-missing (silent skip), one from values (applies). Asserts zero failures and that the source-missing rule's destination (`dest_b`) is not written.

All three use `peekFailures()` (read without draining); `beforeEach(() => drainFailures())` handles cleanup. The existing fixture loop's test 5 is untouched and still load-bearing.

### 2. PHPUnit explicit-named tests (3 new test methods)

Added to `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` at the end of the class, below `test_fixture_case_parity`:

- **`test_source_missing_move_rule_produces_zero_failures`**
- **`test_source_missing_delete_rule_produces_zero_failures`**
- **`test_source_missing_rule_is_no_op_among_multiple_rules`**

All three use `assertSame` throughout (per `cross-source-schema-parity` weight 5). The empty failures array is double-asserted: `count($result['failures']) === 0` AND `assertSame([], $result['failures'])` — the dual form catches a regression where the runner returns `null` or an associative array.

### 3. Playwright assertion (IFM-M3) — implemented

Added test `IFM-M3 source-missing: no toast; destination absent; source key absent from lostValues` to `tests/e2e/free/migrations-per-page.spec.ts` between IFM-M1 (happy-path) and IFM-M2 (target-missing failure).

**Scenario design**: seed `ifm_no_rule_key` (a key with no matching migration rule in `wce_e2e_test.yaml`). All three declared migration rules (`ifm_migrate_ok`, `ifm_migrate_fail`, `ifm_mass_migrate_ok`) have their source keys absent — all are source-missing no-ops.

- **Layer 1 (UI)**: wait 1.5 s post-editor-mount for React effects to settle; assert `[data-sonner-toast]` count is 0.
- **Layer 2 (hidden-input readback)**: assert `values.newHandle` and `values.massNewHandle` are absent; `lostValues['ifm_no_rule_key']` equals the seeded value; `lostValues` does not contain any of the three migration source keys (never seeded, so reconcile could not orphan them).

No `wce_e2e_test.yaml` mutations were needed — the existing fixture's three-rule config is sufficient.

## Files changed

| File | Change |
|------|--------|
| `src/lib/migrations/runner.test.ts` | +3 explicit-named Vitest tests (source-missing move, delete, multi-rule) |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` | +3 explicit-named PHPUnit test methods mirroring the Vitest tests |
| `tests/e2e/free/migrations-per-page.spec.ts` | +1 Playwright test IFM-M3 (source-missing no toast assertion) |

No production code changes. No parity-cases.json mutations. No fixture YAML mutations.

## Deviations

None. Runtime verification confirmed:
- TS runner's source-missing path is `continue` with no `appendFailure` call (runner.ts line ~241)
- PHP runner mirrors it exactly — `if (!$lostFound && !$valFound) { continue; }` with no `$failures[] =` append
- Both runners pass all tests; no spurious failure was emitted in any new test

## Validation results

All four required gates pass:

| Gate | Result |
|------|--------|
| type-check | `tsc -b --noEmit` — clean (no output) |
| lint | `eslint .` — clean (no output) |
| test | 1964 Vitest tests pass across 123 test files (37 in runner.test.ts) |
| php-test | 636 PHPUnit tests pass (406 free + 230 premium); new tests in RunnerTest.php confirmed passing |

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — all six named files re-read at runtime before authoring any test; confirmed source-missing path and buffer API shapes
- **`cross-source-schema-parity`** (weight 5) — `assertSame` used throughout on PHP side; explicit zero-failures assertion in both languages; TS uses `peekFailures()` which returns `readonly MigrationFailure[]` (empty array), PHP uses `assertSame([], $result['failures'])`
- **`test-failures-never-out-of-scope`** (weight 5) — no production bug surfaced, but validation gate confirmed all tests green before writing the handoff; any red gate would have required an in-scope fix
