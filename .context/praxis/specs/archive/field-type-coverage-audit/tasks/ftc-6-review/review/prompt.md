# ftc-6-review — Phase 6 Review Prompt

You are the phase-review subagent for Phase 6 of the `field-type-coverage-audit` spec ("Close Global-Section YAML Gap"). Phase 6 has one substantive task (`ftc-6-1`) and one review task (this one). Your job is to produce a structured review report following the template at `.context/praxis/templates/review/phase-review.md`. The three-section spine is non-negotiable.

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Phase Context

- **Spec**: `field-type-coverage-audit`
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit`
- **Phase number**: 6
- **Phase title**: "Close Global-Section YAML Gap"
- **Phase tasks**: `ftc-6-1` (the substantive task)
- **Phase deliverable**: a single new file at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` closing the originating-bug gap of the spec (the second known instance of the missing-premium-YAML pattern; the first was shortcode in wpi-6)
- **Acceptance Criterion closed by Phase 6**: AC #7 (`global-section.yaml` exists in `wp-component-editor-pro/configs/field-types/`, surfacing the field in the premium config-editor picker, verified via agent-browser)

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 6 entries (`ftc-6-1`, `ftc-6-review`); note their statuses, complexity, deviations, lessons fields.

2. **Progress sessions**: Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter for sessions whose `task_id` is `ftc-6-1`. Read each matching session `.md` file.

3. **Task-creation handoffs**: Read `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-1/handoffs/task-creation-result.md` to understand the task author's intent (what template patterns were selected, why; the inlined `add-field-type-yaml.md` content; the single-site browser scenario rationale). Also read this review task's own task-creation-result if it has been produced.

4. **Task execution handoffs**: Read `tasks/ftc-6-1/handoffs/generator-result-*.md` (latest iteration) and `tasks/ftc-6-1/handoffs/evaluator-result-*.md` (latest iteration). For multi-iteration tasks, also skim the prior iteration handoffs for what changed across iterations.

5. **Previous review check**: Glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-6-review.md` and `phase-6-re-review.md`. If a previous review exists, this is a re-review — scope the diff to remediation commits only.

6. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline | head -40`. Identify Phase 6's start and end commits. The most recent commits prior to Phase 6 will be Phase 5 (`[ftc-5-review]: chore - Mark Phase 5 review passed, record session-011` etc.). Phase 6's commit(s) will name `[ftc-6-1]` and follow.

7. **Git diff for Phase 6**: `cd /data/projects/wp-component-editor/ && git diff <phase-6-start>..HEAD` to see the full change set. Expect exactly one new file: `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. Any other source-code changes (excluding task-folder bookkeeping, indexes, progress sessions, the review's own handoffs) are findings.

8. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `live-user-reproductions-belong-to-agent-browser-not-playwright.md` (the lesson prescribed on ftc-6-1).

9. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

10. **Source templates** (for spine and pattern checks): Read `.context/praxis/templates/review/phase-review.md` to confirm your own output-format contract. Read `.context/praxis/templates/composition-diagram.md` lines 142–156 (the `add-field-type-yaml.md` description) to verify the file-vs-description drift.

11. **Phase 6's predecessors**: Read `tasks/ftc-5-review/handoffs/review-result.md` (or the equivalent latest handoff) for prior-phase-review framing as a structural reference. Match the three-section spine; verify against the canonical template, not against the predecessor's drift if any.

## Analysis Dimensions

Analyse Phase 6's diff across these dimensions:

- **YAML schema conformance**: the new file matches the FieldTypeConfig schema's six required properties, no top-level extras
- **Directory placement**: file exists ONLY in `wp-component-editor-pro/configs/field-types/`, absent from `wp-component-editor/configs/field-types/`
- **Common-fields-block pattern parity**: ordering and shape mirrors `shortcode.yaml`; no missing conventional blocks; no inappropriate type-specific options block (GlobalSectionField uses BaseFieldConfig only — see `src/types/index.ts:1079` and `src/components/fields/GlobalSectionField.tsx`)
- **Canonical category compliance**: value is one of the 11 canonical values (per composition-diagram.md and the 38 existing YAMLs); recommended is `WordPress Relational` per `project-plan.md:291`
- **Coverage-table forward-reference**: the table at `.context/praxis/diagrams/architecture/field-type-coverage.md` was NOT modified by Phase 6 (the row flip is Phase 10's deliverable)
- **Lesson alignment**: ftc-6-1's prescribed lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) was applied correctly (no Playwright spec authored; browser-gate uses agent-browser; verification surface is the live premium docker site, not synthetic)
- **Acceptance Criterion #7 closure**: BOTH halves verified — file exists in pro dir (mechanical) AND surfaces in premium picker (agent-browser via evaluator)
- **Assumption Validation Log integrity**: confirm A1/A2 remain Pending (Phase 7 scope), A3–A7 remain Confirmed from prior phases, ftc-6-1's documentation step did not modify the log
- **Out-of-scope sweep**: confirm no TypeScript/PHP/schema-pipeline/test/Playwright/coverage-table changes landed alongside the YAML

### Validation Re-Run

Run the load-bearing checks Phase 6's evaluator should have run, capturing output:

```bash
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml
```

Expected: lint:config exits 0 ("39 YAMLs validated" or similar); first `ls` exits 0; second `ls` exits non-zero.

Optionally re-run `npm run lint` and `npm run test --` if you want to confirm the broader gate set, but these are unlikely to be impacted by the YAML-only diff.

### Lesson Alignment Verification

ftc-6-1's `lessons` array prescribes `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). Three-step check:

