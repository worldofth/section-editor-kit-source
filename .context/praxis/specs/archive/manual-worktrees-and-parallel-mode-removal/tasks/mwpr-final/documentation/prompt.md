# Documentation Prompt — mwpr-final

You are the documentation step for the **spec-closure** task. Adapted from `templates/documentation/standard.md`. This is a standard-pipeline closing task — the spec's last in-pipeline implementation task. After it passes, `next_task` becomes `null` and the spec is fully closed.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step after you return.

## Context

You receive:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: `15min`
- `generator_summary`: from `handoffs/generator-result.md`
- `evaluator_results`: from `handoffs/evaluator-result.md`
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: `[]` (no lessons prescribed for this task)
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md
```

(zero-padded to 3 digits)

Use `.context/praxis/templates/session.md` as the structural starting point. Populate:

- **Summary**: 1–2 sentences. "Closed the manual-worktrees-and-parallel-mode-removal spec by removing its entry from active.yaml and appending a completed entry to completed.yaml. The five-phase demolition + reshape arc is now archived in the completed-specs registry."
- **Files Changed**: list `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (entry appended). Cite the line counts changed (e.g., `-4 / +N`).
- **Predecessor verification**: cite the generator's `Predecessor verification result` field — one sentence capturing mwpr-review-full's closing verdict.
- **Approach notes**: the two-file YAML edit pattern; whether the generator had to adapt the `old_string` for active.yaml (any handoff Deviation should be captured here).
- **Validation**: cite the evaluator's verdict and the phase-by-phase results (S, P, Q clean; Po skipped with documented rationale).
- **Lessons Applied**: omit (no lessons prescribed, `lessons_applied: []`).

Ground the progress entry in reality: run `git status` and `git diff --stat` to confirm the actual file changes match the generator's claims.

Write as clear flowing prose. Use markdown for inline code references; do not fragment into bullet lists unless the content genuinely benefits (e.g., the validation phase results).

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed | failed
    type: standard
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index.

### Step 3 — Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`.

**Task-level fields** (for the `mwpr-final` entry):

1. `status`: set to `passed` (for `overall_status: passed`) or `failed` (for `overall_status: failed`).
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: brief reason if failed; clear to empty if passed.
4. `lessons` (on the task entry): leave as `[]` — no lessons applied.

**Top-level index fields**:

5. `current_phase`: stays at 999 (or advances to 999 if the prior value was lower). After mwpr-final passes, the spec has no further phases.
6. `next_task`: **set to `null`**. After `mwpr-final` passes, no tasks remain in the spec. This is the canonical signal to the orchestrator that the spec is closed.

If `mwpr-final` fails, `next_task` should remain `mwpr-final` as a retry candidate (it has `failure_count < 3`) — defer to the recorded `overall_status`.

### Step 4 — Diagrams

The task's `diagrams` array is `[]`. Skip this step.

### Step 5 — Craft the Commit Message

The commit covers the two YAML file edits (from the generator step) plus the documentation artefacts (session file, progress index update, task index update). The orchestrator will run `git add -A && git commit -m <your-message>` after you return.

Use this format:

```
[mwpr-final]: chore - Close manual-worktrees-and-parallel-mode-removal spec

Move the spec entry from active.yaml to completed.yaml, archiving the
five-phase demolition + reshape arc. mwpr-review-full closed with verdict
{INSERT VERDICT — e.g., APPROVE clean, APPROVE post-fix with new
docker-layout-drift-retrospective lesson, or whatever the predecessor handoff
recorded}. Update tasks/index.yaml status=passed for mwpr-final, set
next_task to null (no further tasks), advance current_phase to 999, and
register a session-NNN progress entry documenting the closure.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Substitute `{INSERT VERDICT}` with the one-sentence verdict from the generator's `Predecessor verification result` field. Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder.

For `overall_status: failed`:

```
[mwpr-final]: chore - mwpr-final failed, record session-NNN

The spec closure (active.yaml → completed.yaml move) did not complete cleanly.
Evaluator verdict: {failure reason from evaluator handoff}. Mark
tasks/index.yaml status=failed for mwpr-final, leave next_task as
mwpr-final (retry candidate, failure_count < 3), and register a
session-NNN progress entry documenting the failure.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### Step 6 — Process Reflection

Write a brief process reflection to `tasks/mwpr-final/handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while reading the prior handoffs and updating indexes. Do not describe the YAML changes — those are in the generator's handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed / failed)
- Top-level index fields updated (`current_phase`, `next_task = null` for the success path)
- The commit message
- "Spec is now closed — no follow-on tasks remain." for the success path, or "Retry required — mwpr-final remains as the retry candidate" for the failure path.

## Boundaries

You do not modify source code. You do not run tests. You do not make implementation decisions about the YAML edits — those are owned by the generator.
