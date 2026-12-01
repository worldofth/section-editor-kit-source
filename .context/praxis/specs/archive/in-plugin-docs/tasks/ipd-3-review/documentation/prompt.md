# Documentation: Phase 3 Review — Editor MetaBox help tab (ipd-3-review)

You are the documentation step of the `ipd-3-review` review task in the `in-plugin-docs` spec. Follow `.context/praxis/templates/documentation/review.md` — the review-task variant (its context fields `review_handoff` / `human_decision_handoff` / `review_fix_handoff` / `task_status_intent` match this pipeline; do NOT use standard.md or deviation.md). You record the review outcome; you do not modify source, run tests, revisit findings, or run git commands (the orchestrator commits after you return).

Spec path: `.context/praxis/specs/in-plugin-docs`. Task id: `ipd-3-review`. Review type: `phase-review`. Phase number: `3`.

## What to do

1. **Read the prior handoffs** — the review handoff (verdict, finding counts by severity, lesson/template recommendations, and Appendix A's acceptance-closure MET/UNMET results), the human-decision handoff (which findings/lessons/templates the human approved, modified, or skipped), and the review-fix handoff if it ran (what was actually applied, validation results, any follow-ons). Do not lossily paraphrase — capture the concrete decisions and outcomes.

2. **Write the progress session** `.md` to `.context/praxis/specs/in-plugin-docs/progress/session-{NNN}.md` (next number = `last_session + 1`, zero-padded). Include the required review-session sections: Summary (verdict + whether remediation ran + whether Phase 3 is now clean), Review findings (by severity, each marked fixed/deferred/skipped with why), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation. Note explicitly whether Appendix A's acceptance-closure items (the `editing/*` slug re-verification against `astro.config.mjs`; tips tab present-on-configured / absent-on-non-configured / absent-on-non-post-base — recording that the absent-on-non-configured case is proven in PHPUnit because it is unreachable live; tips-tab links resolve; voice-ban closure in the editor register; correct per-plugin text domain; no hardcoded URLs; `dist/` unchanged) all landed MET — these are the spec's content-phase review triggers and their closure belongs in the session record. Flowing prose per `.frameworks/praxis/references/communication-style.md`.

3. **Update the progress index** (`progress/index.yaml`): increment `total_sessions`, update `last_session`, append the entry with `task_id: ipd-3-review`, `type: review` (clean APPROVE) or `type: review-fix` (if review-fix ran), and `lessons_applied`. Write the `.md` first, then edit the index.

4. **Update the task index** (`tasks/index.yaml`): set `ipd-3-review` `status` from `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings — increment `failure_count`, set `last_failure_reason` on failure). Append any lessons the review-fix cited to the task's `lessons` field. Update top-level `current_phase` — a passing phase-3 review is where `current_phase` advances; recompute `next_task` per the priority order. With Phase 3 passed, the next pending task is `ipd-4-1` (its dependency `ipd-1-1` is satisfied). Set `next_task` accordingly, or `null` if none remain.

5. **Open coordination-note sweep.** The review step should have swept `rg -n 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions and task handoffs and dispositioned each. If any note was documented as resolved this wave, confirm its source token was flipped `(open)` → `(closed: phase-3-review)` in place. If ipd-3-1 deferred any out-of-scope finding, confirm it survives as an open token for a later phase or the full-spec review.

6. **Diagrams**: skip unless review-fix touched architectural code with an associated diagram. The tips Help tab has no diagram; there is nothing to evaluate.

7. **Commit message**: `[ipd-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN` (flowing-prose body per the review-documentation template). Use your actual model name in the `Co-Authored-By:` line. In most flows the review-fix (if any) already committed its code changes, so your commit covers only the review report, session, index updates, and handoffs — do not re-commit code already in history.

8. **Process reflection**: write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes.

## Output

Return the documentation result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, including the session path, final task status, top-level index fields updated, the commit message, any follow-on tasks, and whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation).