1. **Prescribed**: confirmed in `tasks/index.yaml`.
2. **Self-reported**: read the progress session for ftc-6-1; the `### Lessons Applied` subsection should narrate the application (typically: "no Playwright spec was authored; the browser-gate uses agent-browser against the live premium docker site").
3. **Code evidence**: confirm `git diff <phase-6-start>..HEAD -- tests/e2e/` is empty (no Playwright additions) and the evaluator's process reflection / handoff cites agent-browser, not Playwright, as the verification surface.

If steps 2 and 3 align with step 1, the lesson was applied. If the lesson was prescribed but the progress session does not mention it, or if Playwright spec changes appear in the diff against the lesson's direction, that is a finding.

## Task Design Assessment

For ftc-6-1 (the only substantive task), compare task-author intent vs execution:

- **Prompt effectiveness**: did the generator produce what the task-creation reasoning intended? Was the new YAML schema-conforming on the first attempt? Did the category match the recommended value (or document the deviation)?
- **Prompt issues**: were any generator struggles traceable to ambiguous instructions? Read the generator's process reflection if it exists.
- **Template catalogue usage**: the task-creation handoff flags that `add-field-type-yaml.md` is described in the composition diagram (lines 142–156) but does not exist as a file on disk; the variant's content was inlined into the generator prompt. This is the canonical Section 3 recommendation candidate: either author the missing variant or remove its description from the composition diagram to eliminate the drift. Recommend whichever is more useful given the spec's remaining phases (Phase 8 extends the kitchen-sink; Phase 10 closes the audit — neither authors a new field-type YAML, so the variant is unlikely to be exercised again within this spec; the choice between authoring the variant vs deleting its description is a judgement call worth surfacing).
- **Validations accuracy**: the validations array for ftc-6-1 is `[lint, test, lint-config-field-types, browser]`. Assess whether this is correct (it should be — type-check / build / php-test are no-ops for a YAML-only diff, and lint:config:field-types is the load-bearing schema gate).

## Process Observations

Read each process reflection from `tasks/ftc-6-1/handoffs/process-reflection-*.md`. Aggregate friction patterns.

## Phase 6-Specific Focus Areas

Beyond the spine, these dimensions are load-bearing for Phase 6 specifically and should be operationalised as the Phase 6-Specific Analyses appendix (see Output Format section below). Do NOT promote them to top-level peers of Section 1 / Section 2 / Section 3 — that pattern erases the spine. Layer them as Appendix A subsections after Section 3 and before the final Recommendation:

