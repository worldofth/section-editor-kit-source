# Code Review: field-type-coverage-audit - Phase 3: Field-Type JSON Schema

## Summary

Phase 3 produced a single implementation task (`ftc-3-1`) that introduced a new `FieldTypeConfig` TypeScript interface in `src/types/index.ts` and threaded it through the schema-generation pipeline (`scripts/generate-schema.js`), the freshness gate (`scripts/check-schema-freshness.js`), the shared lint-config loader (`scripts/lint-config-core.js`), the lint-config CLI (`scripts/lint-config.js`), and the package.json npm-script invocation. Running `npm run generate:schema` emitted a new `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` artefact; running `npm run lint:config:field-types` now validates all 37 existing field-type YAMLs against that schema and exits 0.

One bounded in-scope deviation was applied during implementation: `scripts/post-process-schema.js` had a hardcoded `schemas` array that excluded `field-type.schema.json`, causing the `allOf→oneOf` discriminator post-processing to be skipped on the new schema. Without that fix, `extractValidFieldTypes` returned an empty set and lint reported 37/0 (all unknown field types). Adding one entry to the post-process schemas array restored byte-level pipeline parity. The deviation is classified `pre_approved: true, budget_counted: false` per the discovery-first-scope-expansion-vs-phase-boundary-deferral discipline.

Phase 3 closes Spec Acceptance Criteria #3 and #4 and validates spec assumption A6 (Phase 3 schema generation integrates cleanly with the existing schema-freshness test) — confirmed in spec.md.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +40 / -0 (new `FieldTypeConfig` interface) | PASS |
| `scripts/generate-schema.js` | +1 / -0 (third `schemas` array entry) | PASS |
| `scripts/check-schema-freshness.js` | +13 / -1 (third `schemaFiles` entry + third `execSync` block) | PASS |
| `scripts/lint-config-core.js` | +1 / -1 (JSDoc union extension) | PASS |
| `scripts/lint-config.js` | +3 / -3 (CLI enum + help string + error message) | PASS |
| `scripts/post-process-schema.js` | +5 / -0 (third `schemas` array entry — Deviation 1) | PASS |
| `package.json` | +1 / -1 (`lint:config:field-types` now passes `--schema=field-type`) | PASS |
| `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` | +4809 / -0 (NEW generated file) | PASS |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | +1 / -1 (A6 row updated `Pending` → `Confirmed`) | PASS |
| Task-folder handoffs + progress + index updates | n/a (bookkeeping) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0; no output |
| Lint | PASS | `eslint .` exit 0; no output |
| Tests | PASS | 130 test files, 2035 tests, exit 0. Schema-freshness test (`scripts/lint-config.test.ts > committed schemas match generated output`) passes (17 tests in that file) |
| `generate:schema` | PASS | Emits all three schemas (SectionConfig, PostTypeConfig, FieldTypeConfig); post-processing applies cleanly |
| `check:schema` | PASS | "Schemas are up to date." exit 0; no drift after independent re-run |
| `lint:config:field-types` | PASS | 37 files checked, 37 passed, 0 failed |

## What's Good

