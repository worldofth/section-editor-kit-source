# Documentation — ifm-7.7-2: Diagnose and fix mass-migration content-type preview zero-results

You are the documentation step in the task pipeline. The generator has completed and evaluator results are available. Your job is to record what happened, update task status, and craft a commit message.

You do NOT modify source code. You do NOT run tests. You do NOT run git state-changing commands. Read-only git commands (`git status`, `git diff`, `git log`) are encouraged.

## Context

Spec path: `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/`
Task ID: `ifm-7.7-2`
Task title: `Mass-migration content-type preview zero-results — diagnose and fix divergence with React reconcile path`

This task uses the **deviation** documentation variant because `requires_human_review: true` and runtime deviations are expected.

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from the progress index. Write to:

```
/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/session-{NNN}.md
```

Use `.context/praxis/templates/session.md`. Deviation variant.

Ground the entry in reality via `git status` and `git diff --stat`. Capture in the session prose:

- The **outcome decision** (A / B / C) the generator made
- The **diagnostic findings** that supported the choice (one paragraph summary; full findings are in the generator handoff)
- The **rejected outcomes** with their one-sentence rationale
- The fix shape implemented (which files, which test coverage)

Include a `### Lessons Applied` section. The prescribed lessons:

- `cross-source-schema-parity` (weight 5)
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5)
- `wp-cross-plugin-hook-contract` (weight 3)
- `host-vs-container-path-discipline` (weight 3)
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

For each, record whether it was applied and how. Note explicitly whether the cross-source parity discipline was exercised (Outcome B) or correctly not applied (Outcome A or C).

### Step 2: Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to `sessions` with `task_id: ifm-7.7-2`, `type: standard | retry`, and `lessons_applied: [...]`

### Step 3: Update Task Status and Index Fields

Edit `tasks/index.yaml`:

1. **status**: `passed` or `failed` based on `overall_status` (honour `task_status_intent`)
2. **failure_count**: increment by 1 on `failed`; leave unchanged on `passed`
3. **last_failure_reason**: brief description if failed; empty on passed
4. **current_phase**: update to 7.7 if higher than current
5. **next_task**: apply the priority algorithm — likely `ifm-7.7-3` after ifm-7.7-2 passes

Phase 7.7 completion triggers `ifm-7.7-review` after all three implementation tasks pass.

### Step 3a: Assumption Validation Log Audit

This task may affect assumptions in `spec.md`'s log:

- A4 (Premium plugin can read free-plugin migration types directly): if Outcome A required new cross-plugin contract work, the assumption may need refinement
- A6 (TS/PHP runner parity reduces to three contracts): if Outcome B exercised the parity surface, the assumption status may strengthen

For each row in the log, check whether the task's evidence supports a status change. If yes, Edit the row's `Current Status`, `Validated When`, `Validation Method`, and `Outcome` fields. If no, note the no-op decision in the documentation handoff.

### Step 3b: Deviation Meta-Counter Update

The architectural-decision outcome is `pre_approved: true, budget_counted: false` — does NOT increment.

Runtime deviations (e.g., a `_wce_data` shape that didn't match the architectural-question's predictions, a fix that required broader changes than scoped) are `budget_counted: true` and DO increment.

Count `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by the count, append `ifm-7.7-2` to `tasks_with_deviations` if not present.

### Step 4: Evaluate Diagrams

The task's `diagrams` array in `tasks/index.yaml` is empty for ifm-7.7-2. Skip.

If the fix significantly changed the mass-migration data flow architecture (especially Outcome B), consider invoking `/mermaid-diagram update-status .context/praxis/diagrams/architecture/reconciliation-flow.md outdated "Code changed in task ifm-7.7-2: tabs-nested content-type migration path now exercised"` to flag for human review.

### Step 5: Craft the Commit Message

Commit type selector:

- Outcome A or C (PHP-only fix in the mass-migration runner / REST controller): `fix` — repairs a bug
- Outcome B (cross-source parity fix with new fixture coverage): `fix` (primary deliverable is the bug repair; the new fixture is supporting evidence) — pick `fix` per the commit-type-selector "task that adds tests AND fixes a bug is `fix`, not `test`" rule

```
[ifm-7.7-2]: fix - <summary under 72 chars>

<Body: name the outcome decision (A / B / C) and the diagnostic
evidence that supported it. Describe the fix shape (which files,
which tests). Cite the lessons that shaped the work: cross-source-
schema-parity if Outcome B; live-user-reproductions-belong-to-agent-
browser-not-playwright for the agent-browser validation; section-
callsites-must-mirror-reconciliations-recursive-descent as the
architectural anchor.>

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder.

### Step 6: Write Process Reflection

Write to `handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Write to `handoffs/documentation-result-{iteration}.md`.
