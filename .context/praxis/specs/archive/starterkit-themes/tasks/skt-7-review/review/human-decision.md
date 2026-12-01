# Human Decision — skt-7-review: Phase 7 (demo-content importer)

The orchestrator runs this step in the main conversation thread (not a subagent) — it requires live
dialogue with the human. Follow `.context/praxis/templates/review/human-decision.md` exactly: present
the three sequential decision gates and collect a verdict for each before routing.

Read the review report at `.context/praxis/specs/starterkit-themes/reviews/phase-7-review.md` and
populate each gate from it:

- **Decision 1 — Code Findings**: list the report's Section 1 findings grouped by severity
  (Critical / High / Medium / Low). Surface the Importer Correctness appendix table alongside the
  findings so the human sees the whole picture (per-token-class remap correctness, marker/provenance,
  removal, both-themes render; plus the security + idempotency audit block) when deciding. Collect
  `APPROVE` | `REQUEST_CHANGES` (optionally scoped to specific finding IDs) | `BLOCK`. Note: "fix all"
  means every severity including Low (`review-fix-all-scope`).
- **Decision 2 — Lessons**: list the report's Section 2 recommendations (new lessons, weight
  adjustments, summary rewrites, deprecations, merges), or "None". Collect Approve / Modify / Skip per
  item. (Plausible Section 2 candidates this phase: a lesson on the token→ID-remap-must-recurse shape as
  a concrete new application of `section-callsites-must-mirror-reconciliations-recursive-descent`, or the
  "mirror the canonical write, do not call the $_POST-coupled saver" pattern — weigh on merits if
  raised.)
- **Decision 3 — Template Catalogue**: list the report's Section 3 recommendations, or "None". Collect
  Approve / Modify / Skip per item.

Routing after all three decisions:
- Decision 1 `REQUEST_CHANGES` or `BLOCK` → the review-fix step runs (importer remediation). `APPROVE`
  → skip review-fix, go straight to documentation.
- Decision 2 / Decision 3 Approve or Modify entries → review-fix applies the lesson-index and
  template-catalogue edits inline (these happen even on an `APPROVE` code verdict).
- `BLOCK` → the documentation step marks the most relevant task `status: failed`.

Frame Decision 1 around the phase's sharpest risks: a **non-recursive remap** (a flat top-level walker
that silently drops tokens nested inside block-12's `embeddedCta` — the weight-5 correctness miss); a
**missing capability/nonce guard** on the import or remove handler (a state-changing/destructive admin
action reachable without authorization); and an **unscoped or auto-firing remove** (a delete that could
reach unmarked content, or fires on theme switch). A residual `@@…` token in the seeded `_sek_data`, a
missing `wp_slash`, or a re-import that duplicates entities are the next tier. Phase 7's browser work was
`agent-browser` on the free site (a live seed/render/remove round-trip, not a named-live-post
reproduction with DO-NOT-REVERT markers), so the closure-phase live-regression sidebar in the base
template does not apply.

Write the human's three verdicts to the human-decision handoff so the orchestrator (and the review-fix +
documentation steps) can route from it.