- **Clean three-layer cross-source-schema-parity defence held byte-for-byte.** The seven canonical surfaces (TS interface, schemas-array entry, schemaFiles entry + generation block, lint-config-core JSDoc union, lint-config CLI enum + help string, package.json invocation, generated artefact) all carry the `FieldTypeConfig`/`field-type` identifier consistently. The reviewer's Appendix A sweep returned identical PASS verdicts to the evaluator's Phase X.1 sweep, confirming independent-defence agreement.
- **Schema-generation-invariant held cleanly.** The generated `field-type.schema.json` is an untracked NEW file (created by `npm run generate:schema`, not hand-edited). The independent re-run of `generate:schema` followed by `check:schema` produced "Schemas are up to date." with no `git status` drift. The schema-freshness Vitest assertion (`committed schemas match generated output`) is the regression net and currently passes.
- **Discovery-first deviation handled cleanly.** When `npm run lint:config:field-types` returned 37/0 on first invocation, the generator root-caused via schema inspection (the post-processed shape showed `allOf/if/then` instead of `oneOf`), localised the gap to `post-process-schema.js`, applied a one-array-entry fix, and re-ran the pipeline. The fix is properly classified `pre_approved: true, budget_counted: false` and recorded in both the generator handoff Deviations section and the tasks/index.yaml meta deviation tracking remains correctly at 0 (this fix should not increment the runtime-divergence counter).
- **JSDoc parity with sibling interfaces.** The new `FieldTypeConfig` interface mirrors `SectionConfig` and `PostTypeConfig` conventions: multi-paragraph interface-level docblock with purpose, parsed-from contract, and a minimal YAML example; per-property `/** ... */` one-liners on each of the six properties; placement directly between `PostTypeConfig`'s closing `}` and the `// Runtime Data` comment.
- **Mirror-shape parity for the script entries.** The new `schemas` entry in `generate-schema.js` uses identical property names (`type`, `out`) as the existing two. The new `execSync` block in `check-schema-freshness.js` mirrors the existing two byte-for-byte in argument order (`--path`, `--type`, `--tsconfig`, `--jsDoc extended`, `--out`), `.join(' ')` shape, and `{ cwd, stdio }` options.
- **Order-of-operations agreement.** `lint-config-core.js` JSDoc union (line 13), `lint-config.js` runtime enum (line 17) + help string (line 13) + error message (line 18), and `package.json` invocation (line 18) all agree on `'field-type'`. No drift between any of the three contracts.
- **Generated schema shape mirrors sibling schemas.** The top of `field-type.schema.json` carries `$ref: "#/definitions/FieldTypeConfig"`, `$schema: "http://json-schema.org/draft-07/schema#"`, `$id: "./field-type.schema.json"`, `title: "Field Type Config"`, and a `definitions` block — same structural shape as `component.schema.json` and `post-type.schema.json`.
- **Assumption A6 updated cleanly.** spec.md row A6 now reads `Confirmed` / `Phase 3 (ftc-3-1)` / cites the `generate:schema && check:schema` validation method / outcome describes friction-free integration. The documentation step's Step 3a discipline held.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Prompt's stale YAML-count.** The generator prompt cited "23 existing field-type YAMLs"; the actual directory contains 37. The generator surfaced the discrepancy in Acceptance Reasoning (d) and `process-reflection-generator.md` (friction count 1) and noted it as preventable on the task-author side ("the spec-creation tooling should verify live file counts before publishing task prompts, or the prompt should use 'all existing field-type YAMLs in the configs/field-types directory' rather than a hardcoded count"). All 37 validated cleanly, so no remediation is required, but the prompt-author discipline of either dynamically reading the count or using a non-numeric phrase is worth amplifying for similar future prompts.

**L2 — Phase X.1 sweep-pattern false-negative on row 6.** The evaluator's parity-sweep row 6 (`'field-type'` CLI enum + help string in `scripts/lint-config.js`) is annotated `Expected hits ≥2` but the literal-quoted pattern `rg -Fn "'field-type'" scripts/lint-config.js` returns only 1 (line 17, the enum check). The help string at line 13 contains `field-type` embedded in prose without surrounding single-quotes, so the quoted pattern doesn't match it; the evaluator correctly identified the false-negative, confirmed both sub-edits via a direct Read, and rated the row PASS. The evaluator's `process-reflection-evaluator.md` already proposes the fix (use unquoted pattern `rg -Fn 'field-type' scripts/lint-config.js` or split into two sweep lines). No code defect — purely a prompt-side sweep-pattern improvement for future Phase-X audits that follow this seven-row template.

### Process Observations

#### Common Friction Points

