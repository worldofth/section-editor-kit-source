# Documentation — lpl-5-review: Phase 5 review closeout

You are the documentation step in the lpl-5-review pipeline. This adapts
`.context/praxis/templates/documentation/review.md` — the review pipeline's shape: your
inputs are the review, human-decision, and (conditionally) review-fix handoffs, not a
generator/evaluator pair. Your job:

1. Write a progress session recording what the review found, what the human decided, and
   what review-fix (if it ran) applied
2. Update the progress index
3. Update the review task's status and the top-level index fields
4. Verify the closure-readiness outcome is recorded where the closure phase will read it
5. Evaluate diagrams affected by any review-fix changes
6. Craft the commit message
7. Write a process reflection and report results

You do not modify source code, run tests, revisit findings, or make remediation decisions.
No state-changing git commands — the orchestrator commits; your message returns via the
handoff.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-5-review`), `task_title`,
`task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff`
(may be absent on the APPROVE path), `task_status_intent` (`passed` for APPROVE or
successful remediation; `failed` for BLOCK or unresolved findings), `last_session`,
`review_type` (`phase-review`), `phase_number` (5), and `lessons_applied` (any lessons
review-fix cited).

## Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present.
Capture concretely (no lossy paraphrase): the review's recommendation and finding counts by
severity; the guide truthfulness verdict and the closure-readiness verdict (READY / GAPS)
from the `## Phase 5-Specific Analyses` appendix; the guide-readability judgement the human
weighed at Decision 1; the human's Decision 1/2/3 verdicts with any scoping; what review-fix
actually changed, its validation results, and any wave commits.

## Step 2: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded, in the spec's `progress/` directory). Required content: Summary (verdict,
whether remediation applied, whether the phase is now clean, the guide-truthfulness and
closure-readiness verdicts — the closure phase's tasks, lpl-review-full and lpl-final, read
this session to know whether the spec record is ready to walk); Review findings by severity
with per-finding fixed/deferred/skipped status; Human decisions (all three gates); Remediation
applied (grouped by area, with file paths); Deferrals (state where each deferral is
recorded); Follow-on tasks suggested; Lessons applied; Validation (final gate results).
Flowing prose, tables only where genuinely clearer.

## Step 3: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set
`last_session`, append the entry (`task_id: lpl-5-review`, `type: review` for a clean
APPROVE / `review-fix` when remediation ran, `lessons_applied`). Write the `.md` first, then
Edit the index.

## Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`:

- `lpl-5-review` entry: `status` per `task_status_intent`; `failure_count` /
  `last_failure_reason` per the standard rules; append review-fix-applied lesson ids to the
  entry's `lessons` array.
- Top-level `current_phase`: a passing Phase 5 review crosses the last implementation-phase
  boundary — advance to `999` (spec closure). On BLOCK/failure, leave at 5 and note why.
- Top-level `next_task`: on a clean pass, the first pending task with satisfied dependencies
  is `lpl-review-full` (its dependencies lpl-1-review through lpl-5-review are then all
  `passed`). On BLOCK/failure, compute per the standard priority order.

## Step 4a: Closure-readiness verification

The review's appendix rendered a closure-readiness verdict (READY / GAPS). If GAPS were
found and the human's decisions routed them to review-fix, confirm the review-fix handoff
shows each gap repaired (AVL cells terminal, phases table correct, Closure Disposition
faithful to the human-decision handoffs it summarises). If any gap survived unrepaired and
undeferred, flag it prominently as the FIRST line of your handoff summary — the closure
phase walks spec.md and inherits every gap silently. Do not apply spec-content edits
yourself beyond the standard status bookkeeping.

## Step 5: Evaluate diagrams (conditional)

Skip if review-fix did not run or touched no diagram. If review-fix edited either preview
diagram, confirm its frontmatter still reads `status: current` and the changelog gained the
remediation entry; a diagram left flagged `outdated` after this phase is a first-line flag
(this phase was the scheduled refresh — nothing downstream refreshes them).

## Step 6: Craft the commit message

In most flows review-fix has already committed its waves; your commit covers the
documentation artifacts (session file, indexes, handoffs, the review report if uncommitted).
Formats:

- Clean approve: `[lpl-5-review]: chore - Mark Phase 5 review passed (clean), record session-NNN`
- After remediation: `[lpl-5-review]: chore - Mark Phase 5 review passed, record session-NNN`
- Blocked: `[lpl-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN`

Body in flowing prose: close out the review task, note current_phase → 999 and next_task →
lpl-review-full (on the clean pass path, or the actual routing), the guide-truthfulness and
closure-readiness verdicts, and summarise the verdict/decisions/remediation scope. Use your
actual model name in the Co-Authored-By line (review-variant convention). First line under
72 characters.

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-5-review/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the handoffs
and updating the indexes, not review content.

## Output format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`:
session file path, final task status, top-level fields updated, the commit message,
follow-on tasks carried forward, and whether a re-review is recommended (usually yes for
REQUEST_CHANGES with non-trivial remediation).
