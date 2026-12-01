# Documentation — ar-5-review: Phase 5 review (audit-remediation)

You are the documentation step of a review task. The review step produced `reviews/phase-5-review.md`,
the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the
review-fix step applied remediation. You write the progress session, update the review task's status and
the top-level index fields, audit the Assumption Validation Log (rows A1/A2 are in scope this phase —
confirm they were advanced by `ar-5-1`), craft a commit message, and write a process reflection. You do
NOT modify source code, run tests, revisit findings, or run any state-changing git command — the
orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md`. Spec path:
`.context/praxis/specs/audit-remediation/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff
(`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran
(`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and
finding counts by severity; which findings the human approved/skipped and the verdicts on lessons
(Decision 2 is live — the authored TS-export lesson) and template catalogue; and (if review-fix ran) which
findings were actually applied, any deviation from scope, and the validation results (type-check / lint /
build). Also capture the appendix verdicts (verdict-table completeness, dual-build evidence quality,
narrowing correctness, non-goal preservation, lesson-authored-and-registered, and the A1/A2 AVL
disposition). Do not lossy-summarise — capture the concrete decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write
`progress/session-{NNN}.md` (zero-padded) using `.context/praxis/templates/session.md` as the structural
base, populated with review-specific content: a Summary (verdict, whether remediation ran, whether Phase 5
is now clean — the verdict table complete and evidence-backed, the narrowing confined to confirmed
over-scoped-type-only symbols with every non-goal untouched, the TS-export lesson authored and
registered); Review findings by severity (each marked fixed/deferred/skipped with reason); Human decisions
(code/lessons/templates); Remediation applied (what review-fix changed, if anything); Deferrals and
follow-on tasks; Lessons applied; and Validation (type-check / lint / build results from the review-fix
wave, if any). Flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table
is fine where it is genuinely clearer. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-5-review`, `task_title`, `status`, `type`, `file`,
`lessons_applied`). Use `type: review` for a clean APPROVE with no remediation, `type: review-fix` when
the review-fix step ran.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `ar-5-review` entry: set `status` per the orchestrator's
`task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK
or unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave
the count and clear the reason; append to the entry's `lessons` any lessons the review-fix step cited as
applied. At the top level: `current_phase` is 5 (leave it; do not lower it); recompute `next_task` by the
priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all
`passed`/`superseded` → else `null`). With Phase 5 complete, the next pending dependency-satisfied task is
`ar-review-full` (the Phase 999 full-spec review; its dependencies are all five phase reviews —
`ar-1-review` through `ar-5-review` — and `ar-5-review` is the last of them, so passing this task
satisfies its dependency set).

## Step 4a — AVL audit: rows A1 and A2 ARE in scope for Phase 5 (confirm ar-5-1 advanced them)

Unlike Phases 1, 3, and 4 (no row in scope), Phase 5 **is** the validation phase for A1 and A2 — this
matches Phase 2 (which advanced A3). The advancement itself was performed by `ar-5-1`'s documentation step
(the sweep is A1/A2's evidence source), not by this review. Walk the log in `spec.md` to CONFIRM: A1
("full export sweep matches sample split") and A2 ("no feature-flag false-reading cluster beyond ~3–5 lazy
exports") each read a non-`Pending` `Current Status` (`Confirmed` / `Refined` / `Invalidated`), carry
`Validated When: Phase 5 (ar-5-1)`, a concrete `Validation Method` (the dual-build verdict table with
counts), and a grounded `Outcome`. If the review found that A1 or A2 was left `Pending` (a finding the
review-fix step should have advanced), confirm the remediation advanced it. Record in the
documentation-result handoff that A1/A2 were in scope for Phase 5 and their final disposition — do NOT
re-advance a row `ar-5-1` already advanced (that would be a redundant edit); this step confirms, it does
not duplicate the advancement. A `Refined`/`Invalidated` outcome recording a materially-different-from-sample
split is correct — the plan anticipated it.

## Step 5 — Diagrams

No diagrams are associated with Phase 5's files (the plan's Diagram Impact section confirmed the no-change
disposition — the export sweep and visibility narrowing touch no architectural or stored-data shape). Skip
— unless review-fix unexpectedly touched architectural code, in which case follow
`documentation/review.md`'s diagram-evaluation step.

## Step 6 — Commit message (craft, do NOT commit)

In most flows the review-fix step's changes are already committed as wave commits before you run, so your
commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and
the review report if still uncommitted). Use the `documentation/review.md` format:

- APPROVE clean: `[ar-5-review]: chore - Mark Phase 5 review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[ar-5-review]: chore - Mark Phase 5 review passed, record session-NNN`
- BLOCK: `[ar-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN`

Body in flowing prose covering the verdict, human decisions, remediation scope, the narrowing outcome, and
the A1/A2 disposition; advance-current_phase / next_task noted (next_task = `ar-review-full`). Use your
actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and
updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`:
session path, final task status, top-level index fields updated (current_phase, next_task = `ar-review-full`),
the commit message, the AVL audit note (A1/A2 in scope for Phase 5, advanced by `ar-5-1`, final
disposition), any follow-on tasks carried forward, and whether a re-review is recommended (usually yes for
REQUEST_CHANGES with non-trivial remediation).
