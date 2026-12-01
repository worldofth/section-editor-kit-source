# Human Decision — Phase 2: Detector floor integration

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread** (not a subagent), presenting the Phase 2 review report's findings across three sequential
decision gates. It adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate
structure intact. Complete all three before the orchestrator routes.

Read the review report at
`.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-2-review.md` and populate each
gate from its three sections. Also surface Appendix A's borrow-and-flatten reality-test verdict and
the A1/A4 AVL dispositions when presenting Decision 1 — Phase 2 is the spec's contemplative pause, so
the human is weighing not just code correctness but whether the borrow-and-flatten assumption held.

---

## Decision 1: Code Findings

Present the report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Alongside, summarise **Appendix A** (the borrow-and-flatten reality-test PASS/FAIL and the A1/A4 AVL
verdicts) so the human has the reality-test context before deciding.

### Options

- **APPROVE** — no code issues need fixing; the pipeline continues past review-fix to documentation,
  which records the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline continues to the review-fix step, then
  documentation. "Fix all" means every severity including Low, unless the human explicitly scopes
  which severities to address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`; documentation still runs to record the blocked state.

For Phase 2 specifically, weigh as at least High: a detector that could resolve the deps-less engine
(the 2-rule degrade), a wrapper that feeds the raw unflattened DOM (defeats the borrow), a reliance on
the walk-up resolver instead of explicit design-system injection, a subprocess-injection discipline
gap, or a Phase 3 wiring that lets the floor auto-gate rather than sharpen the human's read — these
undermine the mechanism the rest of the spec depends on. A failed borrow-and-flatten reality-test
(Appendix A) is a signal to reconsider scope, not just to patch.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix
H1, H2, and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary
rewrites, deprecations, merges), or "None".

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No lesson
recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations (pattern additions, modifications,
selection-guidance updates), or "None". Note especially any recommendation about the
`node-subprocess-wrapper.md` adaptation (qfb-2-1 was its first use in this spec) or the
behavioural-validation evaluator shape (qfb-2-2).

For each, respond `Approve` / `Modify — <change>` / `Skip`. If there are none, respond: `No template
recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` triggers the review-fix step for code;
Decision 2 and Decision 3 `Approve`/`Modify` entries are applied inline by review-fix (lesson-index
and template-catalogue edits). All three feed a single review-fix step. Record the decisions in the
human-decision handoff so review-fix and documentation consume them; the orchestrator passes the
resulting `task_status_intent` to the documentation step (APPROVE → passed; REQUEST_CHANGES after
successful fix → passed; BLOCK or unresolved → failed).
