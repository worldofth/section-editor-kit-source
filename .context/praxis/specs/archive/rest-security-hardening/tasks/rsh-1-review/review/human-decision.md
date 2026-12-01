# Human Decision — rsh-1-review: Phase 1 (Authorization hardening)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-1-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Authorization Surface Audit** appendix verdict (the seven-route capability matrix): confirm the report shows exactly three writes raised, four reads/clipboard/render-content untouched, and every half tested — this is the phase's load-bearing acceptance check, so call out any row the reviewer could not confirm.

### Options

- **APPROVE** — no code issues need fixing; proceed to documentation and record the clean pass.
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human explicitly scopes which to address.
- **BLOCK** — critical issue (e.g. a read route was raised, breaking the app at Author/Editor level); the most relevant task is marked `status: failed` and human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
