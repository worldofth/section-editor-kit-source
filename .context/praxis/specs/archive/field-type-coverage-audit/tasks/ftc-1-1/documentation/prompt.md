# Documentation — ftc-1-1: Author coverage table for all field types (43 in the FieldType union)

You are the documentation step in the ftc-1-1 task pipeline. The generator has authored `.context/praxis/diagrams/architecture/field-type-coverage.md`. The evaluator has produced its verdict. Your job is to record what happened in the progress index, update the task status in the task index, evaluate the new diagram entry, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-1-1`
- `task_title`: "Author coverage table for all field types (43 in the FieldType union)"
- `task_complexity`: `1.5hr`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index (read it from `progress/index.yaml`)
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[two-pass-acceptance-audit]`
- `diagrams`: `[architecture/field-type-coverage.md]` — this task creates this diagram, so Step 4 runs

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. The `field-type-coverage-audit` spec may have a `progress/index.yaml` file (if any prior task in the spec has run) or may not (this could be the first task to complete). If `progress/index.yaml` does not exist, treat `last_session = 0` and the next session is `001`.

Write the session file to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`. Choose `standard` (normal completion) or `retry` (when `is_retry` is true).

Ground your progress entry in reality by running `git status` and verifying the new file. Specifically:

- The new file `.context/praxis/diagrams/architecture/field-type-coverage.md` should appear as untracked (iteration 1) or modified (later iterations).
- Read the file to confirm its row count, ❌-cell categories, and frontmatter shape match what the generator's handoff claims.

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. The session should mention:

- The new diagram file's path and that it is the spec's first artefact (a hand-maintained reference table consulted at audit time).
- The row count (expected 43 at task-creation time, matching the FieldType union's runtime member count; the spec's earlier "34" framing was stale and is being corrected by this task's deliverable) and the 11-column structure (handle / tier / eager-lazy / react-component / all-known-field-types / compound-field-types / feature-flag-ambient / feature-flag-define / feature-group / yaml-location / kitchen-sink).
- The ❌ cell categories at this baseline snapshot: 11 misplaced-premium-YAMLs (closed by Phase 5), 1 missing global-section YAML (closed by Phase 6), and N kitchen-sink absences (closed by Phase 8).
- That the prescribed lesson `two-pass-acceptance-audit` was applied at the generator boundary (Pass 1 author + Pass 2 self-audit before handoff) and at the evaluator boundary (Phase A two-pass audit), and that this dual-boundary application is the load-bearing discipline for the coverage table's accuracy.
- Any deviations the generator declared (e.g., a runtime FieldType union count that differs from the expected 43 at task-creation time, a cell adjustment surfaced during Pass 2, a file:line offset that had drifted).

### Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. If the file does not yet exist (this is the spec's first session), create it using the structural shape from `.context/praxis/templates/progress-index.yaml` if such a template exists, or initialise with `total_sessions: 0`, `last_session: 0`, `sessions: []` if not.

Edit the file to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-1-1
    task_title: "Author coverage table for all field types (43 in the FieldType union)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [two-pass-acceptance-audit]
```

Two-step order: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

Use `lessons_applied: [two-pass-acceptance-audit]` if the generator's handoff confirms the lesson was applied (Pass 2 self-audit ran); use `[]` only if the generator explicitly stated the lesson was not applied (which would be a Pass 1 evaluator finding and likely produced a `failed` overall status).

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. You own the following fields:

**Task-level fields** (find the entry whose `id` is `ftc-1-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `1` (this task is in Phase 1; the phase advances when `ftc-1-review` passes).
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.

   For a clean pass on ftc-1-1, `next_task` should advance to `ftc-1-review` (it depends on ftc-1-1; once ftc-1-1 passes, the review becomes eligible). Note that `ftc-2-1` also depends on `ftc-1-1` and would be eligible — but the phase-review gate is the conventional next step at phase boundaries, so prefer `ftc-1-review` if both are eligible. If you are unsure, default to the first task by position-in-list among eligible candidates (which is `ftc-1-review` here because it appears immediately after `ftc-1-1` in the tasks array).

### Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/field-type-coverage-audit/spec.md`'s Assumption Validation Log. For each row, check whether this task's evidence supports a status change.

For ftc-1-1 specifically:
- **A5** (Phase 1's coverage table is the canonical missing-field list) is the row this task most directly validates. After ftc-1-1 ships a clean table, A5's status can move from `Pending` to `Confirmed` (with `Validated When: Phase 1 (ftc-1-1)`, `Validation Method: Hand-walk of FieldType union + FIELD_GROUPS + kitchen-sink fixtures into the coverage table at .context/praxis/diagrams/architecture/field-type-coverage.md`, and `Outcome: <one-sentence summary of the gaps now enumerated>`).
- The other rows (A1, A2, A3, A4, A6, A7) are scoped to later phases (Phase 4, 5, 7); leave them at `Pending`.

If the coverage table surfaced any cell-content surprise that bears on the other assumptions, note it in the documentation handoff under "Assumption Log audit" notes rather than editing the log.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. It is present (`current_count: 0`, `expected_per_10_tasks: 3`, `tasks_with_deviations: []`).

If this task's `deviations` array (as recorded post-execution in the task index) contains entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count (NOT by 1 — the meta-counter tracks individual deviations, not tasks-with-deviations) and append `ftc-1-1` to `tasks_with_deviations` if not already present.

For a clean coverage-table author with no surprises, the deviations array stays empty and no meta-counter change occurs.

### Step 4: Evaluate Diagrams

The task's `diagrams` array contains `architecture/field-type-coverage.md`. This task CREATED that diagram — verify it exists at the declared path:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-coverage.md
```

The file must exist (the evaluator should have caught absence in Phase S; this is the documentation-side confirmation). Because this task is the diagram's creator and not a modifier, no `/mermaid-diagram update` invocation is needed — there is no prior state to compare against. Record in the documentation handoff: "field-type-coverage.md created by this task; no diagram-update invocation needed (initial author)."

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The deliverable is a new markdown reference document in the praxis architecture-diagrams tree; the commit type is `docs` (markdown / YAML / reference-doc update without code changes).

```
[ftc-1-1]: docs - Author field-type coverage audit table baseline (43 rows, 11 columns)

Create .context/praxis/diagrams/architecture/field-type-coverage.md, a
hand-maintained reference table snapshotting every field type's compliance
against the touchpoint surface (handle / tier / eager-lazy / React component /
ALL_KNOWN_FIELD_TYPES / COMPOUND_FIELD_TYPES / feature-flag ambient + define /
feature group / YAML location / kitchen-sink coverage). Baseline records the
gaps the rest of this spec closes: 11 premium YAMLs misplaced in the free
plugin directory (Phase 5 migrates), global-section YAML missing (Phase 6
adds), and most fields absent from kitchen-sink fixtures (Phase 8 extends).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — do not fill in your own model identity. Keep the first line under 72 characters. If the task failed, use a `fix`-shaped or `chore`-shaped type and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Read/Edit/Bash calls, retries, index files that were hard to locate). Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.
