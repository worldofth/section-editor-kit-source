# Human Decision — lpl-2-review: Phase 2, Server anchor contract

This step pauses the pipeline for human review. It runs in the ORCHESTRATOR'S MAIN CONVERSATION
THREAD, not in a subagent — the orchestrator reads this script, populates the placeholders from
the review report (`reviews/phase-2-review.md`), and presents the three decision points in order.
Complete all three before proceeding. This adapts
`.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact.

Present the findings faithfully from the report — do not soften severities, do not pre-filter,
do not pre-apply reviewer-suggested fixes before the human has decided.

---

## Decision 1: Code Findings

Phase 2 ships the server contract that Phase 3's client rewrite consumes directly: the fragment
shapes (raw root-with-anchor output, the legacy fallback wrapper for unmarked templates, the
`warnings` payload key), the attr string contract, and the live-page byte-cleanliness. Frame the
decision with that seam in view: **a deferred finding on any of those surfaces gets baked into
the Phase 3 client rewrite** — fixing it later means touching both sides of the contract.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also surface inline (from the `## Phase 2-Specific Analyses` appendix): the anchor-inversion
reality-test verdict (preview working on the new contract, live page byte-clean), the engine-
parity disposition, and the AVL per-row verdict table — these are the Review Trigger's evidence
and the human should see them at Decision 1 even when they produced no findings.

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix for code and proceeds to
documentation. Use when there are no Critical/High findings, the reality test passed, and
remaining findings are safely deferrable past the Phase 3 seam.

**REQUEST_CHANGES** — Issues need fixing now; the pipeline continues to the review-fix step. Use
when High findings exist, when a parity or fragment-shape finding would otherwise propagate into
the client rewrite, or when pattern inconsistencies would compound. "Fix all" means every
severity including Low.

**BLOCK** — Critical issues; the most relevant task is marked `status: failed` in the task index
and human intervention is required. Use for a broken preview surface, a live-page consumer
breakage, or a data-loss-class defect.

### Response format (Decision 1)

Reply with one of: `APPROVE` (optional rationale) / `REQUEST_CHANGES` (optionally scoped, e.g.
"REQUEST_CHANGES: fix H1 and all mediums") / `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

**Present lesson recommendations from the review report's Section 2 here:**

- [list each recommendation with its identifier, or "None"]

For each: **Approve** (apply as written) / **Modify** (specify the change) / **Skip**.

### Response format (Decision 2)

```
L-rec-1: Approve
L-rec-2: Modify — change summary to "…"
L-rec-3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

**Present template catalogue recommendations from the review report's Section 3 here:**

- [list each recommendation with its identifier, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response format (Decision 3)

```
T-rec-1: Approve
T-rec-2: Skip
```

If there are no template recommendations, respond: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes accordingly:

- Decision 1 `APPROVE` → the review-fix step is SKIPPED for code (it still runs if Decisions 2/3
  approved lesson or catalogue changes — those are applied inline by review-fix).
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs; pass it BOTH the review
  handoff AND this step's handoff so the recorded scoping decisions travel with it (the review-fix
  prompt is forbidden from re-asking).
- Decision 2/3 Approve/Modify entries → review-fix applies lesson index edits and template
  catalogue updates inline regardless of the code-fix path.

Record the outcome of all three decisions in this step's handoff
(`handoffs/human-decision-result.md`): the Decision 1 verdict with any scoping, the per-item
verdicts for Decisions 2 and 3, and any human rationale worth preserving for the documentation
step and the spec's durable record.