- **A.1 Schema-validation closure**: `npm run lint:config:field-types` passes against the new YAML; the command output names the new file as one of the validated 39 YAMLs.
- **A.2 Directory-placement audit**: the file exists ONLY in the pro directory, absent from the free directory. This is the highest-severity dimension — a free-side leak would replicate exactly the bug the spec exists to close. If the free-path `ls` succeeds, surface as a Critical (C-prefix) Section 1 finding regardless of any other dimension's status.
- **A.3 FieldTypeConfig schema conformance**: all six required properties present (`label`, `handle`, `icon`, `description`, `category`, `fields`); `description` IS present (the schema requires it, not optional despite the TS interface having `description?`); no top-level extras per `additionalProperties: false`.
- **A.4 Common-fields-block parity with shortcode.yaml**: eight conventional blocks in canonical order (Label, Handle, Description, ShowWhenField, ShowWhenValue, validation repeater, adornment tabs, triggersPreviewRefresh). The type-specific options block must be absent — GlobalSectionField reads no options beyond BaseFieldConfig (`src/types/index.ts:1079` and `src/components/fields/GlobalSectionField.tsx`). Any dead config (e.g., a `post_type`-style repeater copied from post-object.yaml) is a Medium finding.
- **A.5 Canonical-category compliance**: the YAML's `category` value is one of the 11 canonical values; if it is not `WordPress Relational` (the recommended value), the generator's handoff Deviations section must explain the alternative choice. An undocumented non-recommended category is a Medium finding.
- **A.6 Spec Acceptance Closure (AC #7)**: both halves verified — file-exists half via mechanical `ls`, picker-surfaces half via the evaluator's agent-browser premium scenario. Surface MET or UNMET verdict.
- **A.7 Coverage-table forward-reference verification**: `git diff <phase-6-start>..HEAD -- .context/praxis/diagrams/architecture/field-type-coverage.md` is empty. The table's `global-section` row stays at `missing ❌` (Phase 10's deliverable closes it). If the table was modified in Phase 6, surface as a Medium finding (scope creep into Phase 10).

## Severity Categories

Use the canonical scheme: `C1`, `C2`, …, `H1`, `H2`, …, `M1`, …, `L1`, …. Number sequentially within each severity. Do NOT use a continuous `F-1, F-2, …` scheme.

A free-directory leak (Audit A.2 failure) is the canonical Critical for this phase. The bug the spec exists to close manifesting in the very phase that closes the originating second-instance gap would be a deeply uncomfortable finding — categorise prominently if it occurs.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 6's deliverable is sound. Any minor issues can be addressed later (or in Phase 10's audit closure).
- **REQUEST_CHANGES**: Issues need fixing before Phase 6 closes. The human-decision step will route findings to review-fix.
- **BLOCK**: Critical issues must be resolved immediately. Mark `ftc-6-1`'s `status: failed` in `tasks/index.yaml` (and surface to the human at the decision gate).

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-6-review.md`. If this is a re-review, save to `phase-6-re-review.md` instead.

The report has THREE equally prominent sections — Code Findings, Lesson Recommendations, Template Catalogue Recommendations — followed by a Phase 6-Specific Analyses appendix block, followed by a final Recommendation. Do not subordinate any spine section to another. Do not flatten the three sections into a numbered list of report items.

```markdown
# Code Review: field-type-coverage-audit - Phase 6: Close Global-Section YAML Gap

