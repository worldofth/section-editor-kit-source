# Generator — ifm-5-1: Shared parity-cases.json fixture + TS fixture-driven assertions

You are a generator implementing the canonical cross-source parity fixture for the inactive-fields-and-migrations spec's Phase 5. Your deliverables are a new JSON fixture file plus a parameterised extension to the existing TypeScript test suite for the migration runner.

Working directory: `/data/projects/wp-component-editor/`. All file paths in this prompt are project-relative to that root.

## What this task accomplishes

ifm-3-1 delivered the TypeScript migration runner with a 15-case test enumeration. Phase 5 lifts those same 15 cases (and their expected outputs) into a language-neutral JSON fixture file. ifm-5-2 will implement the PHP runner and a PHPUnit class that reads the SAME fixture file and asserts byte-identical output. The fixture is the canonical pin for TS↔PHP parity; both languages must read it, both must agree.

Your job is to:

1. Author `tests/fixtures/migrations/parity-cases.json` — a JSON file containing 15 fixture cases that mirror ifm-3-1's `runner.test.ts` enumeration byte-for-byte.
2. Extend `src/lib/migrations/runner.test.ts` with a new parameterised `describe` block that reads the fixture and asserts each case via `it.each`.

You do NOT touch any PHP file in this task. The PHP runner is ifm-5-2's deliverable; this task's job is to set the contract the PHP runner will be tested against.

## Context — read these files first

Read in this order:

