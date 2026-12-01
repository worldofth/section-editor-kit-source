# Human Decision — bsh-1-review: Phase 1, Pro-plugin REST boundary hardening

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread**, not as a subagent — it requires live dialogue. Read the `phase-1-review.md` report, present
its findings across the three sequential decision gates below, and record the human's verdicts in the
human-decision handoff. Complete all three gates before the orchestrator routes.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 1-specific appendix verdicts inline so the human decides with full context:
the **A1 reality-test verdict** (is `error_log`/`[WCE]` confirmed as the right diagnostic sink?), the
**wire-message immutability** result, and the **args-layer XOR expression** disposition (per-arg vs
route-level `validate_callback`, and whether the runtime guard was preserved).

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and proceeds to
  documentation to record the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline proceeds to review-fix, then documentation.
  "Fix all" means every severity including Low — do not skip lows as cosmetic unless the human
  explicitly scopes which severities to address.
- **BLOCK** — a Critical must be resolved immediately (e.g. a confirmed wire-leak of SQL/`last_error`,
  or a fatal in the delete handler). The most relevant task (`bsh-1-1`) is marked `status: failed`;
  documentation still runs to record the blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g.
"REQUEST_CHANGES: fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

### A1 resolution note

This phase's explicit Review Trigger is the A1 reality-test. Before issuing the Decision 1 verdict,
resolve A1: if the review confirms `error_log('[WCE] …')` is the right sink, the APPROVE rationale
should say so (and the spec.md Assumption Validation Log row for A1 should be advanced to `Confirmed`
— if the review flagged that the AVL row was left `Pending`, fixing it is part of the
REQUEST_CHANGES scope or a one-line note in the APPROVE rationale). Do not approve Phase 1 while
leaving A1 unresolved in the audit trail.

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
Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue
edits inline. All three feed a single review-fix step. APPROVE or BLOCK skips review-fix and goes
straight to documentation. Record all three verdicts in the human-decision handoff so review-fix and
documentation read the decided scope rather than re-asking.
