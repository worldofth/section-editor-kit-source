# Human Decision — skt-6.5-review: Phase 6.5 (teaching-voice header comments)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires live
dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md` exactly: present
the three sequential decision gates and collect a verdict for each before routing.

Read the review report at `.context/praxis/specs/starterkit-themes/reviews/phase-6.5-review.md` and
populate each gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity
  (Critical / High / Medium / Low). Surface the Teaching-Voice + Accuracy + Parity appendix table
  alongside the findings so the human sees the whole picture (per-section teaching-voice cleanliness,
  A6 accuracy preservation, Blade/classic parity, load-bearing-note preservation) when deciding.
  Collect `APPROVE` | `REQUEST_CHANGES` (optionally scoped to specific finding IDs) | `BLOCK`. Note:
  "fix all" means every severity including Low (`review-fix-all-scope`).
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight
  adjustments, summary rewrites, deprecations, merges), or "None". Collect Approve / Modify / Skip per
  item. (A plausible Section 2 candidate this phase: a lesson on end-user vs build voice in
  teaching-artefact comments — weigh it on its merits if the report raises it.)
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None". Collect
  Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (comment remediation). `APPROVE`
  → skip review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and
  template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Frame Decision 1 around the phase's two sharpest risks: an **accuracy regression** (a rewrite that cut
or corrupted a field/shape/threading fact — worse than a cosmetic voice miss, because it regresses A6)
and a **cut load-bearing note** (a teaching fact removed along with the voice). A residual-narration
survivor is the phase's core-contract miss; a Blade/classic parity divergence is a
`cross-source-schema-parity` miss. Phase 6.5's browser work was `agent-browser` render-regression
guarding on the free site (not a named-live-post reproduction with DO-NOT-REVERT markers), so the
closure-phase live-regression sidebar in the base template does not apply.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the review-fix
+ documentation steps) can route from it.
