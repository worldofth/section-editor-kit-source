# Documentation — bsh-1-1: Coordinated boundary-honesty fix (H1 + H2 + H5 + XOR)

You are the documentation step. The generator and evaluator have completed. You record what
happened: a progress session, task-status updates, the Assumption Validation Log audit, a commit
message, and a process reflection. You do NOT modify source code, run tests, or make implementation
decisions.

This task may carry a **deviation** — the plan pre-flagged one likely in-scope deviation (the XOR
precondition landing as a route-level `validate_callback` rather than per-arg declarations), and the
coordinated-fix shape licenses third-level fixes uncovered via reconciliation tracing. Read the
generator handoff's Deviations section and the evaluator result before writing, and record any
deviation faithfully in the session and the task entry's `deviations` array.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other
state-changing git command. The orchestrator (`/work-next`) owns the commit step. Your commit message
goes back as the `commit_message` field of your handoff. Read-only git (`git status`, `git diff`,
`git diff --stat`, `git log`, `git show`) is allowed and encouraged to ground the session in reality.

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-1-1`), `task_title`,
`task_complexity` (4hr), `generator_summary`, `evaluator_results`, `overall_status`, `last_session`,
`is_retry`, `lessons_applied`, `prescribed_lessons`
(`handoff-runtime-read`, `premium-suite-default-test`, `test-failures-never-out-of-scope`), and
`diagrams` (empty — this task touches no diagram; the plan's Diagram Impact section is an explicit
no-touch verdict).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`). Write
`{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). NEVER write to `/tmp/`. Use
`.context/praxis/templates/session.md` as the structural starting point; choose the deviation variant
if the generator reported a deviation, otherwise standard (retry variant if `is_retry`).

Ground the entry in reality with `git status` and `git diff --stat`. Capture: which findings closed
(H1a/b/c, H2, H5, XOR) and how; the actual current location each site was found at; the XOR
args-layer expression chosen and whether it was a deviation; any third-level fix; the premium-suite
test outcome (count reflecting both suites). Include a `### Lessons Applied` section recording, for
each prescribed lesson, whether it was applied and how. Write as flowing prose.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit it: increment `total_sessions`, update
`last_session`, append a session entry (`number`, `timestamp`, `task_id: bsh-1-1`, `task_title`,
`status`, `type` standard|retry, `file`, `lessons_applied` with the genuinely-applied lesson IDs).
Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-1-1` entry: `status` (passed|failed from
`overall_status`); `failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief
reason if failed, cleared if passed); the `deviations` array (record any deviation the generator
reported). Top-level: `current_phase` (raise to 1 if lower); `next_task` per the priority order
(retry candidates with `failure_count < 3` → next pending whose dependencies are all passed/superseded
→ else null). On a clean pass, the next task is `bsh-1-review` (it depends only on `bsh-1-1`).

### Step 3a — Assumption Validation Log audit

`spec.md` has an Assumption Validation Log. Walk it as a checklist. The row relevant to this task is
**A1** (`error_log` with `[WCE]` prefix is the correct diagnostic sink for H1). If the H1
implementation landed and the premium tests pass green, A1's reality-test is satisfied by this phase —
but note that the spec routes A1's confirmation through the **Phase 1 review** (`bsh-1-review`) as a
Review Trigger. Use judgement: if the evidence here (idiom mirrored, tests green) supports advancing
A1 from `Pending` toward `Confirmed`, perform the Edit on `spec.md` (update `Current Status`,
`Validated When` = `Phase 1 (bsh-1-1)`, `Validation Method`, `Outcome`); if you judge confirmation
belongs at the review gate, leave A1 and record that override decision in your handoff's
"Assumption Log audit" notes. A2 and A3 are not in this task's scope. After any narrated row update,
run `git diff -- {spec_path}/spec.md` and confirm the hunk exists before declaring this step complete.

## Step 4 — Diagrams

`diagrams` is empty. Skip. (The plan's Diagram Impact section is a deliberate no-touch verdict — no
diagram is affected by additive logging + args declarations.)

## Step 5 — Commit message

Craft (do NOT run) a commit message in `[bsh-1-1]: type - summary` form. The primary deliverable is a
production-code repair (the silent-swallow + undeclared-precondition fixes) plus its regression net,
so the type is **`fix`**, not `test`. First line < 72 chars. Body in flowing prose naming the four
findings closed. Leave the Co-Authored-By line as the literal placeholder
`{orchestrator will substitute}`. Return it in the `commit_message` field.

## Step 6 — Process reflection

Write `{spec_path}/tasks/bsh-1-1/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on tool-call friction (failed Reads/Edits, hard-to-locate
files, index-edit retries) — not on what you documented.

## Output

Return per `handoff/documentation-result.md`: session path, final status, top-level index fields
updated, the commit message, the Assumption Log audit notes, and any follow-on items. The
`audit_summary` block is `null` — this is not an audit-style task.
