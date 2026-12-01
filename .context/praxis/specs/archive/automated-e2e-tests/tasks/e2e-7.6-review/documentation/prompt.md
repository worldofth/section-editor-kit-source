# Documentation Prompt — e2e-7.6-review

Use the standard documentation flow at `.context/praxis/templates/documentation/standard.md`. This is the closing step for Phase 7.6.

## Task-specific framing

This task closes Phase 7.6 (the C3 + C4 carve-out from the Phase 7.5 review). Phase 7.6 had three implementation tasks (e2e-7.6-1 audit-procedure update, e2e-7.6-2 Chain 4.4 author, e2e-7.6-3 audit re-run) plus this review.

The phase outcome hinges on the e2e-7.6-3 audit verdict:
- **CAUGHT** → A10 advances to Confirmed; spec's central thesis empirically validated; Phase 7.6 closes cleanly; Phase 8 picks up at e2e-8-1 (lessons capture).
- **MISSED** (third time) → A10 stays Invalidated; deliverable recommends Phase 8 architectural review; the "third MISSED → don't auto-extend" rule applied (no Phase 7.7 carve-out); Phase 8 picks up at a yet-to-be-scoped architectural review task.

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `handoffs/review-result-{N}.md` (latest iteration) — the review report
2. `handoffs/human-decision-result-{N}.md` (latest iteration) — the scoping decisions
3. `handoffs/review-fix-result-{N}.md` (if review-fix ran) — the remediations applied
4. `.context/praxis/specs/automated-e2e-tests/spec.md` — verify A10 final state
5. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`
6. `tests/e2e/shared/regression-test-evidence-rerun-2.md` — the audit deliverable from e2e-7.6-3

## Standard documentation responsibilities

Per the standard template, you must:

1. Write the progress session file at `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (NNN = pre-assigned session number). The session narrative should:
   - Summarise the Phase 7.6 review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
   - State A10's final status (Confirmed or Invalidated)
   - Note Phase 7.6's three implementation tasks delivered cleanly (or call out exceptions if any)
   - Note any review-fix remediations applied
   - Capture Phase 8 task references if review-fix authored any
   - Note the "next: Phase 8 (e2e-8-1)" handoff
2. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - Mark `e2e-7.6-review` `status: passed`
   - Set `failure_count` per orchestrator's intent
   - Update top-level `next_task` to:
     - `e2e-8-1` (default, sequential; Phase 7.6 is closed)
     - OR `null` if A10 was MISSED and the human-decision step routes to a yet-to-be-scaffolded Phase 8 architectural review task (in which case the next move is conversational task creation)
   - Update top-level `current_phase` from `7.6` to `8`
3. Update `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`:
   - Increment `total_sessions` and `last_session`
   - Append a session entry with `task_id: e2e-7.6-review`, `status: passed`, `type: review`, `lessons_applied: []`
4. Verify the review file is in BOTH locations:
   - `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.6-review.md` — primary location
   - `tasks/e2e-7.6-review/handoffs/review-result-1.md` — handoff location
   The review step should have written both. If only the handoff exists, copy verbatim to the reviews/ location (this prevents the Phase 7.5 review's missing-doc bug from recurring).
5. Craft a commit message and include it in your handoff. Format depends on verdict:
   ```
   [e2e-7.6-review]: chore - Mark Phase 7.6 review passed [APPROVE|after review-fix]; A10 [Confirmed|Invalidated]

   <one or two paragraphs describing the review verdict, the A10 status change,
   any review-fix remediations applied, and the Phase 8 handoff>

   Co-Authored-By: <model name> <noreply@anthropic.com>
   ```
6. Write your handoff to `handoffs/documentation-result-1.md` following `.context/praxis/templates/handoff/documentation-result.md`.
7. Write a process reflection to `handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Diagrams

This task's `diagrams` array in `tasks/index.yaml` is empty. No diagram updates needed.

## What you do NOT do

- You do NOT run `git add` or `git commit`. The orchestrator handles those after your handoff.
- You do NOT modify the review report or any other handoff (you only document the work).
- You do NOT modify source code, fixtures, templates, or Chain 4.4.
- You do NOT scaffold Phase 8 architectural review tasks — that's a conversational create-tasks invocation, not autonomous.
