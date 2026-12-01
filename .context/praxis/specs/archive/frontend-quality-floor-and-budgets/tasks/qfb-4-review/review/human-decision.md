# Human Decision — Phase 4: Motion-measurement pass

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation thread** (not a subagent), presenting the Phase 4 review report's findings across three sequential decision gates. It adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact. Complete all three before the orchestrator routes.

Read the review report at `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-4-review.md` and populate each gate from its three sections. Phase 4 is a routine phase review (not a spec-designated reality-test trigger), so there are no reality-test / parity appendices — but the report DOES carry one discipline-gated appendix, `Appendix A — Behavioural-Evidence Reconciliation` (the Layer-3 reconciliation of qfb-4-2's behavioural validation). Surface Appendix A's verdict alongside Decision 1 when presenting the code findings.

---

## Decision 1: Code Findings

Present the report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Alongside, summarise **Appendix A — Behavioural-Evidence Reconciliation** (the A.1–A.5 verdicts for qfb-4-2: quote-source verbatim, the outside-the-envelope non-empty-inventory proof, no-auto-dispatch/waits-for-human, recording-vs-execution drift, cross-layer parity) so the human has the Layer-3 reconciliation context before deciding. An Appendix-A finding routes to this decision.

### Options

- **APPROVE** — no code issues need fixing; the pipeline continues past review-fix to documentation, which records the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline continues to the review-fix step, then documentation. "Fix all" means every severity including Low, unless the human explicitly scopes which severities to address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked `status: failed`; documentation still runs to record the blocked state.

For Phase 4 specifically, weigh as at least High: a **determinism-envelope escape that does not work** (a motion pass whose manifest is silently empty because `determinism.css` zeroed the motion — the measurement is a no-op), a **motion pass wired inside the envelope or conflated with the byte-identical screenshot gate** (same effect, at the route seam), a **non-deterministic manifest** (defeats the deterministic-manifest acceptance criterion), a **subprocess-discipline break** (`exec`/`execSync`/`shell:true` or a string-concatenated `agent-browser` call), a **heuristic-port threshold that systematically miss- or over-fires**, a **motion pass authored as an automatic gate** rather than a sharpening input (it removes taste from the loop), or a **cap evaluation that reads the qualitative `### motion` axis block as if it held caps, hardcodes a frozen cap set, or emits a `restrained/considered/maxed` level verdict** (the caps come from the committed numeric motion ladder read live from the contract; the level judgment is the human's read at the gate).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1, H2, and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Note especially any recommendation about `subprocess-injection-via-args-array` (this phase is its second application in the spec, after qfb-2-1 — a clean second application may warrant a weight note) or `conversational-skill-validation-discipline`.

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations (pattern additions, modifications, selection-guidance updates), or "None". Note especially any recommendation about the **markdown-only + behavioural-browser-road-test evaluator shape** (qfb-4-2, the third occurrence after fr-6-1 and qfb-2-2 — a candidate to codify) and any recommendation to add a motion-pass / determinism-envelope-escape pattern to the generator catalogue.

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` triggers the review-fix step for code; Decision 2 and Decision 3 `Approve`/`Modify` entries are applied inline by review-fix (lesson-index and template-catalogue edits). All three feed a single review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation consume them; the orchestrator passes the resulting `task_status_intent` to the documentation step (APPROVE → passed; REQUEST_CHANGES after successful fix → passed; BLOCK or unresolved → failed).
