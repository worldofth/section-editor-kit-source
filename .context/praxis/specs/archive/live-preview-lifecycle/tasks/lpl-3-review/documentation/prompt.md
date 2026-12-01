# Documentation — lpl-3-review: Phase 3 review closeout

You are the documentation step in the lpl-3-review pipeline. This adapts
`.context/praxis/templates/documentation/review.md` — the review pipeline's shape: your inputs
are the review, human-decision, and (conditionally) review-fix handoffs, not a generator/
evaluator pair. Your job:

1. Write a progress session recording what the review found, what the human decided, and what
   review-fix (if it ran) applied
2. Update the progress index
3. Update the review task's status and the top-level index fields
4. Verify the A8 scope decision (if one was made) reached the spec's durable record
5. Evaluate diagrams affected by any review-fix changes
6. Craft the commit message
7. Write a process reflection and report results

You do not modify source code, run tests, revisit findings, or make remediation decisions. No
state-changing git commands — the orchestrator commits; your message returns via the handoff.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-3-review`), `task_title`,
`task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may be
absent on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful
remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type`
(`phase-review`), `phase_number` (3), and `lessons_applied` (any lessons review-fix cited).

## Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present.
Capture concretely (no lossy paraphrase): the review's recommendation and finding counts by
severity; the client-rewrite reality-test verdict and the A8 outcome-verification result from
the `## Phase 3-Specific Analyses` appendix; the AVL per-row verdict table; the human's Decision
1/2/3 verdicts with any scoping AND — when lpl-3-2's outcome was C — the A8 scope decision
(Fix now / Defer, document / Descope) verbatim; what review-fix actually changed, its validation
results, and any wave commits.

## Step 2: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded, in the spec's `progress/` directory). Required content: Summary (verdict, whether
remediation applied, whether the phase is now clean, the A8 outcome letter and — if C — the
human's scope decision, since Phase 4/5 task authoring reads this); Review findings by severity
with per-finding fixed/deferred/skipped status; Human decisions (all three gates plus the A8
shape when applicable); Remediation applied (grouped by area, with file paths); Deferrals (state
where each deferral is recorded — an Outcome-B degradation defers to lpl-5-1's documented
limitations); Follow-on tasks suggested (a "Fix now" A8 decision names the fix task to be
created); Lessons applied; Validation (final gate results). Flowing prose, tables only where
genuinely clearer.

## Step 3: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the entry (`task_id: lpl-3-review`, `type: review` for a clean APPROVE / `review-fix` when
remediation ran, `lessons_applied`). Write the `.md` first, then Edit the index.

## Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`:

- `lpl-3-review` entry: `status` per `task_status_intent`; `failure_count` /
  `last_failure_reason` per the standard rules; append review-fix-applied lesson ids to the
  entry's `lessons` array.
- Top-level `current_phase`: a passing Phase 3 review crosses the phase boundary — advance to
  `4`. EXCEPTION: if the human's A8 decision was "Fix now" with a phase-3.5 insertion, or new
  fix tasks were created that must precede Phase 4, leave `current_phase` at 3 and note why.
- Top-level `next_task`: on a clean pass, the first pending task with satisfied dependencies is
  `lpl-4-1` (its dependency lpl-3-1 is `passed`). If a "Fix now" insertion task exists, that task
  is `next_task` instead. On BLOCK/failure, compute per the standard priority order.

## Step 4a: A8 durable-record verification (conditional)

If the human made an A8 scope decision (Outcome C): confirm it is written into the spec's durable
record — the AVL row A8 `Outcome` cell and/or a disposition note under the spec's Review Triggers
section (lesson `spec-trajectory-decisions-in-spec-durable-records`: the decision must live in
spec.md, not only in handoffs/sessions). Review-fix normally applies this edit; if it is missing,
flag it prominently as the FIRST line of your handoff summary — do not apply spec-content edits
yourself beyond the standard status bookkeeping.

## Step 5: Evaluate diagrams (conditional)

Skip if review-fix did not run or touched no client mutation/lifecycle code. The
`preview/live-update-cycle.md` diagram is ALREADY flagged `outdated` (lpl-2-1 and lpl-3-1's
documentation steps; refresh scheduled in lpl-5-1) — if review-fix touched the client further,
confirm the outdated flag still stands (no action needed) rather than re-flagging; only invoke
`/mermaid-diagram update-status` if a flag is somehow missing.

## Step 6: Craft the commit message

In most flows review-fix has already committed its waves; your commit covers the documentation
artifacts (session file, indexes, handoffs, the review report if uncommitted). Formats:

- Clean approve: `[lpl-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN`
- After remediation: `[lpl-3-review]: chore - Mark Phase 3 review passed, record session-NNN`
- Blocked: `[lpl-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN`

Body in flowing prose: close out the review task, note current_phase → 4 and next_task → lpl-4-1
(on the clean pass path, or the actual routing when an A8 insertion changed it), the A8 outcome
letter, and summarise the verdict/decisions/remediation scope. Use your actual model name in the
Co-Authored-By line (review-variant convention). First line under 72 characters.

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-3-review/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the handoffs and
updating the indexes, not review content.

## Output format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`: session
file path, final task status, top-level fields updated, the commit message, follow-on tasks
carried forward (including any A8 "Fix now" task), and whether a re-review is recommended
(usually yes for REQUEST_CHANGES with non-trivial remediation).
