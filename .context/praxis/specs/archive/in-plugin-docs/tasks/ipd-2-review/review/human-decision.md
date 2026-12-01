# Human Decision: Phase 2 Review — Free admin help tabs + inline links (ipd-2-review)

This step pauses the pipeline for human review of Phase 2 (`ipd-2-1` + `ipd-2-2`): the four free-plugin Help tabs and the two inline `Learn more` links. The orchestrator runs it in the main conversation thread (not a subagent) and presents the review report findings across three sequential decision gates. Adapt `.context/praxis/templates/review/human-decision.md`; keep all three gates intact. Complete all three before proceeding.

Read the review report at `.context/praxis/specs/in-plugin-docs/reviews/phase-2-review.md` and populate the placeholders below from it before presenting.

---

## Decision 1: Code Findings

Present Section 1 findings grouped by severity, then take a verdict.

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Watch specifically for the load-bearing Phase 2 findings: paired positive/negative screen-gate assertions for all four Help tabs, the four `load-{suffix}` attach points resolving in-browser, every docs link routing through `sek_docs_url()` (no hardcoded URLs), inline-link by-parts escaping, voice-ban closure over new copy (em dash + banned words), and the slug re-verification against `astro.config.mjs` (Appendix A).

**Options:**
- **APPROVE** — no code issues need fixing; continue past review-fix to documentation.
- **REQUEST_CHANGES** — issues need fixing now; continue to review-fix. "Fix all" means every severity including Low.
- **BLOCK** — critical issues; mark the most relevant task (`ipd-2-1` or `ipd-2-2`) `status: failed`; documentation still records the blocked state.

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

(The full-spec / closure-phase live-regression sidebar in the base template does not apply — Phase 2 has no live-site reproduction work with DO-NOT-REVERT markers. The live browser verification here is the evaluator's agent-browser Help-dropdown and inline-link checks, already run per task.)
