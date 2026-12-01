# ifm-7.6-4 — Evaluator

You are evaluating ifm-7.6-4: explicit-named cross-source tests + optional Playwright assertion for the **silent-skip behaviour on source-missing migration rules**. Adapts `.context/praxis/templates/evaluator/prompt.md`.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

`[type-check, lint, test, php-test]`. Four gates; no browser, no build.

## Phase 1 — Mechanical Checks

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **Docker preflight**:
   ```bash
   make up && make isAccessible
   ```
5. **php-test** — `make test`. Use `--testdox` to confirm new test methods are discovered.

If `test` or `php-test` fail with output naming source-missing-related cases AND the generator's handoff classifies this as a discovered runner bug, the failure is verdict-shifting only if the fix is NOT included. With the fix included and tests turning green, the verdict can proceed to Phase 3.

## Phase 2 — Browser

`browser` is NOT in validations. Skip entirely. If the generator added a Playwright assertion as the optional deliverable, it does NOT trigger this phase (the assertion is rolled into the test gate's regression suite, not dispatched here).

## Phase 3 — Qualitative Code Review

### Task-specific audits

1. **Explicit-naming verification** — `rg -F "source-missing" src/lib/migrations/runner.test.ts` should show a hit on a new test name. Similarly `rg -F "source_missing" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` should show a hit on a new test method name. Absence of either = finding (the explicit-naming was the deliverable).

2. **Cross-source parity for the new tests** — both TS and PHP tests assert the same property (zero failures, byte-identical values). Verify by reading both new tests; they should mirror each other in shape.

3. **Optional Playwright assertion sanity** — if the generator added the optional Playwright scenario:
   - The seed produces a post where the rule's source key is genuinely absent from both `values` and `lostValues` (NOT just renamed in `lostValues`)
   - The assertion uses an absence pattern (`toHaveCount(0)`, `not.toBeVisible`) AFTER editor mount, not immediately after navigation (otherwise the toast may not have had time to render or not render)
   - The Sonner toast selector matches the actual DOM (`rg -F "data-sonner-toast" src/` or verify against the canonical selector from `useMigrationFailureDrain.ts`)

4. **No widening of silent-skip semantics** — `rg "'source-missing'" src/lib/migrations/runner.ts` should show ONLY references in comments / type unions, NOT in failure-emission code. If the generator added a runner change, audit that source-missing is NOT being emitted as a new failure type.

5. **No fixture mutation of case 5** — `git diff tests/fixtures/migrations/parity-cases.json` should be empty for cases 1–16 (case 5 in particular). If the generator added new fixture cases for additional source-missing variants, they appear at end of `cases[]`.

6. **Bind-mount integrity** — sha256 host vs container check on `parity-cases.json` if any fixture edits landed.

### Standard audits

- `git diff` for full review
- No barrel exports
- No `console.log` in shipped code
- Import paths discipline

## Verdict rules

Standard table. No baseline-pass exception.

## Process reflection

`handoffs/process-reflection-evaluator.md`.

## Output

`handoffs/evaluator-result-{N}.md` per template.