- **Implicit assumption that schema-pipeline edits are exhausted by `generate-schema.js` + `check-schema-freshness.js` + `lint-config*.js` + `package.json`.** The task brief's Deliverable Inventory listed six files; the discovery during validation that `scripts/post-process-schema.js` also gates schema correctness for the field-type case (because `extractValidFieldTypes` reads `oneOf` discriminators which the post-process step produces) was load-bearing — without it, lint reported 37/0. This is exactly the discovery-first lesson's canonical shape (latent infrastructure gap, bounded fix, no architectural drift). The friction is preventable on the task-author side by listing `post-process-schema.js` as a potential edit target in the Deliverable Inventory for any future "extend the schema pipeline with a new schema target" task, noting "if a new schema type is added, it must also be added to the schemas array in post-process-schema.js." Both the generator and documentation process reflections call this out.
- **Stale YAML count in prompt (see L1).** A small but recurring friction pattern: prompt-author-time counts drift from live filesystem state by the time the task executes. The generator handled it correctly; the friction is preventable on the prompt side by either reading the count at prompt-authoring time or using a non-numeric phrase.
- **Phase X.1 sweep-pattern row 6 false-negative (see L2).** The evaluator's sweep pattern row 6 used a literal-quoted pattern that under-counts when the help-string copy is in unquoted prose. Caught and corrected at evaluator time via a direct Read; no defect landed. The evaluator template's Phase X sweep block could codify the unquoted-fallback pattern for future similar audits.

#### Effective Patterns

- **Discovery-first override clause worked as designed.** The generator's discovery-first override clause clearly named two acceptable fix patterns (YAML shape repair, schema relaxation) and the architectural-stop case. The actual discovery (post-process script gap) was technically neither of those — it was a pipeline-extension gap — but the lesson's broader "fix latent infrastructure prerequisites in scope when bounded" framing covered it cleanly. The fix was applied, recorded as a Deviation, and the freshness/lint gates closed cleanly on the second pipeline run. No deferral, no fragmented audit trail.
- **Three-layer cross-source-schema-parity defence applied as designed.** Layer 1 (prompt directive seven-row table) anchored the parity contract before authoring; Layer 2 (verbatim runtime reads of each source file before editing) caught any drift; Layer 3 (Acceptance Reasoning enumeration with per-row `rg -Fn` counts) produced the audit-time evidence the evaluator's Phase X and the reviewer's Appendix A both consumed. The defence held with zero schema drift landing in the diff.
- **Pre-edit `rg -Fn` sanity-check pattern.** The generator's process-reflection notes that "all 5 primary source file edits applied on first attempt using verbatim old_string/new_string shapes read from live files" — the read-before-edit + verbatim-shape pattern eliminated anchor-drift retries. This is the same pattern that worked cleanly in Phase 2 (ftc-2-2) and continues to be a high-leverage defence against surgical-edit friction.
- **Schema-generation-invariant closure via two-step verify.** Running `generate:schema` followed by `check:schema` (and observing "Schemas are up to date.") is a tight closure proof that "the schema is the generator's output, not a hand-edit." The discipline held — the generated file landed as an untracked NEW file in `git status`, never as a modification to a pre-existing file.

#### Prompt Improvement Recommendations

