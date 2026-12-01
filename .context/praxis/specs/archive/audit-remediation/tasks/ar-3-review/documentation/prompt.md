# Documentation — ar-3-review: Phase 3 review (audit-remediation)

You are the documentation step of a review task. The review step produced `reviews/phase-3-review.md`,
the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the
review-fix step applied remediation. You write the progress session, update the review task's status and
the top-level index fields, audit the Assumption Validation Log (no row is in scope this phase), craft a
commit message, and write a process reflection. You do NOT modify source code, run tests, revisit
findings, or run any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md`. Spec path:
`.context/praxis/specs/audit-remediation/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff
(`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran
(`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and
finding counts by severity; which findings the human approved/skipped and the verdicts on lessons and
template catalogue; and (if review-fix ran) which findings were actually applied, any deviation from
scope, and the validation results (type-check / lint / test / build / php-test). Also capture the
appendix verdicts (the "what stays" boundary, two-type distinctness, TS↔PHP byte-symmetry, populated-case
parity across both runners, the PHP-runner mirror, refactors-replace). Do not lossy-summarise — capture
the concrete decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write
`progress/session-{NNN}.md` (zero-padded) using `.context/praxis/templates/session.md` as the structural
base, populated with review-specific content: a Summary (verdict, whether remediation ran, whether Phase
3 is now clean, and whether the cross-runner parity case is green under both Vitest and PHPUnit); Review
findings by severity (each marked fixed/deferred/skipped with reason); Human decisions (code/lessons/
templates); Remediation applied (what review-fix changed, if anything); Deferrals and follow-on tasks;
Lessons applied; and Validation (type-check / lint / test / build / php-test results from the review-fix
wave, if any). Flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table
is fine where it is genuinely clearer. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-3-review`, `task_title`, `status`, `type`, `file`,
`lessons_applied`). Use `type: review` for a clean APPROVE with no remediation, `type: review-fix` when
the review-fix step ran.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `ar-3-review` entry: set `status` per the orchestrator's
`task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK
or unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave
the count and clear the reason; append to the entry's `lessons` any lessons the review-fix step cited as
applied. At the top level: `current_phase` is 3 (advance to 3 if lower — phase boundaries cross when the
phase review passes); recompute `next_task` by the priority order (retry candidates with
`failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`).
With Phase 3 complete, the next pending dependency-satisfied task is the first Phase 4 task, `ar-4-1` (it
has no dependencies).

## Step 4a — AVL audit: NO row is in scope for Phase 3

The spec has an Assumption Validation Log, but **no row is in scope for Phase 3** — this is the inverse of
Phase 2 (which advanced A3) and matches Phase 1 (where `ar-1-review` recorded "no row in scope"). A1 and
A2 validate in Phase 5 (the export sweep), A3 was already reality-tested in Phase 2, and A4 is a
scheduling assumption. Walk the log as a checklist to confirm none is advanced by Phase 3's type-hygiene
work, leave every AVL row untouched, and record a one-line note in the documentation-result handoff that
no row was in scope for Phase 3 (so a future reader does not read the unchanged rows as a missed update).
Do NOT manufacture a row advancement.

## Step 5 — Diagrams

No diagrams are associated with Phase 3's files (the plan's Diagram Impact section confirmed the
no-change disposition — the deterministic grep of `.context/praxis/diagrams/**` for `sectionPath`,
`PreviewFailure`, and `SectionDescent` returned no diagram that this type-hygiene change alters). Skip —
unless review-fix unexpectedly touched architectural code, in which case follow `documentation/review.md`'s
diagram-evaluation step.

## Step 6 — Commit message (craft, do NOT commit)

In most flows the review-fix step's changes are already committed as wave commits before you run, so your
commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and
the review report if still uncommitted). Use the `documentation/review.md` format:

- APPROVE clean: `[ar-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[ar-3-review]: chore - Mark Phase 3 review passed, record session-NNN`
- BLOCK: `[ar-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN`

Body in flowing prose covering the verdict, human decisions, remediation scope, and the cross-runner
parity outcome; advance-current_phase / next_task noted. Use your actual model name in the Co-Authored-By
line. First line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and
updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`:
session path, final task status, top-level index fields updated (current_phase, next_task), the commit
message, the AVL audit note (no row in scope for Phase 3), any follow-on tasks carried forward, and
whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
