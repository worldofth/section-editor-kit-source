# Code Review: praxis-v3.1 - Phase 5: Evaluator Improvements

## Summary

Phase 5 comprised two tasks focused on improving the evaluator template: (1) pv31-5-1 changed the evaluator from fail-fast to collect-all error reporting, ensuring all mechanical check failures are reported in a single pass; (2) pv31-5-2 made the evaluator validations-driven (reading checks from the task's `validations` array rather than inferring them) and trimmed verbose inline browser-testing documentation in favor of a compact Patterns block and `--help` reference.

Both tasks modified only template and documentation files (no application code). All validations are not-applicable since these are prompt/template changes. pv31-5-1 required one retry (evaluator correctly caught internal contradictions in the prompt on iteration 1); pv31-5-2 passed on first iteration.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/evaluator/prompt.md` | +47/-96 | PASS |
| `.claude/templates/handoff/evaluator-result.md` | +18/-13 | WARN |
| `.claude/diagrams/praxis/task-execution-pipeline.md` | +5/-1 | PASS |
| `.claude/specs/praxis-v3.1/progress/session-016.md` | +54/-0 | PASS |
| `.claude/specs/praxis-v3.1/progress/session-017.md` | +45/-0 | PASS |
| `.claude/specs/praxis-v3.1/tasks/index.yaml` | +6/-6 | PASS |
| `.claude/specs/praxis-v3.1/tasks/pv31-5-1/handoffs/*` | +181/-0 | PASS |
| `.claude/specs/praxis-v3.1/tasks/pv31-5-2/handoffs/*` | +130/-0 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Missing `not-applicable` status for non-validated mechanical checks**

The evaluator-result template (`templates/handoff/evaluator-result.md`) defines mechanical check statuses as `passed | failed` only (line 16-19). The `browser` field correctly includes `not-applicable` as an option. However, when a task's `validations` array does not include a particular check (e.g., `typecheck` is absent), the evaluator has no guidance on what status to write for that check.

Both evaluator results in this phase (pv31-5-1 and pv31-5-2) wrote `not-applicable` for all four mechanical checks, which is reasonable behavior -- but the template does not define this as a valid value. This creates an implicit format that future evaluators may or may not follow consistently.

**Fix**: Add `not-applicable` to the mechanical check status enums in `evaluator-result.md`:
```
typecheck: passed | failed | not-applicable
```
And add a definition: "`not-applicable` if the check is not in the task's validations array."

**M2: Evaluator prompt does not specify how to set status for non-validated checks**

The evaluator prompt (Phase 1 section) says "Skip any check that is absent" and the Context section says "If the validations array is empty, skip all mechanical checks and proceed directly to qualitative review." But the prompt never instructs what status value to write in the handoff for skipped checks. Rule 3 of evaluator-result.md says "Every mechanical check must appear in the `status` section with its status. Do not omit checks." -- so the evaluator must write *something*, but what?

**Fix**: Add a sentence after the Phase 1 check list: "For checks not in the validations array, set their status to `not-applicable` in the evaluator result."

### Low

**L1: Redundant conditional instruction in Phase 1**

The Phase 1 section of the evaluator prompt states "Run every check in the task's `validations` array" (line 37), then immediately follows with "Only run a check if it appears in the validations array. Skip any check that is absent." (line 39). This is then repeated a third time via per-item qualifiers: "(if `typecheck` is in the validations array)" on each numbered item. While the iteration 2 fix was correct to add these qualifiers, the triple-statement of the same constraint is slightly verbose. Two of the three would suffice.

**Fix**: Consider removing the standalone sentence on line 39 ("Only run a check if it appears...") since the opening sentence and per-item qualifiers already convey this. Alternatively, keep the standalone sentence but drop the per-item qualifiers.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings (unused eslint-disable directives), not introduced by Phase 5 |
| Tests | PASS | 1473/1473 passing |
| Build | PASS | Clean |

## What's Good

- **Collect-all is a meaningful improvement**: The fail-fast-to-collect-all change directly addresses a real efficiency problem. Previously, a task with both typecheck and test failures would require two generator iterations to discover both; now they are reported together. This is a well-motivated change.

- **Evaluator self-correction worked as designed**: pv31-5-1's first iteration introduced internal contradictions (unconditional check list vs. conditional opening instruction, category-based error format vs. flat array template). The evaluator caught both issues in iteration 1 and the generator fixed them cleanly in iteration 2. This is exactly the generator/evaluator loop working as intended.

- **Browser testing docs significantly leaner**: The Phase 2 section went from ~100 lines of verbose inline CLI documentation to ~20 lines of compact patterns plus a `--help` reference. This reduces documentation maintenance burden and avoids the stale-documentation problem where inline examples drift from actual CLI behavior.

- **Validations-driven execution is a clean contract**: Moving from "infer what checks to run" to "read the definitive list from the task index" eliminates ambiguity. The empty-array handling is a good edge case to address explicitly.

- **Clean handoff artifacts**: All generator, evaluator, documentation, and process reflection handoffs are well-structured, internally consistent, and provide clear audit trails.

## Process Observations

### Common Friction Points

- **pv31-5-1 generator reflection** flagged that diagram update instructions did not specify which Mermaid element to modify, requiring judgment about placement. This is a minor friction point -- specifying the exact participant or note block to modify in task descriptions would reduce ambiguity.

- **pv31-5-1 generator reflection** also identified a pattern of "residual language from old behavior" causing contradictions when making behavioral changes to prompts. The numbered list inherited unconditional phrasing from the fail-fast version despite the new collect-all heading. This is a recurring authoring failure pattern: headline instructions get updated but detail-level instructions carry stale assumptions.

### Effective Patterns

- **Clear, scoped task descriptions**: Both tasks had precise, unambiguous descriptions. pv31-5-2's generator reflection specifically noted that the three-part acceptance criteria made self-verification straightforward.

- **Evaluator iteration was productive**: The pv31-5-1 evaluator found real issues (internal contradictions), not false positives. The iteration budget was used efficiently (2 iterations for a genuine fix, not wasted on cosmetic feedback).

- **Documentation step was frictionless**: Both documentation reflections reported zero friction. The handoff format and session structure are well-established.

### Prompt Improvement Recommendations

1. **Diagram update specificity**: When task descriptions request diagram updates, they should name the specific Mermaid element to modify (e.g., "add a Note over Eval block" rather than "update the evaluator section"). This reduces ambiguity for generators working with diagrams. Supported by pv31-5-1 generator reflection.

2. **Cross-reference check for output formats**: Generator prompts should include an instruction to cross-reference any output format descriptions against the corresponding handoff template before finalizing. The pv31-5-1 generator introduced a "structure by category" format that conflicted with the flat array template. A prompt instruction like "verify any format descriptions match the handoff template" would prevent this class of error. Template: `templates/generator/skill-implementation.md`.

## Recommendations

1. **(M1 + M2)** Add `not-applicable` to mechanical check status enums and add a prompt instruction for non-validated checks. These are directly related and should be fixed together.
2. **(L1)** Optionally consolidate the triple-stated conditional constraint in Phase 1. Low priority.

## Lesson Recommendations

### Prescribed vs Applied Analysis

Neither pv31-5-1 nor pv31-5-2 had prescribed lessons in the task index (`lessons: []` for both). The generators self-reported applying general principles from `fix-all-errors` (weight 2) and `out-of-scope-validation` (weight 4) and `acceptance-criteria` (weight 2) in their handoff narratives. These were thematically appropriate but not formally prescribed.

No lessons were violated. No discrepancies between prescribed and applied (since nothing was prescribed).

### Suggested Actions

- No weight adjustments needed -- neither task had prescribed lessons to evaluate.
- **New lesson candidate**: "When modifying prompt behavior (e.g., fail-fast to collect-all), audit all detail-level instructions for residual language from the old behavior. Headline changes propagate intent but numbered lists, examples, and format descriptions often carry stale assumptions." This pattern appeared in pv31-5-1's iteration 1. Category: `process`, suggested weight: 2 (emerging, seen once but clearly generalizable).

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator | ~20,000 | 2 tasks | pv31-5-1 included retry (22k total), pv31-5-2 was single-pass (18k) |
| evaluator | N/A | 2 tasks | Not reported in evaluator handoffs |
| documentation | N/A | 2 tasks | Not reported in documentation handoffs |

Context stats were only reported in generator handoffs (pv31-5-1: ~22,000; pv31-5-2: ~18,000). Evaluator and documentation steps did not report context_stats.

### Outliers

No outliers. Both tasks were 1hr complexity template-only changes with minimal context requirements. Neither task approached advisory thresholds (250k or 300k).

### Scout Effectiveness

Not applicable -- scout step was removed in Phase 1 (pv31-1-1).

### Context-Driven Recommendations

- **Missing context_stats from evaluator/documentation steps**: Neither evaluator nor documentation handoffs included `context_stats`. This makes it impossible to compute per-step averages for the full pipeline. The evaluator-result template and documentation-result template should either include a `context_stats` field or this analysis section should be scoped to generator-only for template-only phases.
- No token threshold breaches. Both tasks were well within budget for their 1hr complexity.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-5-1 | templates/base/standard-pipeline.yaml | 0 | None -- generator followed skill-implementation template structure |
| pv31-5-2 | templates/base/standard-pipeline.yaml | 0 | None -- generator followed skill-implementation template structure |

### Pattern Observations

- **Customisation candidates**: None. Both tasks used the standard pipeline with no customisations.
- **Scout rejection candidates**: N/A (scout removed in Phase 1).
- **Optional step candidates**: None. All pipeline steps (generator, evaluator, documentation) ran for both tasks.
- **Handoff format candidates**: The evaluator-result handoff format's status enum for mechanical checks is incomplete (`not-applicable` missing) -- see M1. This is a format issue that downstream consumers (generators reading evaluator results) could be confused by if they validate against the template.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/handoff/evaluator-result.md`
- **Change**: Add `not-applicable` to the mechanical check status enums (typecheck, lint, test, build) and add definition: "`not-applicable` if the check is not in the task's validations array."
- **Evidence**: pv31-5-1 and pv31-5-2 both wrote `not-applicable` for all mechanical checks without template guidance. Rule 3 ("Every mechanical check must appear") conflicts with having no valid status for unvalidated checks.
- **Rationale**: Prevents format ambiguity for future evaluators encountering tasks with partial or empty validations arrays.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Add instruction after Phase 1 check list: "For checks not in the validations array, set their status to `not-applicable` in the evaluator result."
- **Evidence**: Same as Recommendation 1 -- the prompt tells the evaluator to skip absent checks but does not specify what status to record. Both Phase 5 evaluators inferred `not-applicable` but this is not guaranteed for future runs.
- **Rationale**: Closes the gap between "skip the check" and "write a status for every check" requirements.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Consolidate the triple-stated conditional constraint in Phase 1 (opening sentence + standalone sentence + per-item qualifiers) to two statements.
- **Evidence**: pv31-5-1 iteration 2 added all three forms to fix the contradiction from iteration 1, but the result is slightly over-specified.
- **Rationale**: Reduces prompt verbosity without losing clarity.

## Recommendation: APPROVE

Phase 5 changes are sound and well-executed. The collect-all behavior is correct, the validations-driven approach strengthens the evaluator contract, and the browser-testing documentation trim is a meaningful improvement. The medium-severity findings (M1, M2) are real gaps in the `not-applicable` status handling, but they are cosmetic in the sense that evaluators already infer the correct behavior -- the template just needs to formally document it. These can be addressed in the review-fix pass or deferred to a future phase without blocking.

```yaml
context_stats:
  tokens_used: ~85000
```
