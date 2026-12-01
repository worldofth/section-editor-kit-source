# Documentation — lpl-2-review: Phase 2 review closeout

You are the documentation step in the lpl-2-review pipeline. This adapts
`.context/praxis/templates/documentation/review.md` — the review pipeline's shape: your inputs
are the review, human-decision, and (conditionally) review-fix handoffs, not a generator/
evaluator pair. Your job:

1. Write a progress session recording what the review found, what the human decided, and what
   review-fix (if it ran) applied
2. Update the progress index
3. Update the review task's status and the top-level index fields
4. Evaluate diagrams affected by any review-fix changes
5. Craft the commit message
6. Write a process reflection and report results

You do not modify source code, run tests, revisit findings, or make remediation decisions. No
state-changing git commands — the orchestrator commits; your message returns via the handoff.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-2-review`), `task_title`,
`task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may be
absent on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful
remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type`
(`phase-review`), `phase_number` (2), and `lessons_applied` (any lessons review-fix cited).

## Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present.
Capture concretely (no lossy paraphrase): the review's recommendation and finding counts by
severity; the anchor-inversion reality-test verdict and engine-parity disposition from the
`## Phase 2-Specific Analyses` appendix (this is the spec's Review Trigger evidence — it MUST
appear in the session); the AVL per-row verdict table; the human's Decision 1/2/3 verdicts with
any scoping; what review-fix actually changed, its validation results, and any wave commits.

## Step 2: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded, in the spec's `progress/` directory). Required content: Summary (verdict, whether
remediation applied, whether the phase is now clean AND the Review Trigger disposition — Phase 3
may or may not build on this contract as shipped); Review findings by severity with per-finding
fixed/deferred/skipped status; Human decisions (all three gates); Remediation applied (grouped by
area, with file paths); Deferrals (state where each deferral is recorded); Follow-on tasks
suggested; Lessons applied; Validation (final gate results). Flowing prose, tables only where
genuinely clearer.

## Step 3: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the entry (`task_id: lpl-2-review`, `type: review` for a clean APPROVE / `review-fix` when
remediation ran, `lessons_applied`). Write the `.md` first, then Edit the index.

## Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`:

- `lpl-2-review` entry: `status` per `task_status_intent`; `failure_count` /
  `last_failure_reason` per the standard rules; append review-fix-applied lesson ids to the
  entry's `lessons` array.
- Top-level `current_phase`: a passing Phase 2 review crosses the phase boundary — advance to
  `3`.
- Top-level `next_task`: on a pass, the first pending task with satisfied dependencies is
  `lpl-3-1` (its dependencies lpl-2-1 and lpl-2-2 are `passed`). On BLOCK/failure, compute per
  the standard priority order instead.

## Step 5: Evaluate diagrams (conditional)

Skip if review-fix did not run or touched no render-surface code. Both preview diagrams
(`.context/praxis/diagrams/preview/live-update-cycle.md`, `initial-load-sequence.md`) were
ALREADY flagged `outdated` by lpl-2-1's documentation step with refresh scheduled in lpl-5-1 — if
review-fix touched the render surface further, confirm the outdated flags still stand (no action
needed) rather than re-flagging; only invoke `/mermaid-diagram update-status` if a flag is
somehow missing.

## Step 6: Craft the commit message

In most flows review-fix has already committed its waves; your commit covers the documentation
artifacts (session file, indexes, handoffs, the review report if uncommitted). Formats:

- Clean approve: `[lpl-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN`
- After remediation: `[lpl-2-review]: chore - Mark Phase 2 review passed, record session-NNN`
- Blocked: `[lpl-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN`

Body in flowing prose: close out the review task, note current_phase → 3 and next_task →
lpl-3-1 (on the pass path), and summarise the verdict/decisions/remediation scope. Use your
actual model name in the Co-Authored-By line (review-variant convention). First line under 72
characters.

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-2-review/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading the handoffs and
updating the indexes, not review content.

## Output format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`: session
file path, final task status, top-level fields updated, the commit message, follow-on tasks
carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with
non-trivial remediation).
