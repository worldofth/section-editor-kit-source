# Generator Result Handoff

## What was implemented

Three files were changed to establish explicit ownership of task index fields by the documentation agent.

The task index template gained a `next_task` field (initially empty) at the top level alongside `current_phase`. This field records the task ID the orchestrator should execute next, computed fresh after each task completes.

Both documentation templates (standard and deviation) had their Step 3 section replaced. The old content was a simple conditional YAML block showing what to write for passed vs failed tasks — which covered `status` and incidentally `failure_count` / `last_failure_reason` but gave no instruction for `current_phase` or `next_task`. An agent following the old instructions would silently skip those two top-level fields.

The new Step 3 is titled "Update Task Status and Index Fields" and explicitly enumerates all five fields the documentation agent owns, split into two categories: task-level fields (status, failure_count, last_failure_reason) and top-level index fields (current_phase, next_task). Each field has its own numbered instruction specifying the exact update rule, including edge cases: `failure_count` is not reset on pass (history retained), `current_phase` is only raised never lowered, and `next_task` uses a two-tier priority (retry candidates before pending tasks, null if nothing remains).

The instructions in both templates are verbatim-identical for the Step 3 content, so there is no risk of the deviation variant having different semantics.

## Files changed

- `/data/projects/wp-component-editor/.claude/templates/tasks-index.yaml` — Added `next_task:` field after `current_phase:` at line 4; initially empty
- `/data/projects/wp-component-editor/.claude/templates/documentation/standard.md` — Replaced Step 3 with explicit field-by-field ownership instructions covering all five fields
- `/data/projects/wp-component-editor/.claude/templates/documentation/deviation.md` — Same Step 3 replacement applied verbatim (deviation template was structurally the same as standard for this section)

## Deviations

None. The task description specified exactly where to add the field and what to replace in each template. The replacement content matched the task's enumerated rules precisely.

One minor interpretation: the task said "failure_count: If passed, leave unchanged." The old template showed `failure_count: 0` on pass, which would silently reset retry-diagnostic history. The new instruction preserves the count on pass. This is consistent with the task's intent and the `next_task` computation logic (which uses `failure_count < 3` to identify retry candidates), so leaving it unchanged rather than resetting is the correct semantic.

## Lessons applied

**acceptance-criteria** (weight 2, category process): This lesson warns against acceptance criteria that don't actually verify stated goals — tasks can "pass" while the underlying problem persists. Applied directly: the new instructions are explicit about all five fields, not just the obvious ones. An agent following the old template could update status/failure_count correctly and still be considered done, while silently skipping current_phase and next_task. The new Step 3 makes omission impossible by enumerating each field individually with its own update rule. An evaluator checking for "explicit instructions for all five fields" will now find them unambiguously.

```yaml
context_stats:
  tokens_used: ~18000
```
