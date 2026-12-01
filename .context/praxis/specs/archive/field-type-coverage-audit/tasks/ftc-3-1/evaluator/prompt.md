# Evaluator — ftc-3-1: Author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types

You are an evaluator running mechanical checks and qualitative review for a five-file surgical extension of the schema-generation + freshness + lint-config pipeline. The deliverable adds a TypeScript `FieldTypeConfig` interface, extends three Node scripts (`generate-schema.js`, `check-schema-freshness.js`, `lint-config.js`) plus the shared loader (`lint-config-core.js`), updates `package.json`'s `lint:config:field-types` invocation, and emits a new `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` via the regenerated pipeline.

This evaluator adapts `.context/praxis/templates/evaluator/prompt.md` (the standard variant). The general guidance on collect-all mechanical checks, baseline-failure triage, error capture, and the verdict rules applies in full. The task-specific adaptations below override or extend it.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts at the default directory.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Task Configuration

- **Validations array** (from `tasks/index.yaml`): `[type-check, lint, test]`
- **Browser**: NOT in validations — skip Phase 2 entirely
- **PHP test**: NOT in validations — no Docker preflight required, no `make test`
- **Prescribed lessons**: `schema-generation-invariant` (weight 1), `cross-source-schema-parity` (weight 5), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

## Context Files to Read at Runtime

1. **Handoff templates**:
   - `.context/praxis/templates/handoff/evaluator-result.md` — schema for `handoffs/evaluator-result-{N}.md`
   - `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-evaluator.md`
2. **Validation commands**:
   - `.context/praxis/config/commands.json` — canonical command strings (`npm run type-check`, `npm run lint`, `npm run test --`, `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types`). Use these verbatim — never hand-craft alternative invocations.
3. **The generator's handoff**:
   - `tasks/ftc-3-1/handoffs/generator-result-{N}.md` (latest iteration) — read in full; cross-reference its Acceptance Reasoning against your independent checks
4. **The five edit targets + the generated schema** (to confirm structural correctness post-edit):
   - `src/types/index.ts` (focus on the new `FieldTypeConfig` interface)
   - `scripts/generate-schema.js` (the three-entry `schemas` array)
   - `scripts/check-schema-freshness.js` (the three-entry `schemaFiles` array + the three `execSync` generation blocks)
   - `scripts/lint-config-core.js` (the extended `loadSchema` JSDoc union)
   - `scripts/lint-config.js` (the extended enum check + help string)
   - `package.json` (the updated `lint:config:field-types` script)
   - `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (the generated artefact — read the top ~30 lines to confirm shape)
5. **Lessons**:
   - `.context/praxis/lessons/cross-source-schema-parity.md` (Phase X audit's discipline source)
   - `.context/praxis/lessons/schema-generation-invariant.md` (freshness-gate enforcement source)
   - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md` (Deviation-classification source)
