# Human Decision — bsh-3-review: Phase 3, Admin error-classification (TS)

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread**, not as a subagent — it requires live dialogue. Read the `phase-3-review.md` report, present
its findings across the three sequential decision gates below, and record the human's verdicts in the
human-decision handoff. Complete all three gates before the orchestrator routes.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 3-specific appendix verdicts inline so the human decides with full context: the
**A2 reality-test verdict** (is the H4 `console.error` log signal or noise?), the **correct-catch-targeted**
result (only the background re-fetch catch changed; badge + foreground catches untouched), the
**over-surfacing guardrail** result (failure goes to `console.error` only, no new user-facing surface),
and the **road-test discipline** result (bundle rebuilt before the road-test; agent-browser, not
Playwright).

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and proceeds to documentation
  to record the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline proceeds to review-fix, then documentation.
  "Fix all" means every severity including Low — do not skip lows as cosmetic unless the human
  explicitly scopes which severities to address.
- **BLOCK** — a Critical must be resolved immediately (e.g. the wrong catch changed in a way that breaks
  the preview UI, or a fabricated road-test presented as a confirmed A2). The most relevant task
  (`bsh-3-1`) is marked `status: failed`; documentation still runs to record the blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g.
"REQUEST_CHANGES: fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

### A2 resolution note

This phase's explicit Review Trigger is the A2 reality-test. Before issuing the Decision 1 verdict,
resolve A2: did the road-test show the H4 `console.error` log is useful **signal** (an operator wants to
know a post-action refresh failed and the table is stale) or **noise** (fires spuriously / carries
nothing actionable)?

- If **signal**: the APPROVE rationale should say so, and the spec.md Assumption Validation Log row for
  A2 should be advanced to `Confirmed`. If the review flagged the AVL row was left `Pending`, fixing it
  is part of the REQUEST_CHANGES scope or a one-line note in the APPROVE rationale.
- If **noise**: confirm the deliverable correctly re-affirmed the swallow as a documented type-c choice
  (with the inverted test), the AVL row is advanced to `Refined`, and the outcome was recorded as a
  pre-approved (`budget_counted: false`) deviation — this is a planned outcome, not a defect.

Do not approve Phase 3 while leaving A2 unresolved in the audit trail.

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary
rewrites, deprecations, merges):

- [list each recommendation, or "None"]

For each, respond **Approve** / **Modify** (specify) / **Skip**. Format:

```
L1: Approve
L2: Modify — change summary to "..."
```

If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (additions, modifications,
selection-guidance updates):

- [list each recommendation, or "None"]

For each, respond **Approve** / **Modify** (specify) / **Skip**. Format:

```
T1: Approve
T2: Modify — scope to X only
```

If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES or BLOCK → review-fix step for code remediation;
Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits
inline. All three feed a single review-fix step. APPROVE or BLOCK skips review-fix and goes straight to
documentation. Record all three verdicts — and the A2 resolution (signal/noise + the intended AVL target
state) — in the human-decision handoff so review-fix and documentation read the decided scope rather
than re-asking.
