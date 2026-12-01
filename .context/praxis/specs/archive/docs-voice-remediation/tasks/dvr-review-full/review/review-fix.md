# Review Fix: dvr-review-full (full-spec closure review)

You are the review-fix step for the full-spec closure review of `docs-voice-remediation`. This prompt adapts `.context/praxis/templates/review/review-fix.md`: follow its Context Loading Procedure, its inline-vs-task-creation complexity assessment, and its execution paths. Adaptation is minimal; the notes below are closure-specific.

Review report: `.context/praxis/specs/docs-voice-remediation/reviews/full-spec-review.md`. Spec path: `.context/praxis/specs/docs-voice-remediation`.

## Scope is already decided: honour the human-decision handoff

The human-decision step (`handoffs/human-decision-result.md`) has already recorded which findings, lesson recommendations, and template updates to apply. Read it and execute that recorded scope; do NOT re-ask the human to re-scope (this compensates for the known template drift where `review-fix.md` assumes it handles scoping itself). If the human-decision handoff is absent, fall back to the template's Step 1 and Step 2 scoping dialogue.

## Closure-specific remediation notes

Full-spec findings can land on any phase's surface — content pages, the generator source, the detection gate, or the praxis prevention templates. Match the fix to the surface:

- **A surviving em dash surfaced by the tree-wide sweep (Appendix A).** If it is on a rendering surface inside the two gated trees (`src/content/**` or `_generated/**`), that is a Phase 3 or Phase 2 regression — remediate construction-aware in place for content, or regenerate (never hand-edit) for a fragment; the Phase 4 gate should already catch it. If it is OUTSIDE the two gated trees (a `.astro` component, a style, `astro.config.mjs`, a script) it is not gate-covered by design: remediate it construction-aware in place if it is a rendering surface (High), or leave it as optional cleanup if it is a non-rendering code comment (R1 makes comment-only em dashes Low / non-blocking — apply only if the human scoped it). Never hand-edit a `_generated/` fragment to clear an em dash: fix the generator source and regenerate, or `check:field-reference` exits 1.
- **A broken defense-in-depth loop finding.** A prevention-wiring gap (a template a future content task would not actually read live) is fixed in the relevant `.context/praxis/templates/` file; a detection-scope gap is an edit to the landed detection-gate module (dvr-4-1 authored it under `docs-site/src/lib/__checks__/` — confirm the actual filename at runtime rather than trusting a hardcoded name). Fixes REPLACE the problem, not add alongside it.
- **Dual-write retroactive sweep fix.** If the review found a missing canonical `reviews/phase-{N}-review.md` whose per-task handoff exists, propagate it: copy `tasks/dvr-{N}-review/handoffs/review-result-1.md` to `reviews/phase-{N}-review.md` (preserving content). This is the base template §5a remediation.
- **AVL full-closure edits.** If Appendix B (and the human decision) call for flipping any A-row to `Confirmed`, apply the `spec.md` AVL edit (Current Status, Validated When = the closing phase/task, Validation Method, Outcome) as part of this step; these are metadata edits, applied inline regardless of the code-fix path.
- **Validation after fixes.** If any fix touched `docs-site/` code or content, re-run `docs-test` (`cd docs-site && npm test`), `docs-type-check` (`cd docs-site && npm run type-check`), `docs-build` (`cd docs-site && npm run build`), and `docs-check-field-reference` (`cd docs-site && npm run check:field-reference`), and re-run the tree-wide sweep `cd docs-site && rg -c -- '—' . -g '!node_modules'` to confirm zero on the rendering surfaces. Per `test-failures-never-out-of-scope`, the gates must be green before you finish.
- **You do NOT close the spec, and you do NOT rename the in-plugin-docs reference.** The active.yaml→completed.yaml move AND the `in-plugin-docs/spec.md` `docs-voice-rewrite` → `docs-voice-remediation` rename (which discharges Acceptance Criterion 6) are both `dvr-final`'s deliverables, not this step's. Do not touch `active.yaml`, `completed.yaml`, or `in-plugin-docs/spec.md` here — the review flags a *missing* in-plugin-docs reference as a finding, but the expected stale-name rename is left for `dvr-final` to perform, keeping single ownership of the cross-spec edit.
- **Coordination-note token flips.** If this wave resolves any `COORDINATION-NOTE (open):` the review documented as REMEDIATED (most likely the dvr-2-review em-dashes-outside-field-reference note, if the tree-wide sweep is now clean), flip the source token to `(closed: dvr-review-full)` in place (origin tag and body preserved verbatim), per the deviation template's flip-the-token checklist.

## Template catalogue updates

Apply any approved Section 3 recommendation inline. If a new template file is created or an existing template's applicability changes materially (for example, codifying `generator/docs-site-check.md`, or formalising the voice-wiring in `generator/product-docs-content.md`), update `templates/composition-diagram.md` in the same pass per the base template's "Update composition-diagram.md" procedure; otherwise the change is dead to `create-next-tasks`.

Record a `type: review-fix` progress session and recommend a re-review. Report per the base template's Output Format.
