# Human Decision Script — mf-7-review: Phase 7 (Corpus Evolution)

This step runs in the orchestrator's main conversation thread — it is a dialogue script, not a subagent prompt. It adapts `.context/praxis/templates/review/human-decision.md`: the three sequential decision gates are intact and their response formats govern. Present the review report's findings faithfully; do not pre-filter, do not pre-apply suggested fixes (present-and-wait), and complete all three decisions before routing.

## Presenter Notes (Phase 7 specifics)

- **Route appendix findings into Decision 1 with provenance.** Findings surfaced by Appendix A (adaptation-completeness re-run), Appendix B (schema-parity + cross-sibling reconciliation), or Appendix C (contract-and-boundary audit) appear in Decision 1's severity lists tagged with their appendix of origin, so the human sees whether a finding came from the independent re-run rather than the task evaluators.
- **Present the adaptation-completeness verdict explicitly.** Appendix A is the phase's defining audit — present its per-route `brand`-reconciliation verdict verbatim even when clean, including the confirmation that mf-7-2's carve-out set is narrower than mf-7-1's (donor-path pins only, no brand-artefact surface).
- **Present the cross-sibling reconciliation verdict.** Appendix B's second half — the two routes agreeing byte-for-byte on the shared mutation schemas, with the provenance-marker substring as the single deliberate difference (present in its own route, absent in the other) — is presented verbatim even when clean. This is the contract that keeps the two evolution routes writing compatible history to the same corpus.
- **Name the Phase 8 inheritance cost.** Phase 8's five behavioural scenarios do NOT directly exercise the evolution routes, but both `category-retrospective` and `review-questions` are part of the 11-route surface Phase 8 validates, and any schema-parity or history-mandate defect here corrupts the shared corpus the whole framework mutates. State which REQUEST_CHANGES-worthy findings compound if deferred.
- **Conditional AVL call.** No AVL row is expected to move at this review; A3 (shared corpus across instances) and A7 (hard-discovery/soft-brand gate posture) are touched but their closing evidence is Phase 8's behavioural surface. If the report nonetheless recorded an explicit status-change recommendation for any row, present it verbatim and require an explicit ratification call in the Decision 1 response (`AVL: ratify <row> <disposition> | decline — <rationale>`); ratification cannot be implicit in an APPROVE. If no recommendation was recorded, state "No AVL movement recommended" and omit the ratification line.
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
