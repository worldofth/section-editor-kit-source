# Human Decision — ds-4-review: Phase 4 (screenshot manifest + capture)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires live
dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md` exactly: present the
three sequential decision gates and collect a verdict for each before routing.

Read the review report at `.context/praxis/specs/docs-site/reviews/phase-4-review.md` and populate each
gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity (Critical /
  High / Medium / Low). Include the Appendix A (Capture-Reproducibility Verification) results as context
  for Decision 1, since a failed manifest-completeness / two-way-reconciliation / determinism-evidence /
  deferred-shot-disposition check is a code finding. Collect `APPROVE` | `REQUEST_CHANGES` (optionally
  scoped to specific finding IDs) | `BLOCK`. Note: "fix all" means every severity including Low.
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight adjustments,
  summary rewrites, deprecations, merges), or "None". Collect Approve / Modify / Skip per item.
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None" (candidate
  likely includes the first-use assessment of `evaluator/prompt-markdown-with-browser-roadtest.md` adapted
  to a PNG-asset capture deliverable). Collect Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (remediation). `APPROVE` → skip
  review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and
  template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Note a Phase-4-specific remediation constraint for Decision 1: a capture finding (a missing/blank shot, a
wrong-recipe shot) is fixed by RE-CAPTURING via agent-browser, which is a main-thread agent-browser job —
not something a dispatched sub-agent can do reliably (auto-deny). If review-fix would need a re-capture,
flag that the re-capture runs in the main thread and honours fixture isolation. Deferred-and-logged shots
that the review accepted as a ds-9-1 top-up carry-forward are NOT findings — do not scope them into
review-fix.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the review-fix +
documentation steps) can route from it. Phase 4 has no live getting-started reproduction work (that is
ds-5-1), so the closure-phase live-regression sidebar in the base template does not apply.
