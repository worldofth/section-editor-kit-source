# Documentation Prompt — e2e-7.6-1

Use the standard documentation flow at `.context/praxis/templates/documentation/standard.md`.

## Task-specific framing

This task is template-only: edits to `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` (Preconditions section + bundle-rebuild step + 1 `--output` fix) and to `.context/praxis/templates/evaluator/prompt.md` (4 sites) and `.context/praxis/templates/composition-diagram.md` (3 sites). No source code, no test specs, no fixtures touched.

The deliverable closes **C4** from the Phase 7.5 review (audit-procedure bundle-rebuild gap) and clears 8 occurrences of the orphan `--output test-results-{name}` (sibling) anti-pattern surfaced by the Phase 7.5 review-fix sweep.

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration)
2. `handoffs/evaluator-result-{N}.md` (latest iteration)
3. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`
4. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-1/generator/c3-c4-context.md` — for cross-referencing what the task scoped vs delivered

## Standard documentation responsibilities

Per the standard template, you must:

1. Write the progress session file at `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (NNN = pre-assigned session number). The session narrative should:
   - Summarise the C4 closure and 5-site sweep
   - Note any iteration loop the generator went through (e.g., if iter-1 missed a site, iter-2 corrected)
   - Cite the sweep verification result (the `rg` output should be empty)
   - Capture any deviations the generator surfaced (quote verbatim — do not paraphrase)
   - Capture the lessons applied (prescribed: `acceptance-criteria`, `cross-source-schema-parity`)
2. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - Mark `e2e-7.6-1` `status: passed` (per `task_status_intent` from orchestrator)
   - Set `failure_count` to whatever the orchestrator's intent specifies
   - Append any deviations the generator surfaced to the task's `deviations` array
   - If any deviation has `budget_counted: true`, increment `meta.deviation_tracking.current_count` and add `e2e-7.6-1` to `meta.deviation_tracking.tasks_with_deviations`
   - Update top-level `next_task` to `e2e-7.6-2` (per dependency graph: e2e-7.6-2 has no dependencies on e2e-7.6-1, so it could equally be picked up first; setting to e2e-7.6-2 follows the natural numeric order)
3. Update `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`:
   - Increment `total_sessions` and `last_session`
   - Append a session entry with `task_id: e2e-7.6-1`, `status: passed`, `type: standard` (or `retry` if iterations occurred), and `lessons_applied`
4. Craft a commit message and include it in your handoff. Format:
   ```
   [e2e-7.6-1]: chore - Add bundle-rebuild precondition + clear --output sweep

   <one or two paragraphs describing the closure of C4 + the 5-site sweep>

   Co-Authored-By: <model name> <noreply@anthropic.com>
   ```
   The orchestrator runs the actual `git commit` — you only craft the message.
5. Write your handoff to `handoffs/documentation-result-1.md` following `.context/praxis/templates/handoff/documentation-result.md`.
6. Write a process reflection to `handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Diagrams

This task's `diagrams` array in `tasks/index.yaml` is empty. No diagram updates needed.

## What you do NOT do

- You do NOT run `git add` or `git commit`. The orchestrator handles those after your handoff.
- You do NOT modify the templates the generator edited (you only document the work).
- You do NOT modify source code, specs, or fixtures.
- You do NOT change the `next_task` to a Phase 8 task — Phase 7.6 is not yet complete (e2e-7.6-2, e2e-7.6-3, e2e-7.6-review still pending).
