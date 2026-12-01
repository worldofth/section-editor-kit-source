# Documentation — cef-7-6

You are the documentation agent for cef-7-6 — Phase 7's headline task.
Record what closed the cef-4-3 end-to-end story.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs available

- Generator handoffs
- Evaluator handoffs
- `task_status_intent` passed inline
- Progress index at `.claude/specs/config-editor-fixes/progress/index.yaml`
- Task index at `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

Look up `last_session` in progress/index.yaml. Session = `last_session + 1`.
Write `progress/session-{N}.md`.

## Output steps

1. Write `progress/session-{N}.md`. Include:
   - Task id (cef-7-6), title, HEADLINE tag.
   - Files changed: sectionsDataLayer.ts + sectionsDataLayer.test.ts
     (expected). Flag anything unexpected from the generator handoff.
   - Findings closed: F-4. This is the Phase 7 headline — state it.
   - Call-site sweep result: how many `createEmptyValues` call sites
     exist, whether all reach the updated function.
   - Test coverage added: list the five new test names.
   - Iteration count.
   - Lessons applied: `reconciliation-awareness` and
     `mutation-context-wiring` (prescribed in the task's lessons array).
   - Deviations: expected none. Record if reported.

2. Append session entry to progress/index.yaml with type `standard`
   (or `deviation` if generator reported a deviation). Bump
   `total_sessions` and `last_session` to N.

3. Update tasks/index.yaml:
   - Set cef-7-6 `status` per `task_status_intent`.
   - Update `failure_count`.
   - Advance `next_task`. cef-7-7 depends on cef-7-4, cef-7-5, and cef-7-6
     together. If all three are passed, set `next_task: cef-7-7`. If any
     of the other two are still pending, set `next_task` to whichever
     remaining task has satisfied dependencies.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file`, `session_number`.
   - `commit_message`: `[cef-7-6]: fix - <subject>`. Example subject:
     "Propagate hidden field YAML value to stored section values on
     creation + load". Body: 2–3 sentences describing the two insertion
     points and migration path. Cite that this closes cef-4-3 end-to-end
     and Phase 7's headline test. Trailer:
     `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`.
   - `task_status_intent_received` / `task_status_change`.
   - `phase_completed`: null (cef-7-7 still pending).

5. Do NOT commit. The orchestrator commits.

## Diagrams

cef-7-6 has no `diagrams` entries.

## Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard
format.
