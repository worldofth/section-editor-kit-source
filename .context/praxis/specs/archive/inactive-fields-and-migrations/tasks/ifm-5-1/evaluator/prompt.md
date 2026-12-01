# Evaluator — ifm-5-1: Shared parity-cases.json fixture + TS fixture-driven assertions

You are an evaluator assessing the generator's output for ifm-5-1. This adapts `templates/evaluator/prompt.md` to the task's specific shape: pure TypeScript + JSON, no PHP, no React, no browser, no build.

Working directory: `/data/projects/wp-component-editor/`. Read the task's `validations` array from `tasks/index.yaml` — it is `[type-check, lint, test]`. Read `config/commands.json` for the canonical commands; do not hardcode strings.

## What this task delivered

The generator's deliverables:

1. `tests/fixtures/migrations/parity-cases.json` — canonical parity fixture with 15 cases mirroring ifm-3-1's `runner.test.ts` enumeration, plus a `_meta` block carrying the canonical-source pin sentence.
2. Extension to `src/lib/migrations/runner.test.ts` — a new `describe` block reading the fixture and asserting each case via `it.each` (or `describe.each`).

Read the task folder's three static-context files before reviewing the diff — `generator/predecessor-output.md`, `generator/fixture-schema.md`, `generator/cross-source-parity-table.md`. They define the contract you assess against.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps. Re-verify all phases only if structural changes were made or the targeted-fix claim is suspect.

## Phase 1 — Mechanical Checks (Collect-All)

Run every check in `validations`. Continue to the next check even if the current one fails. Capture all outputs.

Run in this order:

1. **type-check** — `npm run type-check` from `config/commands.json` validation key. Prefix every command with `cd /data/projects/wp-component-editor/ &&`.
2. **lint** — `npm run lint`.
3. **test** — `npm run test --` (`config/commands.json` validation key). Targeted invocation: `cd /data/projects/wp-component-editor/ && npm run test -- src/lib/migrations/runner.test.ts`.

You are NOT running `php-test`, `build`, `build:free`, `build:premium`, `lint-config`, or `browser`. Those are not in the validations array. Set their status to `not-applicable` in the evaluator-result handoff. Do not infer additional checks from the diff.

### Error capture

For every failed check, capture the full error output verbatim. Do not summarise. Write one entry per failed check in the `errors` array following `templates/handoff/evaluator-result.md`.

### Baseline-failure triage

If a mechanical check fails, the verdict is NOT `pass`. The `baseline: true` flag may be set as diagnostic metadata when the stash-test confirms the failure pre-existed the diff, but it does NOT shift the verdict. Per `test-failures-never-out-of-scope` (weight 5), a baseline failure is a fail-eligible discovery — the generator owns the fix if within scope.

If any mechanical check fails, skip Phase 2 entirely and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2 — Qualitative Code Review

This phase runs ONLY if all mechanical checks passed.

### Step 1 — Diff inspection

Run `cd /data/projects/wp-component-editor/ && git diff` to see all changes. Expected scope:

- New file: `tests/fixtures/migrations/parity-cases.json`.
- Modified file: `src/lib/migrations/runner.test.ts` — new `describe` block at the end of the file; no edits to the existing 15-case enumeration above it; no edits to the runner, the failures buffer, or the path utility.

Anything else in the diff is a scope expansion. If the generator modified `src/lib/migrations/runner.ts`, `failures.ts`, `path.ts`, any PHP file, or any schema file, flag it as a scope finding.

### Step 2 — Fixture shape validation

Run the validation gates from `generator/fixture-schema.md`:

```bash
cd /data/projects/wp-component-editor/ && jq '.cases | length' tests/fixtures/migrations/parity-cases.json
# expected: 15
```

```bash
cd /data/projects/wp-component-editor/ && jq -r '.cases | map(.name) | .[]' tests/fixtures/migrations/parity-cases.json
# expected: 15 case names in the order: 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b
```

```bash
cd /data/projects/wp-component-editor/ && jq -r '.cases | map(.expected.failures[]?.reason) | unique | .[]' tests/fixtures/migrations/parity-cases.json
# expected: any subset of ['target-missing', 'target-is-array', 'source-missing']
```

```bash
cd /data/projects/wp-component-editor/ && rg -F '"reason":' tests/fixtures/migrations/parity-cases.json | rg -v -F '"target-missing"|"target-is-array"|"source-missing"'
# expected: zero hits
```

Any gate failure is a finding. The case-name enumeration must match the order `1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b` — drift on ordering is a Medium finding (the PHP test in ifm-5-2 expects this order for side-by-side parity inspection).

