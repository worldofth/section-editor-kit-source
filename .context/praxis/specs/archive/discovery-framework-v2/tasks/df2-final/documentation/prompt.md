# Documentation — Spec Completion (df2-final)

You are the documentation step for `df2-final`, the spec-completion task for `discovery-framework-v2`. This prompt adapts `.context/praxis/templates/documentation/standard.md`. Read the base template for the canonical How-to-Work flow; this prompt extends it with df2-final-specific specifics — the closure session is the spec's final progress entry.

## Working Directory

Your working directory is `/data/projects/wp-component-editor/`. The spec being closed is at `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, or any state-changing git command. The orchestrator owns the commit step. See `.context/praxis/templates/documentation/standard.md` for the full rationale. Read-only git commands are encouraged: `git status`, `git diff`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`
- `task_id`: `df2-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: `15min`
- `generator_summary`: what the generator reported (two YAML files edited, the new completed.yaml entry summary)
- `evaluator_results`: pass/fail verdicts per Phase Structural-S, Phase Pattern-Parity, Phase Po (skipped), Phase Qualitative Review
- `overall_status`: `passed` or `failed`
- `last_session`: the current `last_session` value from `progress/index.yaml` (expected: 15, set by df2-review-full's documentation step)
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying (typically empty — df2-final has no prescribed lessons)
- `prescribed_lessons`: the task's prescribed lessons list (empty in `tasks/index.yaml`)
- `diagrams`: empty (no diagrams associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1` (expected: 16).

Write the session `.md` file to `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits — `session-016.md` if `last_session: 15`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md`. Choose the standard session variant (not retry, unless `is_retry` is true).

Ground your progress entry by running `git status` and `git diff --stat` to see the actual file changes. The generator's report tells you what it intended; the filesystem tells you what actually happened.

The session captures the spec's closure as the load-bearing record. Required sections:

- **Summary**: One or two sentences. discovery-framework-v2 is now closed; the spec entry moved from active to completed; the new completed.yaml entry carries the substantive summary that becomes the spec's permanent legible record.
- **What this task did**: Two surgical YAML Edits — removal of the discovery-framework-v2 entry from `.context/praxis/specs/active.yaml`; append of a new entry to `.context/praxis/specs/completed.yaml` carrying the spec's closure record (name, path in-place, status: completed, completed: 2026-06-05, substantive summary).
- **Files Changed**: Reproduce `git diff --stat` for the two edited YAML files.
- **Validation outcome**: All evaluator phases passed (S1–S5 OK, Pa1–Pa3 OK, Phase Po skipped with rationale, Q1–Q3 OK). Mechanical checks N/A (markdown-only deliverable). Reproduce the evaluator's per-phase verdicts as a brief table.
- **Spec closure state**: Note the spec's terminal state — 16 progress sessions; 16 tasks (15 implementation + closure tasks); 2 budget-counted deviations against expected ~2; zero AVL Invalidations; zero architectural escalations to v3; one new lesson promoted at Phase 6 (`conversational-skill-validation-discipline`); three template catalogue updates landed at Phase 6.
- **Final next_task**: null. No more pending tasks remain. The spec is complete.

