# Evaluator Result: ifm-7.6-4

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  php-test: passed
  overall: passed
```

All four gates passed cleanly:

| Gate | Command | Result |
|------|---------|--------|
| type-check | `npm run type-check` | Clean (no output) |
| lint | `npm run lint` | Clean (no output) |
| test | `npm run test --` | 1964 tests, 123 files — all pass |
| php-test | `make test` | 406 free + 230 premium — all pass |

PHPUnit testdox for RunnerTest confirmed all three new methods discovered:
- `Source missing move rule produces zero failures`
- `Source missing delete rule produces zero failures`
- `Source missing rule is no op among multiple rules`

## Task-Specific Audit Results

### 1. Explicit-naming verification

`rg -F "source-missing" src/lib/migrations/runner.test.ts` — hit on three new test names. Present.

`rg -F "source_missing" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — hit on three new test method names. Present.

### 2. Cross-source parity for the new tests

Both TS and PHP tests are byte-equivalent in input/assertion shape. Verified by reading both files in full:

- **TS move rule**: `ghost_key` absent from values/lostValues, `target` field in fieldConfigs, expects `peekFailures()` length 0, output identical to input, `target` absent from output.
- **PHP move rule**: identical input shape (`ghost_key` absent, `target` in fieldConfigs), `assertSame(0, count($result['failures']))` + `assertSame([], $result['failures'])`, `assertSame($values, $result['values'])`, `assertSame($lostValues, $result['lostValues'])`, `assertArrayNotHasKey('target', $result['values'])`.

- **TS delete rule**: `does_not_exist` absent, peekFailures length 0, outputs identical.
- **PHP delete rule**: identical input, dual assertSame on failures, assertSame on values/lostValues.

- **TS multi-rule**: three rules (src_lost→dest_a, ghost_key→dest_b, src_values→keep), zero failures, dest_a written, dest_b absent, src_lost removed from lostValues.
- **PHP multi-rule**: identical three-rule config, dual assertSame(0/[]) on failures, assertSame on dest_a value, assertArrayNotHasKey on dest_b, assertArrayNotHasKey on src_lost in lostValues, assertSame([], $result['lostValues']) at end.

Cross-source parity is intact. PHP uses `assertSame` throughout per the weight-5 lesson.

### 3. Optional Playwright assertion sanity (IFM-M3)

IFM-M3 is present at line 240 of `tests/e2e/free/migrations-per-page.spec.ts`, positioned between IFM-M1 and IFM-M2 as described.

- **Seed produces genuinely absent source keys**: `wceDataJson = JSON.stringify({ ifm_no_rule_key: orphanValue })` — none of the three migration rule sources (`ifm_migrate_ok`, `ifm_migrate_fail`, `ifm_mass_migrate_ok`) are seeded. All rules are source-missing no-ops. The key `ifm_no_rule_key` has no migration rule, so it stays in lostValues — this is correct (it is NOT in lostValues due to source-missing; it is there because it was orphaned with no matching field config).

- **Toast assertion after editor mount**: The toast absence assertion (`await expect(toastLocator).toHaveCount(0)`) at line 274 is preceded by `waitForSelector('.cf-section-editor__root > *', ...)` at line 266 and `page.waitForTimeout(1_500)` at line 272. This satisfies the requirement of asserting after editor mount and React effects settle.

- **Sonner toast selector**: `page.locator('[data-sonner-toast]')` matches the selector used in existing IFM-M1 and the inactive-fields.spec.ts tests, and is consistent with Sonner's DOM output (individual toasts carry `data-sonner-toast`). `useMigrationFailureDrain.ts` calls `toast.error(...)` which renders into the Sonner tree. The selector is correct.

- **Layer 2 assertions**: `values.newHandle` absent, `values.massNewHandle` absent, `lostValues.ifm_no_rule_key` equals seeded value, the three migration source keys absent from lostValues (never seeded, reconcile could not orphan them). This is a complete assertion shape.

### 4. No widening of silent-skip semantics

`rg "source.missing" src/lib/migrations/runner.ts` — no output. The string `source-missing` does not appear in the production runner. It appears only in `failures.ts` (the type union `'target-missing' | 'target-is-array' | 'source-missing'`) and in `runner.test.ts` (test names and comments). No failure-emission code was added.

### 5. No fixture mutation of case 5

`git diff tests/fixtures/migrations/parity-cases.json` — empty. No fixture mutations. No new cases added.

### 6. Standard audits

- **git diff**: Only `src/lib/migrations/runner.test.ts`, `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`, and `tests/e2e/free/migrations-per-page.spec.ts` changed. No production code files touched. `runner.ts` and `Runner.php` diffs are empty.
- **No barrel exports**: Runner.test.ts imports from `'./failures'` and `'./runner'` (direct paths). `@/types` is the canonical types path, not a barrel.
- **No console.log**: None found in the three changed test files.
- **Import paths**: All correct. No `@/lib` barrel violations.
- **Bind-mount integrity**: No fixture edits landed; bind-mount check not required.

## Verdict

```yaml
verdict: pass
iteration: 1
```

All four validation gates pass. The three Vitest and three PHPUnit tests are present, named explicitly, cross-source parity is intact, no production code was touched, no fixture mutations occurred, and the optional Playwright IFM-M3 scenario meets all three sanity checks (genuine absence, post-mount assertion, correct Sonner selector).
