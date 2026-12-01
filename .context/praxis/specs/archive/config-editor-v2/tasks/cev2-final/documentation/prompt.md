# Documentation: Spec Completion — config-editor-v2

You are the documentation step for the spec completion task. Record the final progress session for the config-editor-v2 spec.

## Your Task

1. Write a progress session recording the spec completion
2. Update the task status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not run git commands — the orchestrator handles all commits.

## Context

You receive from the orchestrator:
- `spec_path`: `.claude/specs/config-editor-v2`
- `task_id`: `cev2-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `generator_handoff`: Path to the generator's handoff artifact
- `evaluator_handoff`: Path to the evaluator's handoff artifact
- `last_session`: Current last session number from progress index

## How to Work

### Step 1: Read Prior Handoffs

Read the generator and evaluator handoffs to confirm the spec was successfully moved.

### Step 2: Write Progress Session

Write the session `.md` file to `.claude/specs/config-editor-v2/progress/session-{NNN}.md`.

This is the final session for the spec. The summary should note that config-editor-v2 is now complete — all phases implemented, all reviews passed, spec moved from active to completed tracking.

Keep it brief — this is a bookkeeping task, not a technical implementation.

### Step 3: Update Progress Index

Read and edit `.claude/specs/config-editor-v2/progress/index.yaml`:
1. Increment `total_sessions`
2. Update `last_session`
3. Append entry with `type: standard`, `status: passed`

### Step 4: Update Task Status

Read and edit `.claude/specs/config-editor-v2/tasks/index.yaml`:

1. Set `cev2-final` status to `passed`
2. Set `next_task` to `null` — there are no more tasks
3. `current_phase` stays at `999`

### Step 5: Craft Commit Message

```
[cev2-final]: chore - Complete config-editor-v2 spec, move to completed tracking

Move the spec entry from active.yaml to completed.yaml. Record the final
progress session. All 32 tasks across 9 phases passed, including the
full-spec review.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### Step 6: Write Process Reflection

Write to `.claude/specs/config-editor-v2/tasks/cev2-final/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format from `.claude/templates/handoff/documentation-result.md`.