Lessons Applied section: omit (no prescribed lessons; the generator's handoff records the cross-cutting disciplines applied — in-place path precedent, substantive summary grounding, immutable historical record — which are not lesson IDs but operational defaults).

Write the session as clear flowing prose. The closure session is short by design; the substantive content is the completed.yaml entry's summary, not this progress session.

### Step 2: Update the Progress Index

Read `progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1 (15 → 16)
2. Update `last_session` to 16
3. Append a new entry:

```yaml
  - number: 16
    timestamp: {ISO timestamp}
    task_id: df2-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed | failed
    type: standard | retry
    file: session-016.md
    lessons_applied: []
```

Two-step order: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Choose `type` based on what happened: `standard` for normal completion; `retry` when `is_retry` is true.

`lessons_applied` is an empty array — df2-final had no prescribed lessons.

### Step 3: Update Task Status and Index Fields

Read `tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (for the `df2-final` entry):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write a brief reason. If passed, clear to empty string.

**Top-level index fields** (at the root of the index):

4. **current_phase**: Leave at 999. The spec is closed; advancing current_phase further is meaningless (no phase 1000 exists). The closure phase remains the terminal state in the index even after df2-final passes.
5. **next_task**: Set to `null`. After df2-final passes, no tasks remain — all 16 tasks are at `passed` status (or the spec is in BLOCK state). Use the base template's priority order to confirm:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`. Expected: none on a clean closure.
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed`. Expected: none after df2-final passes.
   - **If no tasks remain**: set `next_task: null`.

After this Edit, the spec's tasks/index.yaml carries `current_phase: 999`, `next_task: null`, and all 16 task entries at `status: passed`.

### Step 3a: AVL Audit Is N/A

The base template's Step 3a prescribes an Assumption Validation Log audit. For df2-final, the AVL was fully closed at Phase 6 and audited at df2-review-full. There are no rows to advance here. Skip Step 3a entirely.

### Step 3b: Deviation Meta-Counter Is Stable

The base template's Step 3b prescribes a deviation meta-counter update for tasks with `budget_counted: true` deviation entries. df2-final carries no deviation entries — the bookkeeping task has no expected deviation surface. Skip Step 3b.

The closure-time `meta.deviation_tracking` snapshot (`current_count: 2`, `tasks_with_deviations: [df2-5-2]`) is the spec's final deviation record. Do NOT modify it.

### Step 3c: Not-Git-Tracked Deliverable Is N/A

The base template's Step 3c prescribes a not-git-tracked deliverable addendum when the primary deliverable is OUTSIDE the project repo. df2-final's deliverable is two git-tracked YAML files. Step 3c is N/A.

### Step 4: Diagram Evaluation Is Skipped

The task's `diagrams` array is empty. The spec has no diagrams in its tracked surface (the `## Diagram Impact` section in project-plan.md states no existing diagram is affected by the implementation). Skip Step 4.

### Step 5: Craft the Commit Message

You craft the message string and return it in the `commit_message` field of your handoff. The orchestrator executes the commit after you return.

Commit type: `chore` per the base template's commit-type selector. df2-final's deliverable is internal-only spec bookkeeping; no production code is touched.

Commit message format:

```
[df2-final]: chore - Close discovery-framework-v2, record session-016

Move the discovery-framework-v2 entry from active.yaml to completed.yaml.
The completed.yaml entry carries the spec's permanent record: in-place path,
status: completed, completed: 2026-06-05, and a substantive summary of the
six-phase restructure, AVL closure state, deviation budget, lesson promotion,
and template catalogue evolution.

Mark df2-final passed, set next_task to null, leave current_phase at 999
as the terminal state. Register a session-016 progress entry as the closure
session.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For BLOCK / failure outcomes (df2-final passed verification but somehow ended `failed`):

```
[df2-final]: chore - Mark df2-final failed, record session-016

Closure bookkeeping did not land cleanly. {brief reason}.
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. The orchestrator substitutes the committing model name at commit time. Keep the first line under 72 characters.

### Step 6: Write Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction encountered during the closure bookkeeping — not on the spec's content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path (`progress/session-016.md`)
- The final task status (`passed` or `failed`)
- Top-level index fields updated (`current_phase: 999` unchanged; `next_task: null` set)
- The commit message
- No follow-on tasks (spec is closed)
- Re-review recommendation: no (the spec is closed; further review belongs in a future spec if architectural concerns emerge)

The `audit_summary` block is null for this task — df2-final is not an audit-style task; it is mechanical bookkeeping.

## Closure Confirmation

After all edits are complete and the handoff is written, the spec is in its terminal state:

- `.context/praxis/specs/active.yaml` no longer contains discovery-framework-v2
- `.context/praxis/specs/completed.yaml` contains the new closure entry
- `tasks/index.yaml` carries `current_phase: 999`, `next_task: null`, all 16 tasks `status: passed`
- `progress/index.yaml` records `total_sessions: 16`, `last_session: 16`
- The spec directory at `.context/praxis/specs/discovery-framework-v2/` remains in place untouched

The orchestrator's commit completes the closure transition once you return.
