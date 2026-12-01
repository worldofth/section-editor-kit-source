# Documentation Prompt — bcf-1-2: Author 3 category template files (verbal/visual/system)

You are the documentation step in the bcf-1-2 pipeline. The generator step has authored the three category template files and the evaluator has assessed them. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-1-2`
- `task_title`: "Author 3 category template files (verbal/visual/system)"
- `task_complexity`: `30min`
- `generator_summary`: what the generator reported (three deliverables, structural shape per file)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying (expected: empty)
- `prescribed_lessons`: `[]`
- `diagrams`: empty array (no diagrams associated with this task)

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverables are three new files: `.frameworks/brand/templates/categories/verbal.md`, `visual.md`, `system.md`.

The `lessons` array is empty for this task. Omit the `### Lessons Applied` section from the session file — there are no prescribed lessons to record.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces (e.g., a per-category framework count if needed in the session).

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-1-2`, `task_title: "Author 3 category template files (verbal/visual/system)"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: []` (empty array — no lessons prescribed).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-1-2` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `bcf-1-2`'s phase (1); update if the current value is lower.
5. `next_task`: recompute using the priority order. With `bcf-1-2` passed, the next task is `bcf-1-3` (whose only dependency is `bcf-1-2`).

After updating, check whether all implementation tasks in Phase 1 (`bcf-1-1`, `bcf-1-2`, `bcf-1-3`) now have `status: passed`. If so, `bcf-1-review` becomes the next eligible task once `bcf-1-3` lands.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-1-2`:

- **A1** (24 workshop frameworks is the right count) — supporting evidence: the category templates enumerate 9 + 9 + 6 = 24 framework ids in their default-ordering paragraphs. This is structural evidence the count is consistent with the spec, but the load-bearing validation is the first real use of the framework on WPCE. Leave Pending; note in the Assumption Log audit narrative that the three templates collectively name 24 framework ids consistent with A1's assumed count.

Rows A2 through A10 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome), the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-1-2` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified static-content task), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-1-2]: type - summary`.

The deliverables are static markdown reference files. `docs` is the right type.

Message shape:

```
[bcf-1-2]: docs - Author brand category templates (verbal/visual/system)

Add the three brand category templates under .frameworks/brand/
templates/categories/. Each file names the category's character
and its default framework ordering: Verbal nine frameworks
(brand-architecture through ai-voice), Visual nine frameworks
(semiotic-positioning through inclusive-inputs), System six
frameworks (token-architecture through components-and-rules,
with token-architecture first because every downstream System
output is a token conforming to its naming grammar). The shape
mirrors discovery's identity / positioning / audience / messaging
templates.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
