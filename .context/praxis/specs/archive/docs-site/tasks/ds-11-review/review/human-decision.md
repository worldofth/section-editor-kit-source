# Human Decision — ds-11-review: Phase 11

This step pauses the pipeline for human review. It **adapts
`.context/praxis/templates/review/human-decision.md`** — follow that template's
three-sequential-decision-gate structure verbatim. The orchestrator runs this step in the main
conversation thread (not a subagent), presents the Phase-11 review report's findings, and walks
the human through all three gates before proceeding.

Present the review report's content, then collect all three decisions.

## Decision 1: Code / content findings

Present the Section 1 findings grouped by severity (Critical / High / Medium / Low, or "None"
per bucket). Phase 11 is a docs-only phase, so findings land on docs MDX prose
(`handles-and-blade.mdx`, `mass-migration.mdx`), the screenshot manifest, and the captured PNGs
— group them so the human can see which surface each touches. Then collect the verdict:

- **APPROVE** — no findings need fixing now; skip review-fix, continue to documentation.
- **REQUEST_CHANGES** — issues to fix now; proceed to review-fix (then documentation). "Fix all"
  means every severity including Low, unless the human explicitly scopes.
- **BLOCK** — critical issues; the most relevant task is marked `failed`; documentation records
  the blocked state.

Response format: `APPROVE` / `REQUEST_CHANGES: <scope>` / `BLOCK: <what must resolve>`.

## Decision 2: Lessons

Present the Section 2 lesson recommendations (new lessons, sharpening, weight changes,
deprecations — or "None"). For each, collect Approve / Modify / Skip (`L1: Approve`,
`L2: Modify — …`, `L3: Skip`). If none: "No lesson recommendations — proceeding."

## Decision 3: Template catalogue

Present the Section 3 template-catalogue recommendations (additions, modifications, selection-guidance
updates — or "None"). For each, collect Approve / Modify / Skip (`T1: Approve`, …). If none:
"No template recommendations — proceeding."

## After all three decisions

Write the human-decision handoff (`handoffs/human-decision-result.md`) recording all three
verdicts, then route per the base template: REQUEST_CHANGES/BLOCK on Decision 1 (or any
Approve/Modify on Decisions 2/3) → review-fix; APPROVE with no lesson/template changes →
straight to documentation. All three decisions feed the single review-fix step; "fix all" in
any gate means every item in that category.

(The full-spec closure-phase live-regression sidebar in the base template does NOT apply — this
is a single-phase review, not the full-spec closure. The full-spec review is `ds-review-full`,
in Phase 999, which follows once all phase reviews including this one are satisfied.)
