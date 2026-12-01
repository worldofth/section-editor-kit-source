# Review — ftc-3-review: Phase 3 review (Field-Type JSON Schema)

You are conducting a single-phase code review for Phase 3 of the `field-type-coverage-audit` spec. Phase 3 has one implementation task — `ftc-3-1` (author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types) — plus this review. The base methodology is `templates/review/phase-review.md`; this prompt adapts that template with one Phase 3-specific appendix.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Phase Context

- **Spec**: `field-type-coverage-audit` (hybrid audit + remediation + UX-fix + infrastructure-hardening)
- **Phase**: 3 — Field-Type JSON Schema
- **Phase tasks**: `ftc-3-1` (schema pipeline extension), and this review
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit/`
- **Phase deliverables**:
  - NEW interface `FieldTypeConfig` in `src/types/index.ts`
  - MODIFIED `scripts/generate-schema.js` (third entry in `schemas` array)
  - MODIFIED `scripts/check-schema-freshness.js` (third entry in `schemaFiles` array + third generation block)
  - MODIFIED `scripts/lint-config-core.js` (extended `loadSchema` JSDoc `schemaType` union)
  - MODIFIED `scripts/lint-config.js` (extended CLI enum check + help string)
  - MODIFIED `package.json` (`lint:config:field-types` script passes `--schema=field-type`)
  - NEW (generated) `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`
  - Possibly MODIFIED `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml` (only if the generator applied the discovery-first override clause for failing existing YAMLs)
- **Prescribed lessons on phase tasks**:
  - `ftc-3-1`: `schema-generation-invariant` (weight 1), `cross-source-schema-parity` (weight 5), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — load-bearing
- **Validations on phase tasks**: `ftc-3-1` validations are `[type-check, lint, test]`; this review's validations are `[]`
- **Acceptance Criteria closed by this phase**: Spec AC #3 ("field-type.schema.json exists, generated from a FieldTypeConfig type by npm run generate:schema, freshness-checked by npm run check:schema") and Spec AC #4 ("npm run lint:config validates field-type YAMLs against field-type.schema.json and fails the build on malformed YAMLs")
- **Spec assumption validated by this phase**: A6 ("Field-type schema generation integrates cleanly with existing schema-freshness test") — should now be `Confirmed` in spec.md per ftc-3-1's documentation step

## Phase-Specific Focus Areas

In addition to the base methodology's analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log, task design assessment, template evolution analysis, lesson alignment, severity categories), Phase 3 has four phase-specific concerns the reviewer must explicitly verify:

1. **Schema pipeline parity** (verified in Appendix A below). The `FieldTypeConfig` identity flows across seven canonical surfaces (TS interface declaration; `generate-schema.js` schemas array entry; `check-schema-freshness.js` schemaFiles array AND generation block; `lint-config-core.js` `loadSchema` JSDoc union; `lint-config.js` CLI enum check AND help string; `package.json` `lint:config:field-types` invocation; the generated `field-type.schema.json` artefact itself). `cross-source-schema-parity` (weight 5) was prescribed on ftc-3-1 to keep these surfaces byte-symmetric. The ftc-3-1 evaluator's Phase X (Schema Pipeline Parity Audit) is the first defence; this review is the second independent defence per the lesson's discipline. A drift here silently corrupts the validation pipeline that Phase 4 (loader error surfacing) and Phase 5+ (migration tasks) depend on.

2. **Schema-generation-invariant enforcement** (verified in Appendix A below). Per `schema-generation-invariant` (weight 1), `field-type.schema.json` must be the generator's output — never hand-edited. The closure proof is `npm run generate:schema` followed by `npm run check:schema` both returning exit code 0, AND the diff showing `field-type.schema.json` as a NEW FILE (not as an edit to a pre-existing file). The freshness gate (`scripts/lint-config.test.ts > schema freshness`) is the regression net.

3. **Discovery-first deviation classification correctness**. If the generator applied the in-scope override clause (Outcome B — one or more existing field-type YAMLs failed the new schema and were repaired in scope), each fix must be classified as a Deviation with `pre_approved: true` and `budget_counted: false` per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) discipline. The meta-counter at `meta.deviation_tracking.current_count` in `tasks/index.yaml` should NOT be incremented for these fixes (they are bounded in-scope corrections, not runtime divergences). Verify by reading the generator's handoff Deviations section, comparing against the actual YAML diff, and confirming the meta-counter classification.

4. **Spec assumption A6 status update**. The documentation step on ftc-3-1 should have updated row A6 in spec.md's Assumption Validation Log from `Pending` to `Confirmed`, citing the freshness re-run as the validation method. Verify the spec.md edit landed. An unchanged row is a finding per the base methodology's "Assumption validation log" dimension.

## Context Loading Procedure

Follow the base template's context loading procedure, scoping to Phase 3:

1. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 3 tasks (`ftc-3-1` and this review). Note statuses, complexity, deviations, and the `lessons` arrays on each.

2. Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `ftc-3-1`. Read every matching session `.md` file in full.

3. Read `tasks/ftc-3-1/handoffs/task-creation-result.md` to understand the task author's intentions (template choices, validations rationale, prompt design, concerns).

4. Read all of `tasks/ftc-3-1/handoffs/generator-result-*.md` (latest iteration if multiple), `evaluator-result-*.md` (latest iteration), and `documentation-result-*.md`. Also read the three `process-reflection-*.md` files (generator, evaluator, documentation).

5. Check for a previous review report: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` and `phase-3-re-review.md`. If a previous report exists, this is a re-review (verification pass after remediation); the base template's re-review verification table applies. Save the re-review to `phase-3-re-review.md`, preserving the original as audit trail.

