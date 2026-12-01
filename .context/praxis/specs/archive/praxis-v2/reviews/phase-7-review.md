# Code Review: praxis-v2 - Phase 7: Praxis System Diagrams

## Summary

Phase 7 created five Mermaid diagrams documenting the praxis system's architecture: the task execution pipeline (sequence diagram), template composition flow (multi-chart flowchart), scout agent flow (sequence diagram), feedback loop (flowchart), and orchestrator control flow (comprehensive flowchart). All five tasks ran in parallel, producing 976 lines of new diagram content across five files under `.claude/diagrams/praxis/`. No executable code was changed. The phase is documentation-only.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/diagrams/praxis/task-execution-pipeline.md` | +181 (new) | PASS |
| `.claude/diagrams/praxis/template-composition-flow.md` | +230 (new) | WARN |
| `.claude/diagrams/praxis/scout-agent-flow.md` | +117 (new) | PASS |
| `.claude/diagrams/praxis/feedback-loop.md` | +120 (new) | WARN |
| `.claude/diagrams/praxis/orchestrator-control-flow.md` | +328 (new) | PASS |
| `.claude/specs/praxis-v2/tasks/index.yaml` | +5/-5 (status updates) | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +49 (5 session entries) | PASS |
| `.claude/specs/praxis-v2/progress/session-035.md` | +31 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-036.md` | +32 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-037.md` | +25 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-038.md` | +25 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-039.md` | +27 (new) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Inconsistent `spec` field across diagram frontmatter**

The five diagrams use three different values for the `spec` field in their YAML frontmatter:

- `task-execution-pipeline.md`: `spec: .claude/specs/praxis-v2`
- `template-composition-flow.md`: `spec:` (empty -- no value)
- `scout-agent-flow.md`: `spec: .claude/specs/praxis-v2`
- `feedback-loop.md`: `spec: .claude/specs/praxis-v2` (points to `.claude/`, not `.claude/`)
- `orchestrator-control-flow.md`: `spec: .claude/specs/praxis-v2`

Three files point to `.claude/specs/praxis-v2`, one points to `.claude/specs/praxis-v2`, and one is blank. The spec currently lives at `.claude/specs/praxis-v2` (the spec tracking infrastructure was not moved to `.claude/`), so the three `.claude/specs/praxis-v2` references are incorrect -- they point to a path that does not exist. The `feedback-loop.md` has the most accurate value, and `template-composition-flow.md` has none at all.

This inconsistency matters because Phase 8 cutover will rename `.claude-new` to `.claude`, at which point the `.claude/specs/praxis-v2` paths become doubly wrong. The `spec` field should either consistently use `.claude/specs/praxis-v2` (the current real location) or omit the field if the convention is to track spec association only through the `tasks` array.

Recommendation: Normalize all five files to `spec: .claude/specs/praxis-v2`.

### Low

**L1: Mermaid rendering not validated**

None of the five diagrams have been verified to render correctly in a Mermaid renderer. The orchestrator control flow diagram in particular is 328 lines with 7 nested subgraphs, 50+ decision nodes, and complex edge routing. Mermaid renderers have known limitations with deeply nested subgraphs and large node counts -- rendering may produce overlapping labels, truncated edges, or unreadable layout at this scale.

This is inherent to diagram-only tasks without a rendering validation step. The diagrams are structurally valid Mermaid syntax (consistent node naming, proper edge syntax, class definitions match usage), but visual rendering quality cannot be confirmed through text analysis alone.

Recommendation: During Phase 8 cutover verification, render each diagram in a Mermaid preview tool and confirm readability. If the orchestrator control flow diagram is too large to render legibly, consider splitting it into sub-diagrams (similar to how `template-composition-flow.md` already uses six separate sub-charts).

**L2: Progress session "Next action" sections reference sibling tasks as incomplete**

Each progress session's "Next action" section references the other Phase 7 tasks as remaining work. For example, session-036 (pv2-7-2) says "Continue with remaining Phase 7 diagram tasks (pv2-7-1, pv2-7-3, pv2-7-4, pv2-7-5)" -- but all five tasks ran in parallel, so pv2-7-1 was completing simultaneously. This is the same pattern as the Phase 6 M2 finding (session-032's stale next action). In a parallel batch, each subagent's documentation step does not have visibility into sibling tasks completing concurrently.

This is cosmetic. Progress sessions are point-in-time records and the stale "Next action" has no downstream impact. Not worth fixing.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No executable code changed |
| Lint | N/A | No executable code changed |
| Tests | N/A | No executable code changed |
| Build | N/A | No executable code changed |
| Frontmatter consistency | WARN | Three different `spec` values across five files (see M1) |
| Diagram structural syntax | PASS | All Mermaid blocks use valid syntax, consistent node IDs, proper class definitions |
| Source fidelity | PASS | Diagrams accurately represent the work-next SKILL.md, composition-diagram.md, and scout template |

## What's Good

