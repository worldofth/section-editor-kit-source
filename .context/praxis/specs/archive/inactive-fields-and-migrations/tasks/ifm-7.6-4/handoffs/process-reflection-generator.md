# Process reflection — ifm-7.6-4 generator

## What went smoothly

Runtime-read discipline (handoff-runtime-read, weight 5) worked correctly. All six files named in the prompt's "Re-verify" list were read before writing a single line of test code. The reads confirmed:

- The runner's source-missing branch is a bare `continue` with no `appendFailure` call (TS side, line 241 of runner.ts)
- The PHP runner mirrors it exactly — `if (!$lostFound && !$valFound) { continue; }` with no `$failures[] =` append
- `failures.ts` does expose `peekFailures()` (not just `drainFailures()`), which is the right tool for the explicit-named tests (peek without clearing, so `beforeEach` drainFailures() remains the authoritative cleanup)
- Case 5 in `parity-cases.json` is already load-bearing and must not be mutated — the explicit-named tests were written as additions to the _describe_ block, not as replacements of the fixture loop

## The "peek vs drain" choice in Vitest tests

The existing fixture-driven loop uses `drainFailures()` at the assertion point (correct — it both reads and clears). The new explicit-named tests use `peekFailures()` because:
1. `beforeEach(() => drainFailures())` is already the cleanup gate — the buffer is fresh at the start of each test
2. `peekFailures()` makes the assertion readable: "look at what's in the buffer right now" rather than "drain and inspect the drained result"
3. The immutability tests for values/lostValues are easier to reason about: we assert output shape without the conceptual indirection of "the drain returned X"

For the multi-rule test (5c / `test_source_missing_rule_is_no_op_among_multiple_rules`), `peekFailures()` is also used — the test does not need to drain because `beforeEach` handles it.

## The Playwright scenario design

The cleanest source-missing Playwright scenario avoids mutating `wce_e2e_test.yaml` by exploiting the existing three-rule config: seed a post with a key that has no matching migration rule (`ifm_no_rule_key`). All three declared rules (`ifm_migrate_ok`, `ifm_migrate_fail`, `ifm_mass_migrate_ok`) are source-missing no-ops; the orphaned key ends up in `lostValues` untouched (no rule moves it). This is the most direct proof of "source-missing produces no toast":

- The `ifm_migrate_fail` rule would have emitted a toast (target-missing) if its source key were seeded — by not seeding it, we prove source-missing suppresses even that failure path
- Layer 2 readback verifies `values.newHandle` and `values.massNewHandle` are absent (neither was written) and `ifm_no_rule_key` is still in `lostValues` (untouched by the runner)

The `waitForTimeout(1_500)` before the toast absence assertion is intentional: `useMigrationFailureDrain` fires in a `useEffect` (post-mount), so we give React's effect cycle a full settle before asserting count(0). The alternative (`expect(toastLocator).toHaveCount(0)` with no wait) would race the effect. 1.5 s is conservative but avoids a flaky absence assertion.

## No production code changes needed

Runtime verification confirmed the runner's source-missing path is correctly a no-op. No bug was surfaced.

## Cross-source parity check

The three PHP tests mirror the three Vitest tests exactly in input/output shape. `assertSame` is used throughout on the PHP side (not `assertEquals`), per the `cross-source-schema-parity` lesson. The empty failures array is asserted as both `count(...) === 0` AND `assertSame([], ...)` — the dual assertion is belt-and-suspenders because PHP's empty-array encoding (JSON `[]`) differs from TS's `[]` at the JSON boundary but is identical at the PHP native-array level. The double assertion would catch a regression where the runner accidentally returns `null` or an associative array instead of a list.
