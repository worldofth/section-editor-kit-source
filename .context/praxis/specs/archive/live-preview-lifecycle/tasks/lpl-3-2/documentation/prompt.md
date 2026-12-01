# Documentation — lpl-3-2: A8 global-wrapper diagnostic

You are the documentation step in the lpl-3-2 task pipeline. This prompt adapts
`.context/praxis/templates/documentation/deviation.md` — the task's outcome decision is BY DESIGN
recorded as a pre-approved deviation (`deviations[0]`, `pre_approved: true,
budget_counted: false`), so the deviation-recording steps always run. Your job:

1. Write a progress session recording the diagnostic and its outcome
2. Update the progress index
3. Update the task status in the task index
4. Record the deviations (the outcome entry, plus any genuine procedure departures)
5. Run the Assumption Validation Log audit (VERIFY the generator's A8 edit — do not re-edit)
6. Surface the Review Trigger if the outcome is C
7. Craft a commit message
8. Write a process reflection and report results

You do not modify source code. You do not run tests. You do not make implementation decisions.
No diagrams are associated with this task (`diagrams: []`) — skip diagram evaluation.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The
orchestrator owns the commit; your commit message goes back as the `commit_message` field of the
documentation-result handoff. Read-only git (`git status`, `git diff`, `git diff --stat`,
`git log`) is allowed and encouraged.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-3-2`), `task_title`,
`task_complexity` (1hr), `generator_summary`, `deviation_details`, `evaluator_results`,
`overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`
(`three-outcome-diagnostic-framework`), and `diagrams` (empty).

## Step 1: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded), deviation session variant from `.context/praxis/templates/session.md`. Ground the
entry via `git status` and `git diff --stat`.

Load-bearing facts that MUST appear in the session prose: the outcome letter (A / B / C) and its
one-sentence meaning; the deliverable's path
(`{spec_path}/a8-global-wrapper-findings.md`); for Outcome B, the degradation shape that lpl-5-1's
theme guide must document; for Outcome C, the explicit statement that the spec's Review Trigger
fires and a human scope decision is pending. Phase 4's and Phase 5's task authoring read this
session.

Include a `### Lessons Applied` section — `three-outcome-diagnostic-framework` plus any universal
lessons visibly applied, each with a one-line evidence pointer.

## Step 2: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the session entry (`task_id: lpl-3-2`, `type: deviation`, `lessons_applied`). Write the
`.md` first, then Edit the index.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml` and update: the `lpl-3-2` entry's `status` (`passed`/`failed`
per `overall_status` — note Outcome C with clean evidence is a PASSING task; the outcome letter
never fails the task), `failure_count`/`last_failure_reason` per the standard rules; top-level
`next_task` (on a pass, the next pending task with satisfied dependencies is `lpl-3-review`;
`current_phase` stays 3).

## Step 3a: Assumption Validation Log audit

The GENERATOR edits row A8 itself (its second permitted file change) — your job is VERIFICATION,
not editing:

- Read the A8 row in `{spec_path}/spec.md` and the generator handoff's `## Outcome decision:`
  heading. Confirm the row's `Current Status` matches the outcome mapping (A → `Confirmed`,
  B → `Refined`, C → `Challenged` or `Invalidated`), `Validated When` names `Phase 3 (lpl-3-2)`,
  and the `Outcome` cell names the outcome letter. IF the row was not edited or mismatches the
  recorded outcome, flag it prominently in your output and set nothing yourself — a mismatch here
  should already be an evaluator finding, and a silent documentation-side re-edit would hide it.
- All other rows (A1–A7, A9): NO evidence from this task — state the explicit no-evidence
  disposition; do not touch them.

## Step 4: Record deviations

Record the generator's `deviations[0]` (the outcome decision) in the `lpl-3-2` entry's
`deviations` array with its `pre_approved: true, budget_counted: false` flags intact — it does
NOT increment `meta.deviation_tracking.current_count`. Record any ADDITIONAL generator deviations
per their own flags; only `budget_counted: true` entries increment the meta counter and append
the task id to `tasks_with_deviations`.

## Step 5: Surface the Review Trigger (Outcome C only)

IF the outcome is C: state in BOTH the session prose and your documentation-result handoff's
summary, as the first line, that the spec Review Trigger "A8 resolves to broken → human scope
decision on the global-wrapper fragment path" has fired and the human must make the scope
decision at (or before) the lpl-3-review gate. Do not propose the fix yourself. IF the outcome is
A or B, note explicitly that the trigger did not fire.

## Step 6: Craft the commit message

Format `[lpl-3-2]: chore - <summary>` — `chore` because the diff is a findings document plus an
AVL row; no product behaviour changes. Name the outcome letter in the first line (under 72
characters), e.g. `[lpl-3-2]: chore - Record A8 global-wrapper diagnostic (Outcome B)`. Describe
the probes, the evidence, and the disposition in flowing prose. End with the literal placeholder
line:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-3-2/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output format

Return your results using the documentation result handoff format defined in
`.context/praxis/templates/handoff/documentation-result.md`. `audit_summary`: one line naming the
outcome letter and the deliverable path.
