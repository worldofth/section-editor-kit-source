# Human Decision — rsh-3-review: Phase 3 (Input bounding & resource limits)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-3-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 3-Specific Analyses** verdicts prominently — this is the phase's acceptance evidence:

- **Input-Bounding Coverage Matrix**: confirm all six bounds are present AND pinned by a test — `resolve` `ids[]` cap (rejects over-cap with 400, not truncation), `value_override` validate, clipboard `LIMIT`, global-sections `LIMIT`, `migrations/preview` pagination, `apply-all` pagination. Call out any bound with no pinning test, an un-parameterised LIMIT, or a truncate-instead-of-reject cap.
- **A5-Tension Outcome Note**: confirm which of Outcome A/B/C rsh-3-2 selected, that it was backed by **live grep evidence** of the React caller shape (not an assumption), that the fix shape matches the outcome, that A5 held (zero `.ts`/`.tsx`) or Outcome C was escalated, and that the dual-recording convention was honoured (`## Outcome decision` heading + `deviations[0]` flags). A silent React edit, or an outcome recorded in only one place, is a reason to withhold APPROVE.
- Note the **pagination correctness** verdict (no skip / no double-process via a deterministic order; `apply-all` still writes each post correctly) and the **mysql-temporary-table-reopen** non-regression verdict.

### Options

- **APPROVE** — no code issues need fixing; proceed to documentation and record the clean pass. Phase 3 is a phase boundary — approving advances the spec to Phase 4.
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address.
- **BLOCK** — a critical issue (e.g. a pagination scheme that skips or double-applies posts on a write path, a silent React change violating A5, or a bound that is absent entirely); the most relevant task is marked `status: failed` and human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Phase 3 is a plausible source of a lesson around input-bounding-vs-throttling or the internal-chunk-preserves-wire-contract pattern (Outcome B), so weigh any proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass and advances the phase. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
