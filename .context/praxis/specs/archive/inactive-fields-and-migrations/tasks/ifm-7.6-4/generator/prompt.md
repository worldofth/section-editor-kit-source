# ifm-7.6-4 — Missing-source-field silent-skip behaviour: cross-source parity + assertion-level coverage

You are a generator pinning the **silent-skip behaviour** when a migration rule's `from` path refers to a key not present in either `values` or `lostValues`. The current behaviour (per ifm-3-1): the rule is a no-op, no failure is appended to the buffer, no toast surfaces. This is the correct UX (source-missing means "the data this rule references has already been migrated or was never there" — not an error). But the contract is not load-bearing unless tests pin it.

Read the context files in this order:

1. `generator/predecessor-output.md` — ifm-3-1 runner contract + the existing case 5 in parity-cases.json
2. `generator/existing-coverage.md` — what's already pinned vs what's missing

Re-verify each named entity at runtime per `handoff-runtime-read` (weight 5).

## What this task closes

`tests/fixtures/migrations/parity-cases.json` case 5 already verifies that a rule with a missing source produces no-op output (no values change, no failures emitted). Both runners consume the fixture and pass this case (per ifm-5-2's pinning). So the **runner-level silent-skip behaviour is already pinned**.

What's NOT pinned:

1. **An assertion-level Playwright test** that confirms no toast surfaces when a real post is loaded with a config that has a rule whose source key is absent from the seeded `_wce_data`. The current `tests/e2e/free/migrations-per-page.spec.ts` exercises happy-path (move succeeds) and failure path (target-missing → toast); it does NOT exercise source-missing (no toast).

2. **A cross-source assertion that both runners produce identical empty-failure arrays for the source-missing case**, with explicit attention to PHP `assertSame` strictness (case-2-style ordering issues from ifm-5-2 deviation #2 may resurface).

Either or both are in scope. The task is small (1hr complexity) and the validations are unit-level only (`[type-check, lint, test, php-test]` — no browser, no build).

## Concrete deliverables

1. **Vitest assertion**: a new test in `src/lib/migrations/runner.test.ts` (or extension of an existing test) that explicitly asserts:
   - For a source-missing rule, `failures.length === 0` (no MigrationFailure appended)
   - For a source-missing rule, `values` and `lostValues` outputs are byte-identical to the input
   - The buffer in `failures.ts` is also not appended to (verify via the buffer's exported state if accessible, OR via the runner's return shape)

   If `runner.test.ts` already has implicit coverage via case 5, the new test is the EXPLICIT pinning — name it descriptively (e.g., `test('source-missing rule produces zero failures and identical values')`) so a future reader understands the contract.

2. **PHPUnit assertion**: a new test method in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` (or extension of the fixture-case loop) that mirrors the Vitest assertion. Use `assertSame` for byte-identical comparison; verify `count($result['failures']) === 0`.

3. **Optional Playwright assertion (recommended)**: extend `tests/e2e/free/migrations-per-page.spec.ts` (or add to `tests/e2e/premium/migrations-recursive-descent.spec.ts` as a third test) with a new scenario:
   - Seed a post with `_wce_data` that does NOT contain the source key of any declared migration rule
   - Load the post editor
   - Assert NO toast appears (use `expect(toaster).not.toBeVisible()` after a brief wait, or assert toast count is 0)
   - Assert the destination field is empty (the migration did not move anything)
   - No InactiveFieldsPanel for the source key (because source key was never in lostValues)

   The optional flag is because the Vitest + PHPUnit assertions cover the runner contract; the Playwright assertion covers the integration-level no-side-effect property. The latter is harder to assert (proving the absence of something) but adds value if the runner's no-op semantics ever drift.

4. **NO production code changes expected.** The silent-skip behaviour is the existing contract. If your assertion surfaces a bug (e.g., a runner emits a spurious failure on source-missing), the fix is in scope per `test-failures-never-out-of-scope` (weight 5).

## Predecessor output

ifm-3-1 shipped `migrateAfterReconcile`. Source-missing semantics (re-verify at runtime by reading `src/lib/migrations/runner.ts`):

- For each rule, the runner first checks `lostValues[rule.from]`, then `values[rule.from]`
- If both lookups miss, the rule is silently skipped — no MigrationFailure appended, no state mutation
- The output `failures` array is the union of explicit-failure-emitting branches (`target-missing`, `target-is-array`), not source-missing

ifm-5-2 shipped the PHP runner with byte-identical semantics, pinned by case 5 in `parity-cases.json`.

Re-verify by reading:

- `src/lib/migrations/runner.ts` — find the source-lookup logic; confirm no MigrationFailure on miss
- `src/lib/migrations/failures.ts` — confirm the buffer's append API; verify it's NOT called on source-missing
- `src/lib/migrations/runner.test.ts` — confirm case 5 coverage and any existing source-missing assertion
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — find PHP equivalent
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — confirm `@dataProvider` discovers case 5
- `tests/fixtures/migrations/parity-cases.json` — confirm case 5 exact shape

## What you must NOT do

- **Do NOT mutate the existing parity cases.** Case 5 is load-bearing. If you add new fixture cases for additional source-missing variants (e.g., source-missing with multiple rules, source-missing combined with happy-path rule), append at end of `cases[]`.
- **Do NOT widen the silent-skip semantics.** Source-missing is silent; target-missing emits a failure (per FR-5). Do not let the assertion conflate the two.
- **Do NOT add a toast assertion to a happy-path test.** The toast assertion belongs in a dedicated source-missing scenario, not bolted onto an existing test.

## Validations

`[type-check, lint, test, php-test]`. Four gates; no browser, no build. The browser is excluded because:
- The optional Playwright extension, if added, is unit-style (assert no toast); not a full browser-driven scenario worth invoking the Playwright-Dispatch Variant for
- If you DO add a Playwright test, the existing browser project's regression suite still runs in adjacent tasks (ifm-7.6-1/2/3/5)

Build is excluded because no `src/**` production code changes expected; tests are the deliverable.

If your assertions DO surface a production bug requiring `src/**` edits, propose `[browser, build]` additions in the deviation entry and the documentation step can update the validations array. But the default expectation is unit-level.

## Lessons applied

Two lessons prescribed:

- `cross-source-schema-parity` (weight 5) — TS and PHP must emit identical empty-failure shape. Use `assertSame` on PHP side; `toEqual` on TS side. If they diverge, that's the finding.
- `test-failures-never-out-of-scope` (weight 5) — if either runner unexpectedly emits a failure on source-missing, fix it as part of this task. Do not pass red gates as "out of scope".

## Write a process reflection

After completing all implementation work, write `handoffs/process-reflection-generator.md`.

## Output format

Return summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — Vitest test addition, PHPUnit test addition, optional Playwright scenario (yes/no + rationale)
2. **Files changed**
3. **Deviations** — any surprise (e.g., runner emitted spurious failure on source-missing → fix landed)
4. **Lessons applied**
