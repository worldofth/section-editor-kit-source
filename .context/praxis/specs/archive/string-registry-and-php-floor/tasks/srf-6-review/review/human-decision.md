# Human Decision: srf-6-review — Phase 6 (harden + verify)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 6 review report (`handoffs/review-result.md`, i.e. `reviews/phase-6-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the `## Phase 6-Specific Analyses` appendix — the check-pot Behavioural Verification Table (does the guard pass clean, fail on a drift probe, regenerate to temp without touching the committed `.pot`, and share `make-pot`'s recipe?), the Both-Suite Gate Confirmation (the `test` target runs both suites unconditionally by default), and the Final `.pot` Net-Zero Result (the whole Phases 3–5 reshape changed no extracted literal vs the Phase 2 baseline) — so the human sees the guard-integrity and closing-certification outcomes alongside the code findings. As the last implementation phase before the full-spec review, surface whether the reviewer judged the drift guard trustworthy (it passes clean, fails on drift, and cannot corrupt the baseline it protects).

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when `check-pot` passes on the clean tree and fails on a drift probe, it regenerates to a temp path (committed `.pot` byte-unchanged), it shares `make-pot`'s exact recipe, the both-suite gate confirmation is accurate (no opt-in gate, no pro `phpunit.xml` added), the diff is scope-contained, the final `.pot` net-zero holds across both domains, and the open i18n-polish coordination note was re-carried (not resolved).
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; the offending task is marked `status: failed` and documentation records the blocked state. For this phase a genuine block would be something like a `check-pot` that false-passes (stays green when a literal drifts — it does not guard), a `check-pot` that regenerates into the committed `languages/*.pot` in place (corrupting the baseline it exists to protect), a `check-pot` whose invocation diverges from `make-pot`'s so it false-fails on a clean tree, a false "both suites already run" claim over a real premium-suite opt-in gate, or a final `.pot` whose msgid set no longer matches the Phase 2 baseline (an accidental literal mangle/drop somewhere across the reshape that this closing check just caught).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix H1, M2"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 6 prescribed lessons on srf-6-1: `schema-generation-invariant` and `premium-suite-default-test`. The review's `### Prescribed vs Applied Analysis` should confirm each was applied — `schema-generation-invariant` in the freshness-check-runs-the-same-generator direction (check-pot shares make-pot's recipe; no hand-edited `.pot`), and `premium-suite-default-test` in the confirmation direction (the both-suite gate was verified accurate, not silently trusted). If the review recommends a new lesson or an amendment — e.g. a "freshness-check-must-share-the-generator-recipe" note distinct from the artefact-generation framing, or a weight change — present it here. For each recommendation reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

srf-6-1 reused the srf-2-2 shape (general.md Mode-B generator + an evaluator with a first-class artefact/behavioural-verification phase) with the middle phase retargeted from artefact-generation to guard-behaviour. If the review judges this "freshness-guard task" shape (regenerate-to-temp + fail-on-drift + shared-recipe verification) is a reusably distinct pattern worth codifying — either as a `generator/` catalogue note or as an evaluator sub-variant — present that here. For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the offending task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
