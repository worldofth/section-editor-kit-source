# Generator Result Handoff

## What Was Implemented

Removed direct task status writes from work-next and introduced a `task_status_intent` passing pattern so that the documentation step is the single writer of task status to `tasks/index.yaml`.

Three change areas in `.claude/skills/work-next/SKILL.md`:

1. **Three-failures guardrail**: Replaced "Mark the task as failed" with instructions to construct a `task_status_intent` object and pass it to the documentation step. The orchestrator no longer writes to `tasks/index.yaml` directly.

2. **Crash recovery (parallel mode)**: Replaced "Mark the crashed task as failed in `tasks/index.yaml`" with instructions to construct a crash failure intent and pass it to the documentation wave. Also clarified that crashed tasks still proceed to the documentation wave (so intent can be recorded) but skip the evaluator wave.

3. **Failure Handling section**: Replaced "The task is marked `failed` with `failure_count` incremented in the tasks index" with the intent-passing pattern — orchestrator constructs intent, documentation step writes to `tasks/index.yaml`.

4. **New `## Task Status Intent` section**: Added a canonical schema definition for `task_status_intent` with field descriptions and concrete examples for all three cases (clean pass, three-failures guardrail, crash). Also added explicit instruction to pass success intent on the happy path in Task Completion.

In `.claude/templates/handoff/documentation-result.md`:

5. **`task_status_intent_received` field**: Added new field immediately before `task_status_change` that records the intent received from the orchestrator. Updated the example YAML block to include the field.

## Files Changed

- `/data/projects/wp-component-editor/.claude/skills/work-next/SKILL.md` — Removed direct task status writes in three-failures guardrail, crash recovery, and Failure Handling sections; added Task Status Intent schema section; updated Task Completion to pass success intent
- `/data/projects/wp-component-editor/.claude/templates/handoff/documentation-result.md` — Added `task_status_intent_received` field with description and example

## Deviations

None. Implementation followed the task plan exactly.

One minor addition beyond the plan: the crash recovery section was updated to clarify that crashed tasks still proceed to the documentation wave (so failure intent can actually be recorded). Without this, the intent would be constructed but never delivered. This is necessary for the pattern to be functional, not merely documented.

## Lessons Applied

**acceptance-criteria** (weight 2): This lesson warns against tasks that "pass" while underlying problems remain. Applied by ensuring the crash recovery change includes the mechanism for actually delivering the failure intent to the documentation wave — not just constructing the intent object as a concept. A naive implementation might construct the intent but exclude crashed tasks from the documentation wave entirely, meaning the intent would never reach the writer. The narration template was also updated to say "Failure intent queued for documentation wave" rather than "Task marked as failed", making the actual mechanism explicit and verifiable.

## Context Window Statistics

- Files read: 5 (lessons/index.yaml, progress/index.yaml, acceptance-criteria.md, work-next/SKILL.md, documentation-result.md)
- Files modified: 2
- Approximate tokens used: low (all files small to medium)
