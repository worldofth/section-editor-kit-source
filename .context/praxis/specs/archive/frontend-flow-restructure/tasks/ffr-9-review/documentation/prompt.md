# Documentation — ffr-9-review (Phase 9 review)

You are the documentation step for the Phase 9 review task. This adapts `.context/praxis/templates/documentation/review.md` — read that template for the full flow. The review step produced a report, the human-decision step recorded the verdict, and (if REQUEST_CHANGES) the review-fix step applied remediation. Record the outcome.

Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Working directory: `/data/projects/wp-component-editor/`.

You do not modify source, diagrams, or specs. You do not revisit findings. You do not run git commands — the orchestrator commits.

## Context you receive

`review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may be absent on APPROVE), `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK/unresolved), `last_session`, `review_type: phase-review`, `phase_number: 9`, `lessons_applied`.

## What to do

1. **Read prior handoffs** (review, human-decision, review-fix if present). Capture the verdict, finding counts by severity, the Appendix-A (diagram) and Appendix-B (reconciliation/closure) verdicts, human decisions on code/lessons/templates, and any remediation applied — without lossy paraphrase.

2. **Progress session.** Next session = `last_session + 1`. Write `progress/session-{NNN}.md` (review-specific content per review.md): Summary (verdict; whether remediation ran; whether Phase 9 is now clean); Review findings by severity with fixed/deferred/skipped disposition; Human decisions (code/lessons/templates); Remediation applied (if any); Deferrals; Lessons applied; Validation (the mermaid-cli parse result and the reconciliation greps — Phase 9 has no type-check/lint/test/build). `type: review` for a clean APPROVE, `type: review-fix` if review-fix ran.

3. **Progress index.** Write the `.md` first, then Edit `progress/index.yaml` (increment `total_sessions`, update `last_session`, append the entry with `lessons_applied`).

4. **Task status + index fields.** In `tasks/index.yaml`: set ffr-9-review `status` per `task_status_intent`. On pass, this is the phase-boundary crossing — update top-level `current_phase` to 999 (the next phase in `meta.phases`). Recompute `next_task`: ffr-review-full (the full-spec review, phase 999) depends on all nine phase reviews including this one, so on pass `next_task` becomes `ffr-review-full`. Append any lessons the review-fix cited to the ffr-9-review `lessons` field.

5. **Diagrams (Step 5, conditional).** If review-fix touched either flow diagram, evaluate diagram impact per review.md; otherwise skip. The diagrams are the ffr-9-1 deliverable and were parse-verified — no `/mermaid-diagram` re-flag is needed unless review-fix changed them.

6. **Commit message.** Use `[ffr-9-review]: chore - Mark Phase 9 review {passed|failed}, record session-NNN` (first line under 72 chars), flowing-prose body covering the verdict, human decisions, and remediation scope, advancing `current_phase` to 999 and `next_task` to ffr-review-full on pass. Use your actual model name in the `Co-Authored-By:` line.

7. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per the process-reflection template.

Return results in the documentation result handoff format, including the final task status, the top-level index fields updated (`current_phase` 999, `next_task` ffr-review-full), the commit message, any follow-on tasks carried to the full-spec review, and whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation).
