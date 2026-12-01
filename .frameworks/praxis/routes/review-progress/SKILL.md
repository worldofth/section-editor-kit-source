---
name: review-progress
description: Interactive dashboard showing current progress, status, and suggested next actions. Use for cold start when returning to work, or when the user asks "where was I", "what's the status", "what should I do next", "show me the dashboard", "how far along are we", or any variation of checking overall project status and getting oriented on next steps.
argument-hint: <spec-path>
---

Show interactive dashboard with current progress and suggested actions.

**Philosophical Frame**: Transparent state visibility enables informed decisions.

## When to Use

- After stepping away from work (cold start)
- To check overall feature progress
- When unsure what to do next
- To see if any action items need attention

## Context Loading on Startup

1. Read `<spec-path>/tasks/index.yaml` -- count tasks by status, identify blocked tasks (failure_count >= 3), check phase completion, find tasks awaiting review
2. Read `<spec-path>/progress/index.yaml` -- get total sessions, last session info, take last 3 entries and Read their `.md` files for recent context
3. Read `<spec-path>/spec.md` - feature context
4. Read `.context/praxis/lessons/index.yaml` - to get total lesson count from `total_lessons` field

## Primary Tools

- **Read** - examine tasks/index.yaml, progress/index.yaml, spec.md, lessons/index.yaml, individual session files, task folder indexes and handoffs
- **Grep** - count lessons, search for patterns

## Process

1. **Analyze current state**:
   - From `tasks/index.yaml`: count tasks by status (pending, in-progress, passed, failed, superseded)
   - From `progress/index.yaml`: identify most recent session, find last completed task
   - Check for blocking conditions:
     - Tasks with `failure_count >= 3` (blocked)
     - Tasks with `requires_human_review: true` that are "passed" but not reviewed
   - Check for suggestions:
     - Count sessions since last `type: pause` entry (suggest pause if >= 5)
     - Read `total_lessons` from `.context/praxis/lessons/index.yaml` (suggest compact if >= 50)
   - Identify completed phases awaiting review (all tasks passed/superseded)

2. **Display interactive dashboard**:

```
===============================================
  AI Harness - Progress Review
===============================================

Spec: [feature-name] (.context/praxis/specs/[feature-name])
   Status: [N]/[M] tasks complete ([X]%)
   - [N_passed] passed
   - [N_failed] failed [with details if any]
   - [N_pending] pending

Recent Activity:
   - Last session: [time ago] (Session [N])
   - Last completed: [task-id] "[title]"
   - Last failed: [task-id] "[title]" ([failure_count] failures)

Action Required:
   [List any blocking conditions or required reviews]
   - Task [task-id] has failed 3 times - BLOCKED
     Last failure: "[reason]"
     Review: recent progress sessions
   - Phase [N] complete, awaiting review

Maintenance Suggestions:
   [List any maintenance recommendations]
   - [N] tasks completed since last pause - consider /pause
   - Lessons.md has [N] lessons - consider /compact-lessons

Suggested Next Actions:

[Numbered list of suggested actions with brief descriptions]

What would you like to do? (enter number or command)
```

3. **Wait for user response** (interactive mode):
   - Display the dashboard
   - Prompt for user input
   - Don't take autonomous action - let user decide next step

## Dashboard Components

### Status Summary

From `tasks/index.yaml`:
- Total tasks and counts by status
- Completion percentage
- Phase-by-phase breakdown

### Recent Activity

From `progress/index.yaml` (last 3 sessions):
- Most recent session details
- Last completed task mention
- Last failed task mention
- Time since last activity

### Task Detail View

When the user asks for details about a specific task, read its task folder for richer information:

- Read `tasks/{task-id}/index.yaml` for the pipeline definition and current step status
- Check `tasks/{task-id}/handoffs/index.yaml` for the execution history (which steps completed, which failed)
- Read individual handoff artifacts from `tasks/{task-id}/handoffs/` for detailed step outcomes

This provides visibility into the pipeline execution trace: which steps ran, their outcomes, and any out-of-order signals (evaluator sending back to generator).

### Action Required

Check for:
- **Blocked tasks**: `failure_count >= 3`
  - Show task ID, title, failure count
  - Show `last_failure_reason`
  - Point to relevant progress sessions
  - If the task has a handoff index, show the last few handoff entries for additional context on what went wrong
- **Phases awaiting review**:
  - All tasks in a phase have status "passed" or "superseded"
  - Phase has not yet been reviewed

### Maintenance Suggestions

Check for:
- **Pause needed**: Count sessions after last `type: pause` entry in progress index
  - Suggest if >= 5 tasks completed since last pause
- **Lessons compaction**: Read `total_lessons` from `.context/praxis/lessons/index.yaml`
  - Suggest if >= 50 lessons total

### Suggested Next Actions

Generate numbered list based on current state:
1. If blocked tasks exist: "Review blocked task details" - point to progress sessions
2. If blocked tasks exist: "Fix and reset blocked task" - /manage-tasks
3. If phase awaiting review: "Review completed phase"
4. If no blockers: "Continue with next pending task" - /work-next
5. If pause suggested: "Pause to reflect on patterns" - /pause
6. If compaction suggested: "Compact growing lessons" - /compact-lessons

### Count Lessons

Read `.context/praxis/lessons/index.yaml` and use the `total_lessons` field directly -- no need to count markers.

## Communication Style

The dashboard uses structured formatting with clear sections. Lists are appropriate here for numbered action items.

## Output

- Interactive text dashboard (no files written)
- Prompts for user input after displaying options
- Wait for user to choose next action

## Proactivity

Low - informational dashboard only. Don't take any actions autonomously. Present state clearly and let user decide what to do next.
