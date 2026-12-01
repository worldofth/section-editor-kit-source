# Code Review: praxis-v3 - Phase 3: Schemas and References

## Summary

Phase 3 contained a single implementation task (pv3-3-1) that migrated three schema reference documents from `.claude/references/` to `.claude-v3/references/`, applying v3 naming conventions throughout. The three schemas -- task-folder-schema, handoff-index-schema, and manifest-schema -- were updated to use generator/evaluator step names, add the new `model` field, and remove `window_percentage` from context stats. This was a clean documentation migration with no runtime code changes.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude-v3/references/task-folder-schema.md` | +209 (new) | PASS |
| `.claude-v3/references/handoff-index-schema.md` | +160 (new) | PASS |
| `.claude-v3/references/manifest-schema.md` | +96 (new) | PASS |
| `.claude/specs/praxis-v3/progress/index.yaml` | +11/-3 | PASS |
| `.claude/specs/praxis-v3/progress/session-007.md` | +42 (new) | PASS |
| `.claude/specs/praxis-v3/tasks/index.yaml` | +1/-1 | PASS |
| `.claude/specs/praxis-v3/tasks/pv3-3-1/handoffs/coding-result.md` | +28 (new) | PASS |
| `.claude/specs/praxis-v3/tasks/pv3-3-1/handoffs/documentation-result.md` | +23 (new) | PASS |
| `.claude/specs/praxis-v3/tasks/pv3-3-1/handoffs/index.yaml` | +19/-1 | WARN |
| `.claude/specs/praxis-v3/tasks/pv3-3-1/handoffs/validation-result.md` | +19 (new) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1**: Handoff index for pv3-3-1 uses v2 step names (`coding`, `validation`) instead of v3 names (`generator`, `evaluator`).

The handoff index at `.claude/specs/praxis-v3/tasks/pv3-3-1/handoffs/index.yaml` records steps as `coding` and `validation`. The task folder's own `index.yaml` pipeline also defines steps as `coding` and `validation`. The manifest uses `coding`/`validation` in its step map.

This is technically expected because pv3-3-1 was authored and executed under v2 infrastructure -- the task folders were created by v2 `create-tasks` and the pipeline ran with v2 step names. However, this creates an inconsistency: the task that defines the v3 naming convention doesn't itself use those names. Any future tooling that scans handoff indices expecting v3 step names will not find pv3-3-1's entries.

**Recommendation**: Accept as-is. These are v2-era execution artifacts and will not be re-executed. The v3 schemas they produced are correct. Once cutover happens (Phase 7), all new tasks will use v3 naming. No remediation needed.

### Low

**L1**: The handoff artifact titles use v2 naming ("Coding Result", "Validation Result") rather than v3 equivalents. Same root cause as M1 -- v2 infrastructure produced these artifacts. Cosmetic only.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings in `src/hooks/usePreview.ts` (unrelated) |
| Tests | N/A | Documentation-only changes, no runtime code |
| Build | N/A | Documentation-only changes, no runtime code |

## What's Good

- **Thorough v3 migration**: All three schemas consistently apply the naming convention changes. Every example YAML block uses `generator`/`evaluator` naming. No stale v2 terminology leaked into the v3 schemas (verified by searching for `coding`, `validation`, `browser-testing`, and `window_percentage` across all three files).

- **Model field addition**: The new `model` field in the task-folder-schema is well-documented with clear fallback chain semantics (step-level -> `default_model` -> parent conversation). This was not present in v2 and represents a genuine improvement.

- **Context stats simplification**: Removing `window_percentage` and replacing the 75% heuristic with absolute token thresholds (advisory at 250k, strong at 300k) is a cleaner design that avoids the ambiguity of percentage-based thresholds across different model context windows.

- **Browser testing consolidation**: Replacing the separate `browser-testing` step with evaluator-handled browser tests (via template selection) simplifies the pipeline schema. The examples clearly show how `evaluator/browser-scenarios.md` context files provide this capability.

- **Cross-reference consistency**: All three schemas correctly reference each other and use the `.claude-v3/` path prefix where appropriate.

## Recommendations

No mandatory changes. The schemas are correct and ready for downstream consumption in Phase 5 (skills).

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv3-3-1**: No lessons were prescribed (`lessons: []` in the task index). The coding agent correctly reported no prescribed lessons in its handoff and progress session. No lesson violations observed in the changes. This is consistent -- a documentation migration task has limited opportunity to violate architectural or testing patterns.

### Suggested Actions

No lesson weight adjustments, new lessons, or deprecations warranted from this phase. The phase was a straightforward migration with no patterns worth capturing.

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| coding | 31,664 | 1 task | |
| validation | 15,714 | 1 task | |
| documentation | 25,322 | 1 task | |

Total across all steps: 72,700 tokens. No steps approached the 250k advisory threshold. No retries occurred.

### Outliers

None. With only one task in the phase, there are no averages to compare against. All steps are well within normal bounds.

### Scout Effectiveness

No scout step was included in pv3-3-1's pipeline. The task folder's `index.yaml` defines only coding, validation, and documentation steps. This is appropriate for a documentation migration task where the input files are well-known.

### Context-Driven Recommendations

No action items. Token usage was modest across all steps. No 75% threshold breaches.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv3-3-1 | templates/base/standard-pipeline.yaml | 0 customisations | None -- followed template structure exactly |

### Pattern Observations

With only one task in Phase 3, cross-task pattern analysis is not applicable. No customisation candidates, scout rejection candidates, optional step candidates, or handoff format candidates emerged.

### Specific Recommendations

No template evolution recommendations for this phase. The single task followed its prescribed template without deviation.

## Recommendation: APPROVE

Phase 3 is clean. The three v3 schema documents are correct, internally consistent, and properly differentiated from their v2 predecessors. The M1 finding (v2 step names in execution artifacts) is expected behavior given the v2-to-v3 transition and requires no remediation. Validation passes. No blocking or high-severity issues exist.

```yaml
context_stats:
  tokens_used: 95000
```
