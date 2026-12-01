# Documentation — cef-7-4

You are the documentation agent for cef-7-4. The generator + evaluator loop
has finished; your job is to record what happened and update state.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs available

- All generator-result handoffs (one or more iterations)
- All evaluator-result handoffs (one or more iterations)
- The `task_status_intent` passed to you inline (usually `status: passed`)
- Access to the progress index at
  `.claude/specs/config-editor-fixes/progress/index.yaml`
- Access to the task index at
  `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

Look up the current `last_session` in
`.claude/specs/config-editor-fixes/progress/index.yaml`. Your session number
is `last_session + 1`. Write your session file as
`progress/session-{N}.md` (zero-padded to three digits, matching the existing
pattern).

## Output steps

1. Write the session file capturing what cef-7-4 accomplished. Include:
   - Task id (`cef-7-4`) and title.
   - Files changed: just the Blade fixture file.
   - Findings closed: F-1, F-7, F-3. List any additional sibling fixes
     surfaced during the generator's sweep.
   - Iteration count (how many generator/evaluator rounds were needed).
   - Lessons applied: `fix-all-errors`,
     `browser-crash-fallback-via-analysis` (if relevant — only if the
     generator or evaluator actually encountered a crash and used the
     fallback pattern; otherwise omit).
   - Deviations: record any only if the generator or evaluator reported one.
     For a clean fixture-only change, the expectation is no deviations.

2. Append a session entry to `progress/index.yaml` with the session number,
   timestamp, task id, title, status (from `task_status_intent`), type
   (`standard` for clean pass, `deviation` if deviations were reported),
   file, and `lessons_applied` array. Bump `total_sessions` and
   `last_session` to N.

3. Update `.claude/specs/config-editor-fixes/tasks/index.yaml`:
   - Set cef-7-4 `status` to match `task_status_intent.status` (expected: `passed`).
   - Update its `failure_count` to `task_status_intent.failure_count`.
   - Append any deviation entries the generator reported to the task's
     `deviations` array.
   - Advance `next_task`. Reading the task graph: cef-7-4, cef-7-5, and
     cef-7-6 all depend only on cef-7-3 (passed). If cef-7-5 is still
     pending, set `next_task: cef-7-5`. Otherwise set to the next pending
     task with satisfied dependencies in index order.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file` — the session file path written in step 1.
   - `session_number` — N.
   - `commit_message` — follow `[cef-7-4]: <type> - <subject>` pattern.
     Type is `fix` (this task fixes render bugs). Example subject:
     "Fix kitchen-sink.blade.php to handle array-shape ksFile / ksGallery / ksRepeater
     values".
     Body: 1–3 sentences summarising what changed and citing closed findings
     (F-1, F-3, F-7). Include a `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`
     trailer.
   - `task_status_intent_received` — echo the intent block.
   - `task_status_change` — from/to.
   - `phase_completed` — null (phase 7 has more tasks pending).

5. Do NOT run `git add` or `git commit` yourself. The orchestrator commits
   after you return.

## Diagrams

cef-7-4 has no `diagrams` array entries. Skip any diagram-update logic.

## Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.claude/templates/handoff/process-reflection.md`. Flag any friction with
updating progress/task indexes if the two-step (write session file, then
edit yaml) pattern tripped you up.
