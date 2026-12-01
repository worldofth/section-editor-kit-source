# Documentation Prompt — e2e-7.6-2

Use the standard documentation flow at `.context/praxis/templates/documentation/standard.md`.

## Task-specific framing

This task authored Chain 4.4 in both kitchen-sink spec files. Chain 4.4 is the null-config-path sibling of Chain 4.3 — it exercises the regressed `else` branch of `reconcileFields` in `src/lib/sectionsDataLayer.ts`. The deliverable closes **C3** from the Phase 7.5 review.

No source code, fixtures, or other infrastructure modified. Two test spec files modified (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`).

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration)
2. `handoffs/evaluator-result-{N}.md` (latest iteration)
3. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`
4. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md` — for cross-referencing what the task scoped vs delivered

## Standard documentation responsibilities

Per the standard template, you must:

1. Write the progress session file at `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (NNN = pre-assigned session number). The session narrative should:
   - Summarise the C3 closure (Chain 4.4 added; null-config-path now exercised in both spec files)
   - Note the seeded handle (`unresolvable-section-handle`) and the load-bearing assertion shape (`expect(sections).toHaveLength(1)` — would fail on regressed source)
   - Note any iteration loop the generator went through
   - Cite the predecessor corrections applied (REST meta drop → WP-CLI shell-out; envelope keyed by `content`; form#post.submit())
   - Capture the test count shifts (free: 12+2 → 13+2; premium: 14+0 → 15+0)
   - Capture any deviations the generator surfaced (quote verbatim — do not paraphrase)
   - Capture lessons applied (prescribed: `data-layer-context-flow`, `playwright-spec-multi-layer-assertion-shape`, `fixture-isolation-for-round-trip-tests`, `wp-apifetch-parse-false-rejects`)
   - Note that this task PROVES Chain 4.4 passes on current correct source; the audit re-run (e2e-7.6-3) is what verifies it CATCHES the regression
2. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - Mark `e2e-7.6-2` `status: passed` (per `task_status_intent` from orchestrator)
   - Set `failure_count` per orchestrator's intent
   - Append any deviations the generator surfaced to the task's `deviations` array
   - If any deviation has `budget_counted: true`, increment `meta.deviation_tracking.current_count` and add `e2e-7.6-2` to `meta.deviation_tracking.tasks_with_deviations`
   - Update top-level `next_task` to `e2e-7.6-3` (sequential intent — Phase 7.6 runs serially per project memory)
3. Update `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`:
   - Increment `total_sessions` and `last_session`
   - Append a session entry with `task_id: e2e-7.6-2`, `status: passed`, `type: standard` (or `retry` if iterations occurred), and `lessons_applied`
4. Craft a commit message and include it in your handoff. Format:
   ```
   [e2e-7.6-2]: feat - Author Chain 4.4 (regression-net for pa-8.5-2 else branch)

   <one or two paragraphs describing the C3 closure, the unresolvable-handle approach,
   the predecessor corrections applied, and the test count shifts>

   Co-Authored-By: <model name> <noreply@anthropic.com>
   ```
   The orchestrator runs the actual `git commit` — you only craft the message.
5. Write your handoff to `handoffs/documentation-result-1.md` following `.context/praxis/templates/handoff/documentation-result.md`.
6. Write a process reflection to `handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Diagrams

This task's `diagrams` array in `tasks/index.yaml` is empty. No diagram updates needed.

## What you do NOT do

- You do NOT run `git add` or `git commit`. The orchestrator handles those after your handoff.
- You do NOT modify Chain 4.4 (you only document the work).
- You do NOT modify source code, specs, fixtures, or templates.
- You do NOT change the `next_task` to a Phase 8 task — Phase 7.6 is not yet complete (e2e-7.6-3 + e2e-7.6-review still pending).
