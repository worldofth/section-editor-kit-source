# Human Decision — qfb-6-review (Phase 6)

This step pauses the pipeline for human review. It runs in the **main conversation thread**, not a subagent — the orchestrator reads `handoffs/review-result.md` (the Phase 6 review report), presents the findings across three sequential decision points, and records the human's responses. This prompt **adapts** `.context/praxis/templates/review/human-decision.md` — follow its three-gate structure and response formats verbatim; the notes below are the Phase-6 bindings.

Complete all three decisions before the orchestrator routes.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity (Critical / High / Medium / Low), and — because qfb-6-1 is a behavioural-validation task AND Phase 6 carries an explicit review trigger — surface **both** appendix verdicts alongside them: `Appendix A — Behavioural-Evidence Reconciliation` and `Appendix B — Frontend→Brand Authority-Boundary Reconfirmation` (as qfb-4-review did with its two appendices). Call out the Phase-6 load-bearing checks explicitly so the human can weigh them: the frontend-proposes / brand-authors boundary (the route writes only a proposal artifact, never a brand artefact and never the generated design-contract), the design-contract-as-pivot, the reconcile-don't-delete upgrade of the two deferred anchors (no internal contradiction, three sanctioned writes in the enumeration), and the soft-not-a-fifth-gate framing.

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity — high, medium, and low.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (or "None"). This phase exercised `conversational-skill-validation-discipline` in its main-thread (no-dispatch) shape and closes the spec's cross-framework (frontend→brand) authority-boundary concern — the review may recommend a summary sharpening (e.g. a note that the discipline's subagent-dispatch sharpening does NOT apply to a no-dispatch conversational edit) or a new lesson candidate on the frontend→brand propose-never-author contract. For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (or "None"). A likely candidate: the `brand-proposal.md` shape template + the subject-scoped proposal home are a new frontend-framework artefact class (a cross-framework proposal contract) — the review may recommend codifying it (a template-catalogue entry for the frontend→brand proposal shape, or a note on the reciprocal template↔SKILL mirror discipline). For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` → review-fix (code remediation); `APPROVE` → straight to documentation. Decision 2/3 `Approve`/`Modify` entries → review-fix applies the lesson-index and template-catalogue edits inline (these happen even on the APPROVE code path). All three decisions feed a single review-fix step; "fix all" in any decision means every item in that category. On `BLOCK`, the documentation step marks the most relevant task `failed` and records the blocked state.
