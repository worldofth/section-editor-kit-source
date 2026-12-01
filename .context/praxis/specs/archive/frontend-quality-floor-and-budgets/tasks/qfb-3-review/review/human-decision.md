# Human Decision — Phase 3: Expressive-budget layer

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation thread** (not a subagent), presenting the Phase 3 review report's findings across three sequential decision gates. It adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact. Complete all three before the orchestrator routes.

Read the review report at `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-3-review.md` and populate each gate from its three sections. Also surface Appendix A's five-axis reality-test verdict (A2/A3/A5) and Appendix B's four-source pin-schema parity table when presenting Decision 1 — Phase 3 is the spec's post-Phase-3 review trigger, so the human is weighing not just code correctness but whether the five-axis set holds in practice and whether the parity audit passed.

---

## Decision 1: Code Findings

Present the report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Alongside, summarise **Appendix A** (the five-axis reality-test PASS/FAIL for A2/A3/A5 and the AVL dispositions) and **Appendix B** (the four-source `budget-profile` parity table — did the key land byte-symmetric across all four sources + Data Models, with the underscored anti-finding clean?) so the human has the reality-test and parity context before deciding.

### Options

- **APPROVE** — no code issues need fixing; the pipeline continues past review-fix to documentation, which records the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline continues to the review-fix step, then documentation. "Fix all" means every severity including Low, unless the human explicitly scopes which severities to address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked `status: failed`; documentation still runs to record the blocked state.

For Phase 3 specifically, weigh as at least High: an axis-name parity break (the five axes not byte-identical across the contract, the fan-out direction-contract, and the pin), a de-hyphenated `budget-profile` or axis key anywhere in the four sources, a direction-contract authored as an automatic gate rather than an authoring instruction (it removes taste from the loop), a value-layer byte break in the design-contract (it would disturb the detector), or a producer-consumer axis mismatch between the pin and the generated contract — these undermine the schema parity and the human-in-the-loop discipline the whole budget layer depends on. A failed five-axis reality-test (Appendix A) is a signal to reconsider the axis set, not just to patch.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1, H2, and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Note especially any recommendation about `cross-source-schema-parity` (this phase is its canonical four-source trigger — a clean application may or may not warrant a note) or `conversational-skill-validation-discipline`.

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations (pattern additions, modifications, selection-guidance updates), or "None". Note especially any recommendation about the markdown-only + Phase-Behavioural-S evaluator shape (qfb-3-2, no browser) or the markdown-only + Pin-Parity evaluator shape (qfb-3-3).

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` triggers the review-fix step for code; Decision 2 and Decision 3 `Approve`/`Modify` entries are applied inline by review-fix (lesson-index and template-catalogue edits). All three feed a single review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation consume them; the orchestrator passes the resulting `task_status_intent` to the documentation step (APPROVE → passed; REQUEST_CHANGES after successful fix → passed; BLOCK or unresolved → failed).