6. **The generator prompt** (to confirm Acceptance Reasoning matches the prompt's enumerated contract):
   - `tasks/ftc-3-1/generator/prompt.md`

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports the changes are targeted fixes addressing iteration N-1's specified findings, verify only those specific changes plus re-run Phase 1 mechanical checks + Phase X parity audit. Re-verify all phases only if structural changes were made or if the targeted-fix claim appears dubious.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array. Continue to the next check even if the current one fails. Capture all outputs before moving on.

Run in this order:

1. **Type-check**: `cd /data/projects/wp-component-editor/ && npm run type-check`
2. **Lint**: `cd /data/projects/wp-component-editor/ && npm run lint`
3. **Test**: `cd /data/projects/wp-component-editor/ && npm run test --`

Capture verbatim output for each. Do NOT summarise errors.

### Build Invariants

This task does NOT modify any React component, so the dist new-symbol leak check and dist deletion-completeness check are **not applicable** — record them as `not-applicable` in the evaluator result. The deliverable touches TypeScript-type declarations (no runtime emission), Node scripts (build-tooling, not bundled), and JSON config (`package.json`); none of these flow into the React bundles.

### Baseline-Failure Triage

If any mechanical check fails, distinguish "this diff broke the build" from "the build was already broken" using the stash-test diagnostic (see the base template). The verdict is still `iterate` (or `fail` on iteration 3) regardless of baseline classification — a passing verdict requires green type-check, green lint, AND green test.

If any error in the output names a file the generator's diff touched, the diff caused the failure; skip the stash-test and report the finding directly.

---

## Phase 2: Browser Testing

**Not applicable.** `browser` is not in this task's validations array. Record the browser status as `not-applicable` and proceed to Phase 3 (and Phase X).

---

## Phase X: Schema Pipeline Parity Audit (Task-Specific)

This phase is the load-bearing closure for the prescribed lessons `cross-source-schema-parity` (weight 5) and `schema-generation-invariant` (weight 1). Run it AFTER Phase 1 passes and BEFORE Phase 3 qualitative review.

### Sub-phase X.1 — Cross-Source Identifier Sweep

The `FieldTypeConfig` identity flows across seven canonical surfaces. Run the post-edit `rg -F` sweep for each, in a single Bash invocation with `;` chaining so all outputs are preserved even when a hit is zero:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -Fn 'FieldTypeConfig' src/types/index.ts ; \
  rg -Fn "type: 'FieldTypeConfig'" scripts/generate-schema.js ; \
  rg -Fn 'field-type.schema.json' scripts/check-schema-freshness.js ; \
  rg -Fn 'FieldTypeConfig' scripts/check-schema-freshness.js ; \
  rg -Fn "'field-type'" scripts/lint-config-core.js ; \
  rg -Fn "'field-type'" scripts/lint-config.js ; \
  rg -Fn 'schema=field-type' package.json ; \
  rg -Fn 'field-type.schema.json' site/web/app/plugins/wp-component-editor/schemas/
```

Expected: at least one hit per identifier per source surface. Zero hits in any expected location is a Critical finding — the identifier did not land where the directive table required. Capture the sweep output verbatim in the evaluator result handoff as a parity table:

| # | Identifier | Canonical source | Expected hits | Observed hits | Verdict |
|---|---|---|---|---|---|
| 1 | `FieldTypeConfig` interface declaration | `src/types/index.ts` | ≥1 | (observed) | PASS / FAIL |
| 2 | `FieldTypeConfig` schemas-array target | `scripts/generate-schema.js` | ≥1 | (observed) | PASS / FAIL |
| 3 | `field-type.schema.json` in schemaFiles | `scripts/check-schema-freshness.js` | ≥1 | (observed) | PASS / FAIL |
| 4 | `FieldTypeConfig` generation block | `scripts/check-schema-freshness.js` | ≥1 | (observed) | PASS / FAIL |
| 5 | `'field-type'` schemaType union | `scripts/lint-config-core.js` | ≥1 | (observed) | PASS / FAIL |
| 6 | `'field-type'` CLI enum + help string | `scripts/lint-config.js` | ≥2 (enum + help) | (observed) | PASS / FAIL |
| 7 | `--schema=field-type` invocation | `package.json` | ≥1 | (observed) | PASS / FAIL |
| 8 | `field-type.schema.json` artefact existence | `site/.../schemas/` | ≥1 (file exists) | (observed) | PASS / FAIL |

Any FAIL row is a Critical finding. Cite the row in the evaluator result.

### Sub-phase X.2 — Schema-Freshness Closure

Run the regeneration sequence and the freshness gate:

```bash
cd /data/projects/wp-component-editor/ && npm run generate:schema
cd /data/projects/wp-component-editor/ && npm run check:schema
```

Expected: both produce exit code 0; the freshness check prints "Schemas are up to date." If `npm run generate:schema` produces a diff against the committed `field-type.schema.json` (the regeneration should be a no-op against the committed file), that is a schema-generation-invariant violation — the generator hand-edited the schema or skipped the regeneration step. Surface as a Critical finding.

If `npm run check:schema` fails, capture the diff verbatim. The failure mode is either: (a) the committed schema is stale (the generator forgot to re-run after a late interface edit); (b) the committed schema was hand-edited (a direct schema-generation-invariant violation); (c) the generator script's post-processing has drifted. Diagnose via reading the failure output.

### Sub-phase X.3 — Lint-Config Closure

Run the new validator against the existing field-type YAML directory:

```bash
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
```

Three possible outcomes:

**X.3.A — Clean pass (all 23 YAMLs validate).** Confirm the generator's handoff Acceptance Reasoning (d) declares Outcome A. PASS.

**X.3.B — Some YAMLs fail AND the generator's handoff Deviations enumerate the fixes.** Cross-reference: each failing YAML in the current lint output should NOT appear (the generator fixed it). The generator's Deviations should list each fix with `pre_approved: true, budget_counted: false` per the discovery-first-scope-expansion-vs-phase-boundary-deferral discipline. If the deviations are absent OR if a YAML the generator claims to have fixed still fails, finding.

**X.3.C — Some YAMLs fail AND the generator's handoff Deviations do NOT enumerate the fixes (or claim Outcome A despite failures).** Critical finding — the generator violated the discovery-first lesson by deferring instead of fixing in scope, OR by silently passing despite a red lint gate. Verdict `iterate` (or `fail` on iteration 3).

Record the lint output verbatim in the evaluator handoff under Sub-phase X.3.

### Sub-phase X.4 — Generated Schema Shape Sanity

Read the top ~40 lines of `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` and confirm the shape mirrors the existing two schemas:

- A top-level `$schema` (typically `"http://json-schema.org/draft-07/schema#"`)
- A top-level `$ref` pointing to `#/definitions/FieldTypeConfig`
- A `definitions` object containing `FieldTypeConfig` and any referenced sub-types (e.g., `SectionConfigField` and its branches)

If the file is missing, empty, or structurally different from the sibling schemas, finding.

---

## Phase 3: Qualitative Code Review

This phase runs ONLY if all Phase 1 mechanical checks passed AND Phase X surfaced no Critical findings.

### How to Review

1. Run `cd /data/projects/wp-component-editor/ && git diff` to see all changes.
2. Examine the diff for:
   - **JSDoc parity** — does the new `FieldTypeConfig` interface follow the same JSDoc conventions as `SectionConfig` and `PostTypeConfig` (per-property `/** ... */`, multi-line interface-level docblock with a YAML example)?
   - **Insertion-point correctness** — is the new interface placed AFTER `PostTypeConfig` and BEFORE the `Runtime Data` section marker? Out-of-place insertion is a finding (the file's section structure is load-bearing for readers).
   - **Mirror-shape parity for the schemas array entry** — does the new third entry in `scripts/generate-schema.js` use the same property names (`type`, `out`) and key-spelling as the existing two entries? A subtle drift (e.g., `outPath` instead of `out`) breaks the generator silently.
   - **Mirror-shape parity for the freshness generation block** — does the new `execSync` block in `scripts/check-schema-freshness.js` use the same arguments array shape, the same `--type` / `--out` flag layout, and the same indentation as the existing two blocks? Drift here usually compiles but produces wrong output.
   - **JSDoc-vs-runtime parity in lint-config** — does `lint-config-core.js`'s `loadSchema` JSDoc union match `lint-config.js`'s runtime enum check + help-string content? All three must agree on the legal values (`'component' | 'post-type' | 'field-type'`).
   - **Order-of-operations correctness** — confirm by reading the diff that the generator did NOT update `package.json` BEFORE updating `scripts/lint-config.js`'s enum check (the gotcha named in the spec's project-plan). The order is unobservable from a static diff, but you can verify the resulting state: running `npm run lint:config:field-types` now (Sub-phase X.3) is the closure proof.
   - **No-hand-edit on the generated schema** — git diff should show `field-type.schema.json` as a NEW FILE (created by `npm run generate:schema`), not as an edit to a pre-existing file. If the file existed before and was edited, the generator violated schema-generation-invariant.
   - **Import convention** — `lint-config-core.js` already uses node: prefix imports (`'node:fs'`, `'node:path'`); confirm the new code (if any) follows the same convention. The task is unlikely to introduce new imports, but verify.
3. For each issue found, provide targeted, actionable feedback (What / Why / What to change).

### Project-Specific Conventions

- **No barrel exports** (per project memory) — `index.ts` re-exporting from other modules is forbidden. Verify the new `FieldTypeConfig` is exported directly from `src/types/index.ts` (which is the canonical interface file, not a barrel) and is not re-exported through any intermediate file.
- **Direct import paths** — any consumer would import `FieldTypeConfig` from `@/types` (or `from '../types/index.ts'`). The interface itself is the producer side; consumers are not in scope for this task.
- **Working-directory `cd` prefix** — confirm any Bash commands in your evaluator run (and any in the generator's handoff log) carry the absolute working-directory prefix per the prompt-rule discipline.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths.
- Do not flag style preferences or nitpicks. Focus on correctness, maintainability, and convention adherence.
- If no qualitative issues are found, omit the feedback section entirely and set verdict to `pass`.
- If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3).

### Acceptance Reasoning Cross-Check

Read the generator's handoff Acceptance Reasoning section (a)–(e) and cross-check each against your independent findings:

- (a) Per-edit verbatim citation — does each cited `rg -F` count match what you observe?
- (b) Schema-generation-invariant compliance — does the freshness re-run confirm exit 0?
- (c) Cross-source parity per identifier — does each of the 7 directive-table rows have a verbatim claim with a parity-table verdict matching yours?
- (d) Discovery-first fixes — if YAMLs failed lint, are the fixes enumerated? If all passed, does the handoff state Outcome A?
- (e) Final tri-gate — does the handoff cite exit codes for `npm run type-check`, `npm run lint`, `npm run test --`?

Missing or boilerplate subsections are findings. Be specific about which subsection drifted.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All Phase 1 checks pass, Phase X all-clean, no qualitative issues | `pass` |
| Any Phase 1 mechanical check fails, iteration < 3 | `iterate` |
| Any Phase 1 mechanical check fails, iteration = 3 | `fail` |
| Phase X surfaces any Critical/High finding, iteration < 3 | `iterate` |
| Phase X surfaces any Critical/High finding, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

**No baseline-pass exception**: per `test-failures-never-out-of-scope` (weight 5), a failed mechanical check is never pass-eligible regardless of baseline classification.

---

## Process Reflection

After writing the evaluator-result handoff, write `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: Bash commands that failed or needed retries, `rg -F` calls returning unexpected counts, schema-generation invocation costs, agent-browser sessions (n/a here), commands with wrong cwd. Do NOT describe what you checked or what you found — that belongs in the evaluator-result handoff.

---

## What You Do NOT Do

- Do not modify source code, scripts, schemas, or `package.json`. Do not fix code.
- Do not interpret whether errors are "important" — report what the tools report.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are fine.
- Do not summarise error output — paste it verbatim.
- Do not invent findings. If Phase X all-clean and the diff is clean, return `pass`.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase X parity table in full as a structural artefact.
