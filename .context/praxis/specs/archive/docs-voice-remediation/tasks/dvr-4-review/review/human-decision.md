# Human Decision: dvr-4-review (Phase 4, detection gate)

This step pauses the pipeline for human review. It adapts `.context/praxis/templates/review/human-decision.md`; the three sequential decision gates are kept intact. The orchestrator runs this in the main conversation thread (not a subagent), fills each placeholder from `handoffs/review-result.md` (the `phase-4-review.md` report), and completes all three decisions before routing.

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity, plus the outcome of the two phase-specific appendices (Appendix A: Gate Efficacy Verdict; Appendix B: Assumption Validation Log Closure Audit):

- Critical: [list, or "None"]
- High: [list, or "None"]. A gate that does not go red on a planted em dash (no teeth), a non-recursive or content-only walk (scope trap), or an over-matching em-dash assertion typically lands here.
- Medium: [list, or "None"]. An over-broad or under-bounded allowlist (A2), an unclosed A2 AVL row, a `—`-glyph self-trip in the gate's own source, or a new commands.json token (scope creep) typically lands here.
- Low: [list, or "None"]

Also surface: the Appendix A gate-efficacy verdict (did the gate go red on the planted violation and green when clean, and did the plant into a subdirectory prove recursion?) and the Appendix B A2 closure recommendation (can A2 be flipped to `Confirmed`?).

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity including Low. A gate shown to lack teeth, or a scope-trap miss, is the kind of finding that warrants REQUEST_CHANGES before the phase closes — this is the last phase review before the full-spec review, so the gate's genuineness is the durable guarantee the whole spec rests on.

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (or "None"). For each: Approve / Modify (specify) / Skip. If none: `No lesson recommendations. Proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (or "None"). A likely candidate here is codifying a `generator/docs-site-check.md` pattern if the general.md-as-docs-site-TS-check-module adaptation (now used by dvr-2-1 and dvr-4-1) is judged reusable, or a mutation-test-the-gate discipline note. For each: Approve / Modify (specify) / Skip. If none: `No template recommendations. Proceeding.`

## After all three decisions

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for code remediation.
- Decision 2 Approve/Modify entries: review-fix applies lesson index edits.
- Decision 3 Approve/Modify entries: review-fix applies template catalogue updates.
- If this review's Appendix B recommends flipping A2 to `Confirmed`, the review-fix (or, on a clean APPROVE, the documentation step) applies the `spec.md` AVL edit.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category.