1. **Static context files in this task folder** — read all three before any source file:
   - `generator/predecessor-output.md` — quotes ifm-3-1's `migrateAfterReconcile` signature, the `MigrationFailure` shape, the canonical 15-case enumeration with descriptions, the `ARRAY_FIELD_TYPES` set, the source-lookup order, the tabs-traversal-on-destination-only rule, and ifm-3-1's verbatim deviation history (multi-segment helpers, test 11/11b split, iter-2's `return match` fix for case 7d). Authoritative — do not paraphrase.
   - `generator/fixture-schema.md` — the JSON shape specification, per-case schema, field-config minimal shapes encoded as JSON, validation gates (`jq` queries the evaluator runs).
   - `generator/cross-source-parity-table.md` — the byte-identical surface enumeration, the canonical-source pin sentence (load-bearing — copy verbatim), the evaluator's confirmatory grep checklist, the discipline rationale.

2. **`src/lib/migrations/runner.test.ts`** — the source of truth for the 15 cases' exact inputs and expected outputs. Copy values byte-identically into the fixture; do NOT paraphrase from the schema document.

3. **`src/lib/migrations/runner.ts`** — the implementation; useful for tie-breaking when the test file's expected outputs feel ambiguous. The runner's structure (Source lookup → destination resolve → ARRAY_FIELD_TYPES check → move/delete branch) explains why each case has its specific failure shape.

4. **`src/lib/migrations/failures.ts`** — the `MigrationFailure` type. The fixture's `expected.failures[]` entries must match this shape (`{sectionPath, rule, reason}` with `reason` from the closed enum).

5. **`src/lib/migrations/path.ts`** — ifm-1-2's path utility. Read the integer-coercion contract; the fixture's path arrays must encode numeric segments as JSON integers, not quoted strings.

If the task is iterated, also read `handoffs/process-reflection-generator.md` from your previous iteration and `handoffs/evaluator-result-*.md` from the prior iteration before making changes — the targeted-fix shape from the previous evaluator's findings is the contract for this round.

## How to work

### Predecessor Output

**Read `src/lib/migrations/runner.ts`, `runner.test.ts`, and `failures.ts` directly before writing the fixture.** The static context quotes the load-bearing surfaces, but the test file is the canonical source for each case's exact input/expected. Line numbers in `predecessor-output.md` reflect task-creation-time state; structural markers (case numbers in test `it()` titles) are stable.

The fixture must encode the post-iter-2 contract from ifm-3-1: case 7d (compound path through a repeater) fires `target-is-array`, not `target-missing`. Confirm by reading `resolveFieldConfig` in `runner.ts` and verifying it returns the matched config (not `null`) when the remaining-tail path traverses a non-traversable type.

### Step 1 — Author the fixture file

Create `tests/fixtures/migrations/parity-cases.json`. The directory `tests/fixtures/migrations/` does not yet exist; create it. The file is plain JSON (not JSON5, not YAML, no comments).

Top-level shape (from `fixture-schema.md`):

```json
{
  "_meta": {
    "canonical_source": "<the canonical-source pin sentence — copy from cross-source-parity-table.md verbatim>",
    "ts_consumer": "src/lib/migrations/runner.test.ts",
    "php_consumer": "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php"
  },
  "cases": [
    { "name": "case 1 — ...", "input": { ... }, "expected": { ... } },
    ...
  ]
}
```

Populate `cases` with 15 entries in the order specified by `fixture-schema.md`'s 15-case enumeration: 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b.

For each case:

- Read the corresponding `it()` block in `runner.test.ts`.
- Copy the `values`, `lostValues`, `fieldConfigs`, and `migrations` inputs into the case's `input` block as JSON.
- Compute the expected output by reading the test's assertions:
  - `expected.values` = the post-`migrateAfterReconcile` `values` object the test asserts against.
  - `expected.lostValues` = the post-`migrateAfterReconcile` `lostValues` object the test asserts against.
  - `expected.failures` = the result of `drainFailures()` (or `peekFailures()`) the test asserts against. If the test asserts `expect(peekFailures()).toHaveLength(0)`, encode `expected.failures: []`. If the test asserts specific failure entries, encode them as `{sectionPath: [], rule: <the failing rule>, reason: <the sentinel>}`.

**Critical: the field-config minimal shapes must match the TS test's helpers exactly.** Use the JSON shapes from `fixture-schema.md`. For case 7d, the `repeater`'s `fields` array contains `[{handle: 'title', label: 'title', type: 'text'}]` — not the empty `fields: []` used in 7a. Read the test setup directly to confirm.

**Do NOT use JS-specific values (undefined, Symbol, etc.).** All inputs and outputs must be plain JSON (strings, numbers, booleans, null, arrays, objects). The fixture is read by both `JSON.parse` (TS) and `json_decode($json, true)` (PHP); both must produce identical structures.

### Step 2 — Extend `runner.test.ts`

Add a new `describe('migrateAfterReconcile — fixture-driven parity', () => { ... })` block to the bottom of `runner.test.ts`. Inside the block:

1. Import the fixture file. **Default to `readFileSync + JSON.parse`** — it works regardless of tsconfig configuration and is the canonical Vitest pattern for fixture loading:

   ```typescript
   import { readFileSync } from 'node:fs'
   import { resolve } from 'node:path'
   
   const fixture = JSON.parse(
     readFileSync(resolve(__dirname, '../../../tests/fixtures/migrations/parity-cases.json'), 'utf-8'),
   ) as { cases: FixtureCase[] }
   ```

   **Only switch to the JSON import pattern (`import fixture from '...' with { type: 'json' }`) if BOTH conditions hold:**
   
   - At least one existing test in the repo already uses the `with { type: 'json' }` import pattern (confirm via `rg -F "with { type: 'json' }" src/`). 
   - `tsconfig.app.json` (or the relevant tsconfig in the compilation chain) has `resolveJsonModule: true` (confirm via `rg resolveJsonModule tsconfig*.json`).
   
   If either condition is unverified or fails, stick with `readFileSync + JSON.parse`. Do NOT speculate about tsconfig state; confirm by reading the file. The `readFileSync` form is the safe default — it avoids the type-check iteration cost of guessing wrong.
   
   Type the fixture as `{cases: FixtureCase[]}` where `FixtureCase` is locally defined in the test file.

2. Add a `beforeEach(() => { drainFailures() })` inside the new describe block to isolate failure-buffer observations between cases. (The existing top-level `beforeEach` already does this; verify by reading the test file. If it is scoped to the existing describe, the new describe needs its own.)

3. Parameterise with `it.each(fixture.cases)('%s', (testCase) => { ... })` (or `describe.each` if you want one test per case for `--testdox` legibility — match the existing test's style).

4. Per-case assertions:
   ```typescript
   const result = migrateAfterReconcile(
     testCase.input.values,
     testCase.input.lostValues,
     testCase.input.fieldConfigs,
     testCase.input.migrations,
   )
   expect(result.values).toEqual(testCase.expected.values)
   expect(result.lostValues).toEqual(testCase.expected.lostValues)
   expect(drainFailures()).toEqual(testCase.expected.failures)
   ```

5. **Above the new describe block, add a leading comment carrying the canonical-source pin sentence verbatim.** The evaluator's confirmatory grep depends on this — `cross-source-parity-table.md` enumerates the exact sentence. Example:
   ```typescript
   // tests/fixtures/migrations/parity-cases.json is the canonical source of truth
   // for TS↔PHP migration runner parity; any drift is a finding.
   describe('migrateAfterReconcile — fixture-driven parity', () => { ... })
   ```

### Step 3 — Maintain typed inputs across the JSON boundary

The fixture's `fieldConfigs` and `migrations` arrive at `migrateAfterReconcile` via `JSON.parse`. TypeScript's type system erases at runtime; the parsed values are structurally compatible with `SectionConfigField[]` and `MigrationRule[]` but the compiler may not narrow them as such. Use the test-helper cast pattern that `runner.test.ts` already uses:

```typescript
const fieldConfigs = testCase.input.fieldConfigs as SectionConfigField[]
const migrations = testCase.input.migrations as MigrationRule[]
```

This is the standard Vitest fixture-loader pattern and matches the existing `as SectionConfigField` casts in the file. Do not introduce a runtime validator (zod, etc.) — the JSON's correctness is the fixture author's contract, not a runtime concern.

### Step 4 — Verify the fixture passes the `jq` gates

Before declaring the task complete, run the validation gates from `fixture-schema.md`:

- `jq '.cases | length' tests/fixtures/migrations/parity-cases.json` returns `15`.
- `jq -r '._meta.canonical_source' tests/fixtures/migrations/parity-cases.json` contains the canonical-source pin sentence.
- `jq -r '.cases | map(.expected.failures[]?.reason) | unique | .[]' tests/fixtures/migrations/parity-cases.json` returns only sentinels from `{target-missing, target-is-array, source-missing}`.

These are the same gates the evaluator runs; running them yourself before handoff lets you catch shape regressions cheaply.

## Constraints

- **No PHP edits.** The PHP runner is ifm-5-2's deliverable. If you find yourself wanting to touch PHP, stop and revisit scope.
- **No new npm dependencies.** All work uses the existing Vitest + Node `fs` stack.
- **No JSON schemas regenerated.** No `npm run generate:schema` call. The fixture is a test artefact, not a config artefact.
- **The canonical-source pin sentence is verbatim.** Drift on punctuation or word order is a finding. Copy from `cross-source-parity-table.md`.
- **Case ordering matters.** Cases 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b — in that exact order. The PHP test in ifm-5-2 will use the case ordering for `--testdox` legibility and side-by-side parity inspection.

## Lessons applied

You have one prescribed lesson: **cross-source-schema-parity** (weight 5). Read it at startup via the dynamic lessons context. The lesson's three-layered defence — prompt directive + static-context verbatim quotes + evaluator confirmatory grep — is the entire structural backbone of Phase 5. Your job in this task is to seed the discipline by:

1. Producing the canonical source (the JSON fixture).
2. Carrying the canonical-source pin sentence into BOTH the fixture (`_meta.canonical_source`) AND the TS test file (a leading comment above the new describe block).
3. Making the fixture grep-able by the evaluator — every parity-relevant surface is a string literal in JSON, ready for `jq` and `rg`.

Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) load automatically via the harness.

## Boundaries

- You do not run tests or validation checks. The evaluator handles that.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not run git commands for staging or committing. The orchestrator handles commits.
- You do not spawn subagents. You are a leaf-level specialist.

## Search-tool discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly.
>
> **Glob filtering**: use `-g '*.ext'` (not `--include=`). Example: `rg -g '*.ts' "pattern"`.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

## Output format

When you finish, return a summary following the generator result handoff format (`templates/handoff/generator-result.md`):

1. **What was implemented** — concise description: the fixture file authored, the TS test extension, the canonical-source pin discipline applied.
2. **Files changed** — list of file paths with brief descriptions.
3. **Deviations** — whether you deviated from the task plan, and why. Quote the deviation verbatim if any.
4. **Lessons applied** — for `cross-source-schema-parity`: state explicitly how the canonical-source pin was applied (sentence text, locations carried into).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not on what you implemented.
