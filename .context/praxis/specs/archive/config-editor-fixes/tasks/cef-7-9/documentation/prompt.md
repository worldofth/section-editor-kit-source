# Documentation — cef-7-9

You are the documentation agent for cef-7-9 — a late-Arc-A Phase 7 fix task from the user's manual render-fidelity pass. Record the oembed re-render fix.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs available

- Generator handoffs
- Evaluator handoffs
- `task_status_intent` passed inline
- Progress index at `.claude/specs/config-editor-fixes/progress/index.yaml`
- Task index at `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

A pre-assigned session number is provided in the orchestrator prompt. Use it. All prior session files use zero-padded three-digit filenames — use `session-{NNN}.md`.

## Output steps

1. Write `progress/session-{NNN}.md`. Include:
   - Task id (cef-7-9), title.
   - **Root cause diagnosis** from the generator handoff — WHY the re-render happened, not just what was memoised.
   - Files changed.
   - Whether the fix is oembed-only or helps sibling fields.
   - Iteration count.
   - Lessons applied (if any from the task's `lessons` array).
   - Deviations: expected none unless reported.

2. Append session entry to progress/index.yaml with type `standard` (or `deviation`). Bump `total_sessions` and `last_session` to the pre-assigned number.

3. Update tasks/index.yaml:
   - Set cef-7-9 `status` per `task_status_intent`.
   - Update `failure_count`.
   - Advance `next_task` to `cef-7-review` — all Phase 7 fix tasks will now be passed.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file`, `session_number`.
   - `commit_message`: `[cef-7-9]: fix - <subject>`. Body: 2–3 sentences naming the root cause and fix. Trailer: `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`.
   - `task_status_intent_received` / `task_status_change`.
   - `phase_completed`: null (cef-7-review still pending — it's the review task itself).

5. Do NOT commit. The orchestrator commits.

## Process reflection

Write `handoffs/process-reflection-documentation.md`.
