# Documentation — lpl-5-1: Theme-author guide, README section, diagram refresh, spec closure prep

You are the documentation step in the lpl-5-1 task pipeline. This prompt adapts
`.context/praxis/templates/documentation/deviation.md` — the guide/diagram authoring carries
prose latitude and the generator MAY have recorded deviations (including live-code-vs-handoff
adjudications under the truthfulness pin); if the handoff reports none, follow the standard
flow and skip the deviation-recording steps. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at task and meta levels
5. Verify the generator's AVL sweep and closure disposition landed (verification, not editing)
6. Diagram disposition — this task's diagrams array is NON-empty; confirm both flipped to current
7. Craft a commit message
8. Write a process reflection and report results

You do not modify source code. You do not run tests. You do not make implementation
decisions. **Unlike most tasks, the generator itself edited `spec.md` (Deliverable 4) — your
AVL step VERIFIES its sweep rather than performing row edits yourself.**

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The
orchestrator owns the commit; your commit message goes back as the `commit_message` field of
the documentation-result handoff. Read-only git (`git status`, `git diff`, `git log`) is
allowed and encouraged.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-5-1`), `task_title`,
`task_complexity` (2hr), `generator_summary`, `deviation_details` (if any),
`evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`,
`prescribed_lessons` (`two-pass-acceptance-audit`,
`spec-trajectory-decisions-in-spec-durable-records`), and `diagrams`
(`preview/live-update-cycle.md`, `preview/initial-load-sequence.md`).

## Step 1: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded). Use the deviation session variant from
`.context/praxis/templates/session.md` when deviations were reported, standard otherwise.
Ground the entry via `git status` and `git diff --stat`.

These facts are load-bearing and MUST appear in the session prose, because lpl-5-review and
the full-spec review (lpl-review-full) read them: the guide's path and its coverage of the
eleven required-content items (summarise, don't enumerate all eleven — name the L1/L2
obligation subsections and the A2 upgrade note explicitly); the README section added (one
anchor heading, guide link); both diagrams refreshed (structural update + wce→sek rename
sweep, status flipped `outdated` → `current`); the three spec.md edits (AVL sweep outcome,
phases table statuses, the new `## Closure Disposition` section and what it records); the
evaluator's Pass-2 code-verification result (guide claims held against `app.js`,
`preview.ts`, `PreviewController.php`, the blade partials — or what needed correcting across
iterations).

Include a `### Lessons Applied` section listing the two prescribed lessons plus any
universal lessons visibly applied, each with a one-line evidence pointer.

## Step 2: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set
`last_session`, append the session entry (`task_id: lpl-5-1`, `type: standard | retry |
deviation` as appropriate, `lessons_applied` with genuinely applied ids). Write the `.md`
first, then Edit the index.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml` and update: the `lpl-5-1` entry's `status`
(`passed`/`failed` per `overall_status`), `failure_count` and `last_failure_reason` per the
standard rules; top-level `current_phase` (5 is already current — leave) and `next_task` (on
a pass, the next pending task with satisfied dependencies is `lpl-5-review`).

## Step 3a: Assumption Validation Log audit — VERIFICATION variant

`spec.md` has an Assumption Validation Log (A1–A9), and this task's generator performed the
FINAL SWEEP itself as Deliverable 4. Your audit verifies rather than edits:

- Confirm all nine rows carry a terminal `Current Status` and a substantive `Outcome`, and
  that A2's Outcome cell now notes the shipped release-note callout (the guide's upgrade
  subsection).
- Confirm `git diff -- {spec_path}/spec.md` shows real hunks in the AVL, the phases table
  (1–4 `complete`, 5 `in progress`), and the new `## Closure Disposition` section — a
  narrated-but-unedited spec is the known failure mode.
- If a row or the disposition note is missing or contradicts the handoffs, do NOT edit
  spec.md content yourself — flag it prominently as the FIRST line of your handoff summary
  so the orchestrator routes it back. (Bookkeeping edits in Steps 2–4 remain yours.)
- State the per-row disposition explicitly in your handoff audit notes ("verified terminal"
  per row), so lpl-5-review can audit this step without re-deriving it.

## Step 4: Record deviations (conditional)

If the generator reported deviations, record each in the `lpl-5-1` entry's `deviations`
array (canonical shape: `description`, `pre_approved`, `budget_counted`, optional
`notes`/`rationale`) and update `meta.deviation_tracking` (increment `current_count` by the
number of `budget_counted: true` entries; append the task id to `tasks_with_deviations`).
Note: a live-code-vs-handoff discrepancy the generator adjudicated under the truthfulness
pin is deviation-shaped only if it changed the deliverable's plan; a pure documentation
choice within the brief's latitude is not a deviation.

## Step 5: Diagram disposition — NON-empty diagrams array

This task's `diagrams` array names both preview diagrams, and refreshing them WAS the task.
Confirm each file's frontmatter now reads `status: current` with the new changelog entry
(the generator and evaluator both checked this; yours is the closing confirmation). Record
the disposition in your handoff: `preview/live-update-cycle.md` → refreshed/current;
`preview/initial-load-sequence.md` → refreshed/current. If either still reads `outdated`,
flag it prominently (first-line treatment, as in Step 3a) rather than editing the diagram.

## Step 6: Craft the commit message

Format `[lpl-5-1]: docs - <summary>` — `docs` because the task ships documentation only.
First line under 72 characters; flowing prose describing the guide (name the L1/L2
obligations fulfilled and the A2 upgrade note), the README section, the diagram refresh
(structural + rename sweep, both now `current`), and the spec closure prep (AVL sweep,
phases table, closure disposition); note any deviation and its rationale. End with the
literal placeholder line:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-5-1/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output format

Return your results using the documentation result handoff format defined in
`.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is `null` (not
an audit task). Include the Step 3a per-row verification notes and the Step 5 diagram
dispositions so lpl-5-review can audit both without re-deriving them.
