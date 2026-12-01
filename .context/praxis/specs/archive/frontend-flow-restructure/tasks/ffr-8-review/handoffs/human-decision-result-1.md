# Human Decision — Phase 8 review (ffr-8-review)

Recorded by the orchestrator directly from the main-thread transcript (this is a
`type: human` step; no subagent was dispatched). Source report:
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-8-review.md` (recommendation: APPROVE).

## Decision 1: Code Findings — REQUEST_CHANGES: fix all

The human elected to fix all findings ("fix all"). There are no Critical, High, or
Medium findings; the scope therefore covers both Low findings:

- **L1** — Phase 9 accumulating cross-file reconciliation load. Two legitimately-deferred
  coordination notes (`[ffr-8-2]` → `routes.md:15`; `[ffr-3-1]` → governing-spec "four source"
  count prose) target overlapping surfaces. Reviewer noted the concrete fix is "actionable at
  Phase 9, not now" — so the in-scope remediation now is to make the two notes explicit and
  greppable as a single consolidated Phase-9 reconciliation item so neither is lost, rather than
  to perform the Phase 9 edits themselves.
- **L2** — Cosmetic reflection wording in ffr-8-1's `process-reflection-documentation.md` /
  documentation reflection: the phrase "flipped from `(open)` to `(closed: ffr-8-1)`" reads as if
  `session-017.md` was edited. Reword to reflect this spec's convention (origin note preserved
  verbatim; closure recorded as a re-stated line in the closing session `session-022.md`).

`decisions` route: **review-fix** (code remediation). This handoff is passed to review-fix so it
honours the recorded scope rather than re-asking.

## Decision 2: Lessons — Approve (no changes)

No new lessons, no weight adjustments, no summary rewrites, no deprecations, no merges. The
candidate parity-source-preservation lesson is judged already covered by the existing
`cross-source-schema-parity` lesson in preservation mode. No lesson-index edits.

## Decision 3: Template Catalogue — Approve both recommendations

Both low-priority recommendations against `.context/praxis/templates/documentation/deviation.md`
are approved and are to be applied inline by review-fix:

1. Add a two-item inline checklist to the Coordination-Note Carry-Forward register step
   (origin-fidelity: origin tag + body reproduced verbatim, only state token + trailing clause
   changed; named-file drift grep: the file the note names actually carries the described drift).
2. Add a worked "deferral-confirmed" AVL closure example plus a plain-substring preflight line
   (`rg -n 'Assumption Validation Log' spec.md`) before recording any "no AVL section" claim.

## Routing summary for review-fix

- Code: fix L1 (consolidate the two deferred notes into one explicit Phase-9 reconciliation item)
  and L2 (reword the cosmetic reflection phrasing).
- Lessons: none.
- Templates: apply both `deviation.md` edits above.