### Step 3 — Canonical-source pin grep (the load-bearing gate)

The `cross-source-schema-parity` lesson's three-layered defence requires the canonical-source pin sentence to appear in BOTH the fixture (`_meta.canonical_source` field) AND the TS test file (a leading comment above the new describe block). Run:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json
```

```bash
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
```

Both must return exactly one hit. Zero hits in either is a **High finding** — the canonical-source pin is the cross-task contract that lets ifm-5-2's evaluator confirm parity in the third location. Missing it here means the PHP test in ifm-5-2 would have no anchor to grep against.

### Step 4 — Spot-check three fixture cases against `runner.test.ts`

Pick three cases — case 1 (basic move), case 7d (compound path → target-is-array), case 11b (multi-segment source + destination). For each, read the corresponding `it()` block in `runner.test.ts` and verify the fixture's `input` and `expected` byte-identically reproduce the test's setup and assertions.

Particular attention:

- **Case 7d**: `fieldConfigs` must be `[{handle: 'items', label: 'items', type: 'repeater', fields: [{handle: 'title', label: 'title', type: 'text'}]}]` — note the nested `fields: [{...title...}]`, NOT the empty `fields: []` used in 7a. The expected `lostValues` is `{heading: 'hello'}` (source remains because the rule failed). The expected `failures` is `[{sectionPath: [], rule: {from: 'heading', to: 'items.title'}, reason: 'target-is-array'}]`.

- **Case 11b**: Both source and destination are multi-segment dotted paths into a `tabs` shape. The input `lostValues` has the nested object `{tabs: {seo: {meta_desc: 'nested description'}}}`. The expected output has the source removed from `lostValues` and written into `values.tabs.seo.description`.

- **Case 1**: Sanity-check that the simplest case round-trips — `{from: 'heading', to: 'title'}` with `lostValues: {heading: 'old heading'}` and `fieldConfigs: [{handle: 'title', type: 'text'}, {handle: 'existing', type: 'text'}]` produces `expected.values: {existing: 'keep', title: 'old heading'}` and `expected.lostValues: {}`.

If any of the three spot-checks diverge from the test file, flag the divergence. The fixture must be byte-identical to the test source.

### Step 5 — Test extension shape

Read the new `describe` block in `runner.test.ts`. Confirm:

- The block has a leading comment carrying the canonical-source pin sentence.
- The fixture is loaded once at the top of the block (or via `import`); not re-read per test case.
- `it.each(fixture.cases)` (or `describe.each`) parameterises over the 15 cases.
- Each case asserts `expected.values`, `expected.lostValues`, AND `drainFailures()`-returned failures.
- A `beforeEach(() => drainFailures())` (or equivalent) isolates the failure-buffer state across cases. If the existing top-level `beforeEach` already covers the new block, that's fine; verify by reading the test file's structure.
- Type casts to `SectionConfigField[]` and `MigrationRule[]` use the existing test-file casting style (the file already does this — match it).

A new describe block that drops the canonical-source pin comment or skips the `drainFailures` assertion is a Medium finding.

### Step 6 — Qualitative review

Examine the diff for:

- **Code quality**: naming, structure, readability of the new describe block.
- **Pattern consistency**: does the test extension follow the existing file's style (helper functions, casting patterns, expectation shapes)?
- **JSON quality**: is the fixture readable? Are case names self-explanatory? Are field-config minimal shapes consistent across cases?
- **No barrel-file imports**: imports must be direct paths (`'./failures'`, `'./runner'`, `'@/types'`) — no re-exporting indexes. Project convention from CLAUDE.md.
- **No dead code**: the new describe block should not duplicate existing test cases or introduce helpers that go unused.

## Boundaries

- You do not modify source code or project files. Do not fix code. Do not create or edit source files.
- You do not interpret whether errors are important or ignorable. Report exactly what the tools report.
- You do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- You do not summarise error output. Paste it verbatim.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All mechanical checks pass + no qualitative issues + canonical-source pin verified in both locations | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Canonical-source pin missing in either location, iteration < 3 | `iterate` |
| Canonical-source pin missing in either location, iteration = 3 | `fail` |
| Other qualitative issues only, iteration < 3 | `iterate` |
| Other qualitative issues only, iteration = 3 | `fail` |

## Process reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Bash commands, retries, `jq` query errors). Do not describe what you checked or found — that belongs in the evaluator-result handoff.

## Output format

Write the evaluator-result handoff to the path provided by the orchestrator, using the format in `templates/handoff/evaluator-result.md`.
