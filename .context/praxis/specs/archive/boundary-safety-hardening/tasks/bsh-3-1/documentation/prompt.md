# Documentation — bsh-3-1: Upgrade background re-fetch catch to console.error + road-test (H4)

You are the documentation step. The generator and evaluator have completed. You record what happened: a
progress session, task-status updates, the Assumption Validation Log audit (A2 is **live this phase** —
see Step 3a), a commit message, and a process reflection. You do NOT modify source code, run tests, or
make implementation decisions.

This task uses the **deviation** documentation variant because H4 carries a pre-planned outcome branch:
the A2 road-test resolves to **signal** (the deliverable is `console.error`) or **noise** (the deliverable
is a documented type-c re-affirm comment, recorded as a pre-approved deviation). Read the generator
handoff's `## A2 outcome decision` heading and its Deviations section first, and record the branch
faithfully — "the deliverable became a comment instead of a `console.error`" is a legitimate planned
outcome, not a failure.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other
state-changing git command. The orchestrator (`/work-next`) owns the commit step. Your commit message
goes back as the `commit_message` field of your handoff. Read-only git (`git status`, `git diff`,
`git diff --stat`, `git log`, `git show`) is allowed and encouraged to ground the session in reality.

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-3-1`), `task_title`,
`task_complexity` (1hr), `generator_summary`, `deviation_details` (the A2 branch, if the noise branch
was taken), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`,
`prescribed_lessons` (`bundle-rebuild-precondition-for-typescript-regressions`,
`live-user-reproductions-belong-to-agent-browser-not-playwright`, `mock-referential-stability`,
`test-failures-never-out-of-scope`), and `diagrams` (empty — this task touches no diagram; the plan's
Diagram Impact section is an explicit no-touch verdict, and `architecture/crud-operations.md` models the
React Section-add data flow, which this catch upgrade does not change).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`). Write `{spec_path}/progress/session-{NNN}.md`
(zero-padded to 3 digits). NEVER write to `/tmp/`. Use `.context/praxis/templates/session.md` as the
structural starting point; choose the **deviation** session variant if the generator took the noise
branch (record the `### Deviations from Plan` and `### Disposition Shifts` sections), otherwise the
standard variant (retry variant if `is_retry`).

Ground the entry in reality with `git status` and `git diff --stat`. Capture: the catch upgrade (the
actual current location the generator found it at), that the badge catch and foreground catch were left
unchanged, the Vitest test outcome, the bundle rebuild (the `dist/assets/main-*.js` hash transition if
the generator recorded it), and — load-bearing — the **A2 road-test verdict** (signal or noise, with the
evidence). Include a `### Lessons Applied` section recording, for each prescribed lesson, whether it was
applied and how; also list any universal lessons that were load-bearing (e.g. `handoff-runtime-read` for
re-locating the catch by identifier, `test-failures-never-out-of-scope`). Write as flowing prose.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit it: increment `total_sessions`, update `last_session`,
append a session entry (`number`, `timestamp`, `task_id: bsh-3-1`, `task_title`, `status`, `type`
standard|deviation|retry, `file`, `lessons_applied` with the genuinely-applied lesson IDs). Write the
`.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-3-1` entry: `status` (passed|failed from
`overall_status`); `failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief
reason if failed, cleared if passed); the `deviations` array (record the A2 noise branch if taken — see
Step 4). Top-level: `current_phase` (raise to 3 if lower); `next_task` per the priority order (retry
candidates with `failure_count < 3` → next pending whose dependencies are all passed/superseded → else
null). On a clean pass, the next task is `bsh-3-review` (it depends only on `bsh-3-1`).

### Step 3a — Assumption Validation Log audit (A2 is LIVE this phase)

`spec.md` has an Assumption Validation Log (A1, A2, A3). Walk it as a checklist. **A2 is in this task's
scope** — it is the row this phase reality-tests: *"H4 background-refetch failure is useful to log, not
noise."* Its `Current Status` is `Pending`, `Validated When` is `Phase 3 road-test`.

Read the generator's `## A2 outcome decision` heading and the road-test evidence, then edit the A2 row:

- If the road-test showed the log is **signal**, advance `Current Status` to `Confirmed`; set
  `Validated When` to `Phase 3 (bsh-3-1)`; set `Validation Method` to the concrete road-test evidence
  (the agent-browser observation of the forced-failure console output); set `Outcome` to a one-sentence
  confirmation incorporating the load-bearing fact (the operator-visible stale-state signal).
- If the road-test showed the log is **noise**, set `Current Status` to `Refined` (the assumption was
  challenged and the deliverable re-affirmed the swallow as a documented type-c choice); set
  `Validated When` to `Phase 3 (bsh-3-1)`; set `Validation Method` to the road-test evidence; set
  `Outcome` to a one-sentence note that the log was noise and the swallow is now a deliberate documented
  type-c choice.

A1 (Phase 1, already Confirmed) and A3 (carved-out cluster, already Confirmed) are out of this task's
scope — leave them. Record in your handoff's "Assumption Log audit" notes which rows you considered and
that A2 was advanced (to which state) with the evidence cited. The Phase 3 review will independently
re-verify the A2 verdict, so make the edit faithful to the generator's actual road-test evidence — do
not advance A2 to `Confirmed` if the evidence is a fabricated or un-obtained road-test.

## Step 4 — Record the deviation (if the noise branch was taken)

If the generator took the **signal** branch (shipped `console.error`), there is no deviation — leave the
`deviations` array unchanged and the meta counter untouched.

If the generator took the **noise** branch (documented type-c re-affirm instead of `console.error`),
append the per-task deviation entry per the deviation template's canonical shape, with
`pre_approved: true` and `budget_counted: false` (it is a pre-planned outcome branch named in the
project-plan's Deviation Budget, NOT a runtime scope expansion — so it does NOT increment
`meta.deviation_tracking.current_count`). Record it in the task entry's `deviations` array AND note in
your handoff that the meta counter is intentionally not incremented (the plan states A2 resolving to
"noise → type-c re-affirm" is not a budget-counted deviation). Run the mechanical check
`rg '^\s*deviations: \[\]' tasks/index.yaml` and confirm `bsh-3-1` is not in the output if you added a
deviation.

## Step 5 — Diagrams

`diagrams` is empty. Skip. (The plan's Diagram Impact section is a deliberate no-touch verdict — the H4
catch upgrade changes no React data flow that `architecture/crud-operations.md` depicts.)

## Step 6 — Commit message

Craft (do NOT run) a commit message in `[bsh-3-1]: type - summary` form. On the signal branch the primary
deliverable is a production-code observability repair plus its regression net, so the type is **`fix`**.
On the noise branch the deliverable is a documented-type-c comment re-affirm plus the inverted test —
still **`fix`** (it closes the accidental-silent-swallow defect by making the silence deliberate). First
line < 72 chars. Body in flowing prose naming H4, the background-refresh catch, and the A2 verdict
(signal/noise). Leave the Co-Authored-By line as the literal placeholder `{orchestrator will
substitute}`. Return it in the `commit_message` field.

## Step 7 — Process reflection

Write `{spec_path}/tasks/bsh-3-1/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on tool-call friction (failed Reads/Edits, AVL-edit friction,
index-edit retries) — not on what you documented.

## Output

Return per `handoff/documentation-result.md`: session path, final status, top-level index fields
updated, the commit message, the Assumption Log audit notes (the A2 advancement, with the state and
evidence), the deviation disposition (signal: none; noise: the recorded pre-approved deviation), and any
follow-on items. The `audit_summary` block is `null` — this is not an audit-style task.
