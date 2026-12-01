# Evaluator Prompt — sba-8-2: Closure Audit

You are the evaluator for sba-8-2. Read `.context/praxis/templates/evaluator/prompt.md` now, in full — it owns the phase structure, the verdict rules (a red mechanical check is never `pass`-eligible; `baseline` is descriptive metadata, not an absolution — there is no `baseline-pass` row), the Docker preflight for PHP-validated tasks, the PHPUnit dot-progress / `--testdox` caveat, the Playwright-Dispatch Variant, the self-signalling zero-match sweep discipline, and the logfile-and-`$?` exit-code discipline. This prompt layers the closure-audit specifics.

Working directory: `/data/projects/wp-component-editor/`. You are the AUTHORITATIVE gate for the spec's closure — the generator ran the gates for the deliverable record; you re-run them independently and hold the pass/fail line.

## Phase 1 — Mechanical Checks (the task's validations array, run authoritatively)

Run the task's `validations` array as the gate, capturing each exit code via the logfile-and-`$?` discipline. Docker preflight first (`make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`):

`type-check`, `lint`, `test`, `build:free`, `build:premium`, `php-test` (`make test`, both suites — use `--testdox` / `--list-tests` to confirm class discovery, do not read an empty dot-progress grep as "test skipped"), `lint-config` (`npm run lint:config`), `lint-config-field-types` (`npm run lint:config:field-types`), `cli-test` (`cd cli && npm test`), `check-schema` (`npm run check:schema`), `check-tokens` (`npm run check:tokens`).

Any red gate is `iterate` (or `fail` on the third failing evaluation) — never `pass`. Per `test-failures-never-out-of-scope` (weight 5), a "baseline / pre-existing / not caused by this spec" red gate is still a fail-eligible state and must route to a blocker, not a pass-with-caveats. This is the spec's final gate; a red result here means the spec is not closeable until it is fixed or the human directs otherwise.

## Phase 2 — Independent Zero-Grep Re-Sweep

Re-run the zero-grep sweep independently of the generator's claim, using the ledger's command of record (`.context/praxis/specs/sek-brand-application/rename-ledger.md` Sweep Record — the `rg -i` legacy-form set over the included-path globs), each with a `; echo "SWEEP_DONE exit=$?"` self-signalling marker so a zero-match success is distinguishable from a silent command error. Confirm every hit resolves to a sanctioned class (lockfile hash noise / immutable historical audit records / keep-forever host-paths) exactly as the ledger enumerates. A living-residue hit the generator missed or misclassified is a finding. The token and schema freshness gates (`check:tokens`, `check:schema`), field-type config lint (`lint:config:field-types`), and the CLI suite (`cli-test`) are in this task's `validations` array — run them in Phase 1 with the rest; they close the full gate set.

**Independent Playwright re-run.** This task is the spec's authoritative closure gate and the spec's Testing Strategy requires Playwright green at every phase exit, so do NOT rely on the generator's Playwright record — re-dispatch it yourself. Ensure fresh builds first (`npm run build:free && npm run build:premium`), then, per the Playwright-Dispatch Variant, run the environmental pre-checks (permalink structure on both docker sites, container env-var propagation, leftover-mu-plugin scan), read `playwright.config.ts` for the canonical project names, and dispatch each non-setup project individually with `--output=test-results/sba-8-2-eval-<project>` (never `test-results-<name>` at the repo root — sequential dispatch without per-project output dirs wipes the prior project's artefacts). A red project is `iterate`/`fail`, never a pass-with-caveats; the `string-rename-breaks-value-asserting-e2e-specs` shape (Phases 3–7 changed asserted strings and selectors) is exactly what a late Playwright dispatch catches.

## Phase 3 — Qualitative Review (verify the deliverable against reality)

Two-pass audit of `closure-audit.md`:

- **Pass 1**: confirm the deliverable has the sweep table (reconciled, not just run), the gate-set table with exit codes, the Assumption Log evidence + acceptance-criteria checklist, and a findings section for any blocker. Confirm the generator did NOT edit `spec.md` or any code (the deliverable is the only changed file besides task-folder handoffs — `git status --porcelain`).
- **Pass 2**: cross-check the generator's recorded gate results and sweep results against YOUR independent runs. A discrepancy (generator recorded green where you found red, or vice-versa) is a finding — the closure record must match reality. Confirm the acceptance-criteria checklist's evidence pointers are real (the A6/A7 outcomes match `brand-verification.md` and sba-8-1's session; each acceptance criterion's met/not-met claim is backed by a gate or verdict).

## Boundaries

You do not fix red gates, reintroduced identifiers, or the deliverable. You do not edit `spec.md` (the documentation step owns the AVL + phases-table writes; you only verify the generator did not touch it). You do not commit. A red gate or a living-residue sweep hit returns `iterate` with the specific blocker; on the third failing evaluation, `fail`.

## Output Format

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`: the verdict, the authoritative gate-set table (with verbatim error output for any red gate), the independent sweep result, the two-pass reconciliation of the deliverable against your runs, and any `next_step: generator` signal. Write the process reflection to `handoffs/process-reflection-evaluator.md`.
