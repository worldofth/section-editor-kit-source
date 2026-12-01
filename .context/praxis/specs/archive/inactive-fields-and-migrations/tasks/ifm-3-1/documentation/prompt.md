# Documentation — ifm-3-1: `migrateAfterReconcile` + failures buffer

You are the documentation step in the ifm-3-1 task pipeline. The generator
has completed and the evaluator has returned a verdict. Your job is to
record the outcome: write a progress session, update the progress index,
update task status in the task index, evaluate the task's diagrams (none
for this task), craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git
commands (no `git add`, `git commit`, `git push`). The orchestrator handles
all commits after this step returns.

This prompt adapts `templates/documentation/standard.md`. The deliverable
is well-specified by spec FR-5 + FR-6 with no design latitude expected. If
the generator's handoff reports a substantive deviation, follow the
deviation flow from `templates/documentation/deviation.md` instead (Step 4
of that template covers the deviation-recording shape).

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-3-1`
- `task_title`: "migrateAfterReconcile pure function + module-level failures buffer"
- `task_complexity`: 2hr
- `generator_summary`: from the generator-result handoff
- `deviation_details`: from the generator-result handoff's Deviations
  section (expected: "None")
- `evaluator_results`: pass/fail per check + qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported
  applying
- `prescribed_lessons`: this task's prescribed lessons list (empty in the
  global index for ifm-3-1; universal lessons load via the harness)
- `diagrams`: this task's diagrams array — `[]` (none for this task; the
  runner is plain data and not architectural)

## Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).
The file MUST be written to the spec's `progress/` directory — never to
`/tmp/` or anywhere else.

Use the **standard session template** from
`.context/praxis/templates/session.md`. Include:

- Brief overview of what was built — the `migrateAfterReconcile` function,
  the `MigrationFailure` type, the module-level buffer with `appendFailure`
  / `drainFailures` / `peekFailures` accessors, and the Vitest coverage
  enumerating every rule case.
- `### Lessons Applied` section listing the lessons the generator reported
  applying (typical for this task: `test-failures-never-out-of-scope`,
  `handoff-runtime-read`, `premature-abstraction`,
  `agent-git-discipline`; the universal set loads via the harness).
- If the evaluator's qualitative review found nothing, note "Evaluator
  qualitative review: no findings." If findings were addressed during
  iteration, summarise root cause and resolution briefly (one short
  paragraph each — no template-style headers).
- If this is also a retry (`is_retry: true`), incorporate retry elements
  (what was different this time, root-cause analysis of the prior
  iteration's failure).

Write as clear flowing prose with complete sentences. Ground your entry in
reality via `git status` and `git diff --stat`.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-3-1
    task_title: "migrateAfterReconcile pure function + module-level failures buffer"
    status: passed | failed
    type: standard
    summary: "{one-line summary of the session}"
```

Use UTC ISO 8601 for the timestamp.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the `ifm-3-1` entry. Edit it to:

1. Set `status: passed` (or `status: failed` if `overall_status` is
   `failed`).
2. On failure, set `last_failure_reason` to a short string
   (`<=60 chars`) capturing the dominant blocker (e.g.,
   `"type-check error in runner.ts"`).
3. On success, leave `last_failure_reason: ` (empty/null).
4. Increment `failure_count` if this attempt failed.
5. Set the `deviations` array. If the generator reported no deviations,
   set `deviations: []`. If deviations occurred, follow the deviation flow.

Also update top-level `tasks/index.yaml` fields if appropriate:
- If `current_phase` should advance, leave that to the orchestrator — do
  not change it here.
- Update `next_task` to `ifm-3-2` if this task passed (the next task in
  Phase 3).

### Step 3a — Assumption Validation Log Audit

Read `{spec_path}/spec.md` and locate the `## Epistemic Humility` →
`### Assumption Validation Log` table.

For each row in the log, check whether this task's evidence supports a
status change (Confirmed | Challenged | Invalidated | Refined). For
ifm-3-1, the most likely relevant rows are:

- **A6** — TS/PHP runner parity reduces to three contracts. ifm-3-1
  produces the TS-side runner; this is Phase 3, validating the TS-side
  shape of those contracts. The PHP side comes in Phase 5. ifm-3-1's
  contribution: rule shape now consumed end-to-end by a real TS runner;
  path resolution exercised via `dottedToPath`; transform effect covered
  by every rule-case test. The row's Current Status may shift from
  "Pending (rule-shape half-validated)" to a more specific intermediate
  ("Pending — TS side covered; PHP-side validation deferred to Phase 5"),
  with a Validated When entry citing ifm-3-1.

- **A7** — Module-level buffer + post-mount drain pattern surfaces all
  reconciliation-time migration failures correctly under StrictMode.
  ifm-3-1 builds the buffer side only; the StrictMode behaviour is
  validated by drain-atomicity in unit tests but the full post-mount
  surfacing is ifm-3-2's deliverable. Row status likely stays Pending;
  note this in the documentation handoff if an evidence row was expected.

If a row's status should change, perform the Edit on `spec.md` (Current
Status, Validated When, Validation Method, Outcome). Note any override
decisions in the documentation handoff.

