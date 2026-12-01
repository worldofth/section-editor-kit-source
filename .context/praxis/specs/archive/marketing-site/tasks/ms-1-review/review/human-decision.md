# Human Decision — ms-1-review (Phase 1: Self-contained skeleton)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 1 review report at `.context/praxis/specs/marketing-site/reviews/phase-1-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 1.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the two Phase-1 appendix verdicts (Self-Containment & Token-Internalization Audit; Fonts Self-Hosting Audit) since those gate the phase's acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (self-containment) verdict** — [MET / UNMET]
- **Appendix B (fonts self-hosting) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). Because Phase 1 is the dependency base for the whole build and carries an explicit reality-test review trigger, treat an UNMET on either appendix (self-containment broken, or fonts not actually self-hosting) as REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None".

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None".

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
