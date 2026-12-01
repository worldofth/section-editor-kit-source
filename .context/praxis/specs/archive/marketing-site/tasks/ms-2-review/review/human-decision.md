# Human Decision — ms-2-review (Phase 2: Component lift + hardening)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 2 review report at `.context/praxis/specs/marketing-site/reviews/phase-2-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 2.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the two Phase-2 appendix verdicts (Accessibility & Hardening Audit; Motion & Asset Audit) since those gate the phase's hardening + self-containment acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (accessibility & hardening) verdict** — [MET / UNMET]
- **Appendix B (motion & asset) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on either appendix (a hardening deliverable that isn't actually accessible, determinism/design-gate residue carried over, an incomplete astro:assets conversion, or a non-self-contained sprite) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — these invariants compound through Phase 3 page assembly and the Phase 8 extraction gate.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None".

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (A likely candidate: the "browser road-test against the Astro preview server" evaluator adaptation re-derived across ms-2-3/2-4/2-5 may warrant a named variant — surface it if the reviewer raised it.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
