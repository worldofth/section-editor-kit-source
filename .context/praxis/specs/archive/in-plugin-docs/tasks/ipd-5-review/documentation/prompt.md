# Documentation: Phase 5 Review — Help & Resources hub (ipd-5-review)

You are the documentation step of the `ipd-5-review` review task in the `in-plugin-docs` spec. Follow `.context/praxis/templates/documentation/review.md` — the review-task variant (its context fields `review_handoff` / `human_decision_handoff` / `review_fix_handoff` / `task_status_intent` match this pipeline; do NOT use standard.md or deviation.md). You record the review outcome; you do not modify source, run tests, revisit findings, or run git commands (the orchestrator commits after you return).

Spec path: `.context/praxis/specs/in-plugin-docs`. Task id: `ipd-5-review`. Review type: `phase-review`. Phase number: `5`.

## What to do

1. **Read the prior handoffs** — the review handoff (verdict, finding counts by severity, lesson/template recommendations, and Appendix A's acceptance-closure MET/UNMET results), the human-decision handoff (which findings/lessons/templates the human approved, modified, or skipped), and the review-fix handoff if it ran (what was actually applied, validation results, any follow-ons). Do not lossily paraphrase — capture the concrete decisions and outcomes.

2. **Write the progress session** `.md` to `.context/praxis/specs/in-plugin-docs/progress/session-{NNN}.md` (next number = `last_session + 1`, zero-padded). Include the required review-session sections: Summary (verdict + whether remediation ran + whether Phase 5 is now clean), Review findings (by severity, each marked fixed/deferred/skipped with why), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation. Note explicitly whether Appendix A's acceptance-closure items (the `DocsLinks` slug re-verification against `astro.config.mjs`; the `sek-help-resources` submenu registering under `sek-config` with `manage_options`; the hub rendering grouped link-outs + the editor-tips list; links resolving; the shared-tips factoring with the MetaBox editor-tips tab unregressed; voice-ban closure across the mixed registers in the `section-editor-kit` domain; zero hardcoded URLs in free source beyond the one `SEK_DOCS_BASE_URL` definition; `dist/` unchanged) all landed MET — these are the spec's content-phase review triggers and their closure belongs in the session record. Record that this is the last per-phase review and the slug-re-verification trigger is now exercised across every consuming surface in the spec. Flowing prose per `.frameworks/praxis/references/communication-style.md`.

3. **Update the progress index** (`progress/index.yaml`): increment `total_sessions`, update `last_session`, append the entry with `task_id: ipd-5-review`, `type: review` (clean APPROVE) or `type: review-fix` (if review-fix ran), and `lessons_applied`. Write the `.md` first, then edit the index.

4. **Update the task index** (`tasks/index.yaml`): set `ipd-5-review` `status` from `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings — increment `failure_count`, set `last_failure_reason` on failure). Append any lessons the review-fix cited to the task's `lessons` field. Update top-level `current_phase` — a passing phase-5 review is where `current_phase` advances to 5; recompute `next_task` per the priority order. With Phase 5 passed, all five per-phase reviews are done, so the next pending task is the full-spec review `ipd-review-full` (its dependencies `ipd-1-review`..`ipd-5-review` are now satisfied). Set `next_task: ipd-review-full`, or `null` if none remain.

5. **Open coordination-note sweep.** The review step should have swept `rg -n 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions and task handoffs and dispositioned each. If any note was documented as resolved this wave, confirm its source token was flipped `(open)` → `(closed: phase-5-review)` in place. If ipd-5-1 deferred any out-of-scope finding, confirm it survives as an open token for the full-spec review.

6. **Diagrams**: skip unless review-fix touched architectural code with an associated diagram. The hub has no diagram; there is nothing to evaluate. (The plan's optional `architecture/doc-link-substrate.md` flowchart was never created; do not create it now.)

7. **Commit message**: `[ipd-5-review]: chore - Mark Phase 5 review {passed|failed}, record session-NNN` (flowing-prose body per the review-documentation template). Use your actual model name in the `Co-Authored-By:` line. In most flows the review-fix (if any) already committed its code changes, so your commit covers only the review report, session, index updates, and handoffs — do not re-commit code already in history.

8. **Process reflection**: write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes.

## Output

Return the documentation result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, including the session path, final task status, top-level index fields updated, the commit message, any follow-on tasks, and whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation).
