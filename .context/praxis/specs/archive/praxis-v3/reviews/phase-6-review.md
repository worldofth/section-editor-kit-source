# Phase 6 Review: Diagrams

**Spec**: praxis-v3
**Phase**: 6 — Diagrams
**Date**: 2026-04-02
**Type**: First review
**Reviewer**: Phase review agent

## Summary

Phase 6 contained a single task (`pv3-6-1`: Build updated praxis diagrams) that created five Mermaid diagrams in `.claude-v3/diagrams/praxis/`. The task executed cleanly with no deviations, no retries, and modest context usage. The diagrams are well-structured, thoroughly documented with key design decisions, and consistently apply v3 terminology throughout. One medium-severity Mermaid syntax issue was found. A low-severity template compliance issue was noted in handoff artifacts.

## Changes Overview

| File | Type | Description |
|------|------|-------------|
| `.claude-v3/diagrams/praxis/orchestrator-control-flow.md` | New | Flowchart: full `/work-next` control flow (299 lines) |
| `.claude-v3/diagrams/praxis/task-execution-pipeline.md` | New | Sequence diagram: generator/evaluator pipeline (181 lines) |
| `.claude-v3/diagrams/praxis/template-composition-flow.md` | New | Flowchart: `create-tasks` template selection (237 lines) |
| `.claude-v3/diagrams/praxis/feedback-loop.md` | New | Flowchart: feedback cycle with process reflections (131 lines) |
| `.claude-v3/diagrams/praxis/scout-agent-flow.md` | New | Sequence diagram: scout context filtering (117 lines) |
| `.claude/specs/praxis-v3/progress/session-015.md` | New | Progress session for pv3-6-1 |
| `.claude/specs/praxis-v3/progress/index.yaml` | Modified | Added session 15 entry |
| `.claude/specs/praxis-v3/tasks/index.yaml` | Modified | Updated pv3-6-1 status to passed |
| `.claude/specs/praxis-v3/tasks/pv3-6-1/handoffs/*` | New | Coding, validation, documentation handoff artifacts |

**Total**: 1,112 insertions, 4 deletions across 12 files.

## Issues

### Medium

**M1: Invalid Mermaid syntax — `Note over` in flowchart**
- **File**: `.claude-v3/diagrams/praxis/feedback-loop.md`, line 48
- **Issue**: `Note over REFLECTIONS: Written by generator agents...` is sequence diagram syntax used inside a `flowchart TD` block. Mermaid's flowchart renderer does not support `Note over` — it will either silently ignore the line or produce a parse error when rendered.
- **Fix**: Replace with a separate annotation node connected to REFLECTIONS, e.g.:
  ```
  REFL_NOTE["Written by generator agents<br/>as part of handoff artifacts<br/>using process-reflection template"]
  REFLECTIONS -.-> REFL_NOTE
  ```
  Or convert to a Mermaid comment (`%%`) if no visual annotation is needed.

### Low

**L1: Handoff artifacts report `window_percentage` despite spec rule**
- **Files**: `handoffs/coding-result.md`, `handoffs/validation-result.md`, `handoffs/documentation-result.md`
- **Issue**: The spec's meta rules state "Report tokens_used only, never window_percentage," but all three handoff artifacts include `window_percentage` in their `context_stats` blocks. The handoff `index.yaml` correctly records only `tokens_used`.
- **Root cause**: The coding and validation *templates* (`.claude/specs/praxis-v3/tasks/pv3-6-1/coding/prompt.md` and `validation/prompt.md`) explicitly instruct agents to report `window_percentage`. This is a template-level issue inherited from task creation, not a generator-level error.
- **Recommendation**: This is a template evolution signal — when v3 templates are live, the `context_stats` format in step templates should match the spec rule (tokens_used only). No fix needed for this task.

**L2: Lesson application narrative is a non-application**
- **File**: `progress/session-015.md`, "Lessons Applied" section
- **Issue**: The `diagrams-during-planning` lesson was prescribed for this task. The progress session correctly notes it is "not directly applicable" because this is a prescribed Phase 6 deliverable for an infrastructure spec. The application narrative is honest and well-reasoned. However, this signals a plan-level issue: the lesson was prescribed to a task where it cannot meaningfully apply.
- **Recommendation**: Template evolution signal for `create-tasks` — lesson prescription should skip lessons that are clearly inapplicable to the task type (documentation-only tasks should not receive planning-phase lessons).

