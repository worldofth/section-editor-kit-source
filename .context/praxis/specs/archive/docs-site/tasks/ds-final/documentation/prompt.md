# Documentation — ds-final: Spec completion

You are the documentation step for `ds-final`, the closure-bookkeeping task that completes the `docs-site` spec. Follow `.context/praxis/templates/documentation/standard.md` as your governing template (this is a standard implementation task, not a review task). This is the spec's final session — closure bookkeeping only.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-final`. Task title: `Spec completion — remove from active, add to completed`.

You do not modify source, and you do not run git state-changing commands (the orchestrator commits after you return). Read-only git (`git status`, `git diff --stat`) is encouraged to ground the session in reality.

## Task-specific notes

- **Status.** Set `ds-final`'s `status` to `passed` (per `overall_status` from the evaluator). This is the last task; there is no retry chain beyond it.
- **current_phase.** Leave `current_phase` at `999` — it is already there (set when `ds-review-full` / the last content-phase review closed). Do not change it.
- **next_task.** With `ds-final` passed, no tasks remain pending. Set `next_task: null` (the spec is complete).
- **Session content.** Write the final session as the closure record: the two YAML edits (`docs-site` removed from `active.yaml`; the completed-shape entry appended to `completed.yaml`), the completion date used, and a one-line note that the spec is now complete and lives in `completed.yaml` going forward (no further action). Ground it in `git status` / `git diff --stat` — expect exactly two changed files under `.context/praxis/specs/` (plus this session + the index updates you write).
- **Skip Step 3a (Assumption Validation Log audit).** The AVL final-status sweep was completed at `ds-review-full`'s documentation step. `ds-final` is closure bookkeeping only and does not re-walk the log. Record in your handoff that the audit was owned by `ds-review-full` and is not re-run here.
- **Skip Step 3b (deviation meta-counter).** `ds-final` is a two-YAML-edit task and is not expected to produce `budget_counted: true` deviations. If the generator somehow recorded one, apply the standard discipline; otherwise skip and note it.
- **Skip Step 3d (coordination-note register) unless the generator/evaluator handoff deferred a fresh out-of-scope finding** — none is expected for a closure edit. The domain-binding carry-forward, if any, was handled by `ds-review-full`'s review-fix into `follow-up.md`; do not re-open it here.
- **Diagrams.** `ds-final`'s `diagrams` array is empty and the task touches no architectural code — skip the diagram-evaluation step and record that it does not apply.
- **Progress type.** `standard`.
- **Commit type.** `chore`. Commit message: `[ds-final]: chore - Close docs-site spec, record session-NNN`, with a body noting the `active.yaml` removal + `completed.yaml` append and the index transitions (`current_phase: 999` unchanged; `next_task: ds-final → null`). Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

Determine the next session number from `progress/index.yaml` (`last_session + 1`; note `ds-review-full`'s documentation step already consumed a session number, so read the current `last_session` at runtime rather than assuming). Write the session `.md` first, then Edit `progress/index.yaml` (increment `total_sessions`, update `last_session`, append the entry), then Edit `tasks/index.yaml` (set `ds-final` status + `next_task: null`). Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff noting the spec is complete (`next_task: null`).
