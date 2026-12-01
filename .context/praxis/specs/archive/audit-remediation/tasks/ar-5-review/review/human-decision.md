# Human Decision — Phase 5 review (audit-remediation)

This step pauses the pipeline for human review of the Phase 5 review report. It runs in the main
conversation thread, not as a subagent. The orchestrator reads the review report
(`reviews/phase-5-review.md`), presents the findings inline across three sequential decision gates, and
writes the human-decision handoff from the human's responses. Complete all three gates before the
orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. No
closure-phase live-regression sidebar applies — this is a phase review, not a full-spec closure.

---

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the
set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 5-Specific Analyses appendix verdicts inline so the human sees them alongside the
severity findings: verdict-table completeness (every export finding has exactly one row), dual-build
evidence quality (each verdict cites the right method for its artefact class; the four Props readings
recorded with evidence), narrowing correctness (ar-5-2 dropped `export` only on confirmed
over-scoped-type-only symbols, each still present unexported), non-goal preservation (nothing test-only /
tree-shaken / dynamic / vendored was narrowed), the lesson-authored-and-registered verdict, and the A1/A2
AVL disposition (both advanced by ar-5-1 with grounded split numbers). These appendix verdicts are context
for the Decision 1 vote — a failed appendix check (e.g. a missing verdict-table row, an evidence-free
verdict, a symbol narrowed that was actually dynamically reached, a narrowed non-goal, or an unadvanced
A1/A2 row) should be reflected as a corresponding Section 1 finding the human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to
  record the clean pass. Use when there are no Critical/High findings and any remaining items are
  acceptable as-is.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all"
  means every severity including Low — do not skip lows unless the human explicitly scopes which
  severities to address. The human may scope (e.g., "REQUEST_CHANGES: fix H1 and re-narrow the mis-bucketed
  symbol").
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`. Use for the rare critical case (e.g., a narrowed symbol broke the premium build's
  tree-shaking and cannot be resolved without re-classifying the finding, or the verdict table is
  materially incomplete so the narrowing scope itself is untrustworthy).

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which
findings), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations, or "None". Decision 2 is **live this phase**:
`ar-5-2` AUTHORED the TS-export-discipline lesson, so Section 2 assesses that authored lesson (is its
weight in the 2–3 range justified, its `category: architecture` correct, its summary grounded in the
sweep's dual-build + dynamic-registry discipline rather than generic), plus any further lesson changes the
reviewer recommends arising from how the phase landed (for example a weight observation if a prescribed
lesson proved decisive, or a note that the dual-build export-audit method is worth capturing). If the
reviewer recommends a change to the authored lesson (a weight adjustment, a summary rewrite), that is a
Decision 2 item.

For each recommendation: **Approve** (apply as written), **Modify** (apply with specified changes), or
**Skip**. Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none:
`No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations, or "None". A plausible candidate
this phase could surface is a `generator/dual-build-export-audit` procedure pattern (the multi-method
verification shape — LSP findReferences classified across both build profiles, manual string-key grep for
dynamic registries, manual reasoning for PHP — that `ar-5-1`'s audit-procedure realised), or a note on the
audit.md read-only-variant (snapshot/mutate/restore stripped for a no-mutation audit). Present whatever the
report actually recommends.

For each: **Approve**, **Modify**, or **Skip**. Response format: `T1: Approve` / `T2: Modify — …` /
`T3: Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for
code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix;
APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item
in that category regardless of severity. Write the human-decision handoff recording each gate's verdict so
review-fix (if it runs) and documentation can consume the recorded scope without re-asking.
