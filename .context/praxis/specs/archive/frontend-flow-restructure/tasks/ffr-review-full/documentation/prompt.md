# Documentation — ffr-review-full (Full-Spec Review)

You are the documentation step for the full-spec review task. This adapts `.context/praxis/templates/documentation/review.md` — read that template for the full flow. The review step produced the full-spec review report, the human-decision step recorded the verdict across three gates, and (if REQUEST_CHANGES) the review-fix step applied remediation. Record the outcome.

Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Working directory: `/data/projects/wp-component-editor/`.

You do not modify source, scripts, diagrams, or specs. You do not revisit findings. You do not run git commands — the orchestrator commits. **You do NOT perform the `active.yaml → completed.yaml` migration — that is `ffr-final`'s job.**

## Context you receive

`review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may be absent on APPROVE), `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK/unresolved), `last_session`, `review_type: full-spec-review`, `phase_number: 999`, `lessons_applied`.

## What to do

1. **Read prior handoffs** (review, human-decision, review-fix if present). Capture the verdict, finding counts by severity, the four appendix verdicts (A full-gate run at HEAD, B six-source parity re-grep, C Astro determinism, D diagrams/closure-boundary/Dual-Write sweep), the human decisions on code/lessons/templates, and any remediation applied — without lossy paraphrase.

2. **Progress session.** Next session = `last_session + 1`. Write `progress/session-{NNN}.md` (review-specific content per review.md): Summary (verdict; whether remediation ran; whether the spec is now closure-clean); Review findings by severity with fixed/deferred/skipped disposition; the four appendix results (the full gate's per-command exit codes, the parity re-grep outcome, the determinism-evidence verdict, the diagram parse + Closure-Disposition + active-still-active + Dual-Write results); Human decisions (code/lessons/templates); Remediation applied (if any); Deferrals; Lessons applied; Validation. `type: review` for a clean APPROVE, `type: review-fix` if review-fix ran.

3. **Progress index.** Write the `.md` first, then Edit `progress/index.yaml` (increment `total_sessions`, update `last_session`, append the entry with `lessons_applied`).

4. **Task status + index fields.** In `tasks/index.yaml`: set `ffr-review-full` `status` per `task_status_intent`. `current_phase` is already 999 (set at ffr-9-review close) — leave it at 999. Recompute `next_task`: on pass, `ffr-final` (phase 999, depends only on `ffr-review-full`) becomes the sole remaining pending task with satisfied dependencies, so `next_task` becomes `ffr-final`. On BLOCK/failure, `next_task` stays `ffr-review-full` (retry-eligible while `failure_count < 3`). Append any lessons the review-fix cited to the `ffr-review-full` `lessons` field.

5. **Diagrams (Step 5, conditional).** If review-fix touched either flow diagram, evaluate diagram impact per review.md and confirm the mermaid parse was re-run; otherwise skip. The diagrams are ffr-9-1's deliverable and were parse-verified at Appendix D — no `/mermaid-diagram` re-flag is needed unless review-fix changed them.

6. **Commit message.** Use `[ffr-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN` (first line under 72 chars), flowing-prose body covering the verdict, the four appendix outcomes at a glance, the human decisions, and any remediation scope, and noting that `next_task` advances to `ffr-final` on pass (the spec stays in `active.yaml` — closure is deferred to `ffr-final`). Leave the `Co-Authored-By:` line as the literal placeholder `{orchestrator will substitute}` per the documentation-step convention.

7. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per the process-reflection template.

Return results in the documentation result handoff format, including the final task status, the top-level index fields (`current_phase` 999, `next_task` ffr-final on pass), the commit message, any follow-on items carried into `ffr-final`, and whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation).
