# Feature: Progress Consumption Rebalancing

## Problem Statement

The progress system captures rich implementation narratives through the documentation-agent — decisions made, constraints discovered, deviations and their reasoning, retry root causes — but consumers read this content through narrow, window-based filters ("last 2 sessions", "last 5 sessions") that don't align with meaningful work units. The result is that carefully written context goes unread when it matters most.

Three specific gaps exist. First, when a task depends on prerequisite tasks, the coding-agent brief contains no context about what those prerequisites actually did, only what the plan predicted they'd do. The "last 2 sessions" window is a dice roll on whether the right session happens to be recent enough. Second, the review-agent reads a fixed window of 5 sessions plus a task_id filter, which misses early tasks in larger phases and loses the narrative arc of the full phase. Third, the pause skill fires automatically every 5 tasks regardless of phase boundaries, making it an arbitrary interruption rather than a deliberate reflection tool.

The fix is shifting from window-based loading to relationship-based loading: dependencies for work-next, phase membership for review, user-selected phases for pause. No changes to what gets written — only what gets read and when.

## Epistemic Humility

### What We Know (HIGH confidence)

The progress index and task index already contain all fields needed for relationship-based filtering. Each task has a `dependencies` array and a `phase` field in `tasks/index.yaml`. Each progress session has a `task_id`, `type`, and `number` field in `progress/index.yaml`. No structural changes to either index are required.

All changes are prompt/instruction edits in skill and agent markdown files. No application code changes, no data model changes, no migration needed.

The documentation-agent's session files are rich enough to serve these new consumption patterns without modification. The content is already there; it just needs to be loaded by the right consumers at the right time.

### What We're Assuming (MEDIUM confidence)

Loading full dependency sessions won't make coding-agent briefs too large in practice. Most tasks have 1-3 dependencies, so this adds 1-3 session files to the brief. If this proves too heavy, the adjustment is upstream in the documentation-agent (what it writes), not downstream in the loading logic.

Phase-scoped loading for reviews will stay within reasonable token budgets. The largest phases in completed specs had 6-8 tasks, producing 6-8+ session files including retries and deviations.

The coding-agent can effectively use dependency session content without a summarisation layer — raw session files provide the right level of detail.

### What We Don't Know (Questions to resolve)

How the coding-agent's output quality changes with richer dependency context. Better briefs should lead to fewer deviations, but the magnitude is unknown.

Whether there are edge cases where a dependency task has multiple progress sessions (retries) and loading all of them adds noise versus useful context.

### How We'll Learn

Run the updated work-next on a real task with dependencies and observe brief quality and coding-agent decisions. Run a phase review with full session loading and check whether the review-agent produces richer, more contextual findings. Invoke pause with phase selection and assess whether the reflection quality improves over the old fixed-window approach.

If context proves too heavy after real usage, revisit the documentation-agent's session format rather than adding filtering or summarisation at the consumer level.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Dependency session loading keeps briefs reasonable (1-3 extra sessions) | Assumed (medium confidence) | Pending | - | First task with dependencies | Check brief size and agent performance |
| A2 | Phase-scoped review loading stays within token budget (6-8 sessions) | Assumed (medium confidence) | Pending | - | First phase review | Check context size and review quality |
| A3 | Raw session files provide right detail level without summarisation | Assumed (medium confidence) | Pending | - | After several tasks use dependency context | Compare agent decisions with/without context |
| A4 | Removing "last 2" from work-next loses no valuable context | Assumed (high confidence) | Pending | - | First few tasks after change | Check if any scenario needed recency context |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | work-next dependency loading | Replace "last 2 sessions" with dependency session loading in work-next SKILL.md. Keep task_id match for retries. Update brief-building instructions to include dependency context. | pending | - | done |
| 2 | review-agent phase loading | Modify review-agent.md to load all progress sessions for the phase being reviewed instead of "last 5 + task_id filter". | pending | - | done |
| 3 | pause redesign | Rewrite pause SKILL.md: user-initiated trigger with phase selection parameter, phase-scoped session loading (including pause sessions in range), prompt for phase numbers if not provided. Remove pause threshold logic from work-next SKILL.md. | pending | - | done |

All three phases are independent and can be implemented in any order.

## Requirements

R1: work-next loads progress sessions for each task_id in the current task's `dependencies` array when building the coding-agent brief. This replaces the "last 2 sessions" loading. Sessions matching the current task_id are still loaded for retry/continuation context.

R2: review-agent loads all progress sessions where the task_id belongs to any task in the phase being reviewed. This replaces the "last 5 sessions + task_id filter" approach.

R3: pause is invoked by the user with one or more phase numbers (e.g., `/pause 2 3`). If invoked without arguments, pause asks which phases to reflect on. It loads all sessions for tasks in the selected phases, plus any pause sessions (`type: pause`) whose session number falls between the first and last session numbers for the selected phases' tasks.

R4: The automatic every-5-tasks pause trigger is removed from work-next. The running_count tracking, threshold comparison, and automatic pause invocation are cleanly removed from work-next's continuation logic.

## Architecture Overview

All changes are prompt instruction edits in three files within the `.claude/` directory. No application code is modified.

For work-next, the "Load progress context" section changes its filtering logic. Instead of reading the last 2 entries from the progress index, it reads the current task's `dependencies` array from `tasks/index.yaml` (already loaded to determine the next task), then filters `progress/index.yaml` sessions for entries matching those dependency task_ids. Combined with the existing task_id match for the current task, this gives two clean context sources in the brief: "what my prerequisites established" and "what happened before on this specific task."

For review-agent, the context-loading instructions change to: identify all task_ids belonging to the phase under review (from `tasks/index.yaml`), filter progress sessions by those task_ids, load all matching session files.

For pause, the skill is restructured around user-initiated invocation with a phase parameter. The session loading logic mirrors the review pattern but across multiple user-selected phases, with the addition of including chronologically-bounded pause sessions. The work-next file also needs its pause-related continuation logic removed.

## Data Models

No new data models. Existing structures are sufficient:

`tasks/index.yaml` provides `dependencies` (array of task_ids) and `phase` (integer) per task.

`progress/index.yaml` provides `task_id`, `type`, and `number` per session entry.

The filtering operations are simple array scans on these existing fields.

## Testing Strategy

These are framework prompt changes, not application code. Testing is observational:

Run work-next on a task with dependencies and verify the coding-agent brief includes dependency session context. Confirm no "last 2 sessions" loading occurs.

Run a phase review and verify the review-agent loads all sessions belonging to that phase, not a fixed window.

Invoke pause with and without phase arguments. Verify it asks for phase selection when no arguments are provided, and loads all sessions for the selected phases including chronologically-bounded pause sessions.

Verify work-next no longer contains pause threshold logic or automatic pause invocation.

## Acceptance Criteria

The coding-agent brief for a task with dependencies includes progress session summaries from each immediate dependency task. No "last 2 sessions" loading occurs in work-next.

The review-agent loads every progress session belonging to the phase under review, providing the full narrative arc of the phase.

Invoking `/pause` without arguments prompts for phase selection. Invoking `/pause 2 3` loads all sessions for phases 2 and 3 plus any pause sessions in the chronological range. The automatic every-5-tasks trigger no longer exists in work-next.

## Review Triggers

- After all three phases are implemented (verify coherence across the changes)
- If context size proves problematic during real usage
- User request