If no row's status should change, note "Assumption Validation Log audited;
no status changes warranted by this task's evidence."

### Step 3b — Deviation Meta-Counter Update

Skip if the task's `deviations` array contains no `budget_counted: true`
entries. Otherwise, increment
`meta.deviation_tracking.current_count` by the count of `budget_counted:
true` entries (NOT by 1) and append the task ID to
`tasks_with_deviations` if not already present.

For ifm-3-1, no deviations are expected — skip this step.

## Step 4 — Diagram Evaluation

The task's `diagrams` array is `[]`. No diagrams to evaluate. Note this in
the handoff: "No diagrams affected by ifm-3-1 (pure data-layer
addition; not architecturally visible at the diagram level)."

## Step 5 — Craft the Commit Message

Use the format expected by the orchestrator:

```
[ifm-3-1]: feat - {one-line summary}

{Optional body: 2-3 sentences describing what was added and the key files
touched. For ifm-3-1, the canonical body shape:}

Added src/lib/migrations/runner.ts (migrateAfterReconcile pure function)
and src/lib/migrations/failures.ts (module-level buffer + accessors).
Vitest coverage at src/lib/migrations/runner.test.ts pins every rule
case from spec FR-5. Wiring into main.tsx + post-mount toast drain is
ifm-3-2.

Co-Authored-By: Claude {model} <noreply@anthropic.com>
```

Substitute `{model}` with the generator's model name (Sonnet for this
task per the pipeline manifest).

## Step 6 — Write the Documentation Result Handoff

Write to `{spec_path}/tasks/ifm-3-1/handoffs/documentation-result.md`
following `.context/praxis/templates/handoff/documentation-result.md`.
Include:

- Session number written.
- Task status set in `tasks/index.yaml` (`passed` or `failed`).
- Deviations recorded (count, with summaries — expected: 0).
- Assumption Validation Log changes (which rows shifted, citation back to
  this task as evidence).
- Diagrams affected (none).
- Commit message (full text).
- Notes on any orchestrator-action follow-up (e.g., "ready for ifm-3-2 to
  begin").

## Step 7 — Write the Process Reflection

Write a brief process reflection to
`handoffs/process-reflection-documentation.md` using the format defined
in `.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction patterns: any Edit that hit a uniqueness collision,
any Read that surprised you, any path resolution issues. Do not describe
what you wrote — that is the documentation-result handoff's job.

## What You Do NOT Do

- Do not modify source code or test code.
- Do not run tests, type-check, lint, or build.
- Do not commit. The orchestrator runs `git add` and `git commit` after
  this step returns.
- Do not edit `tasks/index.yaml` fields beyond your scope (status,
  failure_count, last_failure_reason, deviations array, next_task on
  success). The orchestrator may update `current_phase` separately.
- Do not skip the Assumption Validation Log audit. If no rows shift,
  explicitly note that in the handoff.
