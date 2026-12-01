# Documentation — ftc-2-2: Update react-component.md template to point at new diagram

You are the documentation step in the ftc-2-2 task pipeline. The generator and evaluator have run. Your job: record progress, update task index, craft a commit message, write a process reflection.

This prompt adapts `.context/praxis/templates/documentation/standard.md`. No deviation expected.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit. The commit you "would" make goes back to the orchestrator as the `commit_message` field of the documentation-result handoff. Read-only git commands (`git status`, `git diff`, `git log`) are allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

The orchestrator provides:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-2-2`
- `task_title`: "Update react-component.md template to point at new diagram"
- `task_complexity`: `30min`
- Generator and evaluator handoffs at `tasks/ftc-2-2/handoffs/`
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number
- `prescribed_lessons`: `[]` (the task's lessons array is empty)
- `diagrams`: `[]` (the task has no diagrams of its own — ftc-2-1 owns the diagram)

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` (zero-padded 3 digits).

CRITICAL: file MUST be in the spec's `progress/` directory.

Use `.context/praxis/templates/session.md` as the structural starting point. Populate with ftc-2-2-specific content:

- **Summary**: one or two sentences naming the Edit (replaced the five-touchpoint inline checklist + after-touchpoint-5 validation in `templates/generator/react-component.md` with a pointer at the ftc-2-1 diagram plus a ten-step summary paragraph).
- **Implementation audit**: name the file edited (`.context/praxis/templates/generator/react-component.md`), the region removed (the five-touchpoint inline list + after-touchpoint-5 validation block), the region added (the pointer + summary), and the four KEEP regions (wrapper-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene). Cite the `git diff --stat` line-count delta from the generator handoff.
- **Lessons applied**: the task's lessons array is empty. State this explicitly: "No lessons were prescribed; the task's lessons array is empty." Do not invent a lesson to claim was applied.
- **Validation**: validations array empty (`[]`); evaluator's Phase S, P, E, Q verdicts are the validation surface. State the verdict per phase from the evaluator handoff.

Ground the session in reality by running `git status` and `git diff --stat`.

Write the entry as clear flowing prose.

## Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-2-2
    task_title: "Update react-component.md template to point at new diagram"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

`lessons_applied: []` — the task's lessons array is empty; no lessons were prescribed.

## Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (entry matching `task_id: ftc-2-2`):

1. **status**: `passed` or `failed`.
2. **failure_count**: increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: brief reason if `failed`; clear to empty if `passed`.

**Top-level index fields**:

4. **current_phase**: ftc-2-2's phase is 2. If `current_phase` is currently 2 (it should be — ftc-2-1 advanced it), leave unchanged. If somehow not, update to 2.
5. **next_task**: recompute. After ftc-2-2 passes, the next Phase 2 task is `ftc-2-review` (its dependencies `ftc-2-1` and `ftc-2-2` will both be passed). Phase 3's `ftc-3-1` is also eligible (no dependencies); by phase-then-position ordering, `ftc-2-review` wins.

### Step 3a — Assumption Validation Log Audit

The spec has an Assumption Validation Log. ftc-2-2 does NOT validate any of A1–A7 directly. Note in the documentation-result handoff: "ftc-2-2 reviewed; no Assumption Log rows applicable (the task is a surgical template edit; no assumption is under test)."

### Step 3b — Deviation Meta-Counter Update

Skip unless the task's `deviations` array has entries with `budget_counted: true`. None expected; the surgical Edit is well-specified. If the generator handoff records a live-files-win override (the file had drifted from the prompt's anchor text), that override is NOT `budget_counted: true` — it's a recorded-for-audit-trail deviation that the generator was directed to handle. Confirm before incrementing.

### Step 3c — Not-Git-Tracked Deliverable Addendum

Skip — the deliverable at `.context/praxis/templates/generator/react-component.md` is git-tracked.

## Step 4: Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step entirely.

The diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` is owned by ftc-2-1; this task only references it, does not modify it.

## Step 5: Craft the Commit Message

Use commit type `docs` — the deliverable is a markdown template edit with no code changes. Format:

```
[ftc-2-2]: docs - Update react-component template to point at prevention diagram

Replace the inline five-touchpoint checklist + after-touchpoint-5
validation block in templates/generator/react-component.md with a
pointer at .context/praxis/diagrams/architecture/field-type-addition-surface.md
(authored in ftc-2-1) plus a ten-step summary paragraph. The
wrapper-component-bridging, type-check-lint-test, feature-flag-constants,
and component-file-export-hygiene sections remain unchanged. Closes
the reference half of Acceptance Criterion #2 in the
field-type-coverage-audit spec.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as `{orchestrator will substitute}`. First line under 72 characters.

If the task failed, change the first line to `[ftc-2-2]: docs - react-component template update failed (iter N)` with a brief failure description in the body.

## Step 6: Write Process Reflection

Write `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/process-reflection-documentation.md` using `handoff/process-reflection.md`. Focus on tool-call friction. Do not describe what you documented.

## Output Format

Return results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index fields updated (`current_phase`, `next_task`)
- Commit message string
- Assumption Log audit notes block (per Step 3a)

Omit the `audit_summary` block — not an audit-style task.