6. Run `cd /data/projects/wp-component-editor/ && git log --oneline -30` to find the Phase 3 commits. Identify the phase-start commit (the commit message will contain `[ftc-3-1]`) and the phase-end commit (HEAD if Phase 3 just closed, or the last `[ftc-3-*]` commit if subsequent phases have already begun).

7. Run `cd /data/projects/wp-component-editor/ && git diff <phase-3-start-commit>~1..<phase-3-end-commit>` to see all changes. The expected diff scope is:
   - NEW `FieldTypeConfig` interface in `src/types/index.ts`
   - MODIFIED `scripts/generate-schema.js` (one new array entry)
   - MODIFIED `scripts/check-schema-freshness.js` (one new array entry + one new execSync block)
   - MODIFIED `scripts/lint-config-core.js` (one JSDoc union extension)
   - MODIFIED `scripts/lint-config.js` (one enum check extension + one help-string extension)
   - MODIFIED `package.json` (`lint:config:field-types` script value)
   - NEW `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`
   - Possibly MODIFIED `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml` if the discovery-first clause fired
   - Possibly MODIFIED `.context/praxis/specs/field-type-coverage-audit/spec.md` (assumption A6 update — should be present)
   - Task-folder handoff artefacts under `tasks/ftc-3-1/handoffs/`
   - Progress index + new session entry under `progress/`
   - Tasks index updates (`folder`, `status`, `failure_count`, `current_phase`, `next_task`, possibly `deviations`)
   
   Re-review scoping: if this is a re-review, scope the diff to remediation commits only (find them via `git log --oneline` matching `[review-fix] Phase 3` or `[ftc-3-1]` retries post-original-review).

8. Read `.context/praxis/lessons/index.yaml` for lesson summaries. Then read all three prescribed lesson detail files in full:
   - `.context/praxis/lessons/schema-generation-invariant.md`
   - `.context/praxis/lessons/cross-source-schema-parity.md`
   - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`
   
   These are load-bearing for the Lesson Alignment Verification section of the base methodology.

9. Read `.context/praxis/config/commands.json` for validation commands.

10. Read all six edit targets + the generated artefact in full:
    - `src/types/index.ts` (focus on the `FieldTypeConfig` interface block)
    - `scripts/generate-schema.js`
    - `scripts/check-schema-freshness.js`
    - `scripts/lint-config-core.js`
    - `scripts/lint-config.js`
    - `package.json`
    - `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (the top ~40 lines for shape; use `jq` or a partial read if the file exceeds 2000 lines)

