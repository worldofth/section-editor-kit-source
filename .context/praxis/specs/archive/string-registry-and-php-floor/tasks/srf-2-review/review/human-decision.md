# Human Decision: srf-2-review — Phase 2 (i18n safety-net + getter scaffolding)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 2 review report (`handoffs/review-result.md`, i.e. `reviews/phase-2-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the `## Phase 2-Specific Analyses` appendix's `.pot` Baseline Verification result (msgid counts, plural pairs, idempotence) so the human sees the artefact-verification outcome alongside the code findings.

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when the ArrayRegistry getter is correct (loud-on-missing, no memoization), the `.pot` baselines are sound (correct counts, plural pairs, idempotent), and the naming doc is complete with authentic examples.
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; the most relevant task is marked `status: failed` and documentation records the blocked state. For this phase a genuine block would be something like a silent-empty getter path (defeats the whole strict-getter design), a `.pot` that cannot regenerate byte-identically (breaks the reshape diff guard), or `_n()` plurals absent from the baseline (the extraction path is broken before any reshape starts).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix H1, M2"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 2 prescribed one lesson: `schema-generation-invariant` on srf-2-2 (the `.pot` is a generated-not-hand-edited artefact). The review's `### Prescribed vs Applied Analysis` should confirm it was applied; if the review recommends a new lesson or an amendment (e.g. an i18n-baseline-specific discipline worth codifying), present it here. For each recommendation reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

Candidate here: srf-2-2's evaluator inserted a first-class generated-artefact structural-verification phase, and srf-2-3 used the markdown-only variant with a documented Phase Po skip — if the review judges either worth codifying as a catalogue pattern, present it. For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
