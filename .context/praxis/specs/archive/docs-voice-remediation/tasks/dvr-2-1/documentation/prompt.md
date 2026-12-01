# Documentation: dvr-2-1

You are the documentation step for `dvr-2-1` ("Fix generate.mjs em-dash format strings, regenerate fragments, add docs-check-field-reference token"). Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` for the full procedure; this prompt records the task-specific facts. You do not modify source code, run tests, or run git commands — the orchestrator commits after you return.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-2-1`. Phase: 2. Complexity: 1hr.

Apply the template's steps with these task-specific notes:

- **Progress session.** Write the next `session-NNN.md` (deviation session format) capturing what landed: the two format-string edits at the generator source, the fragment regeneration (via the generator, not by hand), the approved subsystem em-dash cleanup, the `docs-check-field-reference` token addition, whether the lock assertion was added, and the three gate results. Ground it in `git status` / `git diff --stat`. Register it in `progress/index.yaml` (write the `.md` first, then edit the index).

- **Lessons Applied.** Name each load-bearing lesson with a one-line evidence pointer: the prescribed `schema-generation-invariant` (fragments regenerated via `generate:field-reference`, guarded by `check:field-reference`, never hand-edited), `handoff-runtime-read` (the two emit sites located by string marker, not by the plan's L178/L186), and `test-failures-never-out-of-scope` (all three gates confirmed green). Include any universal lessons visibly applied (e.g. `fix-all-errors`, `agent-git-discipline`).

- **Deviations.** If the generator recorded line-number drift (plan named L178/L186; located by marker), record it as a deviation with `pre_approved: true, budget_counted: false` — marker-location is the prescribed discipline, not a runtime divergence. The approved subsystem-comment cleanup (beyond R5's two strings) was settled at task-creation time (human-approved) — record it as `pre_approved: true, budget_counted: false` if the generator framed it as a deviation; it is descriptive audit trail, not a budget-counted runtime expansion. Populate the task-level `deviations` array AND the meta counter consistently, and run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check to confirm the task entry is populated if any deviation was counted.

- **Assumption Validation Log.** The spec has an AVL (A1–A5). Phase 2 is the reality-test for **A3** ("The generated em dashes come only from the two generate.mjs format strings — no schema data, no other emit sites"). If the evaluator's zero-em-dash sweep of the regenerated `_generated/` tree passed, A3 is **Confirmed**: set its `Current Status` to `Confirmed`, `Validated When` to `Phase 2 (dvr-2-1)`, `Validation Method` to the regeneration + `rg -c '—' _generated/` = 0 evidence, and `Outcome` to a one-sentence confirmation that removing the two format strings emptied the generated tree of em dashes (no schema-data source existed). A1/A2/A4/A5 are not exercised by this phase — record that they remain Pending. Confirm A3's status before recording (`rg -n 'Assumption Validation Log' spec.md`).

- **Diagrams.** The task's `diagrams` array is empty and this phase touches no architecture — skip diagram evaluation.

- **Task status + top-level fields.** Set `dvr-2-1` status to `passed` (or `failed` per the orchestrator's intent). Update `current_phase` to 2 if higher than the stored value; recompute `next_task` — with `dvr-2-1` passed, the next pending task whose dependencies are satisfied is `dvr-2-review` (it depends on `dvr-2-1`).

- **Commit message.** Use `[dvr-2-1]: fix - <summary>` (or `chore`) with a body noting the source-level em-dash fix, the regenerated fragments, and the new token. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. First line under 72 chars.

Write a process reflection to `handoffs/process-reflection-documentation.md`. Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