1. **For `generator/general.md` (or a new `generator/schema-pipeline-extension.md` variant if this shape recurs).** Add a one-paragraph "Pipeline-extension checklist" note listing the five scripts that gate schema-target correctness in this repo: `generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, AND `post-process-schema.js`. The latter was the gap in this phase; explicit enumeration would have prevented the friction. Cost: one paragraph; benefit: eliminates a recurring discovery cost for future schema-pipeline extensions (none currently planned in this spec, but the next field-type spec or a per-environment schema spec would benefit).
2. **For `evaluator/prompt.md` (or any Phase X parity-sweep block).** Add a sweep-pattern guidance line: "For identifiers that appear in both code (quoted in source) and prose (unquoted in user-facing strings), use the unquoted-form pattern as the sweep pattern, with a fallback Read to confirm both sub-edits. Expected-hits annotations should align to the sweep pattern's actual matching shape." Evidence: ftc-3-1 evaluator row 6 sweep-pattern false-negative.
3. **For task-author skills (`create-tasks`/`create-spec`).** When authoring a prompt that cites a file count (e.g., "validate the 23 existing field-type YAMLs"), prefer either a live-read at prompt-authoring time or a non-numeric phrase ("all existing field-type YAMLs in `<directory>`"). Hardcoded counts drift between authoring and execution. Evidence: ftc-3-1 prompt cited 23; actual was 37.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`schema-generation-invariant` (weight 1) — prescribed and verified applied.**

1. **Prescribed**: In ftc-3-1's `lessons` array (tasks/index.yaml).
2. **Self-reported**: The generator handoff's Lessons Applied section enumerates the post-edit `generate:schema → check:schema` sequence, the no-hand-edit discipline, and the second-pass regeneration after the post-process deviation was applied (not a hand-edit to the JSON). The documentation step's session-006.md mirrors this verbatim.
3. **Code evidence**: The diff shows `field-type.schema.json` as a NEW FILE (untracked at first commit, then committed via the `feat` commit, never as a modification to a pre-existing file). The reviewer's independent re-run of `npm run generate:schema && npm run check:schema` produced "Schemas are up to date." with zero `git status` drift. The schema-freshness Vitest assertion passes. The invariant held.

Verdict: **lesson applied cleanly; no violation.**

**`cross-source-schema-parity` (weight 5) — prescribed and verified applied.**

1. **Prescribed**: In ftc-3-1's `lessons` array.
2. **Self-reported**: The generator handoff's Acceptance Reasoning (c) enumerates all nine directive-table rows with verbatim text written per file. The handoff's section (a) provides per-edit pre-edit and post-edit `rg -Fn` counts for each of seven edits including the deviation. The documentation step's Lessons Applied section explicitly names the three-layer defence (prompt directive table + verbatim old_string/new_string + Acceptance Reasoning enumeration).
3. **Code evidence**: The reviewer's Appendix A.1 sweep returns identical PASS verdicts to the evaluator's Phase X.1 sweep — eight rows all PASS (with one annotated NOTE on the row-6 quoted-pattern false-negative, confirmed PASS via direct Read). The byte-symmetric identifier flow held across all seven canonical surfaces. The post-process deviation was itself a parity gap (`field-type.schema.json` appeared in two scripts but not in the third); fixing it restored full pipeline parity.

Verdict: **lesson applied cleanly; no violation.** This is the eighth clean replication of the lesson in this spec (after Phase 2's diagram + template work and the lesson's broader validation set spanning the discovery-framework and automated-e2e-tests specs).

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — prescribed and verified applied.**

1. **Prescribed**: In ftc-3-1's `lessons` array.
2. **Self-reported**: The generator handoff's Acceptance Reasoning (d) declares Outcome A (no YAML fixes needed; all 37 validated after the pipeline fix). Deviation 1 (the `post-process-schema.js` fix) is classified `pre_approved: true, budget_counted: false` and cites the lesson explicitly. The documentation step's session-006.md captures the same classification and rationale.
3. **Code evidence**: The reviewer's independent re-run of `npm run lint:config:field-types` returned 37/37 pass exit 0 — confirming the in-scope fix is sufficient and no deferral was attempted. The meta-counter at `meta.deviation_tracking.current_count` in tasks/index.yaml remains at 0, correctly excluding this `budget_counted: false` deviation from the runtime-divergence counter.

Verdict: **lesson applied cleanly; no violation.** The fix was a textbook application of the lesson — latent infrastructure prerequisite, bounded fix (one array entry), directly blocks the primary verification target, no cascading architectural change.

### Suggested Actions

- **Weight adjustment candidate for `schema-generation-invariant` (currently weight 1).** This is the second successful application of the lesson (origin: cef-5-2 iter-1; first re-application: ftc-3-1). Per the lesson's own validation note ("Weight 1 (emerging). Watch for recurrence on the next TypeScript-type-change task that needs schema updates; promote to weight 2 if another task independently makes the same mistake"), the promotion threshold is "another task independently makes the same mistake." ftc-3-1 did NOT make the mistake — it applied the lesson successfully and avoided hand-editing. The lesson's promotion criterion is mistake-recurrence, not application-recurrence; so the strict reading is "no promotion warranted yet." However, a softer reading would be "successful application across a second distinct TypeScript-type-change → schema-pipeline task validates the discipline as repeatable across the codebase, warranting promotion to weight 2 (established)." Reviewer recommendation: **promote to weight 2** on the basis that the lesson has now been demonstrably load-bearing for two independent schema-pipeline extensions and the post-process-script discovery in ftc-3-1 explicitly applied the invariant when the temptation to hand-edit the JSON would have been highest. Leaving at weight 1 risks under-prescribing it on future schema-touching tasks.

- **No new lesson candidate from the post-process-schema.js discovery.** The discovery is a one-off latent infrastructure gap (the post-process script's hardcoded schemas array) specific to this codebase's schema-pipeline shape. Adding it to a prompt's deliverable-inventory list (recommendation 1 under Prompt Improvement Recommendations above) is the right shape for prevention — not a new lesson. The discovery-first lesson already covers the broader "fix latent infrastructure prerequisites in scope" discipline, which fired correctly here.

- **No demotions.** All three prescribed lessons were load-bearing and applied cleanly. No lesson surfaced as unhelpful or stale.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **Prompt effectiveness**: Strong. The generator produced all five primary source edits (TS interface, generate-schema, check-schema-freshness, lint-config-core JSDoc, lint-config CLI) on first attempt using verbatim old_string/new_string shapes read from the live files. The discovery-first override clause covered the unexpected post-process-schema.js gap cleanly. The Acceptance Reasoning contract (sections a–e) produced substantive per-row evidence that the evaluator's Phase X consumed directly.
- **Prompt issues**: Two minor (both L-level above): the stale "23 YAMLs" count, and an absent `post-process-schema.js` entry in the deliverable inventory. The latter was handled correctly via the discovery-first lesson; the former added mild confusion but no functional impact.
- **Template catalogue usage**: `generator/general.md` was the right backbone for a five-file surgical pipeline-extension task. The six-row cross-source-schema-parity directive table and the Acceptance Reasoning contract were the load-bearing customisations. The `config-file-edit.md` variant was correctly rejected (the TS interface declaration is not a config-file-edit pattern). `evaluator/prompt.md` (standard variant) with a task-specific Phase X grafted on was the right evaluator shape — the Phase X.1 parity sweep is exactly the second-defence-after-acceptance-reasoning discipline the parity lesson requires. `documentation/standard.md` was the right documentation backbone; the Step 3a discipline updated A6 cleanly.
- **Validations accuracy**: `[type-check, lint, test]` was correct. Type-check caught the TS interface shape; lint caught the JS script edits; test caught the schema-freshness regression net. The two additional gates (`generate:schema`/`check:schema` and `lint:config:field-types`) ran as Phase X sub-checks within the evaluator's prompt — correct placement since they are command-line invocations against side-effecting tooling rather than the project's CI gate set. Adding them as project-level `validations` array entries would be overreach (Phase X's discipline is the right place to enforce them, since they're target-specific to schema-pipeline tasks).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-3-1 | `templates/base/standard-pipeline.yaml` | 5 (generator/general.md adapted to five-file surgical pipeline-extension with six-row parity directive table; evaluator/prompt.md adapted with Phase X added; documentation/standard.md with Step 3a A6 update; working-directory literal substituted; three prescribed lessons embedded via three-layer defence) | None |

### Pattern Observations

- **Customisation candidate — `generator/schema-pipeline-extension.md`.** If a similar shape recurs (a TS interface added → emitted through `generate-schema.js` → checked by `check-schema-freshness.js` → post-processed by `post-process-schema.js` → consumed by `lint-config*.js` → invoked from `package.json`), a dedicated variant of `generator/general.md` would consolidate the seven-surface parity directive, the discovery-first in-scope override clause, the order-of-operations constraint, and the post-edit `generate:schema → check:schema → lint:config:<type>` verification sequence. Recurrence threshold not yet hit (one occurrence in this spec); flag for re-evaluation if a future spec touches a new schema target. The repo currently has only two pre-existing schemas (component, post-type) and now one new one (field-type), so the recurrence frequency is low — likely a flag-when-needed rather than a build-now decision.

- **Customisation candidate — `evaluator/schema-pipeline-parity.md`.** The four-sub-phase Phase X (X.1 cross-source sweep + X.2 freshness closure + X.3 lint-config closure + X.4 generated schema shape) is reusable in principle for any future schema-pipeline-extension task. Same recurrence-threshold caveat as above — flag-when-needed.

- **Customisation candidate — Phase X sweep-pattern guidance.** The row-6 quoted-pattern false-negative (L2) is a small but recurring sweep-pattern pitfall: identifiers that live in both code (quoted) and prose (unquoted) need an unquoted sweep pattern or a fallback Read. Codifying this as a one-line note in `evaluator/prompt.md` (or any future Phase X parity-sweep template) would prevent the recurring false-negative + annotation-mismatch friction. Cost: one line; benefit: cleaner first-pass evaluator output for any future cross-source parity audit.

- **Context removal candidates**: None. The prompt's decline of static context for canonical project files (six source files + the schemas directory) was the right call — all files are short, live, and at risk of drift if statically embedded.

- **Optional step candidates**: None — all standard pipeline steps fired and produced load-bearing output.

- **Handoff format candidates**: None — the Acceptance Reasoning (a)–(e) contract produced exactly the shape the evaluator's Phase X consumed, with substantive per-row evidence and no boilerplate.

### Specific Recommendations

1. **Priority: low. Template: `generator/general.md` (or a new `generator/schema-pipeline-extension.md` variant if recurrence justifies).** Change: add a one-paragraph "Schema-pipeline checklist" note enumerating the six scripts/files that gate schema-target correctness in this repo: `generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, `post-process-schema.js`. Evidence: ftc-3-1's post-process-schema.js discovery cost one extra pipeline iteration. Rationale: low-cost prevention for future schema-target additions.

