# Documentation — sba-1-review: Phase 1 review (sek-brand-application)

You are the documentation step of a review task. The review step produced `reviews/phase-1-review.md`, the human-decision step recorded the human's verdicts, and (if `REQUEST_CHANGES` was chosen) the review-fix step applied remediation. You write the progress session, update the review task's status and the top-level index fields, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/review.md`. Spec path: `.context/praxis/specs/sek-brand-application/`.

## Step 1 — Read prior handoffs

Read the review handoff (`handoffs/review-result-*.md`), the human-decision handoff (`handoffs/human-decision-result-*.md`), and the review-fix handoff if it ran (`handoffs/review-fix-result-*.md`). Extract: the review verdict (APPROVE/REQUEST_CHANGES/BLOCK) and finding counts by severity; the appendix verdicts (completeness re-sweep, atomic groups, assignments, keep-forever, A1 disposition); which findings the human approved/skipped, every OPEN-row target decision, and the verdicts on lessons and template catalogue; and (if review-fix ran) which findings were actually applied and the verification commands re-run. Do not lossy-summarise — capture the concrete decisions and outcomes.

## Step 2 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write `.context/praxis/specs/sek-brand-application/progress/session-{NNN}.md` (zero-padded) using `.context/praxis/templates/session.md` as the structural base, populated with review-specific content: a Summary (verdict, whether remediation ran, whether the ledger is now the authorised Phase 2 contract), Review findings by severity (each marked fixed/deferred/skipped with reason), Human decisions (code/lessons/templates, including OPEN-row target decisions), Remediation applied, Deferrals, Lessons applied, and Verification (the reproducibility re-runs, since no mechanical gates exist for this phase). Flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table is fine where genuinely clearer.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`number`, `timestamp`, `task_id: sba-1-review`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Use `type: review` for a clean APPROVE with no remediation, `type: review-fix` when the review-fix step ran. Write the `.md` before editing the index.

## Step 4 — Task status and index fields

Edit `tasks/index.yaml`. On the `sba-1-review` entry: set `status` per the orchestrator's `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings); if failed, increment `failure_count` and write `last_failure_reason`, else leave the count and clear the reason. At the top level: `current_phase` advances past 1 only when the phase review passes — with this review passed, set `current_phase` to 2; recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`). With Phase 1 complete, the next pending dependency-satisfied task is `sba-2-1` (it depends only on `sba-1-1`).

## Step 4a — AVL audit: A1 only

The spec's AVL row A1 ("Single `sek` prefix absorbs all three strata without collisions") is the only row this phase touches, and sba-1-1's documentation step already recorded its disposition. Your job is a consistency re-check: if the review (or review-fix) surfaced collisions, A1 must read `Challenged` in `spec.md` — perform the Edit if it does not, and run `git diff -- .context/praxis/specs/sek-brand-application/spec.md` to confirm the hunk before declaring this step complete. If the ledger's collision check stands clean, A1 correctly remains `Pending` (closure comes with Phase 2's zero-grep and suite run) — do not advance it. Rows A2–A8 are out of scope; record a one-line note either way in the documentation-result handoff.

## Step 5 — Diagrams

No diagrams are associated with Phase 1 (the ledger is a spec artefact; `sba-1-review`'s `diagrams` array is empty). Skip — unless review-fix unexpectedly touched architectural surfaces, in which case follow `documentation/review.md`'s diagram-evaluation step.

## Step 6 — Commit message

Craft (do NOT commit). In most flows the review-fix step's changes are already committed as wave commits before you run, so your commit covers only the documentation artifacts (session file, progress index, task index, handoffs, and the review report if still uncommitted). Use the `documentation/review.md` format:

- APPROVE clean: `[sba-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN`
- REQUEST_CHANGES remediated: `[sba-1-review]: chore - Mark Phase 1 review passed, record session-NNN`
- BLOCK: `[sba-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN`

Body in flowing prose covering the verdict, human decisions (including OPEN-row resolutions), remediation scope, and the current_phase/next_task advancement. Use your actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading the prior handoffs and updating the indexes, not the review content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`: session path, final task status, top-level index fields updated (current_phase, next_task), the commit message, the AVL audit note (A1 disposition), any follow-on items carried forward (undecided OPEN rows block Phase 2 dispatch for those forms — flag them loudly), and whether a re-review is recommended (usually yes for REQUEST_CHANGES with completeness findings).
