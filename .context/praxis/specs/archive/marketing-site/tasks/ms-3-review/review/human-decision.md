# Human Decision — ms-3-review (Phase 3: Page assembly + routing)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 3 review report at `.context/praxis/specs/marketing-site/reviews/phase-3-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 3.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the two Phase-3 appendix verdicts (Assembled-Page Reality-Test & Hardening; Article-Hide & URL-Threading Audit) since those gate the phase's reality-test and launch-gating acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (assembled-page reality-test & hardening) verdict** — [MET / UNMET]
- **Appendix B (article-hide & URL-threading) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on either appendix (a hardening deliverable that is not actually accessible on the assembled pages, static-subset residue carried over, a multi-edit or scattered article-hide mechanism, or a hardcoded external host outside `config/`) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — these invariants compound through Phase 4 copy, the Phase 6 Download CTA, the Phase 7 sitemap/SEO, and the Phase 8 extraction gate. This is the spec's designated post-Phase-3 reality-test, so weight the Appendix A verdict accordingly.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". (A likely candidate: `spec-assumption-verification` — ms-3-3 had to reconcile the spec's "how-it-works article links" surface against a playground source that has none; if the reviewer recommends promoting this into ms-3-3's (or the phase's) lesson set, surface it here.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (A likely candidate: the "compose a playground design under BaseLayout — shed the static-subset shell, re-point relative imports, convert checkbox-hack to the lightbox trigger contract" page-assembly shape was re-derived across ms-3-1/ms-3-2/ms-3-3 and may warrant a named `generator/` variant — surface it if the reviewer raised it.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