## Validation Results

| Check | Result |
|-------|--------|
| Type-check (`npm run type-check`) | PASS |
| Lint (`npm run lint`) | PASS (2 pre-existing warnings in usePreview.ts, unrelated) |
| Test | N/A (documentation-only task) |
| Build | N/A (documentation-only task) |

## What's Good

1. **Consistent v3 terminology**: All five diagrams systematically apply the six v3 changes (generator/evaluator naming, token-based monitoring, model field, worktree isolation, process reflections, single evaluator template). No stale v2 references were found in the diagram content.

2. **Thorough documentation**: Each diagram includes a prose introduction, the Mermaid chart, and a "Key Points" or "Key Design Decisions" section explaining architectural choices. These are not just diagrams — they are design documents.

3. **YAML frontmatter compliance**: All five diagrams have proper YAML frontmatter with `title`, `type`, `status: prescriptive`, `created`, `updated`, `spec`, `tasks`, and `changelog` fields.

4. **Appropriate complexity**: The orchestrator-control-flow diagram (299 lines) covers session start, task selection, execution mode, sequential pipeline, parallel execution, merge, and continuation logic — all in a single coherent flowchart with consistent styling.

5. **Clean execution**: No deviations, no retries, no blockers. The task completed in a single pass with modest context usage (~96k tokens total across all steps).

6. **Correct validation approach**: The lightweight validation template was appropriately used — type-check and lint only, with test and build correctly skipped for a documentation-only task.

## Lesson Alignment Verification

| Lesson | Prescribed? | Applied? | Assessment |
|--------|------------|----------|------------|
| `diagrams-during-planning` | Yes | Acknowledged as N/A | Correct — this task creates diagrams as a prescribed deliverable, not as a planning activity. The lesson does not apply to this task type. |

## Context Efficiency Analysis

| Step | tokens_used | Assessment |
|------|-------------|------------|
| Generator (coding) | 62,595 | Reasonable for creating 5 diagrams with prose |
| Evaluator (validation) | 14,991 | Efficient — lightweight template, quick pass |
| Documentation | 23,833 | Reasonable for writing session + handoff artifacts |
| **Total** | **101,419** | Well within budget for a 1hr30min task |

No steps exceeded the 250k advisory threshold. Context usage was efficient across all steps.

## Template Evolution Recommendations

### a. Manifest Analysis

The task used `templates/coding/skill-implementation.md` for the generator step and `templates/validation/lightweight.md` for the evaluator step. These were appropriate choices for a diagram-creation task.

### b. Plan vs Execution

No deviations. The task produced exactly what was planned — five diagrams with v3 terminology updates.

### c. Template-Quality Signals

- **`window_percentage` in templates**: The coding and validation step templates instruct agents to report `window_percentage`, but the spec rules forbid it. The handoff index schema correctly omits it. When v3 templates ship, the `context_stats` example in step templates should be updated to show only `tokens_used`.
- **Inapplicable lesson prescription**: The `diagrams-during-planning` lesson was prescribed but acknowledged as N/A. The `create-tasks` skill should consider task type when prescribing lessons — documentation/diagram tasks should not receive planning-phase lessons.

### d. Pattern Analysis

Only one task in this phase, so no cross-task patterns to identify.

### e. Recommendations

| Priority | Template/Path | Proposed Change | Evidence |
|----------|---------------|-----------------|----------|
| Low | Step templates (coding, validation, documentation) | Remove `window_percentage` from `context_stats` example format | Spec rule: "Report tokens_used only, never window_percentage" |
| Low | `create-tasks` lesson prescription logic | Add task-type awareness to skip planning-phase lessons for documentation-only tasks | `diagrams-during-planning` prescribed to diagram-creation task where it cannot apply |

## Recommendation

**APPROVE**

Phase 6 is clean. The single medium finding (M1: invalid `Note over` in flowchart) should be fixed but does not block approval — it affects only the visual rendering of one annotation in one diagram and has no impact on the accuracy of the architectural content. The low findings are template evolution signals for future improvement, not issues with the current deliverables.

The five diagrams accurately reflect the v3 architecture, are well-documented, and will serve as effective reference material for agents and reviewers working with the v3 system.

---

**Context usage**: ~120k tokens