2. **Priority: low. Template: `evaluator/prompt.md` (Phase X sweep block).** Change: add a one-line "For identifiers that appear in both code (quoted in source) and prose (unquoted in user-facing strings), use the unquoted-form pattern, with fallback Read confirmation. Align expected-hits annotations to the sweep pattern's actual matching shape." Evidence: ftc-3-1 evaluator row-6 false-negative (L2). Rationale: one-line addition that prevents the recurring false-negative.

3. **Priority: low. Skills `create-tasks`/`create-spec`.** Change: prefer non-numeric phrases for file-count references in prompts (e.g., "all existing field-type YAMLs in `<directory>`") OR perform a live-read at prompt-authoring time. Evidence: ftc-3-1 prompt cited "23 existing field-type YAMLs"; actual was 37. Rationale: eliminates a recurring small-friction pattern when file counts drift between prompt authoring and task execution.

4. **Priority: medium. Lesson `schema-generation-invariant`.** Change: promote weight from 1 to 2 per Section 2 reasoning. Evidence: ftc-3-1 is the second independent successful application across distinct schema-pipeline tasks. Rationale: the discipline has demonstrated repeatable load-bearing value across two separate TypeScript-type-change → schema-pipeline tasks; weight 1 risks under-prescribing it on future schema-touching tasks.

