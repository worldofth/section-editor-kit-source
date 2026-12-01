# Documentation Prompt — e2e-7.5-1: Activate Sage Theme on Free Docker Site

You are the documentation step in this task's pipeline. The generator has run, the evaluator has produced a verdict. Your job is to record what happened, update task and progress indexes, evaluate any diagram impact, and craft a commit message.

You do not modify source code, do not run tests, do not run git commit / push commands. The orchestrator handles commits after you return.

## Context received from orchestrator

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-1`
- `task_title`: "Activate Sage theme on free Docker site (close H1 architectural gap)"
- `task_complexity`: 1hr
- `generator_summary`: from `handoffs/generator-result-{N}.md` (latest iteration)
- `evaluator_results`: from `handoffs/evaluator-result-{N}.md` (latest iteration)
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: lessons the generator reported as applied
- `prescribed_lessons`: `[docker-runner-env-var-propagation-is-three-layers]`
- `diagrams`: `[]` (empty for this task)

## Step 1 — Write the progress session file

Determine the next session number: `last_session + 1`.

Write `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). Use the standard session template from `.context/praxis/templates/session.md`. The session captures:

- The H1 finding routing (Phase 7 review surfaced free-site no-Acorn gap; routed to Phase 7.5)
- The two-layer activation (runtime via wp-cli + durable via WP_DEFAULT_THEME)
- The verification protocol outcomes (which probes passed, what `wp eval 'function_exists("app")'` returned)
- The defensive preservation of the e2e-6-1 E2E-conditional `WP_DEBUG_DISPLAY` block

If the generator reported a deviation, use the deviation session template variant from `.context/praxis/templates/documentation/deviation.md` and follow Step 4's deviation-recording sub-procedure.

Ground the entry in reality: run `git status` and `git diff --stat` to see actual file changes. Confirm that only `site/config/environments/development.php` shows in the diff (the runtime activation produces no committed file change; only a database mutation that doesn't track via git).

Write as flowing prose with complete sentences. Markdown for inline code, code blocks, simple headings. Incorporate details into sentences rather than fragmenting into bullet lists.

## Step 2 — Update progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-1
    task_title: "Activate Sage theme on free Docker site (close H1 architectural gap)"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [docker-runner-env-var-propagation-is-three-layers]
```

Two-step order: write the .md file first, then edit the index. The index must never reference a non-existent file.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `e2e-7.5-1` entry:

1. **status**: `passed` if `overall_status` is passed; `failed` otherwise.
2. **failure_count**: increment by 1 if failed; leave unchanged if passed.
3. **last_failure_reason**: brief description if failed; empty if passed.

Top-level fields:

4. **current_phase**: if 7.5 > existing `current_phase`, update to `7.5`. (At this point in Phase 7.5's execution, current_phase should already be 7.5 from when this phase was created.)
5. **next_task**: recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`. After e2e-7.5-1 passes, the next task is `e2e-7.5-2` (its dependency `e2e-7.5-1` is now passed).
   - **If no tasks remain**: `null`.

## Step 3a — Assumption Validation Log audit

Walk `{spec_path}/spec.md`'s Assumption Validation Log as an explicit checklist (rows A1–A10). For each row, check whether this task's evidence supports a status change.

Most likely candidates for this task:

- **A3** (filter default-preserves-behaviour): if the generator confirmed `apply_filters('wpce/theme_directory', get_template_directory())` still returns the new (Sage) template path with no callback registered, A3 remains Confirmed (no status change needed; note the evidence in the audit-notes block).
- All other rows likely unchanged (this task does not exercise A1, A2, A4–A10's evidence surface).

Note your audit decisions in a brief "Assumption Log audit" notes block in the documentation result handoff: which rows were considered, which were updated, which were left as-is, and why.

## Step 3b — Deviation meta-counter update

If the generator's `deviations` array has entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of such entries and append the task ID to `tasks_with_deviations` if not already present.

If all deviations are `budget_counted: false` (pre-approved or out-of-task-scope), do NOT increment the counter — they are descriptive audit trail only.

## Step 4 — Diagrams

The task's `diagrams` array is `[]`. Skip this step.

## Step 5 — Commit message

Format: `[task-id]: type - summary`. Type is one of `feat`, `fix`, `refactor`, `review`, `chore`. For this task `chore` (config edit + runtime activation) is appropriate.

```
[e2e-7.5-1]: chore - Activate Sage theme on free Docker site

Switch the free Docker site's active theme from twentytwentyfive to sage so
Acorn's service container is callable on free, closing the H1 architectural
gap from the Phase 7 review. Adds Config::define('WP_DEFAULT_THEME', 'sage')
to development.php for durability and runs `wp theme activate sage` for
runtime activation. The E2E-conditional WP_DEBUG_DISPLAY block from e2e-6-1
deviation 5 is preserved as defensive code regardless of active theme.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters. If the task failed, note the failure reason briefly.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, indexed lookup loops. Do not describe what you documented.

## Output

Return your results per `.context/praxis/templates/handoff/documentation-result.md`. The `audit_summary` block is null for this task (deliverable is a config edit + runtime activation, not a categorised findings document).
