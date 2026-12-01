# Human Decision — ds-3-review: Phase 3 (field-types reference generator)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires live
dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md` exactly: present
the three sequential decision gates and collect a verdict for each before routing.

Read the review report at `.context/praxis/specs/docs-site/reviews/phase-3-review.md` and populate
each gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity (Critical /
  High / Medium / Low). Include the Appendix A (Generator-Pipeline Verification) results as context for
  Decision 1, since a failed idempotence / freshness-tripwire / completeness / include-render check is
  a code finding. Collect `APPROVE` | `REQUEST_CHANGES` (optionally scoped to specific finding IDs) |
  `BLOCK`. Note: "fix all" means every severity including Low.
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight
  adjustments, summary rewrites, deprecations, merges), or "None". Collect Approve / Modify / Skip per
  item.
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None"
  (candidates likely include the first-use assessment of the
  `generative-artefact-pipeline-verification.md` overlay composed onto `evaluator/prompt.md`). Collect
  Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (code remediation). `APPROVE` →
  skip review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and
  template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the review-fix
+ documentation steps) can route from it. Phase 3 has no live-site reproduction work, so the
closure-phase live-regression sidebar in the base template does not apply.