---

## Phase 3-Specific Analyses

### Appendix A — Schema Pipeline Parity Audit

This appendix is the load-bearing closure check for Phase 3's two most-prescribed lessons (`cross-source-schema-parity` weight 5, `schema-generation-invariant` weight 1). It runs independently of the ftc-3-1 evaluator's Phase X and produces a parity table that should align with the evaluator's table (any divergence is itself a finding).

**A.1 — Cross-Source Identifier Sweep**

Confirmatory sweep output (re-run from working directory `/data/projects/wp-component-editor/`):

```
=== 1. FieldTypeConfig in src/types/index.ts ===
1278:export interface FieldTypeConfig {
=== 2. type: 'FieldTypeConfig' in generate-schema.js ===
11:  { type: 'FieldTypeConfig', out: `${outDir}/field-type.schema.json` },
=== 3. field-type.schema.json in check-schema-freshness.js ===
13:const schemaFiles = ['component.schema.json', 'post-type.schema.json', 'field-type.schema.json'];
49:        `--out ${join(tmpDir, 'field-type.schema.json')}`,
=== 4. FieldTypeConfig in check-schema-freshness.js ===
46:        '--type FieldTypeConfig',
=== 5. 'field-type' in lint-config-core.js ===
13: * @param {'component' | 'post-type' | 'field-type'} schemaType
=== 6. 'field-type' in lint-config.js (quoted) ===
17:if (schemaType !== 'component' && schemaType !== 'post-type' && schemaType !== 'field-type') {
=== 6b. field-type in lint-config.js (unquoted fallback) ===
13:  console.error('Usage: node scripts/lint-config.js <directory> [--schema=component|post-type|field-type]');
17:if (schemaType !== 'component' && schemaType !== 'post-type' && schemaType !== 'field-type') {
18:  console.error(`Invalid schema type: "${schemaType}". Must be "component", "post-type", or "field-type".`);
=== 7. schema=field-type in package.json ===
18:    "lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types",
=== 8. file existence ===
.rw-r--r-- 172k tom 26 May 12:17 site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json
```

