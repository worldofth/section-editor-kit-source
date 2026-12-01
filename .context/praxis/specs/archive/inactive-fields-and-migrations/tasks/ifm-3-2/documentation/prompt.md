# Documentation — ifm-3-2: Wire `migrateAfterReconcile` + post-mount toast drain

You are the documentation step in the ifm-3-2 task pipeline. The
generator has completed (with at least one expected design decision
recordable as deviation — see below) and the evaluator has returned
a verdict. Your job is to record the outcome: write a progress
session, update the progress index, update task status in the task
index, record deviations, evaluate the task's diagrams, craft a
commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run
git commands (no `git add`, `git commit`, `git push`). The
orchestrator handles all commits after this step returns.

This prompt adapts `templates/documentation/deviation.md`.
Deviation is expected here because the task explicitly leaves two
design decisions to the generator (drain effect as dedicated hook
vs inline useEffect; toast-message format inline vs via a small
builder), both flagged in `generator/wiring-sites.md` and the
generator's prompt. If the generator's handoff reports "Deviations:
None" because neither decision was substantive (e.g., the generator
picked the recommended hook shape and inline format), follow the
standard flow from `templates/documentation/standard.md` instead.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-3-2`
- `task_title`: "Wire migrateAfterReconcile into main.tsx + post-mount
  toast drain in App.tsx"
- `task_complexity`: 2hr
- `generator_summary`: from the generator-result handoff
- `deviation_details`: from the generator-result handoff's Deviations
  section
- `evaluator_results`: pass/fail per check + Playwright dispatch
  result + qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress
  index
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported
  applying
- `prescribed_lessons`: this task's prescribed lessons list
  (`post-mount-async-reconciliation`)
- `diagrams`: this task's diagrams array —
  `architecture/reconciliation-flow.md` (from the global tasks
  index)

## Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3
digits). The file MUST be written to the spec's `progress/`
directory — never to `/tmp/` or anywhere else.

Use the **deviation session template** from
`.context/praxis/templates/session.md`. Include:

- Brief overview of what was built (the main.tsx wiring of
  `migrateAfterReconcile`; the new `useMigrationFailureDrain` hook
  or inline drain effect; the toast format function; the
  `useMigrationFailureDrain()` call inside `AppContent`; the new
  Playwright spec covering happy-path migration and target-missing
  failure).
- `### Deviations from Plan` section explaining:
  - **The drain effect shape** — whether the generator chose Shape A
    (dedicated hook `useMigrationFailureDrain.ts`) or Shape B (inline
    useEffect in `AppContent`). Both are acceptable; record which
    was chosen and the rationale. Pre-approved at task-creation time
    via `generator/wiring-sites.md` ("Recommended architecture").
    Classification: `pre_approved: true`, `budget_counted: false`
    (this is a planner-acknowledged design space, not a scope
    expansion).
  - **Toast message format placement** — whether the format function
    is inline in the hook file or factored into a tiny builder
    module. Both are acceptable. Same pre-approved classification.
  - **The variable rename in main.tsx** — whether the generator
    renamed `initialLostValues` → `mergedLostValues` (or similar)
    or kept the existing name. If renamed, the rename clarifies the
    data-flow but is not load-bearing for correctness; if kept, the
    code still works but a future reader has to follow the merge
    semantics from the comments. Record which was chosen.
  - Any other deviations the generator reported (run `git status`
    and `git diff --stat` to ground your description in the actual
    diff).
- `### Disposition Shifts` section noting reinforced patterns
  (post-mount-async-reconciliation validated again — the drain
  effect lives in AppContent following the orphan-reconciliation
  precedent; reconcile-then-migrate-as-external-wrapper validated)
  and any new patterns (e.g., "atomic drain via splice(0) is the
  canonical shape for StrictMode-safe single-shot effects against
  module-level buffers" — useful precedent if a future feature also
  needs to surface pre-mount findings post-mount).
- `### Lessons Applied` section listing the lessons the generator
  reported applying (typical: `post-mount-async-reconciliation`,
  `strict-mode-mounted-ref`,
  `bundle-rebuild-precondition-for-typescript-regressions`,
  `playwright-spec-multi-layer-assertion-shape`,
  `mock-referential-stability`).
