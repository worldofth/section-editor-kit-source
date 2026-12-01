# Documentation — ar-1-review: Phase 1 review (audit-remediation)

You are the documentation step of a review task. The review step produced `reviews/phase-1-review.md`, the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the review-fix step applied remediation. You write the progress session, update the review task's status and the top-level index fields, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md`. Spec path: `.context/praxis/specs/audit-remediation/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff (`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran (`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and finding counts by severity; which findings the human approved/skipped and the verdicts on lessons and template catalogue; and (if review-fix ran) which findings were actually applied, any deviation from scope, and the validation results. Do not lossy-summarise — capture the concrete decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write `.context/praxis/specs/audit-remediation/progress/session-{NNN}.md` (zero-padded) using `.context/praxis/templates/session.md` as the structural base, populated with review-specific content: a Summary (verdict, whether remediation ran, whether Phase 1 is now clean), Review findings by severity (each marked fixed/deferred/skipped with reason), Human decisions (code/lessons/templates), Remediation applied (what review-fix changed, if anything), Deferrals and follow-on tasks, Lessons applied, and Validation (type-check/lint results from the review-fix wave, if any). Flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table is fine where it is genuinely clearer.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`number`, `timestamp`, `task_id: ar-1-review`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Use `type: review` for a clean APPROVE with no remediation, `type: review-fix` when the review-fix step ran. Write the `.md` before editing the index.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `ar-1-review` entry: set `status` per the orchestrator's `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave the count and clear the reason; append to the entry's `lessons` any lessons the review-fix step cited as applied. At the top level: advance `current_phase` to 1 if higher than the current value (phase boundaries cross when the phase review passes); recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`). With Phase 1 complete, the next pending dependency-satisfied task is the first Phase 2 task, `ar-2-1` (it has no dependencies).

## Step 4a — AVL audit: out of scope for Phase 1

The spec has an Assumption Validation Log, but Phase 1 reality-tests no row (A1/A2 → Phase 5, A3 → Phase 2, A4 → scheduling). Do not change any AVL row; record a one-line note in the documentation-result handoff that the log was considered and no row is in scope for Phase 1.

## Step 5 — Diagrams

No diagrams are associated with Phase 1's files (the plan's Diagram Impact section confirmed the no-change disposition). Skip — unless review-fix unexpectedly touched architectural code, in which case follow `documentation/review.md`'s diagram-evaluation step.

## Step 6 — Commit message

Craft (do NOT commit). In most flows the review-fix step's changes are already committed as wave commits before you run, so your commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and the review report if still uncommitted). Use the `documentation/review.md` format:

- APPROVE clean: `[ar-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[ar-1-review]: chore - Mark Phase 1 review passed, record session-NNN`
- BLOCK: `[ar-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN`

Body in flowing prose covering the verdict, human decisions, and remediation scope; advance-current_phase / next_task noted. Use your actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`: session path, final task status, top-level index fields updated (current_phase, next_task), the commit message, the AVL audit note, any follow-on tasks carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
