# Review Fix: dvr-3-review (Phase 3, content voice remediation)

You are the review-fix step for the Phase 3 review. This prompt adapts `.context/praxis/templates/review/review-fix.md`: follow its Context Loading Procedure, its inline-vs-task-creation complexity assessment, and its execution paths. Adaptation is minimal; the notes below are Phase-3-specific.

Review report: `.context/praxis/specs/docs-voice-remediation/reviews/phase-3-review.md`. Spec path: `.context/praxis/specs/docs-voice-remediation`.

## Scope is already decided: honour the human-decision handoff

The human-decision step (`handoffs/human-decision-result.md`) has already recorded which findings, lesson recommendations, and template updates to apply. Read it and execute that recorded scope; do NOT re-ask the human to re-scope (this compensates for the known template drift where `review-fix.md` assumes it handles scoping itself). If the human-decision handoff is absent, fall back to the template's Step 1 and Step 2 scoping dialogue.

## Phase-3-specific remediation notes

- Content fixes are prose line-edits. A finding like a surviving U+2014, a meaning-drift line, an unreasoned A5 disposition, a `content type` residue, or an over-sentence-cased UI label is fixed directly in the named `.mdx` page under the truthfulness pin (change punctuation and word choice only, never a documented fact). Fixes REPLACE the problem, not add alongside it.
- Never edit a `_generated/*.mdx` fragment. If a finding names an em dash in a generated fragment, that is Phase 2's surface; do not hand-edit it (it fails `check:field-reference`). If it genuinely survived, that is a Phase 2 regression to route as its own task, not a Phase 3 content fix.
- AVL closure. If the review's Appendix B (and the human decision) call for flipping A1/A4/A5 to `Confirmed`, apply the `spec.md` AVL edits (Current Status, Validated When, Validation Method, Outcome) as part of this step; these are metadata edits, applied inline regardless of the code-fix path.
- Validation after fixes. Re-run `docs-build` (`cd docs-site && npm run build`) and re-run the independent tree-wide em-dash sweep over `docs-site/src/content/` (and the generated tree) to confirm the completeness contract holds after remediation. Per `test-failures-never-out-of-scope`, the gates must be green before you finish.
- Coordination-note token flips. If this wave resolves any `COORDINATION-NOTE (open):` the review documented as REMEDIATED, flip the source token to `(closed: phase-3-review)` in place (origin tag and body preserved verbatim), per the deviation template's flip-the-token checklist.

## Template catalogue updates

Apply any approved Section 3 recommendation inline. If a new template file is created or an existing template's applicability changes materially (for example, codifying the `docs-build`-as-Phase-0 override, or promoting a `generator/voice-remediation.md` shape), update `templates/composition-diagram.md` in the same pass per the base template's "Update composition-diagram.md" procedure; otherwise the change is dead to `create-next-tasks`.

Record a `type: review-fix` progress session and recommend a re-review. Report per the base template's Output Format.
