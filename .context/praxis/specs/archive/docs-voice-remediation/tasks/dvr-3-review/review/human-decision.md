# Human Decision: dvr-3-review (Phase 3, content voice remediation)

This step pauses the pipeline for human review. It adapts `.context/praxis/templates/review/human-decision.md`; the three sequential decision gates are kept intact. The orchestrator runs this in the main conversation thread (not a subagent), fills each placeholder from `handoffs/review-result.md` (the `phase-3-review.md` report), and completes all three decisions before routing.

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity, plus the outcome of the two phase-specific appendices (Appendix A: Content-Remediation Completeness Verdict; Appendix B: Assumption Validation Log Closure Audit):

- Critical: [list, or "None"]
- High: [list, or "None"]. A meaning-drift or truthfulness-pin finding, or a surviving U+2014 in either tree, typically lands here.
- Medium: [list, or "None"]. An unclosed A1/A4/A5 AVL row, an unreasoned A5 disposition, or a `content type` residue typically lands here.
- Low: [list, or "None"]

Also surface: the Appendix A per-tree verdict (is the em-dash sweep clean across the content AND generated trees?) and the Appendix B AVL closure recommendation (can A1/A4/A5 be flipped to `Confirmed`?).

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity including Low. A surviving em dash in the content tree, or a documented meaning drift, is the kind of finding that warrants REQUEST_CHANGES before the Phase 4 detection gate lands.

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (or "None"). For each: Approve / Modify (specify) / Skip. If none: `No lesson recommendations. Proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (or "None"). A likely candidate here is codifying the `docs-build`-as-Phase-0 override for prose-line-edit tasks, or a `generator/voice-remediation.md` or evaluator variant if the construction-aware line-edit shape is judged reusable. For each: Approve / Modify (specify) / Skip. If none: `No template recommendations. Proceeding.`

## After all three decisions

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for code remediation.
- Decision 2 Approve/Modify entries: review-fix applies lesson index edits.
- Decision 3 Approve/Modify entries: review-fix applies template catalogue updates.
- If this review's Appendix B recommends flipping A1/A4/A5 to `Confirmed`, the review-fix (or, on a clean APPROVE, the documentation step) applies the `spec.md` AVL edits.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category.