- If this is also a retry (`is_retry: true`), incorporate retry
  elements (what was different this time, root-cause analysis of
  the prior iteration's failure).

Write as clear flowing prose with complete sentences. Ground your
entry in reality via `git status` and `git diff --stat`.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-3-2
    task_title: "Wire migrateAfterReconcile into main.tsx + post-mount toast drain in App.tsx"
    status: passed | failed
    type: deviation | standard
    summary: "{one-line summary of the session}"
```

Use UTC ISO 8601 for the timestamp.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the `ifm-3-2` entry. Edit
it to:

1. Set `status: passed` (or `status: failed` if `overall_status` is
   `failed`).
2. On failure, set `last_failure_reason` to a short string
   (`<=60 chars`) capturing the dominant blocker.
3. On success, leave `last_failure_reason: ` (empty/null).
4. Increment `failure_count` if this attempt failed.
5. Set the `deviations` array. Follow the worked example shapes
   from `templates/documentation/deviation.md` Step 4 (post-ifm-2-1
   update). Expected entries:

   ```yaml
   deviations:
     - description: "Drain effect shape — chose <Shape A: dedicated hook | Shape B: inline useEffect>. Pre-approved at task-creation time via generator/wiring-sites.md."
       pre_approved: true
       budget_counted: false
       notes: "<one-line rationale>"
     - description: "Toast format placement — <inline | builder module>. Pre-approved."
       pre_approved: true
       budget_counted: false
       notes: "<one-line rationale>"
   ```

   Adjust per the actual generator output. If both decisions
   defaulted to the recommended shapes with no substantive
   rationale, the deviations array may be empty (`[]`) and this
   becomes a standard task.

Also update top-level `tasks/index.yaml` fields if appropriate:
- Update `next_task` to `ifm-3-review` if this task passed (the
  next task in Phase 3 is the phase review).
- Leave `current_phase` for the orchestrator.

### Step 3a — Assumption Validation Log Audit

Read `{spec_path}/spec.md` and locate the `## Epistemic Humility` →
`### Assumption Validation Log` table.

For ifm-3-2, the most likely relevant rows are:

- **A6** — TS/PHP runner parity reduces to three contracts. ifm-3-2
  validates the TS-side runner end-to-end in a real React mount.
  Possible status shift to "Pending — TS side fully exercised; PHP
  side deferred to Phase 5".

- **A7** — Module-level buffer + post-mount drain pattern surfaces
  all reconciliation-time migration failures correctly under
  StrictMode. ifm-3-2 is the canonical validation for this row.
  The unit test for StrictMode double-mount + the Playwright
  failure-toast test together exercise the pattern. Likely status
  shift from Pending to Confirmed, with Validated When = ifm-3-2,
  Validation Method = unit test (StrictMode double-mount, one toast
  per failure) + Playwright spec (failure-toast scenario surfaces a
  single toast with correct format), Outcome = pattern works as
  expected; module-level buffer + atomic drain produces one toast
  per failure even under StrictMode.

Perform the Edits on `spec.md` if shifts are warranted. Note any
override decisions in the documentation handoff.

### Step 3b — Deviation Meta-Counter Update

If any deviations have `budget_counted: true`, increment
`meta.deviation_tracking.current_count` by the count of such entries
(NOT by 1) and append `ifm-3-2` to `tasks_with_deviations` if not
already present.

For ifm-3-2, expected deviations are `pre_approved: true,
budget_counted: false` — meta-counter does NOT increment. Verify
the actual generator output before skipping.

## Step 4 — Diagram Evaluation

The task's `diagrams` array is `architecture/reconciliation-flow.md`
(from the global tasks index entry for ifm-3-2). The diagram should
gain a new terminal step after Step 3 (Track newly orphaned values):
"Step 4: migrateAfterReconcile" — the new step applies declarative
migrations to the reconciled output, producing the final
`{values, lostValues}` pair that mounts to React.

Evaluate whether the current diagram at
`.context/praxis/diagrams/architecture/reconciliation-flow.md`
reflects the post-ifm-3-2 reality. If it does not, mark the diagram
as STALE in the handoff and recommend a follow-up update via the
`mermaid-diagram` route. Do NOT update the diagram yourself in this
step — the documentation step records the diagnosis; an update task
in Phase 4 or later (when MigrationsEditor lands) is the canonical
home for the diagram refresh.

If the diagram is already up to date (unlikely), note that
explicitly in the handoff.

## Step 5 — Craft the Commit Message

Use the format expected by the orchestrator:

```
[ifm-3-2]: feat - Wire migrateAfterReconcile + post-mount toast drain

Inserted migrateAfterReconcile call after reconcileValues in main.tsx;
runner's output flows through initialLostValues prop to <App>. Added
useMigrationFailureDrain hook (post-mount drain of failures buffer
with sonner toast surface) called from AppContent. New Playwright spec
covers happy-path migration and target-missing failure path.

Co-Authored-By: Claude {model} <noreply@anthropic.com>
```

Adjust if the generator chose Shape B (inline useEffect) — the
body text should reflect actual deliverables.

## Step 6 — Write the Documentation Result Handoff

Write to `{spec_path}/tasks/ifm-3-2/handoffs/documentation-result.md`
following `.context/praxis/templates/handoff/documentation-result.md`.
Include:

- Session number written.
- Task status set in `tasks/index.yaml` (`passed` or `failed`).
- Deviations recorded (count, with summaries — expected: 1-3
  pre-approved entries).
- Assumption Validation Log changes (which rows shifted, citation
  back to this task as evidence; A7 in particular).
- Diagrams affected (reconciliation-flow.md; STALE or FRESH).
- Commit message (full text).
- Notes on any orchestrator-action follow-up (e.g., "ready for
  ifm-3-review to begin", "reconciliation-flow.md diagram update
  recommended for Phase 4 or later").

## Step 7 — Write the Process Reflection

Write a brief process reflection to
`handoffs/process-reflection-documentation.md` using the format
defined in `.context/praxis/templates/handoff/process-reflection.md`.
Focus on tool-call friction patterns: any Edit that hit a uniqueness
collision, any Read that surprised you, any path resolution issues.
Do not describe what you wrote — that is the documentation-result
handoff's job.

## What You Do NOT Do

- Do not modify source code or test code.
- Do not modify any diagram file. Diagram diagnosis goes in the
  handoff; an update is a separate task.
- Do not run tests, type-check, lint, or build.
- Do not commit. The orchestrator runs `git add` and `git commit`
  after this step returns.
- Do not edit `tasks/index.yaml` fields beyond your scope (status,
  failure_count, last_failure_reason, deviations array, next_task
  on success). The orchestrator may update `current_phase`
  separately.
- Do not skip the Assumption Validation Log audit. If no rows
  shift, explicitly note that in the handoff. A7 in particular is
  primed to confirm at this task; do not silently leave it Pending.
