# Documentation Prompt — mwpr-1-1

You are the documentation step for mwpr-1-1. The generator has applied three config edits and the evaluator has verified them. Your job is to record what happened in a progress session, update the task index, craft a commit message, and report your results. You do not modify source code, you do not run validation, and you do not run state-changing git commands.

Working directory: `/data/projects/wp-component-editor/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator (the `/work-next` route) owns the commit step. Your commit message goes back to the orchestrator as the `commit_message` field of your documentation-result handoff.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`. Use these to ground your progress entry in reality.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
- `task_id`: `mwpr-1-1`
- `task_title`: `Add .claude/parallel-worktrees/** to ESLint globalIgnores and tsconfig excludes`
- `task_complexity`: `15min`
- `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`, `diagrams` — passed by the orchestrator from the prior steps.

The `lessons` and `diagrams` arrays for this task are empty, so Steps 4 (diagram evaluation) and the lessons subsection of Step 1 do not apply.

## How to Work

### Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits, e.g., `session-001.md`). The file MUST be written to the spec's `progress/` directory — never `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point. Choose the **standard** variant (no deviation expected, no retry expected). If `is_retry` is true, use the retry variant instead.

Ground the session in reality by running `cd /data/projects/wp-component-editor/ && git status` and `git diff --stat` before writing. The generator's report tells you what it intended; the filesystem tells you what actually happened.

Required content:

- One- or two-sentence summary stating that the three config edits landed and that type-check and lint passed with no `.claude/parallel-worktrees/` output.
- A short body covering: which three files changed; that the bare-glob form matches `vite.config.ts:128`; that the evaluator's mechanical, structural, and qualitative passes were clean (or, if not, what failed).
- Omit the `### Lessons Applied` section (this task has no prescribed lessons; `lessons_applied` is `[]`).

Write the session as clear flowing prose. Use markdown for inline code references and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-1-1
    task_title: "Add .claude/parallel-worktrees/** to ESLint globalIgnores and tsconfig excludes"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

The two-step order matters: Write the `.md` file first, then Edit the index. The index must never reference a file that does not exist.

### Step 3 — Update Task Status and Top-Level Index Fields

Read `{spec_path}/tasks/index.yaml`. Update both task-level and top-level fields:

**Task-level fields** (entry matching `task_id: mwpr-1-1`):

1. **status**: `passed` if `overall_status` is passed; `failed` otherwise. Honour `task_status_intent` if the orchestrator passed one.
2. **failure_count**: increment by 1 only if status is `failed`. If `passed`, leave unchanged.
3. **last_failure_reason**: if `failed`, write a brief description (e.g., "evaluator structural verification failed: trailing comma in tsconfig.app.json"). If `passed`, clear to empty.

**Top-level fields** (root of the index):

4. **current_phase**: this task's phase is `1`. If `current_phase` is already `1` or higher, leave it. Otherwise advance to `1`.
5. **next_task**: recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **If all tasks are passed/superseded or have `failure_count >= 3`**: set `next_task` to `null`.

   After mwpr-1-1 passes, the expected `next_task` is `mwpr-1-review` (its dependency `mwpr-1-1` is now passed). Confirm by inspection rather than assuming.

### Step 3a — Assumption Validation Log Audit

The spec at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` contains an Assumption Validation Log. Walk it as an explicit checklist:

1. Read each row's `Assumption` text and `Current Status`.
2. Decide whether this task's evidence (the three landed edits, type-check pass, lint pass) supports a status change.
3. The likely candidate is the lint-leak / type-check assumption framing — no row is dedicated to it directly, but if the Phase-1 outcome touches the wording of any row, update `Current Status`, set `Validated When` to `Phase 1 (mwpr-1-1)`, set `Validation Method` to a concrete description (e.g., `npm run lint && npm run type-check both clean; rg '.claude/parallel-worktrees' across the three configs returns 3 matches`), and set `Outcome` to a one-sentence confirmation.
4. If no row applies, note "no Assumption Log changes — Phase 1 evidence did not touch any logged assumption" in the documentation-result handoff under the "Assumption Log audit" notes block.

### Step 3b — Deviation Meta-Counter Update

Skip if the generator reported no deviations (the expected outcome for this task). If the generator reported one or more `budget_counted: true` deviations:

1. Count them as `n`.
2. Increment `meta.deviation_tracking.current_count` by `n` in `tasks/index.yaml`.
3. Append `mwpr-1-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

### Step 4 — Evaluate Diagrams

Skip — this task's `diagrams` array is empty.

### Step 5 — Craft the Commit Message

Reminder: you do NOT run `git commit`. Craft the message string and return it in your handoff's `commit_message` field. Format:

```
[mwpr-1-1]: chore - Add .claude/parallel-worktrees/** to lint/tsc ignores

Add the bare-glob exclude to eslint.config.js's globalIgnores call and
to top-level exclude keys in tsconfig.app.json and tsconfig.node.json,
closing the ESLint leak into sibling worktrees and giving tsc explicit
defence-in-depth alongside its existing include whitelists.

Co-Authored-By: <your model name> <noreply@anthropic.com>
```

Substitute your actual model name. Keep the first line under 72 characters. If the task failed, use `chore - Mark mwpr-1-1 failed (<reason>)` for the first line.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/mwpr-1-1/handoffs/process-reflection-documentation.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation-result handoff.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Populate the session file path, final task status, top-level index updates (current_phase, next_task), and the commit message. The `audit_summary` block is `null` (this is not an audit-style task).