Parity table:

| # | Identifier | Canonical source | Expected hits | Observed hits | Verdict |
|---|---|---|---|---|---|
| 1 | `FieldTypeConfig` interface declaration | `src/types/index.ts` | ≥1 | 1 (line 1278) | PASS |
| 2 | `FieldTypeConfig` schemas-array target | `scripts/generate-schema.js` | ≥1 | 1 (line 11) | PASS |
| 3 | `field-type.schema.json` in `schemaFiles` array + `--out` arg | `scripts/check-schema-freshness.js` | ≥2 | 2 (lines 13, 49) | PASS |
| 4 | `FieldTypeConfig` generation block | `scripts/check-schema-freshness.js` | ≥1 | 1 (line 46) | PASS |
| 5 | `'field-type'` schemaType union | `scripts/lint-config-core.js` | ≥1 | 1 (line 13) | PASS |
| 6 | `'field-type'` CLI enum + help string + error msg | `scripts/lint-config.js` | ≥2 (unquoted) | 3 unquoted (lines 13, 17, 18); 1 quoted (line 17). Quoted-only sweep pattern produces 1 hit (false-negative on lines 13, 18 prose strings). Direct Read confirms enum check + help string + error message all carry `field-type`. | PASS (NOTE — see L2) |
| 7 | `--schema=field-type` invocation | `package.json` | ≥1 | 1 (line 18) | PASS |
| 8 | `field-type.schema.json` artefact existence | `site/web/app/plugins/wp-component-editor/schemas/` | file exists | exists (172k, generated by `generate:schema`) | PASS |

Cross-reference against the ftc-3-1 evaluator's Phase X.1 parity table: **all 8 rows agree.** The evaluator's row 6 carries an identical NOTE about the quoted-pattern false-negative, with identical content-correct PASS verdict via direct Read. Independent-defence agreement held.

**A.2 — Schema-Freshness Closure**

Independent re-run output:

```
$ npm run generate:schema
> wp-component-editor@0.0.0 generate:schema
> node scripts/generate-schema.js

Generating schema for SectionConfig...
Generating schema for PostTypeConfig...
Generating schema for FieldTypeConfig...
Post-processing schemas...
Done.
```

Exit code: 0.

```
$ npm run check:schema
> wp-component-editor@0.0.0 check:schema
> node scripts/check-schema-freshness.js

Schemas are up to date.
```

Exit code: 0.

`git status` after the re-run: `nothing to commit, working tree clean` — confirming `npm run generate:schema` produced byte-identical output to the committed `field-type.schema.json`. No drift. `schema-generation-invariant`: **PASS.**

