# Documentation — bsh-2-1: Mirror addAdminNotice into ConfigFileManager (H3)

You are the documentation step. The generator and evaluator have completed. You record what happened:
a progress session, task-status updates, the Assumption Validation Log audit, a commit message, and a
process reflection. You do NOT modify source code, run tests, or make implementation decisions.

This task is a well-specified mirror of a named in-repo sibling (`ConfigLoader::addAdminNotice`) with
no pre-flagged deviation branch. A deviation is therefore unexpected — but read the generator handoff's
Deviations section before writing, and if one is reported (e.g. the mirror could not be applied
verbatim), record it faithfully in the session and the task entry's `deviations` array.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other
state-changing git command. The orchestrator (`/work-next`) owns the commit step. Your commit message
goes back as the `commit_message` field of your handoff. Read-only git (`git status`, `git diff`,
`git diff --stat`, `git log`, `git show`) is allowed and encouraged to ground the session in reality.

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-2-1`), `task_title`,
`task_complexity` (2hr), `generator_summary`, `evaluator_results`, `overall_status`, `last_session`,
`is_retry`, `lessons_applied`, `prescribed_lessons`
(`fixture-isolation-for-round-trip-tests`, `handoff-runtime-read`, `premium-suite-default-test`,
`test-failures-never-out-of-scope`), and `diagrams` (empty — this task touches no diagram; the plan's
Diagram Impact section is an explicit no-touch verdict for H3, a config-load-time admin-notice surface).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`). Write `{spec_path}/progress/session-{NNN}.md`
(zero-padded to 3 digits). NEVER write to `/tmp/`. Use `.context/praxis/templates/session.md` as the
structural starting point; choose the standard variant (retry variant if `is_retry`; deviation variant
only if the generator reported a deviation).

Ground the entry in reality with `git status` and `git diff --stat`. Capture: the new `addAdminNotice`
method and the three sites surfaced (constructor / `listSections` / `listPostTypes`) with the actual
current location each was found at; the basename-scoping / esc_html guardrail held; the free-suite test
outcome (count reflecting both suites). Include a `### Lessons Applied` section recording, for each
prescribed lesson, whether it was applied and how. Write as flowing prose.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit it: increment `total_sessions`, update
`last_session`, append a session entry (`number`, `timestamp`, `task_id: bsh-2-1`, `task_title`,
`status`, `type` standard|retry, `file`, `lessons_applied` with the genuinely-applied lesson IDs).
Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-2-1` entry: `status` (passed|failed from
`overall_status`); `failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief
reason if failed, cleared if passed); the `deviations` array (record any deviation the generator
reported). Top-level: `current_phase` (raise to 2 if lower); `next_task` per the priority order (retry
candidates with `failure_count < 3` → next pending whose dependencies are all passed/superseded → else
null). On a clean pass, the next task is `bsh-2-review` (it depends only on `bsh-2-1`).

### Step 3a — Assumption Validation Log audit

`spec.md` has an Assumption Validation Log (A1, A2, A3). Walk it as a checklist. **None of the three
rows is in this task's scope**: A1 is the Phase 1 `error_log` sink (already Confirmed), A2 is the Phase
3 H4 log-signal/noise question, and A3 is the carved-out `sectionPath`/`PreviewFailure` cluster
(already Confirmed from spec authoring). H3 reality-tests no spec assumption, so make no edit to the
AVL — record in your handoff's "Assumption Log audit" notes that the log was walked and no row applies
to bsh-2-1.

## Step 4 — Diagrams

`diagrams` is empty. Skip. (The plan's Diagram Impact section is a deliberate no-touch verdict — the H3
admin notice is a config-load-time surface, not the editor validation flow that
`architecture/validation-flow.md` depicts.)

## Step 5 — Commit message

Craft (do NOT run) a commit message in `[bsh-2-1]: type - summary` form. The primary deliverable is a
production-code repair (the silent-swallow fix at three sites) plus its regression net, so the type is
**`fix`**, not `test`. First line < 72 chars. Body in flowing prose naming H3 and the three sites
surfaced. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.
Return it in the `commit_message` field.

## Step 6 — Process reflection

Write `{spec_path}/tasks/bsh-2-1/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on tool-call friction (failed Reads/Edits, hard-to-locate
files, index-edit retries) — not on what you documented.

## Output

Return per `handoff/documentation-result.md`: session path, final status, top-level index fields
updated, the commit message, the Assumption Log audit notes (the no-applicable-row finding), and any
follow-on items. The `audit_summary` block is `null` — this is not an audit-style task.
