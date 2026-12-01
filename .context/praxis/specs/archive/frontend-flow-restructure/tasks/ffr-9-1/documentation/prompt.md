# Documentation — ffr-9-1: Both frontend flow diagrams updated

You are the documentation step for ffr-9-1. The generator rewrote two Mermaid architecture diagrams to the three-stage / altitude / Astro shape and the evaluator has returned. Follow the deviation documentation template (`.context/praxis/templates/documentation/deviation.md`) — this task carries authoring latitude (node/edge phrasing, the status-field call), so it records under the deviation flow.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/frontend-flow-restructure/`.

You do not modify source, diagrams, or specs. You do not run tests or git commands — the orchestrator commits after you return.

## What to do

1. **Progress session.** Determine the next session number (`last_session + 1` from `progress/index.yaml`), write `progress/session-{NNN}.md` using the deviation session shape from `.context/praxis/templates/session.md`. Ground it in `git status` / `git diff --stat`. Record: the two diagrams rewritten, the pre-restructure→shipped delta each now reflects (three-stage bidirectional pipeline, Astro built output, design-only apparatus, altitude, graph two-tree pin, altitude-keyed library), the status-field decision (kept `implemented`, or the departure if the generator made one), and the mermaid parse result. Include a `### Deviations from Plan` and `### Disposition Shifts` section. Include a `### Lessons Applied` section naming any universal lessons that fired (e.g., `handoff-runtime-read`).

2. **Progress index.** Write the `.md` first, then Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the session entry (`type: deviation` if the generator reported any deviation, else `type: implementation`).

3. **Task status + index fields.** In `tasks/index.yaml`: set ffr-9-1 `status: passed` (or `failed` per `overall_status`); on pass leave `failure_count`, clear `last_failure_reason`. Update top-level `current_phase` to 9 if lower. Recompute `next_task` by the priority order (retry candidates → next pending whose deps are all passed → null); ffr-9-2 depends on ffr-9-1, so on pass `next_task` becomes `ffr-9-2`.

4. **Assumption Validation Log audit.** Preflight `rg -n 'Assumption Validation Log' .context/praxis/specs/frontend-flow-restructure/spec.md` — the section exists (A1–A6). Walk it: this diagram-refresh task closes no AVL row (all six are already Confirmed; a diagram update adds no assumption evidence). Record the explicit "no row closes this phase" disposition in your documentation-result handoff — do NOT claim there is no AVL section.

5. **Record the deviation(s).** If the generator reported a status-field departure or any other deviation, append it to `tasks/index.yaml` ffr-9-1 `deviations` array per the canonical shape (`description` / `pre_approved` / `budget_counted` / optional `rationale`). The status-field departure, if any, is `pre_approved: true`, `budget_counted: false` (human-approved latitude at task creation). Update `meta.deviation_tracking` only for `budget_counted: true` entries. Run the mechanical check `rg '^\s*deviations: \[\]' tasks/index.yaml` and confirm ffr-9-1 is not in the output if it carries deviations.

6. **Diagrams (Step 5).** The task's `diagrams` array names the two diagrams — but they ARE this task's deliverable and the generator already ran the mermaid-cli parse self-check as its gate, so no separate `/mermaid-diagram` update is needed. Record in your handoff that the diagrams were the deliverable and parse-verified by the generator; do not re-flag them.

7. **Commit message.** `[ffr-9-1]: docs - Update frontend flow diagrams to three-stage/altitude/Astro shape` (first line under 72 chars), flowing-prose body noting the reopen + rewrite and any deviation, with the `Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>` placeholder line.

8. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Return your results in the documentation result handoff format (`.context/praxis/templates/handoff/documentation-result.md`), including the AVL "no row closes this phase" disposition note.