The Vitest schema-freshness assertion (`scripts/lint-config.test.ts > committed schemas match generated output`) also passes (17 tests in that file, all green). The regression net is in place.

**A.3 — Lint-Config Closure**

Independent re-run output:

```
$ npm run lint:config:field-types
> wp-component-editor@0.0.0 lint:config:field-types
> node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types

[37 ✓ lines per YAML]

37 files checked, 37 passed, 0 failed
```

Exit code: 0. Outcome A — all 37 YAMLs validate. The generator's handoff Acceptance Reasoning (d) correctly declared Outcome A. The post-process-schema.js deviation was the load-bearing in-scope fix; without it, this command would have returned 37/0. With it, the discovery-first lesson held cleanly.

`discovery-first-scope-expansion-vs-phase-boundary-deferral`: **PASS.**

**A.4 — Spec Acceptance Closure**

- **AC #3** ("field-type.schema.json exists, generated from FieldTypeConfig type by npm run generate:schema, freshness-checked by npm run check:schema"): **MET.** The file exists at `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (172k, top: `$ref: "#/definitions/FieldTypeConfig"`, `$schema: "http://json-schema.org/draft-07/schema#"`, `$id: "./field-type.schema.json"`, `title: "Field Type Config"`, `definitions` block). `npm run check:schema` exit 0 with "Schemas are up to date." output.

- **AC #4** ("npm run lint:config validates field-type YAMLs against field-type.schema.json and fails the build on malformed YAMLs"): **MET.** `package.json` line 18 carries `"lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types"`. Running the script validates against the new field-type schema (verified via the CLI enum + JSDoc union in `lint-config-core.js`'s `loadSchema('field-type')` path). All 37 existing YAMLs pass; the failure path (malformed YAML or unknown field type) is enforced by Ajv's `validate()` returning false and `extractValidFieldTypes` checking field-type membership against the schema's oneOf discriminator set.

Both AC #3 and AC #4 are closed by Phase 3.

**A.5 — Assumption A6 Status Update**

spec.md row A6 (line 67) after Phase 3 reads:

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A6 | Field-type schema generation integrates cleanly with existing schema-freshness test | Assumed (medium confidence) | **Confirmed** | **Phase 3 (ftc-3-1)** | **`npm run generate:schema` followed by `npm run check:schema` both exit 0; three-schema set validated cleanly** | **Integration was friction-free; `npm run generate:schema` produced field-type.schema.json; `npm run check:schema` confirmed freshness with "Schemas are up to date." output; generated schema follows component.schema.json and post-type.schema.json structure with matching post-processing and validation integration** |

Verdict: **A6 correctly updated to `Confirmed` with the freshness-run validation method cited.** The documentation step's Step 3a discipline held.

---

## Recommendation: APPROVE

Phase 3 is sound. All six validation commands (type-check, lint, test, generate:schema, check:schema, lint:config:field-types) return exit 0 on independent re-run. The seven-surface cross-source-schema-parity directive held byte-for-byte across both the evaluator's Phase X.1 sweep and the reviewer's Appendix A.1 re-sweep with identical PASS verdicts. The schema-generation-invariant held cleanly (`field-type.schema.json` is a NEW generated file, never hand-edited; freshness gate green). The discovery-first deviation (the in-scope `post-process-schema.js` fix) was a textbook application of the lesson — bounded, directly blocking, properly classified `pre_approved: true, budget_counted: false`, and resulted in zero failed `npm run lint:config:field-types` invocations once applied. Spec ACs #3 and #4 are closed; spec assumption A6 is correctly updated to `Confirmed` in spec.md.

Two low-severity process observations (L1: stale "23 YAMLs" count in prompt; L2: row-6 quoted-pattern sweep false-negative in evaluator's Phase X) and one weight-adjustment recommendation (`schema-generation-invariant` → weight 2) are the only follow-on items, all non-blocking.

The phase is ready for closure and progression to Phase 4 (loader error surfacing, which depends on the new `field-type.schema.json` being a committed validated artefact).
