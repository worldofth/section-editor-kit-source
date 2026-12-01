# Human Decision — skt-4-review: Phase 4 (Canonical vocabulary + shared assets)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires live dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md` exactly: present the three sequential decision gates and collect a verdict for each before routing.

Read the review report at `.context/praxis/specs/starterkit-themes/reviews/phase-4-review.md` and populate each gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity (Critical / High / Medium / Low). Surface the Shared-Surface Parity appendix table alongside the findings so the human sees the parity picture (vocabulary shapes, block-12 field set, icon manifest, demo images, convention) when deciding. Collect `APPROVE` | `REQUEST_CHANGES` (optionally scoped to specific finding IDs) | `BLOCK`. Note: "fix all" means every severity including Low.
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Collect Approve / Modify / Skip per item.
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None". Collect Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (deliverable remediation). `APPROVE` → skip review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the review-fix + documentation steps) can route from it. Phase 4 has no live-site reproduction work (the shared surfaces are exercised live in Phases 5/6), so the closure-phase live-regression sidebar in the base template does not apply here.
