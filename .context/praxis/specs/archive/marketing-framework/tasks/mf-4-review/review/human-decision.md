# Human Decision Script — mf-4-review: Phase 4 (Workshop Machinery)

This step runs in the orchestrator's main conversation thread — it is a dialogue script, not a subagent prompt. It adapts `.context/praxis/templates/review/human-decision.md`: the three sequential decision gates are intact and their response formats govern. Present the review report's findings faithfully; do not pre-filter, do not pre-apply suggested fixes (present-and-wait), and complete all three decisions plus the A1 ratification before routing.

## Presenter Notes (Phase 4 specifics)

- **Route appendix findings into Decision 1 with provenance.** Findings surfaced by Appendix A (schema-parity re-run), Appendix B (contract reconciliation), or Appendix C (A1 seam tests) appear in Decision 1's severity lists tagged with their appendix of origin, so the human sees whether a finding came from the independent re-run rather than the task evaluators.
- **Name the Phase 5 inheritance cost.** When presenting REQUEST_CHANGES-worthy findings, state which ones Phase 5 would inherit if deferred: the log and review routes (mf-5-1, mf-5-2) build directly on the cycle/review schemas the orchestrator restates and on the artefact grammar the runner writes. A deferred grammar or schema finding compounds into two more routes.
- **Disposition transparency on the standing L1 note.** Report how the review dispositioned the mf-2-review conversion-hub note (closed against the runner's gate-posture prose, or re-carried with rationale), and how each open `COORDINATION-NOTE (open)` from the sweep was dispositioned (resolved-in-phase / routed as finding / re-carried).

## Decision 1: Code Findings

Present findings by severity (Critical / High / Medium / Low, or "None" per level), each with ID, one-line description, affected file, and appendix provenance where applicable.

Options and semantics per the base template: **APPROVE** (no fixes now), **REQUEST_CHANGES** (route to review-fix; "fix all" means every severity including Low), **BLOCK** (critical issues; most relevant task marked failed).

### A1 Ratification (required alongside Decision 1)

Present Appendix C's closing line and evidence summary VERBATIM — the disposition recommendation (`Confirmed | Challenged | Refined`) and its three-to-five-sentence evidence basis. Then require an explicit ratification call in the response; ratification cannot be implicit in an APPROVE. If the human overrides the recommendation, record the override and its rationale — the documentation step writes the RATIFIED disposition (not the recommended one) into spec.md's AVL row A1.

### Response Format (Decision 1)

```
Decision 1: APPROVE | REQUEST_CHANGES [scope] | BLOCK [reason]
A1: ratify <Confirmed|Challenged|Refined> | override to <disposition> — <rationale>
```

## Decision 2: Lessons

Present each Section 2 lesson recommendation (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Per-item response: Approve / Modify (with the change) / Skip, using the base template's `L{n}:` format. If none: `No lesson recommendations — proceeding.`

## Decision 3: Template Catalogue

Present each Section 3 template catalogue recommendation, or "None". Per-item response: Approve / Modify / Skip, using the `T{n}:` format. If none: `No template recommendations — proceeding.`

## After All Three Decisions

Routing per the base template: Decision 1 REQUEST_CHANGES/BLOCK triggers review-fix for code remediation; Decision 2 and 3 Approve/Modify entries are applied by review-fix inline regardless of the code-fix path. All three decisions plus the A1 ratification feed the single review-fix dispatch (the human-decision handoff carries them; review-fix honours the recorded scope verbatim and never re-asks). The closure-phase live-regression sidebar does not apply — this is a phase review of a spec with no live-site reproduction work.
