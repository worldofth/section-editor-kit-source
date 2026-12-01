# Human Decision: Phase 1 Review — Doc-link substrate (ipd-1-review)

This step pauses the pipeline for human review of the Phase 1 (`ipd-1-1`) doc-link substrate. The orchestrator runs it in the main conversation thread (not a subagent) and presents the review report findings across three sequential decision gates. Adapt `.context/praxis/templates/review/human-decision.md`; keep all three gates intact. Complete all three before proceeding.

Read the review report at `.context/praxis/specs/in-plugin-docs/reviews/phase-1-review.md` and populate the placeholders below from it before presenting.

---

## Decision 1: Code Findings

Present Section 1 findings grouped by severity, then take a verdict.

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Watch specifically for the load-bearing Phase 1 findings: version-bump lockstep (both constants at `1.1.0`), the duplicate `version_compare` left un-consolidated, slug ground-truth against `astro.config.mjs`, no hardcoded docs URLs, and the `fieldTypeAnchor` disposition (Appendix A).

**Options:**
- **APPROVE** — no code issues need fixing; continue past review-fix to documentation.
- **REQUEST_CHANGES** — issues need fixing now; continue to review-fix. "Fix all" means every severity including Low.
- **BLOCK** — critical issues; mark `ipd-1-1` (or the most relevant task) `status: failed`; documentation still records the blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present Section 2 lesson recommendations, or "None".

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**. If none, respond `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3 template catalogue recommendations, or "None".

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**. If none, respond `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in this step's handoff so the routing is explicit. The orchestrator routes:
- Decision 1 REQUEST_CHANGES / BLOCK → review-fix step for code remediation.
- Decision 2 / Decision 3 Approve/Modify entries → review-fix applies the lesson-index / template-catalogue edits inline.
- Decision 1 APPROVE with no lesson/template changes → skip review-fix, go straight to documentation.

Note for the review-fix step: this handoff carries the settled scope. The review-fix template was written to scope with the human itself; here the scoping is already decided, so review-fix should honour this handoff's recorded decisions rather than re-asking.

(The full-spec / closure-phase live-regression sidebar in the base template does not apply — Phase 1 has no live-site reproduction work with DO-NOT-REVERT markers.)
