# Review Fix — ffr-9-review (Phase 9)

Remediate the approved findings from the Phase 9 review report. This adapts `.context/praxis/templates/review/review-fix.md` — read that template for the full Context Loading Procedure, the inline-vs-task-creation paths, and the lesson/template-catalogue application discipline. This prompt notes only the Phase-9 specifics.

Review report: `.context/praxis/specs/frontend-flow-restructure/reviews/phase-9-review.md`. Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Working directory: `/data/projects/wp-component-editor/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the scope in `handoffs/human-decision-result.md` (passed to you at dispatch). Read it and remediate exactly that scope — do NOT re-ask the human which findings to fix. (This compensates for the known semantic drift in the base review-fix template, which was written assuming it scopes the work itself.)

## Phase-9 specifics

- Phase 9 deliverables are Markdown (Mermaid diagrams and spec prose). Fixes are almost always **inline** — small edits to a diagram node/label, a governing-spec sentence, the Closure Disposition, or a coordination-note token flip. Task-creation is unlikely to be warranted; prefer inline per the template's complexity thresholds.
- **Diagram fixes MUST re-run the mermaid-cli parse.** If a fix touches either flow diagram, run `npx --yes @mermaid-js/mermaid-cli -i <diagram> -o /tmp/<name>.svg` and confirm a clean exit before completing the step. A validation section that omits the diagram re-parse after a diagram edit is incomplete.
- **Parity boundary holds during fixes.** If a fix touches a governing spec, do NOT edit either Data Models eight-key anchor block — reconcile prose ABOUT the schema only. After any governing-spec fix, re-run the count-parity and underscored-variant anti-greps from the review's Appendix B.
- **Do not perform the `active→completed` migration.** That is ffr-final's job. A review-fix must not close the spec.
- **Coordination notes.** If a fix resolves an open coordination note, flip its token to `(closed: <this review-fix or phase-9-review>)` in its origin session, preserving the rest of the line verbatim (carry-forward integrity check first).

## Validation

Phase 9 has no type-check/lint/test/build surface (markdown-only). The validation for this review-fix is: the mermaid-cli parse (if diagrams were touched) plus the relevant Appendix-A/Appendix-B greps re-run clean. Record them in the handoff. Apply any approved lesson-index and template-catalogue changes inline regardless of the code-fix decision (per the base template) — including, if approved, a new `generator/diagram-authoring.md` catalogue entry or a selection-guidance note, with the matching `composition-diagram.md` registration update.

## Output

Record a `type: review-fix` progress session and return the review-fix result handoff (findings addressed table, deferrals, lesson/template changes applied, validation results). Recommend a re-review if the remediation was non-trivial.
