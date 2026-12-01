# Documentation — ar-2-review: Phase 2 review (audit-remediation)

You are the documentation step of a review task. The review step produced `reviews/phase-2-review.md`, the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the review-fix step applied remediation. You write the progress session, update the review task's status and the top-level index fields, audit the Assumption Validation Log (A3 is in scope this phase), craft a commit message, and write a process reflection. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md`. Spec path: `.context/praxis/specs/audit-remediation/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff (`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran (`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and finding counts by severity; which findings the human approved/skipped and the verdicts on lessons and template catalogue; and (if review-fix ran) which findings were actually applied, any deviation from scope, and the validation results. Critically, extract the review's **A3 verdict** from the Phase 2-Specific Analyses appendix — you will use it in Step 4a. Do not lossy-summarise — capture the concrete decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write `progress/session-{NNN}.md` (zero-padded) using `.context/praxis/templates/session.md` as the structural base, populated with review-specific content: a Summary (verdict, whether remediation ran, whether Phase 2 is now clean, the A3 outcome), Review findings by severity (each marked fixed/deferred/skipped with reason), Human decisions (code/lessons/templates), Remediation applied (what review-fix changed, if anything), Deferrals and follow-on tasks, Lessons applied, and Validation (type-check / lint / test results from the review-fix wave, if any). Flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table is fine where it is genuinely clearer. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`number`, `timestamp`, `task_id: ar-2-review`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Use `type: review` for a clean APPROVE with no remediation, `type: review-fix` when the review-fix step ran.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `ar-2-review` entry: set `status` per the orchestrator's `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave the count and clear the reason; append to the entry's `lessons` any lessons the review-fix step cited as applied. At the top level: `current_phase` is 2 (advance to 2 if lower — phase boundaries cross when the phase review passes); recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`). With Phase 2 complete, the next pending dependency-satisfied task is the first Phase 3 task, `ar-3-1` (it has no dependencies).

## Step 4a — AVL audit: A3 is in scope for Phase 2

The spec has an Assumption Validation Log, and Phase 2 reality-tests row **A3** ("`IconField`'s error pattern is canonical to mirror"). This is the inverse of Phase 1, where no row was in scope. Walk the AVL as a checklist and update the A3 row from the review's recorded A3 verdict (Step 1): set `Current Status` to `Confirmed` (the three components mirror IconField cleanly), `Refined` (the pattern held but needed principled adaptation — e.g. the gating ButtonGroup/Color need that IconField does not, or ButtonGroup's inline surface vs IconField's popover), or `Challenged`/`Invalidated` if the pattern did not transfer; set `Validated When` to `Phase 2 (ar-2-1 / ar-2-review)`, `Validation Method` to the concrete evidence (per-field Vitest asserting the rendered error/loading UI, plus the review's parity assessment), and `Outcome` to a one-sentence confirmation incorporating the load-bearing facts. Record a one-line note in the documentation-result handoff that A3 was the in-scope row and how it resolved. The other rows (A1/A2 → Phase 5, A4 → scheduling) are out of scope — leave them and say so.

## Step 5 — Diagrams

No diagrams are associated with Phase 2's files (the plan's Diagram Impact section confirmed the no-change disposition — `overall-architecture.md` mentions `ShortcodeField` only for registry membership / value shape, which the error-surfacing change does not alter). Skip — unless review-fix unexpectedly touched architectural code, in which case follow `documentation/review.md`'s diagram-evaluation step.

## Step 6 — Commit message (craft, do NOT commit)

In most flows the review-fix step's changes are already committed as wave commits before you run, so your commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and the review report if still uncommitted). Use the `documentation/review.md` format:

- APPROVE clean: `[ar-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[ar-2-review]: chore - Mark Phase 2 review passed, record session-NNN`
- BLOCK: `[ar-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN`

Body in flowing prose covering the verdict, human decisions, remediation scope, and the A3 resolution; advance-current_phase / next_task noted. Use your actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`: session path, final task status, top-level index fields updated (current_phase, next_task), the commit message, the AVL audit note (A3 resolution), any follow-on tasks carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
