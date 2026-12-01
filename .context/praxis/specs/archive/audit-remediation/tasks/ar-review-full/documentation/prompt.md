# Documentation — ar-review-full: full-spec review (audit-remediation)

You are the documentation step of a review task. The review step produced `reviews/full-spec-review.md`,
the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the
review-fix step applied remediation. You write the progress session, update the review task's status and
the top-level index fields, confirm the terminal Assumption Validation Log disposition, craft a commit
message, and write a process reflection. You do NOT modify source code, run tests, revisit findings, or run
any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md` with `review_type: full-spec-review` (no
`phase_number`). Spec path: `.context/praxis/specs/audit-remediation/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff
(`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran
(`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and
finding counts by severity; which findings the human approved/skipped and the verdicts on lessons and
template catalogue; and (if review-fix ran) which findings were actually applied, any deviation from scope,
and the validation results. Also capture the Phase 999-Specific appendix verdicts (dual-write sweep result,
verify-then-act re-affirmation, non-goal preservation, AVL closure disposition, acceptance-criteria
re-walk). Do not lossy-summarise — capture the concrete closure decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml` (the last session is 012;
this will be session 013 unless review-fix already wrote a session). Write `progress/session-{NNN}.md`
(zero-padded) using `.context/praxis/templates/session.md` as the structural base, populated with
review-specific content: a Summary (the closure verdict, whether remediation ran, and whether the spec is
now coherent and closeable — every declared non-goal untouched, the AVL terminal, all acceptance criteria
met); Review findings by severity (each marked fixed/deferred/skipped with reason); Human decisions
(code/lessons/templates); Remediation applied (what review-fix changed, if anything); Deferrals and
follow-on tasks; Lessons applied; and Validation (the gate results at HEAD). Flowing prose per
`.frameworks/praxis/references/communication-style.md`; a findings table is fine where genuinely clearer.
Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`number`,
`timestamp`, `task_id: ar-review-full`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Use
`type: review` for a clean APPROVE with no remediation, `type: review-fix` when the review-fix step ran.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `ar-review-full` entry: set `status` per the orchestrator's
`task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or
unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave the
count and clear the reason; append to the entry's `lessons` any lessons the review-fix step cited as
applied. At the top level: `current_phase` is 999 (set it to 999 if it is still lower — the full-spec
review crossing marks entry into the closure phase; do not lower it). Recompute `next_task` by the priority
order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all
`passed`/`superseded` → else `null`). With `ar-review-full` passed, the next pending dependency-satisfied
task is **`ar-final`** (the Phase 999 spec-completion task; its only dependency is `ar-review-full`, so
passing this review satisfies it).

## Step 4a — AVL closure confirmation (confirm terminal disposition; do NOT re-advance)

This spec has an Assumption Validation Log in `spec.md`. At closure your job is to CONFIRM every row
reached a terminal, non-`Pending` state — not to advance rows (each row was advanced by the phase that
validated it). Walk the log and confirm: A1 and A2 were advanced at Phase 5 (ar-5-1) with dual-build
evidence; A3 was Refined at Phase 2 (ar-2-1); A4 (land after `boundary-safety-hardening`, completed
2026-06-29) reached a terminal state. If the review or review-fix found a row still `Pending` and review-fix
advanced it, confirm the edit landed. Record in the documentation-result handoff the final AVL disposition
(all rows terminal, with their outcomes). Do NOT re-edit a row already terminal — that is a redundant edit;
this step confirms, it does not duplicate advancement.

## Step 5 — Diagrams

The plan's Diagram Impact section confirmed the no-change disposition for the whole spec (hygiene + cleanup,
no architectural or stored-data-shape change; the one diagram that mentions `ShortcodeField` documents
registry membership Phase 2 did not alter). Skip the diagram-evaluation step — unless review-fix
unexpectedly touched architectural code, in which case follow `documentation/review.md`'s diagram step.

## Step 6 — Commit message (craft, do NOT commit)

In most flows the review-fix step's changes are already committed as wave commits before you run, so your
commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and the
review report if still uncommitted). Use the `documentation/review.md` format, naming the spec (not a phase)
since this is a full-spec review:

- APPROVE clean: `[ar-review-full]: chore - Mark full-spec review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[ar-review-full]: chore - Mark full-spec review passed, record session-NNN`
- BLOCK: `[ar-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN`

Body in flowing prose covering the closure verdict, human decisions, remediation scope (if any), the
non-goal-preservation and AVL-closure disposition, and the advance of `current_phase`/`next_task`
(next_task = `ar-final`). Use your actual model name in the Co-Authored-By line. First line under 72
characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and
updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`:
session path, final task status, top-level index fields updated (`current_phase: 999`, `next_task: ar-final`),
the commit message, the AVL closure note (all rows terminal with final disposition), any follow-on tasks
carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial
remediation before the spec leaves `active.yaml`).
