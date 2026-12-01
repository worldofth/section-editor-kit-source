# Code Review: praxis-v3 - Phase 2: Templates and Handoff Formats

## Summary

Phase 2 delivered 32 new template files under `.claude-v3/templates/`, covering generator templates, evaluator template, documentation templates, review templates, base pipelines, handoff formats, browser testing placeholders, scout template, composition diagram, and utility templates. The work was executed across three tasks (pv3-2-1, pv3-2-2, pv3-2-3) with no retries, no deviations from plan, and all tasks passing on first attempt. The core v3 design -- consolidated evaluator with three internal phases, generator/evaluator naming, token-only context stats, process reflection feedback loop -- is well-realized in the templates.

However, the review identified one high-severity internal inconsistency (stale `validation/` prompt references in pipeline and composition templates that point to files that do not exist in the v3 template tree) and one medium-severity naming residue issue. These should be addressed before Phase 3 builds schemas that depend on these templates as their source of truth.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude-v3/templates/coding/general.md` | +68 (new) | PASS |
| `.claude-v3/templates/coding/react-component.md` | +85 (new) | PASS |
| `.claude-v3/templates/coding/refactor.md` | +83 (new) | PASS |
| `.claude-v3/templates/coding/skill-implementation.md` | +83 (new) | PASS |
| `.claude-v3/templates/evaluator/prompt.md` | +225 (new) | PASS |
| `.claude-v3/templates/handoff/generator-result.md` | +36 (new) | PASS |
| `.claude-v3/templates/handoff/evaluator-result.md` | +119 (new) | PASS |
| `.claude-v3/templates/handoff/process-reflection.md` | +22 (new) | PASS |
| `.claude-v3/templates/handoff/scout-result.md` | +53 (new) | PASS |
| `.claude-v3/templates/handoff/documentation-result.md` | +71 (new) | PASS |
| `.claude-v3/templates/documentation/standard.md` | +156 (new) | PASS |
| `.claude-v3/templates/documentation/deviation.md` | +182 (new) | PASS |
| `.claude-v3/templates/scout/default.md` | +106 (new) | PASS |
| `.claude-v3/templates/review/phase-review.md` | +356 (new) | PASS |
| `.claude-v3/templates/review/full-spec-review.md` | +397 (new) | PASS |
| `.claude-v3/templates/review/review-fix.md` | +538 (new) | PASS |
| `.claude-v3/templates/review/human-decision.md` | +41 (new) | PASS |
| `.claude-v3/templates/base/standard-pipeline.yaml` | +52 (new) | WARN |
| `.claude-v3/templates/base/review-pipeline.yaml` | +77 (new) | PASS |
| `.claude-v3/templates/composition-diagram.md` | +290 (new) | WARN |
| `.claude-v3/templates/browser-testing/*.md` | +2 each (placeholders) | PASS |
| `.claude-v3/templates/session.md` | +140 (new) | PASS |
| `.claude-v3/templates/diagram.md` | +25 (new) | PASS |
| `.claude-v3/templates/spec.md` | +88 (new) | PASS |
| `.claude-v3/templates/project-plan.md` | +157 (new) | PASS |
| `.claude-v3/templates/task.md` | +10 (new) | PASS |
| `.claude-v3/templates/tasks-index.yaml` | +35 (new) | PASS |
| `.claude-v3/templates/lessons-index.yaml` | +10 (new) | PASS |
| `.claude-v3/templates/progress-index.yaml` | +15 (new) | PASS |
| `.claude-v3/templates/lesson-detail.md` | +15 (new) | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: Standard pipeline and composition diagram reference non-existent `validation/` prompt paths**

The standard pipeline (`base/standard-pipeline.yaml`) sets the evaluator step's prompt to `validation/full-suite.md` (line 38). The composition diagram (`composition-diagram.md`) references `validation/full-suite.md` and `validation/lightweight.md` extensively (lines 108, 123, 207-208, 241, 275). The review-fix template also references these paths (lines 135, 360).

However, no `validation/` directory exists in `.claude-v3/templates/`. The actual evaluator template lives at `evaluator/prompt.md`. The v3 design intentionally consolidated the separate validation and browser-testing steps into a single evaluator, but the pipeline and composition references were not updated to point to the new location.

This is high severity because Phase 3 (schemas) and Phase 5 (skills/orchestrator) will build upon these references. If `create-tasks` follows the composition diagram literally, it will generate task folders pointing at non-existent template files, causing pipeline execution failures.

**Affected files:**
- `.claude-v3/templates/base/standard-pipeline.yaml` line 38: `prompt: validation/full-suite.md` should be `prompt: evaluator/prompt.md`
- `.claude-v3/templates/composition-diagram.md` lines 108, 123, 207-208, 241, 275: all `validation/full-suite.md` and `validation/lightweight.md` references
- `.claude-v3/templates/review/review-fix.md` lines 135, 360: `validation/full-suite.md` and `validation/lightweight.md` references

**Decision required:** Either (a) update all references to point to `evaluator/prompt.md` (since the evaluator handles all validation internally), or (b) create `validation/full-suite.md` and `validation/lightweight.md` as thin wrappers that select which evaluator mode to use. Option (a) aligns with the spec's stated design where the evaluator is a single integrated step.

### Medium

**M1: Generator templates refer to "a separate validation agent" instead of "evaluator"**

All four generator templates (`coding/general.md`, `coding/react-component.md`, `coding/refactor.md`, `coding/skill-implementation.md`) contain the line: "You do not run tests or validation checks. A separate validation agent handles that." This should say "A separate evaluator handles that" to match v3 naming consistently.

While this is cosmetic in isolation, it could cause confusion if an agent reads this instruction and interprets "validation agent" as something distinct from the evaluator. The whole point of v3 is consistent generator/evaluator naming.

**Affected files:** All four `coding/*.md` templates, in the Boundaries section.

**M2: Composition diagram still describes "Evaluator Template Selection" with the old two-template model**

The composition diagram's "Evaluator Template Selection" section (starting around line 104) describes choosing between `validation/full-suite.md` and `validation/lightweight.md` based on whether the task changes runtime code. In v3, the evaluator is a single template (`evaluator/prompt.md`) that handles all cases. The section should either describe the single evaluator template or describe how the evaluator internally adjusts its behavior based on task type.

This overlaps with H1 but is a separate conceptual issue: H1 is about broken file references, M2 is about the composition diagram's mental model not reflecting the v3 consolidation.

### Low

**L1: Handoff index files for Phase 2 tasks use v2 step naming**

All three task handoff `index.yaml` files use `step: coding` and `step: validation` instead of `step: generator` and `step: evaluator`. Since these are execution artifacts (not templates), this is understandable -- the tasks were executed by the v2 pipeline. No fix needed, but worth noting for consistency awareness.

**L2: Missing `default.md` utility template noted in session-005**

Session 5 reported that `default.md` was listed in the task plan but did not exist in the source `.claude/templates/` directory. The file was correctly omitted. No template was lost. This is a plan-vs-reality mismatch that should be noted for future `create-plan` accuracy but requires no action.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings (unused eslint-disable directives), no errors |
| Tests | PASS | 89 test files, 1473 tests passing |
| Build | PASS | Built in 2.31s |

## What's Good

1. **Evaluator template quality is excellent.** The three-phase design (mechanical checks, conditional browser testing, qualitative review) is well-structured with clear phase boundaries, fail-fast logic, and a clean verdict model. The consolidated approach reduces inter-agent handoff overhead while preserving all v2 checks.

2. **Process reflection format is clean and actionable.** The `went_well / went_wrong / suggestions` YAML structure is lightweight enough that agents will actually produce it, and structured enough that phase reviews can aggregate it programmatically.

3. **Review templates are comprehensive.** The phase-review and full-spec-review templates include Template Evolution Analysis, Context Efficiency Analysis, and Process Observations sections that create a genuine feedback loop. The full-spec review's cross-phase analysis dimensions are particularly well-thought-out.

4. **Documentation templates properly enforce the new commit format.** Both `standard.md` and `deviation.md` specify `[task-id]: type - message` with clear type options and the Co-Authored-By convention.

5. **Browser testing instructions in the evaluator are thorough.** Screenshot path enforcement (`<task-folder>/handoffs/screenshots/`, never `/tmp/`), `@ref` selector requirements, session lifecycle, and re-snapshot rules are all present and correct.

6. **Model tiering is correctly applied.** Standard pipeline: scout=haiku, generator=sonnet, evaluator=sonnet, documentation=haiku. Review pipeline: review=opus. This matches the spec's intent.

7. **Token-based thresholds.** The review templates correctly use 250k advisory and 300k stop thresholds instead of percentage-based ones.

8. **Review-fix template is remarkably complete.** The three-path assessment model (inline, task creation, sub-phase creation), worked examples, sub-phase numbering conventions, and manifest composition instructions are all present.

## Process Observations

### Common Friction Points

No process-reflection files were produced for Phase 2 tasks. This is expected because Phase 2 tasks were template-only work executed without the full pipeline (no evaluator step, no documentation step, so no process reflections were generated). Process reflection is a new v3 mechanism that will only produce data once the v3 pipeline is operational.

### Effective Patterns

The three tasks executed cleanly with no retries. The parallel task structure (pv3-2-1, pv3-2-2, pv3-2-3 all depending only on pv3-1-1) allowed efficient execution.

### Prompt Improvement Recommendations

None actionable at this stage -- process reflections do not yet exist.

## Recommendations

1. **(HIGH)** Fix H1: Update `standard-pipeline.yaml`, `composition-diagram.md`, and `review-fix.md` to reference `evaluator/prompt.md` instead of `validation/full-suite.md` and `validation/lightweight.md`. If lightweight evaluation is still desired as a concept, it should be handled as a parameter to the evaluator (e.g., a `mode: full|lightweight` field in the pipeline step), not as a separate template file.

2. **(MEDIUM)** Fix M1: Replace "A separate validation agent handles that" with "A separate evaluator handles that" in all four generator templates.

3. **(MEDIUM)** Fix M2: Update the composition diagram's "Evaluator Template Selection" section to describe the single evaluator template and how task type influences evaluator behavior (full validation for runtime code, type-check and lint only for non-runtime files).

## Lesson Recommendations

### Prescribed vs Applied Analysis

No lessons were prescribed for any Phase 2 task.

### Suggested Actions

None at this stage. The phase was straightforward template adaptation work with no lesson-relevant patterns emerging.

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator (coding) | 47,000 | 3 tasks | pv3-2-1: 18k, pv3-2-2: 28k, pv3-2-3: 95k |
| evaluator (validation) | 15,000 | 3 tasks | Identical across all three (likely estimated) |

### Outliers

**pv3-2-3** -- step: `coding`, tokens_used: 95,000 (phase avg: 47,000)
- Complexity: 2hr (same as other tasks)
- Deviations: One minor deviation (missing `default.md`)
- Retries: 0
- 250k advisory breach: No
- 300k stop breach: No
- The high usage is explained by scope: pv3-2-3 created 25 files compared to 6 for pv3-2-1 and 2 for pv3-2-2. The complexity estimate appears underscoped for the actual volume.

### Scout Effectiveness

No scout steps were used in Phase 2 tasks.

## Template Evolution Recommendations

### Manifest Summary

No manifest files exist for Phase 2 tasks. Task folders contain handoff artifacts but no `manifest.yaml` files (manifests are a v3 concept that will be introduced in Phase 3/Phase 5).

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/base/standard-pipeline.yaml`, `templates/composition-diagram.md`, `templates/review/review-fix.md`
- **Change**: Replace all `validation/full-suite.md` and `validation/lightweight.md` references with `evaluator/prompt.md`. Add a `validation_scope: full|lightweight` field to the pipeline step definition if the evaluator needs to know whether to run all checks or only type-check and lint.
- **Evidence**: The `validation/` directory does not exist in `.claude-v3/templates/`. The evaluator template at `evaluator/prompt.md` consolidates all validation into one file per the v3 spec.

**Recommendation 2** (priority: medium)
- **Template**: All four `templates/coding/*.md` files
- **Change**: Replace "A separate validation agent handles that" with "A separate evaluator handles that" in the Boundaries section.
- **Evidence**: All four generator templates contain this residual v2 naming.

## Recommendation: REQUEST_CHANGES

H1 is a structural inconsistency that will propagate into Phase 3 schemas and Phase 5 skills if not fixed now. The standard pipeline's evaluator step points at a template path that does not exist (`validation/full-suite.md`), and the composition diagram -- which is the primary reference for `create-tasks` -- describes a two-template evaluator model that contradicts the v3 single-evaluator design. Fixing these three findings (H1, M1, M2) before Phase 3 prevents compounding errors downstream.

The fixes are small (file path corrections and a few string replacements) and should be handled inline rather than as separate tasks.

```yaml
context_stats:
  tokens_used: 155000
```
