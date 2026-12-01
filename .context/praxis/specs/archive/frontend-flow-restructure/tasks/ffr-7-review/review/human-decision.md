# Human Decision — Phase 7 review (ffr-7-review)

This step runs in the main conversation thread (not a subagent). It adapts
`.context/praxis/templates/review/human-decision.md` — keep its three sequential decision
gates intact. Read the Phase 7 review report at
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-7-review.md` and present its
three sections to the human, one gate at a time. Complete all three before routing.

When presenting, surface the Phase-7-specific appendix (Appendix A — Mirror-Parity
Re-Audit & Coordination-Note Closure Verification) alongside Decision 1, since a mirror
drift or a mis-closed coordination note is a code finding the human is deciding on.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface Appendix A's verdicts (mirror-parity table, drift-guard reciprocity,
coordination-note closures, fresh-adopter buildability) — any High/Medium these produced
should appear in the lists above.

Respond with one of:
- **APPROVE** — no code issues need fixing; pipeline continues past review-fix.
- **REQUEST_CHANGES** — issues need fixing now; pipeline continues to review-fix.
  "Fix all" means every severity (High, Medium, AND Low) unless you explicitly scope it.
- **BLOCK** — critical issues must be resolved before continuing; the phase task is marked
  `status: failed`.

Reply `APPROVE` / `REQUEST_CHANGES: <scope>` / `BLOCK: <reason>`.

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight
adjustments, summary rewrites, deprecations, merges), or "None".

Candidate this phase may surface: whether `inline-embedded-infra-copy-drifts-without-a-
seed-directory` (currently weight 2, "emerging — one instance") should be promoted, since
Phase 7 is the second real exercise of the present-then-skip inline-mirror drift trade-off
the lesson predicted for "Phases 4–7". Weigh the reviewer's recommendation.

For each recommendation reply **Approve** / **Modify — <what>** / **Skip**. If none:
`No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (pattern
additions, modifications, selection-guidance updates), or "None".

For each recommendation reply **Approve** / **Modify — <what>** / **Skip**. If none:
`No template recommendations — proceeding.`

---

## After all three decisions

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → triggers the review-fix step for code
  remediation. Pass this human-decision handoff to review-fix at dispatch so it honours the
  recorded scope rather than re-asking.
- Decision 2 / Decision 3 `Approve`/`Modify` entries → review-fix applies the lesson-index
  and template-catalogue edits inline (metadata edits, applied regardless of the code
  decision).
- `APPROVE` with no lesson/template changes → the documentation step closes the phase out
  directly.

Record all three verdicts in the human-decision handoff so the documentation step and the
orchestrator have the full decision trail.
