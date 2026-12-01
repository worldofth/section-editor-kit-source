# Human Decision — bsh-review-full: Full-spec review, boundary-safety-hardening

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread**, not as a subagent — it requires live dialogue. Read the `reviews/full-spec-review.md` report,
present its findings across the three sequential decision gates below, and record the human's verdicts in
the human-decision handoff. Complete all three gates before the orchestrator routes.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the spec-specific Section 1 results and the appendix inline so the human decides with full
context: the **governing-principle coherence** result (every catch site documented, every runtime
precondition declared in `args`, consistently across all three phases), the **over-surfacing guardrail**
result (full detail only to `error_log`/`console.error`; no `$wpdb->last_error`/SQL/absolute-path on any
wire, notice, or DOM surface), the **carved-out-scope integrity** result (the `sectionPath`/
`PreviewFailure` cluster untouched and correctly handed to the `audit-remediation` spec), the **dual-write
sweep** result (all three canonical `reviews/phase-{1,2,3}-review.md` present), and the
**Assumption-Log Closure** appendix verdicts (A1, A2, A3).

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and proceeds to documentation to
  record the clean pass and close the spec.
- **REQUEST_CHANGES** — issues need fixing; the pipeline proceeds to review-fix, then documentation.
  "Fix all" means every severity including Low — do not skip lows as cosmetic unless the human explicitly
  scopes which severities to address.
- **BLOCK** — a Critical must be resolved immediately (e.g. a silent-swallow site that was never actually
  fixed, a guardrail breach leaking SQL to the wire, or a carve-out channel that was crossed re-opening a
  safety hole). The most relevant task is marked `status: failed`; documentation still runs to record the
  blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g.
"REQUEST_CHANGES: fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

### Assumption-Log closure note

This is the spec's closure review, so all three assumptions are resolved here, not just one. Before issuing
the Decision 1 verdict, confirm the AVL is fully closed and consistent with the landed evidence:

- **A1** — `error_log`/`[WCE]` is the right diagnostic sink for H1; should be `Confirmed` (Phase 1
  reality-test).
- **A2** — the H4 `console.error` log is useful signal, not noise; should be `Confirmed` (Phase 3
  agent-browser road-test).
- **A3** — the carved-out `sectionPath`/`PreviewFailure` cluster has no live safety impact; should be
  `Confirmed` (channels disjoint).

If the review flagged any row left at `Pending`/`Assumed` or carrying an unsupported `Outcome`, advancing
or correcting it is part of the REQUEST_CHANGES scope (or a one-line note in the APPROVE rationale). Do not
approve the spec while leaving any AVL row unresolved in the audit trail.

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
documentation. Record all three verdicts — and the AVL closure state (A1/A2/A3 each Confirmed, or the
correction needed) — in the human-decision handoff so review-fix and documentation read the decided scope
rather than re-asking. On APPROVE, the documentation step closes the spec (sets `next_task: bsh-final`,
which performs the active→completed move).
