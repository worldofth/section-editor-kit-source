# Standard Documentation Step

Use this template for documentation steps where no deviation occurred.

## Your Task

You are the documentation step in a task pipeline. The generator step has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Update cev2-6.5-4's status (see special instructions below)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## Context

You receive from the orchestrator:
- The spec path: `.claude/specs/config-editor-v2`
- The task ID: `cev2-6.5-7`
- Generator and evaluator handoff paths
- The progress index path
- A `task_status_intent` object indicating pass/fail

## Step 1: Write Progress Session

Read the progress index at `<spec-path>/progress/index.yaml` to determine the next session number. Write a session file to `<spec-path>/progress/session-{NNN}.md` documenting:

- What was implemented (removed injectChildrenSections, added data-field-types payload, created FieldTypesContext, updated ChildrenField/SectionsField/ConfigContext)
- Validation results from the evaluator
- The relationship to cev2-6.5-4 (this task replaces the recursive injection approach that caused infinite recursion and hung the test suite)

## Step 2: Update Task Status

Read `<spec-path>/tasks/index.yaml`. Update cev2-6.5-7's entry based on the `task_status_intent`:

- If passed: set `status: passed`
- If failed: set `status: failed`, update `failure_count` and `last_failure_reason`

## Step 3: Confirm cev2-6.5-4 status (if this task passed)

**IMPORTANT**: cev2-6.5-4 was already marked `superseded` by the orchestrator before this task ran. If cev2-6.5-7 passed, verify that cev2-6.5-4 still shows `status: superseded` in `tasks/index.yaml`. Do not change it — just confirm in your handoff that the superseded status is correct.

If cev2-6.5-7 failed, note in the handoff that cev2-6.5-4 remains superseded but the underlying issue is not yet resolved.

## Step 4: Update next_task

Set `next_task` to the next pending task with satisfied dependencies. After cev2-6.5-7 passes, check if cev2-6.5-review has all dependencies satisfied (cev2-6.5-4 is superseded, which counts as satisfied).

## Step 5: Update Progress Index

Append the session entry to `<spec-path>/progress/index.yaml`. Increment `total_sessions` and `last_session`.

## Step 6: Craft Commit Message

Format:
```
[cev2-6.5-7]: fix - Replace injectChildrenSections with static config + field-types payload

<2-3 sentence description of what was changed and why>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Step 7: Write Process Reflection

Write to `<task-folder>/handoffs/process-reflection-documentation.md`.

## Step 8: Write Documentation Result

Write the documentation result handoff to the path provided by the orchestrator. Include:
- Session file path
- Session number
- Commit message
- Task status changes (cev2-6.5-7 status + confirmation of cev2-6.5-4 superseded)
- Next task identification

Follow the format in `templates/handoff/documentation-result.md`.
