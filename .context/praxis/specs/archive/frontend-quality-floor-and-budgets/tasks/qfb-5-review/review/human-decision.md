# Human Decision — qfb-5-review (Phase 5)

This step pauses the pipeline for human review. It runs in the **main conversation thread**, not a subagent — the orchestrator reads `handoffs/review-result.md` (the Phase 5 review report), presents the findings across three sequential decision points, and records the human's responses. This prompt **adapts** `.context/praxis/templates/review/human-decision.md` — follow its three-gate structure and response formats verbatim; the notes below are the Phase-5 bindings.

Complete all three decisions before the orchestrator routes.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity (Critical / High / Medium / Low), and — because qfb-5-1 is a behavioural-validation task — surface **`Appendix A — Behavioural-Evidence Reconciliation`**'s verdict alongside them (as qfb-4-review did with its behavioural-evidence appendix). Call out the Phase-5 load-bearing checks explicitly so the human can weigh them: the first-level-Task dispatch with no intermediary orchestrator, the boundary reconciliation (carve-out not deletion, no internal contradiction), and the sharpens-never-gates framing (the pre-read surfaces verbatim and never replaces the human commit).

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity — high, medium, and low.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (or "None"). This phase exercised `conversational-skill-validation-discipline` in a new shape (behavioural validation whose subject behaviour is a subagent dispatch, not a main-thread response) and `conversational-vs-autonomous` in its first frontend-framework application — the review may recommend a weight adjustment or a summary sharpening. For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (or "None"). A likely candidate: the `[]`-validation behavioural-validation-of-a-first-level-Task-dispatch shape is neither `prompt-markdown-only.md`'s plain path nor the `[browser]`-road-test path — the review may recommend codifying it (an evaluator- or documentation-level note). For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` → review-fix (code remediation); `APPROVE` → straight to documentation. Decision 2/3 `Approve`/`Modify` entries → review-fix applies the lesson-index and template-catalogue edits inline (these happen even on the APPROVE code path). All three decisions feed a single review-fix step; "fix all" in any decision means every item in that category. On `BLOCK`, the documentation step marks the most relevant task `failed` and records the blocked state.
