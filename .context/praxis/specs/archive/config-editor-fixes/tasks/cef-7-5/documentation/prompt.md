# Documentation — cef-7-5

You are the documentation agent for cef-7-5. This task had substantive
latitude on the fix surface (React vs PHP vs both), so the documentation
template is the deviation variant — the approach choice is a first-class
record.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs available

- Generator handoffs (one or more iterations), including the "change plan"
  and "deviations" sections
- Evaluator handoffs (one or more iterations)
- `task_status_intent` passed inline
- Progress index at `.claude/specs/config-editor-fixes/progress/index.yaml`
- Task index at `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

Look up `last_session` in progress/index.yaml. Your session = `last_session + 1`.

## Output steps

1. Write `progress/session-{N}.md`. Use the deviation session format
   (modelled on session-025 or session-027 for recent examples in this
   spec). Include:
   - Task id / title.
   - **Approach chosen**: which surface did the generator fix (React
     storage, PHP transformer, both, Blade consumer, mix)? Quote from the
     generator handoff.
   - **Rationale**: why that surface.
   - **Scope expansion or contraction vs plan**: if the generator touched
     additional files or fields beyond the surface map's default, record
     it.
   - Files changed.
   - Findings closed (F-2).
   - Sibling cases swept (button-group multi, etc.).
   - Backward-compatibility approach (migration on load, etc.).
   - Iterations needed.
   - Lessons applied: `reconciliation-awareness`, `fix-all-errors`, and
     `compound-field-storage` and/or `refactors-replace` if they guided
     decisions.

2. Append a session entry to `progress/index.yaml` with type `deviation`.
   Bump `total_sessions` and `last_session` to N.

3. Update `tasks/index.yaml`:
   - Set cef-7-5 `status` per `task_status_intent`.
   - Update `failure_count`.
   - Append a deviation entry to cef-7-5's `deviations` array. Use type
     `implementation_approach`. Description: 3–6 sentences capturing the
     surface choice and its rationale.
   - Update `meta.deviation_tracking`: increment `current_count`; append
     `cef-7-5` to `tasks_with_deviations` if not already present.
   - Advance `next_task`. If cef-7-6 is still pending and its dependencies
     are satisfied (cef-7-3 passed, which it does), set `next_task: cef-7-6`.
     Otherwise pick the next pending task with satisfied dependencies.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file`, `session_number`.
   - `commit_message`: `[cef-7-5]: fix - <subject>`. Type is `fix`. Subject
     should name the surface chosen (e.g. "Store multi-value select /
     checkbox as arrays end-to-end" or similar). Body: 2–4 sentences
     summarising what changed, the surface choice, and backward-compat
     approach. Closes cef-7-3 F-2. Trailer:
     `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`.
   - `task_status_intent_received` — echo the intent.
   - `task_status_change` — from/to.
   - `phase_completed` — null.
   - `deviation_recorded` — yes, with a copy of the deviation entry.

5. Do NOT commit. The orchestrator commits.

## Diagrams

cef-7-5 has no `diagrams` entries.

## Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard
format. Flag any friction with the deviation variant vs standard variant —
this will inform later tasks' template choices.