11. Read `.context/praxis/specs/field-type-coverage-audit/spec.md` (sections: Data Models > FieldTypeConfig; Acceptance Criteria 3 + 4; Assumption Validation Log row A6) and `project-plan.md` Phase 3 section.

## Analysis Dimensions

Follow the base template's analysis dimensions. For Phase 3's TypeScript+Node-script surface, the dimensions most likely to surface findings are:

- **Type safety**: Is the new `FieldTypeConfig` interface correctly shaped (six required properties per the spec Data Models, plus any optional properties relaxed during discovery-first)? Does the `fields: SectionConfigField[]` property type correctly inherit from the existing union? Run a quick `tsc -b --noEmit` mentally — does any of the new code introduce a TS error that the evaluator's Phase 1 type-check should have caught?
- **Pattern consistency**: Does the new interface follow the JSDoc conventions of sibling interfaces (`SectionConfig` at ~line 1167, `PostTypeConfig` at ~line 1235)? Per-property `/** ... */` blocks, multi-paragraph interface-level docblock with at least one YAML example?
- **Logic correctness**: Does the new `execSync` block in `check-schema-freshness.js` mirror the existing two byte-for-byte in argument shape? Does the new entry in `generate-schema.js`'s `schemas` array use the same property names (`type`, `out`)?
- **Order-of-operations**: Does the diff show that the lint-config-core JSDoc union AND the lint-config.js CLI enum BOTH include `'field-type'` AND the package.json invocation uses `--schema=field-type`? All three must agree; any drift breaks the validation chain.
- **Pattern consistency in the generated schema**: Does the top ~40 lines of `field-type.schema.json` mirror the structural shape of `component.schema.json` and `post-type.schema.json` (top-level `$schema`, top-level `$ref` to `#/definitions/FieldTypeConfig`, `definitions` object containing the referenced types)?
- **Test coverage**: Did the existing `scripts/lint-config.test.ts` test pass against the schemaType extension? If a freshness assertion exists, did it pass with all three schemas present?
- **Assumption validation log**: Phase 3 directly validates A6. Confirm spec.md was updated. An unchanged "Pending" row for a now-validated assumption is a Medium finding.
- **Lesson alignment**: All three prescribed lessons (`schema-generation-invariant`, `cross-source-schema-parity`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`) need three-step verification per the base methodology — what was prescribed, what the generator reported, what the code evidence shows.

Security is unlikely to surface findings for this phase (no auth, no user input, no external API). Performance is not a concern (build-tooling scripts, not production code).

## Task Design Assessment

Read `tasks/ftc-3-1/handoffs/task-creation-result.md`. Compare the task author's stated intentions against the actual execution:

1. **Prompt effectiveness**: Did the generator produce all five surgical edits in the intended order (lint-config-core JSDoc → lint-config.js enum → package.json invocation, with the TS interface and three scripts edited around them)? Did the post-implementation regeneration produce a clean schema file? Did the generator self-correct via the live-files-win override if any canonical-source structural drift was encountered?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous or missing instructions? Cite specific friction from `process-reflection-generator.md`. Likely friction points: the order-of-operations gotcha (did the prompt name it clearly enough?), the discovery-first override clause (did the generator hit Outcome B and apply it correctly?), the JSDoc parity for the new interface (did it mirror `SectionConfig`/`PostTypeConfig` cleanly?).
3. **Template catalogue usage**: Was `generator/general.md` the right template for a five-file surgical pipeline-extension task? Should a new variant (`generator/schema-pipeline-extension.md`?) be proposed if this shape recurs? Was `evaluator/prompt.md` with a task-specific Phase X grafted on the right evaluator shape, or should the Phase X discipline be promoted to a shared evaluator add-on?
4. **Validations accuracy**: Was `[type-check, lint, test]` correct? Did the evaluator's Phase X catch any drift that the standard three-gate would have missed? Conversely, did Phase X duplicate any signal the standard three-gate already provided?

## Process Observations

Read all three `process-reflection-*.md` files from `tasks/ftc-3-1/handoffs/`:

1. **Common friction points**: Issues that surfaced across generator, evaluator, and documentation steps. Likely candidates: schema-generation cost (the generator runs `generate:schema` once; the evaluator runs it again in Phase X — was the cost noted?), `rg -F` invocations against package.json (the file is short but the `lint:config:field-types` script is on one line; did line-anchored `rg` calls return useful counts?).
2. **Effective patterns**: What went well. Likely candidates: the literal Edit shape worked cleanly for the script entries (mirror-from-existing-entry pattern); the in-scope override clause produced a clean Deviation classification if Outcome B fired.
3. **Prompt improvement recommendations**: Specific changes to `generator/general.md`, `evaluator/prompt.md`, or `documentation/standard.md` based on the aggregated reflections.

## Template Evolution Analysis

Read `tasks/ftc-3-1/manifest.yaml`. Note the base pipeline (`templates/base/standard-pipeline.yaml`), the selected templates (`generator/general.md`, `evaluator/prompt.md`, `documentation/standard.md`), and the customisations list. Compare against execution:

- Did the customisations cover the actual scope of adaptation? Were there structural deviations not captured in the manifest?
- Could any of the customisations be promoted to template-level guidance (e.g., the seven-row Cross-Source Schema Parity Directive table — is this pattern reusable for other schema-pipeline extension tasks)?
- Is the seven-surface parity table a candidate for a new shared template (`generator/schema-pipeline-extension.md`?) if similar tasks recur?

## Lesson Alignment Verification

For ftc-3-1's three prescribed lessons, perform the base methodology's three-step verification:

**`schema-generation-invariant` (weight 1)**:
1. Prescribed: in the task's `lessons` array.
2. Self-reported: the generator's handoff Lessons-Applied section should describe the post-edit regenerate-and-freshness-check sequence; the documentation session's "Lessons Applied" section should mirror this.
3. Code evidence: the diff should show `field-type.schema.json` as a NEW FILE (created by `generate:schema`, not hand-edited). Run `cd /data/projects/wp-component-editor/ && npm run check:schema` independently to confirm exit 0 — if it fails, the schema is stale or hand-edited and the lesson was violated.

**`cross-source-schema-parity` (weight 5)**:
1. Prescribed: in the task's `lessons` array.
2. Self-reported: the generator's handoff Acceptance Reasoning (c) should enumerate the seven canonical surfaces with per-row verbatim claims.
3. Code evidence: Appendix A below is the independent re-check. If the parity table in Appendix A shows any FAIL row, the lesson was violated.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**:
1. Prescribed: in the task's `lessons` array.
2. Self-reported: the generator's handoff Acceptance Reasoning (d) should declare Outcome A (no fixes needed) OR enumerate Outcome B fixes with `pre_approved: true, budget_counted: false`.
3. Code evidence: run `cd /data/projects/wp-component-editor/ && npm run lint:config:field-types` independently to confirm exit 0 — if it fails, the lesson was either violated (deferred fixes despite Outcome B) or the fixes regressed.

Flag discrepancies as findings: a lesson claimed but contradicted by code is a High; a non-prescribed lesson violated is a Medium; a prescribed lesson the progress session does not mention is a Low.

## Running Validation

Run the validation commands from `config/commands.json` and record results:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run generate:schema
cd /data/projects/wp-component-editor/ && npm run check:schema
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
```

All six commands should produce exit code 0. Record verdict per command in the Validation Results table. Any non-zero is a Critical finding.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. User should run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark `ftc-3-1` as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md`. If this is a re-review, save to `phase-3-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 3-Specific Analyses appendix and a final Recommendation. The three-section spine is non-negotiable per the base template.

```markdown
# Code Review: field-type-coverage-audit - Phase 3: Field-Type JSON Schema

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| src/types/index.ts | +N/-M | PASS/WARN/FAIL |
| scripts/generate-schema.js | +N/-M | PASS/WARN/FAIL |
| scripts/check-schema-freshness.js | +N/-M | PASS/WARN/FAIL |
| scripts/lint-config-core.js | +N/-M | PASS/WARN/FAIL |
| scripts/lint-config.js | +N/-M | PASS/WARN/FAIL |
| package.json | +N/-M | PASS/WARN/FAIL |
| site/.../schemas/field-type.schema.json | NEW | PASS/WARN/FAIL |
| [any in-scope YAML fixes] | +N/-M | PASS/WARN/FAIL |
| .context/.../spec.md (A6 update) | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| generate:schema | PASS/FAIL | [details] |
| check:schema | PASS/FAIL | [details] |
| lint:config:field-types | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects: clean parity, clean discovery-first classification (if Outcome B), good JSDoc mirroring, elegant ordering decisions]

---

## Section 1: Code Findings

Issues found in the code changes. Categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]

### Medium (M)
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.]

### Low (L)
[Style preferences, minor optimizations, documentation improvements. These are equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across the phase's task]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For ftc-3-1, the three-step verification table for each of:
- schema-generation-invariant (weight 1)
- cross-source-schema-parity (weight 5)
- discovery-first-scope-expansion-vs-phase-boundary-deferral (weight 3)
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. Likely candidates:
- Weight adjustment for schema-generation-invariant from 1 to 2 if this task is the second successful application
- New lesson candidate: the "lint-config CLI enum must extend BEFORE package.json invocation" ordering gotcha — does it generalise beyond this single instance?
- Or: "no new lessons recommended" with rationale if all three prescribed lessons applied cleanly without surfacing new patterns.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by `tasks/ftc-3-1/handoffs/task-creation-result.md` compared against actual execution outcomes.

### Task Design Assessment
[For ftc-3-1:
- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: cite specific friction
- Template catalogue usage: was generator/general.md + evaluator/prompt.md (with Phase X) + documentation/standard.md the right combination?
- Validations accuracy: was [type-check, lint, test] correct?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-3-1 | templates/base/standard-pipeline.yaml | 5 customisations | brief summary |

### Pattern Observations
[Summarise recurring patterns. Single-task phase so cross-task patterns are limited; surface anything that applies to the phase's task design.]

- **Customisation candidates**: [if the seven-row parity table or the four-sub-phase Phase X is reusable, propose a new shared template `evaluator/schema-pipeline-parity.md` or similar]
- **Context removal candidates**: [the prompt declined static context for canonical files; was that the right call?]
- **Optional step candidates**: [none expected — all pipeline steps fired]
- **Handoff format candidates**: [any drift between the Acceptance Reasoning contract and the actual handoff shape]

### Specific Recommendations
[Each recommendation with template path, change description, evidence, rationale, priority.]

---

## Phase 3-Specific Analyses

### Appendix A — Schema Pipeline Parity Audit

This appendix is the load-bearing closure check for Phase 3's two most-prescribed lessons (`cross-source-schema-parity` weight 5, `schema-generation-invariant` weight 1). It runs independently of the ftc-3-1 evaluator's Phase X and produces a parity table that must align with the evaluator's table (any divergence is itself a finding).

**A.1 — Cross-Source Identifier Sweep**

Run the seven-surface confirmatory grep:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -Fn 'FieldTypeConfig' src/types/index.ts ; \
  rg -Fn "type: 'FieldTypeConfig'" scripts/generate-schema.js ; \
  rg -Fn 'field-type.schema.json' scripts/check-schema-freshness.js ; \
  rg -Fn 'FieldTypeConfig' scripts/check-schema-freshness.js ; \
  rg -Fn "'field-type'" scripts/lint-config-core.js ; \
  rg -Fn "'field-type'" scripts/lint-config.js ; \
  rg -Fn 'schema=field-type' package.json ; \
  ls -la site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json
```

Record the result as a parity table:

| # | Identifier | Canonical source | Expected hits | Observed hits | Verdict |
|---|---|---|---|---|---|
| 1 | `FieldTypeConfig` interface declaration | `src/types/index.ts` | ≥1 | (observed) | PASS / FAIL |
| 2 | `FieldTypeConfig` schemas-array target | `scripts/generate-schema.js` | ≥1 | (observed) | PASS / FAIL |
| 3 | `field-type.schema.json` in schemaFiles | `scripts/check-schema-freshness.js` | ≥1 | (observed) | PASS / FAIL |
| 4 | `FieldTypeConfig` generation block | `scripts/check-schema-freshness.js` | ≥1 | (observed) | PASS / FAIL |
| 5 | `'field-type'` schemaType union | `scripts/lint-config-core.js` | ≥1 | (observed) | PASS / FAIL |
| 6 | `'field-type'` CLI enum + help string | `scripts/lint-config.js` | ≥2 | (observed) | PASS / FAIL |
| 7 | `--schema=field-type` invocation | `package.json` | ≥1 | (observed) | PASS / FAIL |
| 8 | `field-type.schema.json` artefact existence | `site/.../schemas/` | file exists | (observed) | PASS / FAIL |

Cross-reference each row against the ftc-3-1 evaluator's Phase X.1 parity table in `tasks/ftc-3-1/handoffs/evaluator-result-*.md`. Identical PASS/FAIL verdicts across both tables = the parity discipline held. Divergent verdicts (a row that one table called PASS and the other FAIL) = independent-defence breakdown; surface as a finding.

**A.2 — Schema-Freshness Closure**

Re-run the freshness gate independently:

```bash
cd /data/projects/wp-component-editor/ && npm run generate:schema
cd /data/projects/wp-component-editor/ && npm run check:schema
```

Both must produce exit 0. If `generate:schema` produces a diff against the committed `field-type.schema.json`, the lesson `schema-generation-invariant` was violated — surface as Critical.

**A.3 — Lint-Config Closure**

Re-run the new validator independently:

```bash
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
```

Must produce exit 0. If it fails AND the generator's handoff did NOT enumerate the failing YAMLs in Deviations, the discovery-first lesson was violated — surface as Critical. If the generator's Deviations ARE enumerated and the current lint passes, the lesson was honoured cleanly.

**A.4 — Spec Acceptance Closure**

Walk Spec Acceptance Criteria 3 and 4:

- **AC #3** ("field-type.schema.json exists, generated from FieldTypeConfig type by npm run generate:schema, freshness-checked by npm run check:schema"): MET if the file exists at the expected path AND `npm run check:schema` passes. Cite the file existence + freshness exit code.
- **AC #4** ("npm run lint:config validates field-type YAMLs against field-type.schema.json and fails the build on malformed YAMLs"): MET if `npm run lint:config:field-types` validates against the new schema AND the script in package.json passes `--schema=field-type`. Verify the script value via `rg -Fn 'lint:config:field-types' package.json`. Cite the command output + the resolved schemaType.

**A.5 — Assumption A6 Status Update**

Read the Assumption Validation Log row A6 in `spec.md`. Expected state after Phase 3:

- `Current Status`: `Confirmed`
- `Validated When`: `Phase 3 (ftc-3-1)`
- `Validation Method`: cites `npm run generate:schema` + `npm run check:schema` (or equivalent)
- `Outcome`: one sentence summarising the freshness-check integration

If the row is still `Pending`, surface as a Medium finding (the documentation step on ftc-3-1 missed the Step 3a audit).

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately
```

## Boundaries

- You do not modify source code, scripts, schemas, package.json, or any other implementation file. You write only the review report at the path above.
- You may run read-only git commands (`git diff`, `git status`, `git log`) and read-only validation commands (`npm run type-check`, `npm run lint`, `npm run test --`, `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types`). These validate the deliverable; do NOT modify state.
- You do not spawn sub-agents.
- You do not run git commands that modify state.
- You do not write a process reflection (the documentation step handles that for the review pipeline as a whole).

## Output

Write the review report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a previous review exists). Also write the handoff at `handoffs/review-result.md` (or `review-result-{N}.md` per orchestrator-managed iteration naming) following `.context/praxis/templates/handoff/`-style conventions for the review handoff if such a template exists, or as a brief summary referencing the full report path.
