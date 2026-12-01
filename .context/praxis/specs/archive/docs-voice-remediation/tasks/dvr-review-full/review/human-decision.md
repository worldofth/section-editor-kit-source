# Human Decision: dvr-review-full (full-spec closure review)

This step pauses the pipeline for the final human review before the spec is closed. It adapts `.context/praxis/templates/review/human-decision.md`; the three sequential decision gates are kept intact. The orchestrator runs this in the main conversation thread (not a subagent), fills each placeholder from `handoffs/review-result.md` (the `full-spec-review.md` report), and completes all three decisions before routing.

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity, plus the outcome of the two closure appendices (Appendix A: Acceptance-Criteria Closure Audit; Appendix B: Assumption Validation Log Full Closure Audit) and the Dual-Write Retroactive Sweep result:

- Critical: [list, or "None"]
- High: [list, or "None"]. A broken defense-in-depth loop (prevention wiring a future content task would not read, or a detection gate a content-only scope lets slip), a rendering-surface em dash surfaced by the tree-wide sweep, a red validation gate at HEAD, a missing greppable voice reference, an unresolved in-plugin-docs reference, or a missing canonical `reviews/phase-{N}-review.md` typically lands here.
- Medium: [list, or "None"]. Cross-phase conversion inconsistency, an AVL row left un-flipped at closure, or pattern drift across the seven Phase 3 batches typically lands here.
- Low: [list, or "None"]. A comment-only (non-rendering) em dash in a `.astro`/JS file is Low per R1.

Also surface: the Appendix A acceptance-criteria verdict (are all six criteria PASS — especially the headline tree-wide `rg -c '—' docs-site/` = 0 sweep, which is broader than the Phase 4 gate and is the whole-tree bar the spec commits to?); the Appendix B AVL verdict (are A1–A5 all `Confirmed` with grounded evidence?); and the Dual-Write sweep verdict (do canonical `reviews/phase-{1..4}-review.md` all exist?).

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity including Low. Because this is the last gate before `dvr-final` closes the spec, a surviving rendering-surface em dash, a broken unblock reference, or a missing canonical phase-review doc is the kind of finding that warrants REQUEST_CHANGES before the spec is archived — a leak past this point ships in the closed record.

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (or "None"). The full-spec view is the natural place for cross-phase lesson observations (e.g. whether `enumerate-then-reconcile-for-completeness-contracts` and `test-failures-never-out-of-scope` earned a weight change across the spec, or whether a new lesson about voice-wiring-as-prevention is worth capturing). For each: Approve / Modify (specify) / Skip. If none: `No lesson recommendations. Proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (or "None"). Likely candidates: codifying the `generator/docs-site-check.md` sibling variant if the general.md-as-docs-site-TS-check-module adaptation (independently re-derived by dvr-2-1 and dvr-4-1) is judged reusable, or a `generator/product-docs-content.md` update formalising the voice-wiring the spec added. For each: Approve / Modify (specify) / Skip. If none: `No template recommendations. Proceeding.`

## After all three decisions

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for remediation.
- Decision 2 Approve/Modify entries: review-fix applies lesson index edits.
- Decision 3 Approve/Modify entries: review-fix applies template catalogue updates.
- If Appendix B recommends flipping any AVL row to `Confirmed`, the review-fix (or, on a clean APPROVE, the documentation step) applies the `spec.md` AVL edit.
- Note: neither this step nor review-fix closes the spec. On APPROVE, the documentation step sets `next_task` to `dvr-final`, and `dvr-final` performs the active.yaml→completed.yaml move.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category.
