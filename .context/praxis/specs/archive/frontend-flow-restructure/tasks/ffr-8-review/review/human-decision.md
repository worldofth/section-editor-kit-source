# Human Decision — Phase 8 review (ffr-8-review)

This step runs in the main conversation thread (not a subagent). It adapts
`.context/praxis/templates/review/human-decision.md` — keep its three sequential decision gates
intact. Read the Phase 8 review report at
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-8-review.md` and present its three
sections to the human, one gate at a time. Complete all three before routing.

When presenting, surface the Phase-8-specific appendix (Appendix A — Producer/Consumer Read-Path
Parity & Schema-Block Preservation Re-Audit) alongside Decision 1, since a broken read path, a
drifted schema block, a missing keying binding, or a mis-closed coordination note is a code
finding the human is deciding on.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface Appendix A's verdicts (read-path parity table, schema-block preservation,
reference-mechanism v1 + deferral log, sitemap keying + stale-ref fix, coordination-note & AVL
verification) — any High/Medium these produced should appear in the lists above.

Respond with one of:
- **APPROVE** — no code issues need fixing; pipeline continues past review-fix.
- **REQUEST_CHANGES** — issues need fixing now; pipeline continues to review-fix.
  "Fix all" means every severity (High, Medium, AND Low) unless you explicitly scope it.
- **BLOCK** — critical issues must be resolved before continuing; the phase task is marked
  `status: failed`.

Reply `APPROVE` / `REQUEST_CHANGES: <scope>` / `BLOCK: <reason>`.

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments,
summary rewrites, deprecations, merges), or "None".

Candidate this phase may surface: whether a lesson should be authored around the
parity-source-preservation-during-a-non-migration-edit shape (editing one file that holds a
byte-symmetric schema block while deliberately NOT touching the block — the read-location vs
schema-key distinction ffr-8-1 threaded). Weigh the reviewer's recommendation; do not force a
lesson if the existing `cross-source-schema-parity` already covers it.

For each recommendation reply **Approve** / **Modify — <what>** / **Skip**. If none:
`No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (pattern additions,
modifications, selection-guidance updates), or "None".

Candidate this phase may surface: whether `generator/praxis-route-update.md` should note the
no-frontmatter-override branch explicitly (Phase 8's two tasks are the first frontend
route-updates in this spec that did NOT override the frontmatter, in contrast to ffr-5-1 /
ffr-6-1 / ffr-7-1) as a selection-guidance data point.

For each recommendation reply **Approve** / **Modify — <what>** / **Skip**. If none:
`No template recommendations — proceeding.`

---

## After all three decisions

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → triggers the review-fix step for code remediation.
  Pass this human-decision handoff to review-fix at dispatch so it honours the recorded scope
  rather than re-asking.
- Decision 2 / Decision 3 `Approve`/`Modify` entries → review-fix applies the lesson-index and
  template-catalogue edits inline (metadata edits, applied regardless of the code decision).
- `APPROVE` with no lesson/template changes → the documentation step closes the phase out
  directly.

Record all three verdicts in the human-decision handoff so the documentation step and the
orchestrator have the full decision trail.
