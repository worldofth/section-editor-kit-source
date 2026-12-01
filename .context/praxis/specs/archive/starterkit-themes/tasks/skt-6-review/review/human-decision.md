# Human Decision — skt-6-review: Phase 6 (classic PHP starter kit + preview conformance)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires
live dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md`
exactly: present the three sequential decision gates and collect a verdict for each before
routing.

Read the review report at `.context/praxis/specs/starterkit-themes/reviews/phase-6-review.md` and
populate each gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity
  (Critical / High / Medium / Low). Surface the Twelve-Section Cross-Engine Parity +
  Assumption-Closure appendix table alongside the findings so the human sees the whole two-theme
  picture (per-section comment accuracy, `<?= $sekAttr ?>`, cross-source field-access parity vs
  the Sage twin, render parity, and the A1/A2/A3/A4/A5/A6/A8 dispositions) when deciding. Collect
  `APPROVE` | `REQUEST_CHANGES` (optionally scoped to specific finding IDs) | `BLOCK`. Note: "fix
  all" means every severity including Low (`review-fix-all-scope`).
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight
  adjustments, summary rewrites, deprecations, merges), or "None". Collect Approve / Modify /
  Skip per item.
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None".
  Collect Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (deliverable remediation).
  `APPROVE` → skip review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and
  template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Phase 6 was the **live conformance crucible** and is a spec-designated review trigger, so weigh
the A1/A2/A5 live-closure evidence and the twelve-pair cross-engine parity heavily when framing
Decision 1 — a parity gap or an unclosed A1/A2/A3/A5/A6 is more consequential here than a cosmetic
finding. Phase 6's browser work was `agent-browser` conformance + per-section parity checks on the
free site (not a named-live-post reproduction with DO-NOT-REVERT markers), so the closure-phase
live-regression sidebar in the base template does not apply — but if the review flagged that any
in-scope plugin fix warrants a downstream Playwright regression spec, surface that as a carry-
forward for Phase 7 / the full-spec review, not as work to do inside this review.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the
review-fix + documentation steps) can route from it.
