# Human Decision Script — mf-5-review: Phase 5 (Living-Document Routes)

This step runs in the orchestrator's main conversation thread — it is a dialogue script, not a subagent prompt. It adapts `.context/praxis/templates/review/human-decision.md`: the three sequential decision gates are intact and their response formats govern. Present the review report's findings faithfully; do not pre-filter, do not pre-apply suggested fixes (present-and-wait), and complete all three decisions before routing.

## Presenter Notes (Phase 5 specifics)

- **Route appendix findings into Decision 1 with provenance.** Findings surfaced by Appendix A (schema-parity re-run), Appendix B (contract reconciliation), or Appendix C (seam walk) appear in Decision 1's severity lists tagged with their appendix of origin, so the human sees whether a finding came from the independent re-run rather than the task evaluators.
- **Present the seam verdicts.** Appendix C's three seam-by-seam verdict lines (log→orchestrator headings; review→log closed-month; review→new-cycle Decisions) are presented verbatim even when all clean — Phase 6's authors inherit the Decisions seam as their producer contract, and the human should see its state explicitly before the phase closes.
- **Name the Phase 6 inheritance cost.** When presenting REQUEST_CHANGES-worthy findings, state which ones Phase 6 would inherit if deferred: mf-6-1's new-cycle pre-seed consumes the quarterly Decisions grammar, and mf-6-2's plan synthesis reads the same cycle tree — a deferred seam or schema finding compounds into the cycle routes.
- **Conditional AVL call.** No AVL row is expected to move at this review. If Appendix C nonetheless recorded an explicit status-change recommendation for any row (A4/A5/A6), present it verbatim and require an explicit ratification call in the Decision 1 response (`AVL: ratify <row> <disposition> | decline — <rationale>`); ratification cannot be implicit in an APPROVE. If no recommendation was recorded, state "No AVL movement recommended" and omit the ratification line.
- **Disposition transparency on coordination notes.** Report how each `COORDINATION-NOTE (open)` from the sweep was dispositioned (resolved-in-phase / routed as a Section 1 finding / re-carried explicitly with rationale).

## Decision 1: Code Findings

Present findings by severity (Critical / High / Medium / Low, or "None" per level), each with ID, one-line description, affected file, and appendix provenance where applicable.

Options and semantics per the base template: **APPROVE** (no fixes now), **REQUEST_CHANGES** (route to review-fix; "fix all" means every severity including Low), **BLOCK** (critical issues; most relevant task marked failed).

### Response Format (Decision 1)

```
Decision 1: APPROVE | REQUEST_CHANGES [scope] | BLOCK [reason]
AVL: <only if a recommendation was presented> ratify <row> <disposition> | decline — <rationale>
```

## Decision 2: Lessons

Present each Section 2 lesson recommendation (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Per-item response: Approve / Modify (with the change) / Skip, using the base template's `L{n}:` format. If none: `No lesson recommendations — proceeding.`

## Decision 3: Template Catalogue

Present each Section 3 template catalogue recommendation, or "None". Per-item response: Approve / Modify / Skip, using the `T{n}:` format. If none: `No template recommendations — proceeding.`

## After All Three Decisions

Routing per the base template: Decision 1 REQUEST_CHANGES/BLOCK triggers review-fix for code remediation; Decision 2 and 3 Approve/Modify entries are applied by review-fix inline regardless of the code-fix path. All three decisions (plus any AVL ratification) feed the single review-fix dispatch — the human-decision handoff carries them; review-fix honours the recorded scope verbatim and never re-asks. The closure-phase live-regression sidebar does not apply — this is a phase review of a spec with no live-site reproduction work.
