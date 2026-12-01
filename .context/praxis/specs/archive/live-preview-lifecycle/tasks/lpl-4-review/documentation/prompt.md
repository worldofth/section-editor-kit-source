# Documentation — lpl-4-review: Phase 4 review closeout

You are the documentation step in the lpl-4-review pipeline. This adapts
`.context/praxis/templates/documentation/review.md` — the review pipeline's shape: your inputs
are the review, human-decision, and (conditionally) review-fix handoffs, not a generator/
evaluator pair. Your job:

1. Write a progress session recording what the review found, what the human decided, and what
   review-fix (if it ran) applied
2. Update the progress index
3. Update the review task's status and the top-level index fields
4. Verify any A3/A7 Review-Trigger resolution reached the spec's durable record
5. Evaluate diagrams affected by any review-fix changes
6. Craft the commit message
7. Write a process reflection and report results

You do not modify source code, run tests, revisit findings, or make remediation decisions. No
state-changing git commands — the orchestrator commits; your message returns via the handoff.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-4-review`), `task_title`,
`task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may
be absent on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful
remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type`
(`phase-review`), `phase_number` (4), and `lessons_applied` (any lessons review-fix cited).

## Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present.
Capture concretely (no lossy paraphrase): the review's recommendation and finding counts by
severity; the road-test reality verdict and the per-assumption verdict table (A1/A3/A6/A7) from
the `## Phase 4-Specific Analyses` appendix; whether the Review Trigger FIRED and — if so — the
human's per-row resolution shapes (Revisit now / Accept, document / Descope) verbatim; the
human's Decision 1/2/3 verdicts with any scoping; what review-fix actually changed, its
validation results, and any wave commits.

## Step 2: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded, in the spec's `progress/` directory). Required content: Summary (verdict, whether
remediation applied, whether the phase is now clean, the four assumption verdicts, and — when
the Review Trigger fired — the human's resolution shapes, since Phase 5's task authoring reads
this to know what the guide must document and whether an insertion task precedes it); Review
findings by severity with per-finding fixed/deferred/skipped status; Human decisions (all three
gates plus the A3/A7 shapes when applicable); Remediation applied (grouped by area, with file
paths); Deferrals (state where each deferral is recorded — an "Accept, document" resolution
defers to lpl-5-1's documented-limitations obligation); Follow-on tasks suggested (a "Revisit
now" resolution names the redesign task to be created); Lessons applied; Validation (final gate
results). Flowing prose, tables only where genuinely clearer.

## Step 3: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set
`last_session`, append the entry (`task_id: lpl-4-review`, `type: review` for a clean APPROVE /
`review-fix` when remediation ran, `lessons_applied`). Write the `.md` first, then Edit the
index.

## Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`:

- `lpl-4-review` entry: `status` per `task_status_intent`; `failure_count` /
  `last_failure_reason` per the standard rules; append review-fix-applied lesson ids to the
  entry's `lessons` array.
- Top-level `current_phase`: a passing Phase 4 review crosses the phase boundary — advance to
  `5`. EXCEPTION: if the human's A3/A7 resolution was "Revisit now" with a phase-4.5 insertion,
  or new redesign tasks were created that must precede Phase 5, leave `current_phase` at 4 and
  note why.
- Top-level `next_task`: on a clean pass, the first pending task with satisfied dependencies is
  `lpl-5-1` (its dependency lpl-4-1 is `passed`). If a "Revisit now" insertion task exists, that
  task is `next_task` instead. On BLOCK/failure, compute per the standard priority order.

## Step 4a: Review-Trigger durable-record verification (conditional)

If the Review Trigger fired (A3 and/or A7 challenged) and the human recorded resolution shapes:
confirm each is written into the spec's durable record — the challenged row's AVL `Outcome`
cell and/or a disposition note under the spec's Review Triggers section (lesson
`spec-trajectory-decisions-in-spec-durable-records`: the decision must live in spec.md, not only
in handoffs/sessions). Review-fix normally applies this edit; if it is missing, flag it
prominently as the FIRST line of your handoff summary — do not apply spec-content edits
yourself beyond the standard status bookkeeping.

## Step 5: Evaluate diagrams (conditional)

Skip if review-fix did not run or touched no runtime code. Neither preview diagram depicts the
theme-side reference implementation, and `preview/live-update-cycle.md` is ALREADY flagged
`outdated` with refresh scheduled in lpl-5-1 — if review-fix touched client mutation/lifecycle
code (not expected; that surface is walled off), confirm the outdated flag still stands rather
than re-flagging.

## Step 6: Craft the commit message

In most flows review-fix has already committed its waves; your commit covers the documentation
artifacts (session file, indexes, handoffs, the review report if uncommitted). Formats:

- Clean approve: `[lpl-4-review]: chore - Mark Phase 4 review passed (clean), record session-NNN`
- After remediation: `[lpl-4-review]: chore - Mark Phase 4 review passed, record session-NNN`
- Blocked: `[lpl-4-review]: chore - Mark Phase 4 review failed (blocked), record session-NNN`

Body in flowing prose: close out the review task, note current_phase → 5 and next_task → lpl-5-1
(on the clean pass path, or the actual routing when a "Revisit now" insertion changed it), the
four assumption verdicts (and resolution shapes if the Trigger fired), and summarise the
verdict/decisions/remediation scope. Use your actual model name in the Co-Authored-By line
(review-variant convention). First line under 72 characters.

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-4-review/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the handoffs and
updating the indexes, not review content.

## Output format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`: session
file path, final task status, top-level fields updated, the commit message, follow-on tasks
carried forward (including any "Revisit now" redesign task), and whether a re-review is
recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
