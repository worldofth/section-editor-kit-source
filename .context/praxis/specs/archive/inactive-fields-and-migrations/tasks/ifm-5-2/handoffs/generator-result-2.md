# Generator Result — ifm-5-2 (iteration 2): Mutation-invariant assertion added to RunnerTest

## What was implemented

This iteration addresses the single Medium finding from the evaluator's iteration-1 review: the PHP `RunnerTest` lacked an explicit mutation-invariant assertion equivalent to the TS test's "does not mutate the input values or lostValues objects" case (runner.test.ts lines 297–311).

**Change**: `test_fixture_case_parity` in `RunnerTest.php` was updated to:

1. Capture the input arrays (`$inputValues`, `$inputLostValues`) from the fixture case before passing them to the runner.
2. Take independent copies of those values (`$originalValues`, `$originalLostValues`) using PHP array assignment (which copies on write, yielding semantically independent snapshots).
3. After calling `migrateAfterReconcile`, assert with `assertSame` that `$inputValues` and `$inputLostValues` are identical to their pre-call copies.

The two new assertions appear before the existing output-parity assertions and carry descriptive failure messages (`'migrateAfterReconcile mutated $values'` and `'migrateAfterReconcile mutated $lostValues'`) that echo the TS test's intent.

No other files were changed.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — Modified. `test_fixture_case_parity` now captures pre-call snapshots of `$values` and `$lostValues` and asserts they are unchanged after `migrateAfterReconcile` returns. Two new `assertSame` calls (mutation-invariant) added before the three existing output-parity `assertSame` calls.

## Validation

`make test` — exit code 0.

Free-plugin suite: **OK (404 tests, 1313 assertions)** — unchanged.

Premium suite: **OK (181 tests, 687 assertions)** — assertion count increased from 657 to 687, a delta of 30. The delta is exactly 2 new assertions × 15 fixture cases, confirming all 15 data-provider invocations exercise the new mutation-invariant checks.

No `--testdox` re-run needed: test count is unchanged (181), discovery is unchanged; only the assertion density per test case increased.

## Deviations

None. This iteration made a single, narrowly scoped addition to address the evaluator's Medium finding. No fixture files, no Runner.php, no TS files, no infrastructure were touched.

## Why PHP array assignment satisfies the mutation-invariant contract

The TS test captures values with `const origValues = values.old_field` (a primitive snapshot) and then checks `expect('orphan' in lostValues).toBe(true)` (object identity check). In PHP, `$originalValues = $inputValues` creates a copy-on-write duplicate. Because the runner's `migrateAfterReconcile` takes its arguments by value (PHP's default), the caller's `$inputValues` and `$inputLostValues` cannot be mutated by the callee — PHP never passes arrays by reference unless `&` is explicit. The `assertSame` comparison after the call verifies this invariant holds, confirming that if the PHP runner were ever accidentally changed to accept references or use global state, the assertion would catch it.

## Lessons applied

**`cross-source-schema-parity`** (weight 5, prescribed): The mutation-invariant assertion closes the one remaining gap between the TS and PHP test coverage shapes. The TS test's "does not mutate" case is now mirrored structurally in the PHP `@dataProvider` test, applied across all 15 fixture cases rather than just one isolated case.

**`test-failures-never-out-of-scope`** (universal): The Medium finding from iteration 1 was treated as in-scope and fixed immediately rather than deferred.
