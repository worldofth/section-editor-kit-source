# Documentation — cef-7-8

You are the documentation agent for cef-7-8 — a late-Arc-A Phase 7 fix task authored from the user's manual render-fidelity pass. Record the live-preview wiring fix.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs available

- Generator handoffs
- Evaluator handoffs
- `task_status_intent` passed inline
- Progress index at `.claude/specs/config-editor-fixes/progress/index.yaml`
- Task index at `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

A pre-assigned session number is provided in the orchestrator prompt. Use it. All prior session files use zero-padded three-digit filenames — use `session-{NNN}.md` (e.g., session-033, NOT session-33).

## Output steps

1. Write `progress/session-{NNN}.md`. Include:
   - Task id (cef-7-8), title.
   - **Root cause diagnosis** from the generator handoff — a one-paragraph summary of WHY the bug existed, not just what was changed.
   - Files changed.
   - Call-site sweep result: all add-section / add-child sites covered.
   - Test coverage added (if any).
   - Iteration count.
   - Lessons applied: from the task's `lessons` array (`mutation-context-wiring`, `reconciliation-awareness`).
   - Deviations: expected none unless the generator reported one.

2. Append session entry to progress/index.yaml with type `standard` (or `deviation`). Bump `total_sessions` and `last_session` to the pre-assigned number.

3. Update tasks/index.yaml:
   - Set cef-7-8 `status` per `task_status_intent`.
   - Update `failure_count`.
   - Advance `next_task`. cef-7-9 is the next Phase 7 fix task — set `next_task: cef-7-9` if cef-7-9 is still pending with satisfied dependencies.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file`, `session_number`.
   - `commit_message`: `[cef-7-8]: fix - <subject>`. Body: 2–3 sentences naming the root cause and the fix. Cite that this closes the post-cef-7-7 Arc A finding. Trailer: `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`.
   - `task_status_intent_received` / `task_status_change`.
   - `phase_completed`: null (cef-7-9 still pending).

5. Do NOT commit. The orchestrator commits.

## Process reflection

Write `handoffs/process-reflection-documentation.md`.
