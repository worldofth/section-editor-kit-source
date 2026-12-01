# Human Decision — ms-4-review (Phase 4: Copy conformance + editorial)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 4 review report at `.context/praxis/specs/marketing-site/reviews/phase-4-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 4.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the Phase-4 appendix verdict (Copy-Conformance & Editorial Audit) since it gates the phase's acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (copy-conformance & editorial) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on the appendix (a red or dishonestly-green gate, a banned term in prose, a data-loss-led hero, a single-funnel CTA, surviving manufactured social proof, or a silent out-of-scope structural/href/flag edit) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the brand-conformant copy is a launch-gating criterion and the voice gate guards the later copy-touching phases (5 legal, 6 kit READMEs, 7 OG/meta).

This phase carries genuine editorial judgment (the lead-message reshaping may have been structural). If you disagree with an editorial call the generator made — even one the reviewer passed — raise it here as a REQUEST_CHANGES item; this is the meaningful review gate for the brand voice, not a rubber stamp.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". (A likely candidate: `enumerate-then-reconcile-for-completeness-contracts` was load-bearing here as the full-site banned-term sweep; if the reviewer recommends a weight adjustment or a sharpening based on how the Phase-4 application went, surface it.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (A likely candidate: the content-authoring editorial-pass shape — empty `context[]` + brand-system runtime-read list + per-page editorial checklist as the documented deliverable + enumerate-then-reconcile banned-word sweep — recurs in the Phase-5 legal pages and the Phase-6 kit READMEs, so the reviewer may propose promoting it to a named `generator/` content-authoring variant. Surface it if raised.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
