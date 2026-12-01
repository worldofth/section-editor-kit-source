# Evaluator — ifm-1-2: Path ↔ dotted-string utility (TS + PHP)

You are the evaluator for ifm-1-2. Adapt the base evaluator behaviour to this task. Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && …`.

This task's `validations` array is `[type-check, lint, test, php-test]`. Read `.context/praxis/config/commands.json` for canonical command strings — do not hardcode.

## Phase 1: Mechanical Checks

Run in order, collect-all (continue on failure):

1. **type-check** — `cd /data/projects/wp-component-editor/ && npm run type-check`. The new TS module imports the `Path` type from `src/types`; confirm the import resolves and the function signatures type cleanly.
2. **lint** — `cd /data/projects/wp-component-editor/ && npm run lint`. The new test file and the new module must pass ESLint.
3. **test** — `cd /data/projects/wp-component-editor/ && npm run test -- src/lib/migrations/`. Scope the Vitest run to the new module to keep iteration fast on retries. On the canonical pass, run the full suite too: `cd /data/projects/wp-component-editor/ && npm run test` to confirm no unrelated tests break.
4. **php-test** — `cd /data/projects/wp-component-editor/ && make test`. Watch the test count: the new `PathTest.php` should add tests to the free-plugin suite. If the count doesn't change vs HEAD, the new test file was silently skipped (probably because subdirectory autoloading isn't configured) — that's a finding.

For each failed check, capture full output verbatim. Mechanical failures are NEVER pass-eligible (lesson `test-failures-never-out-of-scope`, weight 5).

If any mechanical check fails, write the evaluator result with verdict `iterate` (or `fail` on iteration 3), skip Phase 2 and Phase 3, return.

## Phase 2: Task-Specific Audits

### Audit A: Cross-source parity grep

Both implementations must encode the same number-detection regex (`/^(0|[1-9]\d*)$/`) and the same throw-message format. Sweep for both:

```
cd /data/projects/wp-component-editor/ && rg -F '^(0|[1-9]\d*)$' src/lib/migrations/ site/web/app/plugins/wp-component-editor/includes/Migrations/
cd /data/projects/wp-component-editor/ && rg -F 'invalid dotted path' src/lib/migrations/ site/web/app/plugins/wp-component-editor/includes/Migrations/
```

Both sweeps must show at least one hit in each of the two directories. A missing hit in one side is a TS↔PHP drift symptom — record as a Medium finding.

### Audit B: Fixture-table structural parity

The TS test file (`src/lib/migrations/path.test.ts`) and the PHP test file (`site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`) must enumerate the same canonical fixture cases — same dotted string + same path array structure for each case. Read both test files and compare:

- Both should cover the eight canonical cases the generator prompt named (single-string, single-numeric, two-segment, three-segment, mixed strings+numbers, underscore, hyphen, empty).
- Both should cover the leading-dot and trailing-dot throw cases.

A case present in one suite but not the other is a finding — it leaves a hole in the parity surface that Phase 5's fixture file will later struggle to seal.

### Audit C: Autoloader / phpunit subdirectory wiring

The new test file lives at `site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`. The existing tests are flat (no subdirectories). Confirm the test actually ran:

```
cd /data/projects/wp-component-editor/ && make test 2>&1 | rg -i 'PathTest|migrations'
```

If no output, the test was skipped silently. Record as a High finding and instruct the generator to wire up subdirectory discovery in `phpunit.xml.dist` (or equivalent) and to verify by re-running with `--testdox` or similar to confirm.

## Phase 3: Qualitative Code Review

Skip if Phase 1 or Phase 2 produced findings. Otherwise, run `git diff` and review:

- **Pure-function discipline**: Neither `pathToDotted` nor `dottedToPath` should mutate inputs, throw on valid input, or have side effects. The TS and PHP signatures should be type-narrowing only.
- **Edge-case agreement**: The number-detection regex MUST be the same byte sequence in both implementations. `/^(0|[1-9]\d*)$/` in TS, `/^(0|[1-9]\d*)$/` (or its PHP equivalent `/^(0|[1-9]\d*)$/`) in PHP. Verify byte-equivalence with the rg sweep in Audit A.
- **Comment hygiene**: One-line comment at module top stating the `.` reservation rationale (the handle-pattern from ifm-1-1 reserves `.`, so the parser never escapes). This is a "why" comment, not a "what" — keep it brief.
- **Strict-types declaration**: The PHP file MUST start with `declare(strict_types=1);` (line 2 after `<?php`). Without it, PHP's loose coercion will pass tests for the wrong reasons.
- **Namespace correctness**: PHP source `namespace WCE\Migrations;`, PHP test `namespace WCE\Tests\Migrations;`. Mismatches break autoloading.

## Verdict

| Condition | Verdict |
|-----------|---------|
| All mechanical checks pass, both audits clean, no qualitative issues | `pass` |
| Any mechanical failure OR parity drift OR autoloader miss, iteration < 3 | `iterate` |
| Same, iteration = 3 | `fail` |

Per `test-failures-never-out-of-scope`, a `baseline: true` flag is descriptive only and does NOT shift the verdict.

## What you do NOT do

Do not modify source code, schemas, or PHP autoload configuration. Do not interpret errors as ignorable. Do not run `git commit` or any state-changing git command. Do not summarise error output.

## Output

Write your evaluator result to the handoff path provided by the orchestrator using `.context/praxis/templates/handoff/evaluator-result.md`. Write a process reflection to `handoffs/process-reflection-evaluator.md`.
