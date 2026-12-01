# Human Decision — Phase 1 review (sek-brand-application)

This step pauses the pipeline for human review of the Phase 1 review report. It runs in the main conversation thread, not as a subagent. The orchestrator reads the review report (`reviews/phase-1-review.md`), presents the findings inline across three sequential decision gates, and writes the human-decision handoff from the human's responses. Complete all three gates before the orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. No closure-phase live-regression sidebar applies — this is a phase review, not a full-spec closure.

---

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 1-Specific Analyses appendix verdicts inline so the human sees them alongside the severity findings: the independent completeness re-sweep reconciliation (any unaccounted-for legacy forms), the atomic-change-group audit, the task-assignment sanity check, the keep-forever/scope-boundary audit, and the A1 collision-check disposition. These appendix verdicts are context for the Decision 1 vote — a failed appendix check should already be reflected as a corresponding Section 1 finding the human is voting on.

**OPEN rows get an explicit sub-gate.** If the ledger contains any `new_form: OPEN` rows (target names not derivable from the Decisions Register), list each one individually here and ask the maker to decide the target name inline. Each decided name is recorded in the handoff and applied to the ledger by review-fix; an OPEN row the maker declines to decide blocks Phase 2 dispatch for that form and must be recorded as such. Do not let Phase 1 close with silently undecided targets.

### Options

- **APPROVE** — no findings need fixing and no OPEN rows remain undecided; the pipeline skips review-fix and goes to documentation to record the clean pass.
- **REQUEST_CHANGES** — issues need fixing (missing rows, wrong assignments, OPEN-row targets now decided, group-flag gaps); the pipeline goes to the review-fix step. "Fix all" means every severity including Low — do not skip lows unless the human explicitly scopes which severities to address.
- **BLOCK** — critical issues must be resolved immediately (e.g., the generator breached the no-rename discipline and Phase 1's diff touches source code); the most relevant task is marked `status: failed`.

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which findings, plus the OPEN-row target decisions), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". A plausible candidate this phase could surface is a `spec-assumption-verification` application note (the ledger's live-grep-before-recording discipline) or a new lesson capturing the rename-ledger authorisation-contract shape if the reviewer judges it re-usable — present whatever the report actually recommends.

For each recommendation: **Approve** (apply as written), **Modify** (apply with specified changes), or **Skip**. Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (additions, modifications, selection-guidance updates), or "None". A plausible candidate is a catalogue note on the coverage-table-ledger adaptation of `generator/audit.md` (deliverable-structure override + live-grep Phase C adaptation) if the reviewer judges the pattern likely to recur — present whatever the report actually recommends.

For each: **Approve**, **Modify**, or **Skip**. Response format: `T1: Approve` / `T2: Modify — …` / `T3: Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix; APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item in that category regardless of severity. Write the human-decision handoff recording each gate's verdict — including every OPEN-row target decision verbatim — so review-fix (if it runs) and documentation can consume the recorded scope without re-asking.
