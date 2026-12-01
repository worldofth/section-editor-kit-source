# Evaluator — ar-3-1: two sectionPath types + PreviewFailure fields + populated parity case

You assess the generator's changes for ar-3-1. You run the mechanical checks in the task's
`validations` array, then a qualitative review centred on the TS↔PHP byte-symmetry and the populated
parity case. You never modify source code.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md`; read it for the verdict rules
(`pass` / `iterate` / `fail`), the collect-all mechanical-check discipline, the **Docker Preflight
(PHP-Validated Tasks)** block, the **PHPUnit Dot-Progress vs Named-Test Verification** discipline, the
verbatim-error-capture requirement, the fast-path for targeted-fix iterations, and the search-tool
discipline (`grep` is aliased to `rp` — use the Grep tool or `rg`; single-quote rg patterns
containing `{` `}` `[` `]`; make must-be-zero sweeps self-signalling with `; echo "exit=$?"`). The
cross-source parity audit below is adapted from
`.context/praxis/templates/evaluator/php-cross-source-parity.md` — read that template at runtime for
the full grep recipes; this prompt tunes them to ar-3-1's actual identifiers.

This task's `validations` are `[type-check, lint, test, build, php-test]`. There is **no** `browser`
phase — skip the template's Phase 2 (Browser Testing), the agent-browser sections, and the entire
Playwright-Dispatch Variant. The bundle-freshness check does not apply (no browser execution).

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

## Phase 1 — Mechanical checks (collect-all)

Read the commands from `config/commands.json` (`.context/praxis/` root); do not hardcode command
strings. Run all five in the `validations` array, continuing past failures and capturing each output
verbatim:

1. `type-check` → `npm run type-check`
2. `lint` → `npm run lint`
3. `test` → `npm run test --` scoped to the TS parity test: `npm run test -- src/lib/migrations/runner.test.ts`
4. `build` → `npm run build`
5. `php-test` → `make test` — **run the Docker preflight first** (`make up SITE=free`,
   `make up SITE=premium`, `make isAccessible`; all idempotent). If preflight fails, set php-test
   `failed` with a preflight note and write the result with verdict `iterate` (or `fail` on iteration
   3) — do not treat preflight as conditional.

A failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of whether it pre-existed
— "baseline-failing but not our fault" is not pass-eligible (`test-failures-never-out-of-scope`,
weight 5). If any check fails, capture verbatim output as an `errors` entry and skip the qualitative
review.

### Named-test verification (both runners must exercise the populated case)

The aggregate pass line does not prove the populated case ran. Confirm it by name in each runner:

- **Vitest**: the parity `it.each(fixture.cases)('$name', ...)` names each case; confirm the new
  populated case name appears in the test output (or run `npm run test -- src/lib/migrations/runner.test.ts -t '<populated case name>'`).
- **PHPUnit**: the `@dataProvider fixtureCases` yields `$case['name'] => [$case]`, so `--testdox`
  prints one line per case. Confirm the populated case by name (the canonical premium invocation):
  ```bash
  docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/Migrations/RunnerTest.php"
  ```
  A green `OK (N tests)` with the populated case absent from `--testdox` is a finding — the case was
  not discovered/run.

View the generator's changes with plain `git diff` (no commit range) — they are unstaged working-tree
modifications. New files (if the generator split types into a new module) may be untracked; confirm
with `git status` and fall back to `Read` for untracked files.

## Phase 2 — Qualitative review

Run the standard diff review (logic correctness, pattern consistency, no unrelated churn), PLUS the
cross-source parity audit below. Capture each grep's command and result so the audit is auditable by
structure, not by careful reading.

### Cross-Source Parity Audit (mechanical — adapted from php-cross-source-parity.md)

**A. Pin sentence intact at all three locations.** The canonical pin sentence must remain verbatim and
single-instance at each location. Run (and make each self-signalling):
```bash
cd /data/projects/wp-component-editor/
PIN='tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.'
rg -F "$PIN" tests/fixtures/migrations/parity-cases.json; echo "fixture exit=$?"
rg -F "$PIN" src/lib/migrations/runner.test.ts; echo "ts exit=$?"
rg -F "$PIN" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php; echo "php exit=$?"
```
Each must return exactly one line. Zero hits at any location (the sentence was reworded, became
multi-line, or an Unicode char like `↔` was ASCII-approximated) is a **High** finding. Multiple hits
at one location (duplicated block) is **Medium**.

**B. `PreviewFailure` mirrors the authoritative PHP key set.** The TS `PreviewFailure` interface must
declare exactly `sectionPath`, `rule`, `reason`, `postId`, `postTitle`, `editUrl` — the key set the
PHP `RestController.php` failure-builder emits (read it as the canonical source). Read the
`PreviewFailure` interface in `src/admin/mass-migration/MassMigrationPage.tsx` and confirm the three
new fields are present with the types on the sibling `PendingChange` (`postId: number`,
`postTitle: string`, `editUrl: string`). A missing field, or a type mismatch against `PendingChange`,
is a **High** finding (the response carries them; the consumer would silently drop them).

**C. The two new types are distinct and the field-address `Path` is untouched.** Confirm:
- Two distinctly-named types exist (one type-1 identification, one type-2 descent) with contrasting
  docblocks, and neither is the field-address `Path`.
- The four type-1 sites (`MigrationFailure.sectionPath`, `migrateAfterReconcile`'s `sectionPath`
  param, the `migrateSections.ts` breadcrumb, the `useMigrationFailureDrain` read) now use the type-1
  name, NOT `Path`.
- `PreviewFailure.sectionPath` uses the type-2 name.
- **The field-address `Path` and its ~17 non-failure consumers are untouched.** Spot-check the diff
  does not modify `Path`'s definition or its field-navigation importers (`ComponentBody`,
  `ComponentList`, `FieldRenderer`, the contexts, `useFieldVisibility`, `path.ts`, `pathOptions.ts`,
  etc.). A change to any field-address `Path` consumer is a **High** finding (over-deletion — the
  refactor.md "what stays" failure mode).

Confirm the old overloaded use is gone where it should be — no failure-shape `sectionPath` still typed
as the generic `Path` (`refactors-replace`):
```bash
cd /data/projects/wp-component-editor/
rg -n 'sectionPath\s*:\s*Path\b' src/lib/migrations/ src/admin/mass-migration/ src/hooks/; echo "exit=$?"
```
Expect zero hits in the failure-shape files (a hit means a type-1 site still carries the generic
`Path`).

**D. PHP runner mirrors the TS `sectionPath` param; direction unchanged.** Confirm the PHP
`Runner::migrateAfterReconcile` now accepts a `$sectionPath` parameter and emits it at both
failure-append sites (no longer hardcoded `'sectionPath' => []`):
```bash
cd /data/projects/wp-component-editor/
rg -n 'function migrateAfterReconcile' site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
rg -n "'sectionPath'\s*=>\s*\\\$sectionPath" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php; echo "exit=$?"
rg -n "'sectionPath'\s*=>\s*\[\]" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php; echo "hardcoded-empty exit=$?"
```
The middle grep must return ≥1 (the param is emitted); a surviving hardcoded `'sectionPath' => []`
at a failure-append site is a **High** finding (the populated case cannot round-trip through PHP).
This PHP-runner change is the **expected, pre-approved deviation** the generator should have recorded —
its presence is correct, not a finding.

**E. Populated case authored against the strict comparator.** Read the new populated case in
`parity-cases.json`. Confirm: (a) `input.sectionPath` is set to a `[handle, id]` pair (both strings);
(b) the case's migration produces a failure (a missing/array target); (c)
`expected.failures[i].sectionPath` mirrors that pair verbatim; (d) each `expected.failures[i]` object
lists keys in the PHP runner's emission order — `sectionPath`, `rule`, `reason` — with `rule` as
`{from, to}` (from before to). A key-order divergence that passes Vitest `toEqual` but would fail PHP
`assertSame` is a **High** finding — and the `make test` run above is the backstop that should have
caught it (if `make test` passed AND the order looks wrong on read, re-examine: PHPUnit `assertSame`
is order-sensitive, so a green PHP suite is strong evidence the order is correct). Confirm existing
cases (no `input.sectionPath`) still default to `[]` and remain green.

**F. Both harnesses thread `input.sectionPath`.** Confirm `runner.test.ts` passes
`testCase.input.sectionPath ?? []` and `RunnerTest.php` passes `$case['input']['sectionPath'] ?? []`
as the 5th argument to `migrateAfterReconcile`. A harness that ignores `input.sectionPath` means the
populated case silently runs with `[]` and the parity is not actually exercised — **High** finding.

Record the audit as a small matrix in your handoff (Check | Status | Evidence), per the
php-cross-source-parity template's "Mechanical verification matrix".

## Output

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): the
verdict, per-check mechanical status (type-check / lint / test / build / php-test with verbatim output
for any failure; mark browser as `not-applicable`), the qualitative findings with severity, and the
Cross-Source Parity Audit matrix. Then write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
— tool-call friction only.