## Summary
[High-level overview: one new YAML closes the second known missing-premium-YAML gap; AC #7 closed; agent-browser confirms premium-picker surfacing.]

## Re-Review Status
[Include this section only if this is a re-review.]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml | +N | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| lint:config:field-types | PASS/FAIL | [details — 39 YAMLs expected] |
| Browser (premium picker) | PASS/FAIL | [agent-browser checkpoint result] |

## What's Good
[Positive aspects — schema conformance, directory placement discipline, common-fields-block parity with shortcode.yaml, dead-config avoidance, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security / data-loss / authorisation issues. For Phase 6, the canonical Critical is an Audit A.2 failure (free-directory leak).]

### High (H)
[Type safety violations, logic errors, missing error handling, potential bugs.]

### Medium (M)
[Pattern inconsistencies, missing edge cases, suboptimal approaches.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements. Equally actionable.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across Phase 6's tasks.]

#### Effective Patterns
[Things that consistently went well across process reflections.]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application for Phase 6, plus suggestions for lesson evolution.

### Prescribed vs Applied Analysis
[For ftc-6-1: prescribed `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). What the generator reported applying. Whether the code confirms application (no Playwright additions; agent-browser used for verification).]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecations, merges. If no new lessons are recommended, say so explicitly with rationale — Section 2 must still appear.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[For ftc-6-1: prompt effectiveness, prompt issues, template catalogue usage (specifically the `add-field-type-yaml.md` drift — variant described in composition-diagram.md lines 142–156 but not present as a file), validations accuracy.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| ftc-6-1 | templates/base/standard-pipeline.yaml | N customisations | Inlined add-field-type-yaml.md content into general.md (variant unavailable on disk) |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. For Phase 6, the dominant pattern observation is the add-field-type-yaml.md catalogue drift.]

### Specific Recommendations

**Recommendation N** (priority: medium)
- **Template**: `.context/praxis/templates/composition-diagram.md` (lines 142–156) AND `.context/praxis/templates/generator/add-field-type-yaml.md` (missing file)
- **Change**: Either author the `add-field-type-yaml.md` variant with the FieldTypeConfig shape checklist, canonical category list, picker-visibility rule, and common-fields block pattern inlined; OR remove the variant's description from composition-diagram.md to eliminate the description-without-implementation drift.
- **Evidence**: ftc-6-1's task-creation handoff documented the inlining of the variant's content into general.md because the file did not exist on disk; the generator prompt is ~N lines longer than necessary as a result.
- **Rationale**: Future field-type YAML tasks (e.g., a new free field type added outside this spec) will hit the same drift; resolving it now eliminates the per-task re-inlining cost.

---

## Phase 6-Specific Analyses

### Appendix A — Field-Type YAML Verifications

#### A.1 Schema-Validation Closure
[Re-run `npm run lint:config:field-types`; record exit code; record the YAMLs-validated count (expected 39); cite the offending file if any.]

#### A.2 Directory-Placement Audit
[Record both `ls` exit codes. Pro path: expected exit 0. Free path: expected exit non-zero. A free-path success is a Critical Section 1 finding.]

#### A.3 FieldTypeConfig Schema Conformance
[List the six required properties; mark each present/absent in the new YAML. Confirm no top-level extras. Confirm `description` is present (not omitted under the assumption it's optional per the TS interface).]

#### A.4 Common-Fields-Block Pattern Parity with shortcode.yaml
[Walk the eight conventional blocks in order; mark each present/absent/divergent. Confirm no type-specific options block beyond the common-fields set.]

#### A.5 Canonical-Category Compliance
[Cite the YAML's category value; cross-check against the 11 canonical values; note whether it matches the recommended `WordPress Relational`, and if not, whether the deviation is documented in the generator handoff.]

#### A.6 Spec Acceptance Closure — AC #7
[File-exists half: cite the pro-path `ls` result. Picker-surfaces half: cite the evaluator's agent-browser checkpoint. Verdict: MET or UNMET.]

#### A.7 Coverage-Table Forward-Reference Verification
[Cite the result of `git diff <phase-6-start>..HEAD -- .context/praxis/diagrams/architecture/field-type-coverage.md`. Expected: empty diff. The `global-section` row stays at `missing ❌`; Phase 10 closes it. A non-empty diff is a Medium finding.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the most important findings.]
```

## Process Reflection

After writing the review report, write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-review/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (handoff-locate retries, diff-scoping confusion, validation re-run wall-clock). Do not describe what you reviewed or found — that belongs in the review report.

## What You Do NOT Do

- Do not modify source code or the YAML. Findings go in the report; remediation happens in review-fix (if the human chooses REQUEST_CHANGES).
- Do not run git commands that modify state. Read-only forms (`git log`, `git diff`, `git show`, `git status`) are allowed.
- Do not flatten the three-section spine. Phase-specific dimensions go into the Phase 6-Specific Analyses appendix, NOT as peers of Section 1 / Section 2 / Section 3.
- Do not skip Section 2 or Section 3. "No new lessons recommended" is a valid Section 2 outcome but Section 2 must still appear with that explicit rationale; the same for Section 3.

## Output Path

Write the review report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-6-review.md`. Re-review (if applicable) writes to `phase-6-re-review.md`.
