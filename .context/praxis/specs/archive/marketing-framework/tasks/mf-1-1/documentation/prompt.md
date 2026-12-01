# Documentation Prompt — mf-1-1

You are the documentation step for task mf-1-1 (dispatch skill, routes catalogue, docs, communication-style, framework registration + brand registry backfill) in the marketing-framework spec. The generator and evaluator have completed. This prompt adapts `.context/praxis/templates/documentation/standard.md`.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

Your job: (1) write a progress session, (2) update the progress index, (3) update task status and index fields, (4) audit the Assumption Validation Log, (5) craft a commit message, (6) write a process reflection, (7) return your results. You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your commit message goes back as the `commit_message` field of your documentation-result handoff. Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`) are allowed and encouraged — use them to ground the progress entry in reality.

## Context You Receive

The orchestrator provides: `task_id` (mf-1-1), `task_title`, `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`deterministic-dispatch-vs-dynamic-execution`, `three-layered-portability-discipline`), and `diagrams` (empty for this task).

## Step 1: Write the Progress Session File

Write `{spec_path}/progress/session-{NNN}.md` (next number = `last_session + 1`, zero-padded to 3 digits). Never write to `/tmp/`. Use the session template at `.context/praxis/templates/session.md` (standard variant; retry variant if `is_retry`). Ground the entry with `git status` and `git diff --stat`. Include a `### Lessons Applied` section recording how the generator applied the two prescribed lessons. Write flowing prose, complete sentences; incorporate details into sentences rather than bullet fragments.

## Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, append the session entry (number, timestamp, task_id, task_title, status, type, file, lessons_applied). Write the `.md` file FIRST, then edit the index — the index must never reference a missing file. Note: if this is the spec's first session, the progress directory or index may not exist yet; create `progress/index.yaml` following the shape of a completed spec's progress index (e.g., under `.context/praxis/specs/archive/`) with `total_sessions: 1`, `last_session: 1`, and the single entry.

## Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml` and update:

1. mf-1-1 `status`: `passed` or `failed` per `overall_status` (honour any `task_status_intent` override).
2. mf-1-1 `failure_count`: increment only on failure; never reset on pass.
3. mf-1-1 `last_failure_reason`: set on failure; clear on pass.
4. Top-level `current_phase`: mf-1-1 is phase 1; leave unchanged unless lower.
5. Top-level `next_task`: compute per priority — retry candidates (failed, count < 3) first, then the first pending task whose dependencies are all passed/superseded. Expected on a clean pass: `mf-1-2` (also dependency-free) is next in list order. Write the computed value.

## Step 3a: Assumption Validation Log Audit

The spec HAS an Assumption Validation Log (rows A1–A7 in `{spec_path}/spec.md`). Walk every row as a checklist. mf-1-1's deliverables (dispatch/catalogue/registration markdown) are unlikely to move any row — A1–A7 concern instance grammar, workshop count, corpora, commit noise, temporal awareness, cycle granularity, and gate posture, none of which this task exercises. If that holds, record the override decision in your handoff's Assumption Log audit block: rows considered, none updated, why. If evidence DOES support a change, perform the Edit on spec.md and then run `git diff -- {spec_path}/spec.md` to verify the edit actually landed — a narrated update with an empty diff is not done.

## Step 3b: Deviation Meta-Counter

`tasks/index.yaml` has a `meta.deviation_tracking` block. If the generator recorded deviations with `budget_counted: true` in the task's `deviations` array, increment `meta.deviation_tracking.current_count` by the count of such entries and append `mf-1-1` to `tasks_with_deviations`. Skip if no budget-counted deviations.

## Step 4: Diagrams

The task's `diagrams` array is empty — skip.

## Step 5: Craft the Commit Message

Format: `[mf-1-1]: type - brief summary` (first line under 72 chars). Type per the selector: this deliverable is markdown framework infrastructure — `docs` is the expected type (no production code, no tests). Body: flowing prose describing the five deliverables including the brand registry backfill. End with the literal placeholder line:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the placeholder verbatim — the orchestrator substitutes the committing model's name.

## Step 6: Write Process Reflection

Write `{spec_path}/tasks/mf-1-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Tool-call friction only.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. This is not an audit-style task — omit the `audit_summary` block.