**Comprehensive coverage of the system architecture.** The five diagrams collectively cover every major subsystem of the praxis framework: the sequential execution pipeline (pv2-7-1), the template selection and composition logic (pv2-7-2), the scout's context filtering mechanism (pv2-7-3), the learning feedback cycle (pv2-7-4), and the full orchestrator control flow including parallel mode (pv2-7-5). Together they form a complete visual reference for the system.

**Source fidelity is strong.** Cross-referencing the diagrams against their authoritative source material shows accurate representation. The task execution pipeline correctly depicts the scout exception (orchestrator reads scout handoff content), the out-of-order `next_step: coding` signal, the three-failures guardrail, and context checkpoints at every step -- all matching the work-next SKILL.md. The template composition flow accurately mirrors the composition-diagram.md reference, including the first-match-wins ordering for coding templates, the additive nature of browser validation, and the runtime documentation template deferral. The orchestrator control flow covers all error recovery paths from the SKILL.md: worktree creation failure fallback, subagent crash exclusion, merge conflict handling, post-merge validation failure, and stale worktree cleanup.

**Appropriate diagram type selection.** Sequence diagrams were used for interaction-heavy flows (task execution pipeline, scout agent) where the focus is on which actor communicates with which other actor in what order. Flowcharts were used for decision-heavy flows (template composition, orchestrator control flow, feedback loop) where the focus is on branching logic and data routing. The choices align naturally with what each diagram needs to communicate.

**Prescriptive status is correctly applied.** All five diagrams set `status: prescriptive` in their frontmatter, correctly reflecting that these are design artifacts created during planning rather than documentation of already-running code. This distinction matters for Phase 8 cutover, where the diagrams serve as design contracts to verify against.

**The template composition flow's multi-chart approach is well-considered.** Rather than a single unwieldy flowchart, it breaks the composition logic into six focused sub-charts (pipeline base, scout decision, coding selection, validation selection, documentation selection, instantiation). Each is independently readable and the progression is logical. This is a good pattern that the orchestrator control flow diagram could learn from if it proves too large to render.

**Color coding is consistent within diagrams.** Each diagram uses a coherent color scheme to distinguish node types (decisions, actions, templates, stores, error states). The task execution pipeline uses colored `rect` regions for pipeline phases (blue/green/amber/purple). The orchestrator control flow uses a consistent palette across its subgraphs.

## Recommendations

1. Fix the `spec` field inconsistency (M1). Normalize all five files to `spec: .claude/specs/praxis-v2`. This is a three-file fix (task-execution-pipeline, scout-agent-flow, orchestrator-control-flow need correction; template-composition-flow needs the value added; feedback-loop is already correct).

2. During Phase 8 cutover, render all five diagrams in a Mermaid preview tool. If the orchestrator control flow is too large to render legibly, split it following the multi-chart pattern already used by template-composition-flow.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-7-1**: Lesson `diagrams-during-planning` was prescribed (in the task's `lessons` array) and applied (in the progress index `lessons_applied` and session-035 narrative). The session states: "The task itself is the embodiment of this lesson: creating design diagrams during the planning phase rather than retroactively after implementation." The diagram was correctly marked as `prescriptive` status. The code confirms this -- the diagram is a forward-looking design artifact, not documentation of existing behavior.

However, there is a subtle irony worth noting. The `diagrams-during-planning` lesson says diagrams should be created during `/create-plan`, not as a post-implementation maintenance step. Phase 7 creates diagrams after Phases 1-6 are implemented, which is technically "after implementation" -- albeit before the final cutover in Phase 8. The lesson's intent (diagrams should exist before coding starts) is only partially served here. These diagrams will be useful as design verification references during Phase 8 cutover, but they were not available during the Phases 1-6 coding work where they could have guided implementation. This is a reasonable compromise given that the praxis system was being designed and built simultaneously, but it is worth acknowledging that the lesson's full intent was not achievable in this bootstrapping context.

**pv2-7-2 through pv2-7-5**: No lessons were prescribed (`lessons: []`) and none were self-reported as applied. The progress sessions do not claim lesson application. This is consistent -- these are straightforward diagram creation tasks that do not involve code patterns where lessons would typically apply.

### Suggested Actions

No weight changes warranted. The `diagrams-during-planning` lesson at weight 1 is appropriately positioned -- it is a young lesson that has been validated once. Future specs that use the praxis system should create their architectural diagrams during `/create-plan` (where the lesson actually applies), not in a post-implementation diagram phase.

No new lessons needed from this phase. The frontmatter inconsistency (M1) is a one-off error from parallel execution rather than a recurring pattern worth codifying.

## Recommendation: REQUEST_CHANGES

The frontmatter inconsistency (M1) should be fixed before proceeding to Phase 8. Three of five diagrams point to a `spec` path that does not exist (`.claude/specs/praxis-v2`), and one has a blank value. Since Phase 8 is the cutover phase where `.claude-new` becomes `.claude`, entering it with incorrect cross-references in five diagram files creates unnecessary cleanup work during an already complex rename ceremony. A quick normalization pass now prevents the problem from compounding.

The fix is mechanical: update the `spec` field in four files to match `feedback-loop.md`'s correct value of `.claude/specs/praxis-v2`.
