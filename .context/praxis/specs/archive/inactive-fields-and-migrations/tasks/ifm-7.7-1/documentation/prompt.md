# Documentation — ifm-7.7-1: Generalise SectionHandleSelect into ScopeHandleSelect

You are the documentation step in the task pipeline. The generator has completed and evaluator results are available. Your job is to record what happened, update task status, and craft a commit message.

You do NOT modify source code. You do NOT run tests. You do NOT run git state-changing commands (`git add`, `git commit`, `git push`, `git reset`, `git rebase`). Read-only git commands (`git status`, `git diff`, `git log`) are encouraged.

## Context

Spec path: `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/`
Task ID: `ifm-7.7-1`
Task title: `Mass-migration content-type handle dropdown — refactor SectionHandleSelect into generalised ScopeHandleSelect`

You receive the orchestrator's context bundle (generator summary, evaluator results, overall status, last session number, retry flag, prescribed lessons, diagrams).

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from the progress index. Write to:

```
/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/session-{NNN}.md
```

Use `.context/praxis/templates/session.md`. Standard variant unless `is_retry` is true.

Ground the entry in reality via `git status` and `git diff --stat`. The generator's report tells you what was intended; the filesystem tells you what actually happened.

Include a `### Lessons Applied` section. The prescribed lessons for this task are:

- `portal-container-radix` (weight 2)
- `playwright-spec-multi-layer-assertion-shape` (weight 4)
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5)
- `refactors-replace` (weight 3)

For each, record whether it was applied and the generator's description of how it influenced implementation.

Capture the architectural-decision outcome (A / B / C from the three-outcome framework in the generator's `integration-sites.md`) explicitly in the session prose — which outcome was chosen, why, and what was rejected.

### Step 2: Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to `sessions` with:
   - `number`, `timestamp` (ISO), `task_id: ifm-7.7-1`, `task_title`, `status`, `type: standard | retry`, `file: session-{NNN}.md`, `lessons_applied: [...]`

### Step 3: Update Task Status and Index Fields

Edit `tasks/index.yaml`:

**Task-level fields** (find the `ifm-7.7-1` entry):

1. **status**: `passed` or `failed` based on `overall_status` (honour any `task_status_intent` from the orchestrator)
2. **failure_count**: increment by 1 on `failed`; leave unchanged on `passed`
3. **last_failure_reason**: brief description if failed; empty on passed

**Top-level fields**:

4. **current_phase**: if `7.7 > current_phase`, update to `7.7`; otherwise leave unchanged
5. **next_task**: apply the priority algorithm (retry candidates → next pending by phase). For this phase the likely next task is `ifm-7.7-2` if ifm-7.7-1 passes and dependencies allow.

After updating, check if all tasks in phase 7.7 are now `passed`/`superseded`. Phase 7.7 completion triggers the review task (`ifm-7.7-review`).

### Step 3a: Assumption Validation Log Audit

Check `spec.md`'s Assumption Validation Log. The likely candidates this task affects:

- A3 (Dropdown path picker UX) is `Confirmed` — not affected by this refactor
- No new assumption is introduced by this task

If the evidence does not support a row change, note the no-op decision under "Assumption Log audit" in the documentation result handoff.

### Step 3b: Deviation Meta-Counter Update

If the generator's `deviations` array contains entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count and append `ifm-7.7-1` to `tasks_with_deviations` if not already present.

The architectural-decision outcome is `pre_approved: true, budget_counted: false` — does NOT increment the counter.

Runtime discoveries (e.g., a Radix Select primitive missing a prop, an REST endpoint that didn't behave as expected) are `budget_counted: true` and DO increment.

### Step 4: Evaluate Diagrams

The task's `diagrams` array in `tasks/index.yaml` is empty for ifm-7.7-1. Skip this step.

### Step 5: Craft the Commit Message

Use the `[task-id]: type - message` format. The commit type selector:

- This task is a **refactor** with cleanup, plus tests pinning the new component. The PRIMARY deliverable is `refactor` (production code is restructured without changing user-visible behaviour — the dropdown UI replaces a free-text input on the content-type tab, but both surfaces converge on a consistent control; the section tab is functionally equivalent). 
- If the architectural decision was Outcome B or C (a new or extended REST endpoint adds genuine new capability), the commit type may be `feat` — pick based on whether the user-visible surface gains a feature (`feat`) or restructures without behaviour change (`refactor`).

```
[ifm-7.7-1]: <refactor|feat> - <summary under 72 chars>

<Body: what changed and why. Name the architectural-decision outcome
(A / B / C) explicitly. Reference the SectionHandleSelect deletion and
the new ScopeHandleSelect component. Cite the prescribed lessons that
shaped the refactor (refactors-replace for full deletion;
portal-container-radix for Select threading;
playwright-spec-multi-layer-assertion-shape for spec updates).>

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder. The orchestrator substitutes the committing model's name at commit time.

### Step 6: Write Process Reflection

Write to `handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Write to `handoffs/documentation-result-{iteration}.md`.
