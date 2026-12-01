# Human Decision: srf-1-review — Phase 1 (Compatibility floor)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 1 review report (`handoffs/review-result.md`, i.e. `reviews/phase-1-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when the headers, version reconciliation, and readme.txt files all landed correctly and any findings are deferrable.
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; the most relevant task is marked `status: failed` and documentation records the blocked state. For this phase, a genuine block would be something like a broken header that fatals plugin load or a version disagreement that ships an incoherent `Stable tag`.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix M1"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 1 is a single header/readme task with an empty `lessons` array, so "no new lessons recommended" is the expected outcome. For each recommendation (if any) reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
