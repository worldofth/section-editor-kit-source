# Code Review: praxis-v3.1 - Phase 6: Evaluator-First Pipeline

## Summary

Phase 6 consisted of a single task (pv31-6-1) that created the third base pipeline type (`evaluator-first-pipeline.yaml`) and updated the composition diagram catalogue to document it. The task required two generator-evaluator iterations: the first iteration produced the pipeline YAML and updated the catalogue in three places but left a redundant placeholder section; the second iteration removed the duplicate. All validation passes. The implementation is clean and well-structured.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/base/evaluator-first-pipeline.yaml` | +47 (new file) | PASS |
| `.claude/templates/composition-diagram.md` | +3/-5 | PASS |
| `.claude/specs/praxis-v3.1/tasks/index.yaml` | +3/-3 | PASS |
| `.claude/specs/praxis-v3.1/progress/index.yaml` | +10/-2 | PASS |
| `.claude/specs/praxis-v3.1/progress/session-019.md` | +49 (new file) | PASS |
| `.claude/specs/praxis-v3.1/tasks/pv31-6-1/handoffs/*` | +166 (6 new files) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Evaluator-first pipeline generator step missing `lessons: path` in dynamic context**

The standard pipeline's generator step includes `dynamic: lessons: path, progress: path`, giving the generator access to lessons. The evaluator-first pipeline's generator step only has `dynamic: handoffs: from:evaluator` -- no lessons path. If the evaluator-first pipeline's generator ever handles a task with prescribed lessons, it will not receive them.

File: `.claude/templates/base/evaluator-first-pipeline.yaml`, line 35-36.

The evaluator step also lacks `lessons: path`, though this is less concerning since the evaluator's job is assessment rather than implementation.

Suggested fix: Add `lessons: path` to the generator step's dynamic block:
```yaml
dynamic:
  handoffs: from:evaluator
  lessons: path
```

**M2: `current_phase` jumped from 3 to 6 in a single commit**

The `tasks/index.yaml` diff shows `current_phase` changing from 3 to 6. Phases 4 and 5 were completed while `current_phase` was stuck at 3. The documentation agent for pv31-6-1 corrected it to 6, which is the right value now, but this reveals that documentation agents for phases 4 and 5 failed to update `current_phase`. This is a bookkeeping gap in the documentation template or prior task execution, not an issue with phase 6 itself.

No action needed for this phase -- the value is now correct. But this signals a recurring documentation agent gap worth monitoring.

### Low

**L1: Evaluator-first pipeline evaluator step runs full validation suite unnecessarily on first assessment**

The evaluator-first pipeline's evaluator step runs first, before any generator changes. On the initial run, it assesses the *current state* of the codebase. Running type-check/lint/test/build at this point validates the pre-existing codebase, not any new changes. This is harmless but wastes time. The evaluator prompt already handles this adaptively (iteration 2 marked test/build as not-applicable), so this is a documentation/awareness note rather than a code fix.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings (unused eslint-disable directives, unrelated to phase 6) |
| Tests | PASS | 89 files, 1473 tests passing |
| Build | PASS | Built in 1.97s |

## What's Good

1. **Pipeline YAML is well-structured**: The evaluator-first-pipeline.yaml follows the exact same schema as standard-pipeline.yaml. Field names, nesting, and comment style are consistent. The header comment block clearly explains the orchestrator's conditional logic.

2. **Thorough catalogue updates**: The composition-diagram.md was updated in all three necessary locations (Pipeline Types description, Base Pipeline Templates reference list, and placeholder removal). The new description clearly contrasts the evaluator-first pipeline against both the standard and review pipelines.

3. **Evaluator caught the duplicate**: The evaluator correctly identified the redundant placeholder section in iteration 1 and the generator cleanly removed it in iteration 2. This is the evaluation-driven workflow working as designed.

4. **Clean, minimal diff**: Only 2 production files changed (the new pipeline YAML and the composition diagram). No unnecessary modifications to unrelated files.

5. **Good documentation**: Session 019 is well-written with clear iteration history, decisions rationale, and learnings. The process reflections from all three agents are substantive and actionable.

## Process Observations

### Common Friction Points

1. **YAML scalar format ambiguity** (generator reflection): The generator initially wrote `handoffs: from: evaluator` as a nested YAML mapping instead of the scalar string `from:evaluator`. This required a self-correction during generation. The generator's suggestion to include a format note in task briefs is reasonable.

2. **Working directory confusion** (evaluator reflection, iteration 1): The evaluator prompt template instructs prefixing commands with `cd {working-directory} &&`, but no working directory was supplied. The evaluator worked around this by running from the repo root, which happened to be correct.

### Effective Patterns

1. **Clean first-attempt file reads**: All three agents (generator, evaluator, documentation) reported that Read calls for expected files succeeded on first attempt with no rework needed. The file path conventions are well-established.

2. **Targeted Edit operations**: The generator's three Edit calls to composition-diagram.md all succeeded on first attempt with sufficient context. The Edit tool is being used effectively for surgical changes.

3. **Adaptive evaluator behavior**: The evaluator correctly ran full validation in iteration 1 (when `.yaml` was new and `.md` was changed) and reduced to type-check + lint in iteration 2 (when only markdown was removed). Good adaptive scoping.

### Prompt Improvement Recommendations

1. **Evaluator prompt: clarify working directory default** (supports: evaluator reflection iteration 1)
   - Template: `templates/evaluator/prompt.md`
   - Change: Add a fallback clause: "If no working directory is provided, run commands from the repository root without a cd prefix."

2. **Generator task briefs: include YAML format examples for dynamic fields** (supports: generator reflection)
   - Template: `templates/generator/skill-implementation.md` (or task brief authoring in `create-next-task`)
   - Change: When the task involves creating pipeline YAML, include a one-line example of the `handoffs: from:X` scalar format to prevent nested-mapping mistakes.

## Recommendations

1. (M1) Add `lessons: path` to the generator step in `evaluator-first-pipeline.yaml` to match the standard pipeline's generator dynamic context.
2. (M2) No immediate action needed -- `current_phase` is now correct. Monitor documentation agents in future phases to ensure they update it.

## Lesson Recommendations

### Prescribed vs Applied Analysis

Task pv31-6-1 had no prescribed lessons (`lessons: []` in the task index). The generator voluntarily applied the `premature-abstraction` lesson (did not create unnecessary abstractions), which is good practice even when not prescribed.

No discrepancies to flag.

### Suggested Actions

No weight adjustments, deprecations, or new lessons needed based on this single-task phase. The `premature-abstraction` lesson continues to be useful as ambient guidance.

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator | ~13,000 | 1 task (2 iterations: ~18k + ~8k, avg per execution) | Retry inflation: iteration 2 added ~8k |
| evaluator | N/A | 1 task | No context_stats reported in evaluator handoffs |
| documentation | ~25,000 | 1 task | |

### Outliers

No outliers to flag -- only one task in the phase, so there is no baseline to compare against. All token counts are well within normal bounds. No step exceeded 250k tokens.

### Scout Effectiveness

No scout steps in this phase's pipeline. Not applicable.

### Context-Driven Recommendations

- **Documentation step token usage**: At ~25k tokens, the documentation step consumed more than the generator's first iteration (~18k). This is consistent with the documentation agent needing to read all prior handoff artifacts to produce the progress session and commit message. No action needed -- this is expected behavior for documentation agents that must synthesize multiple inputs.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-6-1 | templates/base/standard-pipeline.yaml | 0 customisations | None -- generator followed skill-implementation template structure |

### Pattern Observations

With only one task in this phase, recurring patterns cannot be established. No customisation candidates, scout rejection candidates, optional step candidates, or handoff format candidates to report.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.claude/templates/base/evaluator-first-pipeline.yaml`
- **Change**: Add `lessons: path` to the generator step's `dynamic` block
- **Evidence**: pv31-6-1 -- the generator step in the new pipeline lacks lessons context that the standard pipeline provides, creating an inconsistency that could affect future tasks using this pipeline
- **Rationale**: The generator may need lesson context when remediating issues, especially for tasks with prescribed lessons

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Add fallback clause for missing working directory
- **Evidence**: pv31-6-1 evaluator reflection (iteration 1) reported working directory confusion
- **Rationale**: Eliminates ambiguity for evaluator agents when no working directory is supplied

## Recommendation: APPROVE

Phase 6 is clean. The evaluator-first pipeline is correctly structured, well-documented, and follows existing conventions. The two medium findings (M1: missing lessons path, M2: current_phase bookkeeping) are minor and can be addressed as part of future work or a quick fix pass. M1 is the only actionable item -- a one-line addition to the pipeline YAML. No blockers or critical issues.

```yaml
context_stats:
  tokens_used: ~45000
```
