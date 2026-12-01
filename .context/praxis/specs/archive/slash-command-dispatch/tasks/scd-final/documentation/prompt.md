# Documentation — scd-final: Spec completion documentation

You are the documentation step in the scd-final task pipeline. The generator step has completed (two YAML edits: active.yaml entry removed, completed.yaml entry appended) and the evaluator has confirmed the edits landed cleanly. Your job is to write the final progress session for the `slash-command-dispatch` spec, update the task index to mark scd-final passed, update the top-level `current_phase` and `next_task` fields appropriately for spec closure, and craft a commit message.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: `15min`
- `generator_summary`: What the generator reported (two YAML edits)
- `evaluator_results`: Pass/fail per phase (S, P, Q; Po skipped with documented rationale)
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: The task's `lessons` array is empty (`[]`); record this explicitly
- `prescribed_lessons`: Empty
- `diagrams`: Empty

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the standard session template from `.context/praxis/templates/session.md`. This is a "spec closure" session — the final progress entry for the `slash-command-dispatch` spec. Include:

- **Summary**: One or two sentences. The slash-command-dispatch spec is now complete; the spec entry has moved from `active.yaml` to `completed.yaml`; the new completed-entry's summary captures the spec's full scope and outcomes.
- **What changed**: Two YAML edits — the spec entry removed from `active.yaml` (the file now contains only its header comment block, or other remaining active-spec entries), the spec entry appended to `completed.yaml` with a substantive multi-line summary capturing the dispatch surface, the deletion, the cross-reference rewrites, the 87-reference sweep, the new lesson, and (optionally) the Phase 3 review-fix's four template-catalogue additions.
- **Files changed**: `.context/praxis/specs/active.yaml` (entry removed), `.context/praxis/specs/completed.yaml` (entry appended).
- **Spec scope captured in the completed entry**: Reproduce the new completed.yaml entry's summary verbatim inside the session prose so future readers of the progress narrative see the canonical closure-summary alongside the audit trail.
- **Validation**: Phase S/P/Q passed; Phase Po skipped with documented rationale (project-bound praxis-framework content). No type-check / lint / test / build apply.
- **Lessons applied**: The task's `lessons` array is empty. State this explicitly per the Enumeration Discipline — do NOT open with "No lessons were prescribed" wording; instead state "The task's lessons array is empty." If the generator's handoff includes a Lessons Applied section that says otherwise, defer to the handoff's wording but record any divergence.

Write the session as clear flowing prose with complete sentences. The closure session is the last entry for this spec; make it readable as a summary of the spec's outcome.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed | failed
    type: standard
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`. You own the following fields:

**Task-level fields** (find the entry whose `id` is `scd-final`):

1. **status**: Set based on `overall_status`. For a clean pass, `passed`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: For a clean pass of the spec's final task, advance `current_phase` past 999. The spec has no further phases; you may either leave it at 999 (since all tasks in Phase 999 are now complete) or set it to a sentinel value. The praxis convention in this project is to LEAVE `current_phase` at the last completed phase number (999) — do not set it to `null` or `1000`. Verify by reading other completed specs' historical state if present.

5. **next_task**: For a clean pass of the spec's final task, set `next_task` to `null`. The priority order in the standard documentation template's Step 3 returns `null` "if no tasks remain" — that is the expected state here.

After updating, the task index reflects a fully-closed spec: every task has `status: passed`, `current_phase` is 999, `next_task` is `null`.

### Step 3a: Assumption Validation Log Audit (Skip)

Skip this step. The Assumption Validation Log audit was authoritatively closed out by `scd-review-full`'s documentation step (Step 4a), which walked all five A-rows and advanced A1 / A4 / A5 to Confirmed / Refined / Pending based on the Closure-Phase Sidebar resolution. This task is admin closure only and has no bearing on the Assumption Log; do not re-touch any row.

Note this skip explicitly in the documentation handoff under "Assumption Log audit": "Skipped — Assumption Log was closed out at scd-review-full's documentation step."

### Step 3b: Deviation Meta-Counter Update (Conditional)

Check `tasks/index.yaml` for `meta.deviation_tracking`. The block is present with `current_count: 0` and `tasks_with_deviations: []`. If this task's `deviations` array has entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `scd-final` to `tasks_with_deviations` if not already present. Otherwise no update is needed — admin-closure tasks rarely deviate.

### Step 4: Evaluate Diagrams (Skip)

Skip — `scd-final`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

The commit covers the documentation artefacts (new session file, updated progress index, updated task index, generator/evaluator handoff artefacts), the generator's two YAML edits (active.yaml entry removal, completed.yaml entry append), and the orchestrator-side bookkeeping. Use the format `[scd-final]: chore - Move slash-command-dispatch from active to completed`:

```
[scd-final]: chore - Move slash-command-dispatch from active to completed

Close out the slash-command-dispatch spec. The spec entry is removed from
.context/praxis/specs/active.yaml and appended to .context/praxis/specs/completed.yaml
with a substantive summary capturing the spec's outcomes — the two dispatch skills at
.claude/skills/praxis.md and .claude/skills/discovery.md, the deletion of the routing
protocol prose from .frameworks/README.md, the three cross-reference rewrites, the
87-reference sweep across praxis docs / routes and discovery routes, the new
deterministic-dispatch-vs-dynamic-execution lesson (weight 3, platform), and the
template-catalogue additions promoted at the Phase 3 review-fix. The scd-final task
is the last task in the spec; current_phase stays at 999 and next_task advances to
null. Register a session-{NNN} progress entry documenting the closure.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Use `chore` as the commit type — this is internal-only spec-tracking housekeeping. Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/slash-command-dispatch/tasks/scd-final/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns while updating the indexes. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status (`passed`).
- Top-level index fields updated (`current_phase` stays at 999, `next_task` set to `null`).
- The commit message.
- Spec-level edits applied: none in this step (the generator made the two YAML edits; the Assumption Log was closed by scd-review-full).
- A note that the `slash-command-dispatch` spec is now fully closed.
- An audit_summary block is NOT applicable.
