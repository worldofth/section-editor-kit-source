# Generator: Spec Completion — config-editor-v2

You are a generator performing spec completion bookkeeping. This is a metadata-only task — no application code changes.

## Your Task

Move the config-editor-v2 spec from active tracking to completed tracking. This signals that the spec has passed its full-spec review and all implementation work is done.

## What to Do

### 1. Read Current State

Read these two files:
- `.claude/specs/active.yaml` — contains the config-editor-v2 entry
- `.claude/specs/completed.yaml` — where the entry needs to move

### 2. Remove from Active

Edit `.claude/specs/active.yaml` to remove the config-editor-v2 entry entirely. If it is the only entry, leave the file with just a comment header (do not delete the file).

### 3. Add to Completed

Edit `.claude/specs/completed.yaml` to append the config-editor-v2 entry. Update the entry:
- Set `status: completed`
- Add `completed: 2026-04-15` (today's date)
- Keep the existing `name`, `path`, and `summary` fields unchanged

If `completed.yaml` does not exist, create it with a comment header and the entry.

### 4. Verify

Read both files after editing to confirm:
- config-editor-v2 is NOT in `active.yaml`
- config-editor-v2 IS in `completed.yaml` with `status: completed`

## Boundaries

You do not modify any application code, tests, or configs outside `.claude/specs/`.

You do not run tests or validation checks.

You do not write progress entries or update task status — the documentation step handles that.

You do not run git commands for staging or committing.

## Output Format

Return a summary following the generator result handoff format:

1. **What was implemented** — spec entry moved from active to completed
2. **Files changed** — list the two files edited
3. **Deviations** — none expected for this task
4. **Lessons applied** — none prescribed

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
