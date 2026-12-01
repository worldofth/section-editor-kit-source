# Human Decision — ms-5-review (Phase 5: Legal / policy layer)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 5 review report at `.context/praxis/specs/marketing-site/reviews/phase-5-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 5.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the Phase-5 appendix verdict (Legal-Layer Content & Conformance Audit) since it gates the phase's acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (legal-layer content & conformance) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on the appendix (a red or dishonestly-green gate, a banned term in prose, a missing legal acceptance section, an MIT/GPL conflation, a missing footer identity/legal link, a hardcoded external URL, or a silent out-of-scope edit) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the legal layer is a launch-gating criterion and the voice gate guards the later copy-touching phases (6 kit READMEs, 7 OG/meta).

**Human legal review of the license + no-warranty clauses.** ms-5-1 flagged the starter-kit MIT download license and the no-warranty / limitation-of-liability clauses as pending human legal review (research §4 caveat; neither the generator nor the reviewer certified their legal adequacy). This is the gate where you can act on that flag: read `src/pages/terms.astro`'s license + no-warranty wording now and either accept it as adequate, or raise a REQUEST_CHANGES item with the specific wording you want changed. Treat this as a real review point, not a rubber stamp — it is the one legal-correctness checkpoint in the pipeline.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which clause wording>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". (A likely candidate: `enumerate-then-reconcile-for-completeness-contracts` was load-bearing again as the banned-term sweep over fresh legal prose; if the reviewer recommends a weight adjustment or a sharpening based on how the Phase-5 application went, surface it.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (A likely candidate: the content-authoring shape — empty `context[]` + brand/research runtime-read list + a per-page content checklist as the documented deliverable + enumerate-then-reconcile banned-word sweep — has now recurred across ms-4-1 and ms-5-1 and will recur again in the Phase-6 kit READMEs (ms-6-2), so the reviewer may propose promoting it to a named `generator/` content-authoring variant. Surface it if raised.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
