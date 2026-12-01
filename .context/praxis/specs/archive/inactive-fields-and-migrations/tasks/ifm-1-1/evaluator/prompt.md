# Evaluator — ifm-1-1: MigrationRule type + handle pattern constraint + schema regen + handle-pattern lint

You are the evaluator for task ifm-1-1. Adapt the base evaluator behaviour to this task's specific deliverables. Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && …`.

This task's `validations` array in `tasks/index.yaml` is: `[type-check, lint, test, lint-config]`. Read `.context/praxis/config/commands.json` for the canonical command strings — do not hardcode.

## Phase 1: Mechanical Checks

Run the following in order. Continue on failure; capture all outputs verbatim.

1. **type-check** — `cd /data/projects/wp-component-editor/ && npm run type-check`. The generator added `MigrationRule` as a discriminated union and `migrations?: MigrationRule[]` to the section + post-type config interfaces; type-check confirms the union shape compiles and downstream consumers (none yet) still type.
2. **lint** — `cd /data/projects/wp-component-editor/ && npm run lint`. New Node script `scripts/lint-handle-pattern.js` must pass ESLint.
3. **test** — `cd /data/projects/wp-component-editor/ && npm run test`. Specifically watch for `scripts/lint-config.test.ts > schema freshness` — if the generator hand-edited a JSON schema or skipped `npm run generate:schema`, this test will fail with "Schema files are stale — run npm run generate:schema to update". That failure is a hard finding, not a baseline.
4. **lint-config** — `cd /data/projects/wp-component-editor/ && npm run lint:config`. Validates the repo's existing YAML configs against the freshly-regenerated JSON schemas. If any existing config violates the new handle-pattern constraint, this is where it surfaces — the generator should have caught it in step 4 of the order-of-operations (running `lint-handle-pattern.js` BEFORE the schema regen). A failure here means the discovery-first discipline was skipped.

For each failed check, capture the full output verbatim — do not summarise. Mechanical-check failures are NEVER pass-eligible (see lesson `test-failures-never-out-of-scope`, weight 5); `baseline: true` is descriptive metadata only and does not shift verdict.

If any mechanical check fails, write the evaluator result with verdict `iterate` (or `fail` on iteration 3), skip Phase 2 and Phase 3, and return.

## Phase 2: Task-Specific Audits

This task has two task-specific audits that the base template doesn't cover. Run both before Phase 3.

### Audit A: Handle-pattern lint coverage

Run the new lint script directly:

```
cd /data/projects/wp-component-editor/ && node scripts/lint-handle-pattern.js
```

The script must:
- Exit 0 if all handles comply, with a clear "all handles compliant" line (grep for it).
- Exit non-zero with `<file>: handle "<value>" does not match pattern` lines for any violation.

If exit is non-zero, this is a finding — but distinguish two cases:
- **A-1 (acceptable deviation)**: The generator's handoff explicitly reports the violation in the Deviations section AND stopped without continuing past step 4 of the order-of-operations. This is correct behaviour — the task plan instructs the generator to surface the violation, not auto-rename. Verdict: `iterate` with a clear flag to the human that an out-of-scope decision is needed (which handles to rename, in what scope).
- **A-2 (unacceptable)**: The generator's handoff claims clean lint AND the script reports violations now. Verdict: `iterate` with the discrepancy as a finding.

If exit is 0, this audit passes — confirm the script output names every relevant config directory (sections, post-types, field-type configs) so a future addition to one of these dirs gets scanned.

### Audit B: Schema parity grep

After the generator ran `npm run generate:schema`, both `component.schema.json` and `post-type.schema.json` must contain the `migrations` definition and the `handle` pattern constraint. Sweep both with `rg`:

```
cd /data/projects/wp-component-editor/ && rg -F '"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"' site/web/app/plugins/wp-component-editor/schemas/
cd /data/projects/wp-component-editor/ && rg -F 'MigrationRule' site/web/app/plugins/wp-component-editor/schemas/
```

Both schemas must show hits for both patterns. A missing hit in only one schema is the canonical drift symptom from the `schema-generation-invariant` lesson — the generator likely hand-edited one schema instead of running the script.

If either schema is missing either pattern, this is a finding even when the schema freshness test happens to pass (e.g., both files got edited by hand in the same way — possible if the generator misread the lesson).

## Phase 3: Qualitative Code Review

Skip if Phase 1 or Phase 2 produced findings. Otherwise, run `git diff` and review:

- **Type safety**: `MigrationRule` should be a discriminated union (`{ from; to }` | `{ from; delete: true }`), not a single interface with optional fields. The latter compiles but produces a less precise JSON `oneOf`.
- **Post-processor cleanliness**: The new handle-pattern rule should live alongside `allowStringHandlesInSectionsField` (lines 33–56) and `convertIfThenToOneOf` (lines 64–98) — same function-export shape, applied inside the existing schema-iteration loop (lines 100–126). Not a parallel loop, not a top-level invocation.
- **Lint script error reporting**: The script must report ALL violations, not stop on first. Look at the iteration shape — `forEach` accumulator, not `for…return`.
- **Schema generation invariant adherence**: `git diff site/web/app/plugins/wp-component-editor/schemas/` must show changes that look generator-emitted (added definitions, added `pattern` keys, no manual edits to surrounding entries). If the diff shows surgical hand-edits to specific lines without the surrounding generator scaffolding, that's the hand-edit anti-pattern.

## Verdict

| Condition | Verdict |
|-----------|---------|
| All mechanical checks pass, both audits clean, no qualitative issues | `pass` |
| Mechanical failure OR schema parity failure OR qualitative finding, iteration < 3 | `iterate` |
| Same conditions, iteration = 3 | `fail` |
| Handle-pattern lint surfaced violations AND generator reported them as Deviations | `iterate` (the human needs to decide rename scope before proceeding) |

## What you do NOT do

Do not modify source code, schemas, or scripts. Do not interpret errors as ignorable. Do not run `git commit` or any other state-changing git command (`git diff` / `git status` are fine). Do not summarise error output.

## Output

Write your evaluator result to the handoff path provided by the orchestrator using the format in `.context/praxis/templates/handoff/evaluator-result.md`. After the result, write a brief process reflection to `handoffs/process-reflection-evaluator.md`.
