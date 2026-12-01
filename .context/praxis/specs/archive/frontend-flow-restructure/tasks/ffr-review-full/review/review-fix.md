# Review Fix — ffr-review-full (Full-Spec Review)

Remediate the approved findings from the full-spec review report. This adapts `.context/praxis/templates/review/review-fix.md` — read that template for the full Context Loading Procedure, the inline-vs-task-creation paths, and the lesson/template-catalogue application discipline. This prompt notes only the full-spec specifics.

Review report: `.context/praxis/specs/frontend-flow-restructure/reviews/full-spec-review.md`. Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Working directory: `/data/projects/wp-component-editor/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the scope in `handoffs/human-decision-result.md` (passed to you at dispatch). Read it and remediate exactly that scope — do NOT re-ask the human which findings to fix. (This compensates for the known semantic drift in the base review-fix template, which was written assuming it scopes the work itself.)

## Full-spec specifics

- **Deliverable classes differ by finding.** This spec spans real build tooling (Phase 1 `.mjs` gate scripts + Vitest specs + Astro config), markdown route SKILLs and references (Phases 2/4/5/6/7/8), Mermaid diagrams (Phase 9), governing-spec prose (Phases 2/9), and the six-source pin-schema surface (Phase 3). Match the fix to the class:
  - **Source / script fixes** (a failing gate at HEAD, a `.mjs` or `.test.ts` correction) MUST re-run the affected command from `config/commands.json` and confirm a clean exit before completing. A validation section that omits the re-run after a source edit is incomplete. Per `test-failures-never-out-of-scope` (weight 5), a gate failure is fix-eligible — do not pass it through as "baseline".
  - **Diagram fixes** MUST re-run the mermaid-cli parse (`npx --yes @mermaid-js/mermaid-cli -i <diagram> -o /tmp/<name>.svg`) and confirm a clean exit.
  - **Six-source parity fixes** MUST hold the parity boundary: reconcile prose ABOUT the schema, and if a key definition genuinely must change, change it in lockstep across all six sources and re-run Appendix B's per-key sweep + underscored anti-grep. Do NOT edit one source's Data Models anchor block in isolation.
  - **Governing-spec / Closure-Disposition fixes** are inline prose edits; re-run the relevant Appendix-B/D grep after them.
- **Do NOT perform the `active → completed` migration.** That is `ffr-final`'s job. A review-fix must not close the spec, must not remove the entry from `active.yaml`, and must not add it to `completed.yaml`.
- **Coordination notes.** If a fix resolves an open coordination note, flip its token to `(closed: ffr-review-full)` in its origin session, preserving the rest of the line verbatim (carry-forward integrity check first).
- **Lesson and template-catalogue changes** approved at the human-decision step are applied inline regardless of the code-fix decision (per the base template) — including any new or sharpened catalogue entry with its matching `composition-diagram.md` registration update, and any lesson-index weight/summary edit with the `total_lessons` bookkeeping it implies.

## Validation

Record in the handoff: the re-run of any gate command touched (with exit code), the mermaid-cli parse if a diagram was touched, and the re-run of the relevant Appendix-B/D greps if the schema/diagram/closure surfaces were touched. If only lesson-index or template-catalogue edits were applied (no code/doc finding fixed), state that no mechanical gate was in scope and record the catalogue/lesson bookkeeping instead.

## Output

Record a `type: review-fix` progress session and return the review-fix result handoff (findings-addressed table, deferrals, lesson/template changes applied, validation results). Recommend a re-review if the remediation was non-trivial (a source/script fix, a schema-parity fix, or a multi-file reconciliation almost always warrants one; a single inline typo fix usually does not).
