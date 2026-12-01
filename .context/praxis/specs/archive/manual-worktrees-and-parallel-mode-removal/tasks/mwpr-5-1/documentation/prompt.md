# Documentation Prompt — mwpr-5-1

You are the documentation step for the MEMORY.md cleanup task. Adapted from `templates/documentation/standard.md`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step after you return. Read-only git commands (`git status`, `git diff`, `git log`) are allowed and encouraged.

## Memory Tree Is Outside the Repo — Important

The primary deliverable of this task (the MEMORY.md section deletion and any detail-file actions) lives at `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/`, which is OUTSIDE the project repo. Those changes are NOT git-tracked. The orchestrator's `git add -A && git commit` after you return will pick up only the task folder's handoff artefacts and any index updates inside `.context/praxis/`.

In your progress session, explicitly call out that the implementation work landed in the user's auto-memory tree and is not git-tracked. This keeps the audit trail faithful — future readers of the progress session should not be confused that `git log` shows no MEMORY.md change.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-5-1`
- `task_title`: "Remove Parallel Worktree Execution Notes from MEMORY.md and associated detail files"
- `task_complexity`: `15min`
- `generator_summary`: the generator's handoff at `handoffs/generator-result-{N}.md`
- `evaluator_results`: the evaluator's handoff at `handoffs/evaluator-result-{N}.md` (pass / iterate / fail)
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: empty (no lessons prescribed for this task)
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Write the progress session

Determine the next session number: `last_session + 1`. Write the session file to:

```
.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md
```

(zero-padded to 3 digits)

Use `.context/praxis/templates/session.md` as the structural starting point. Variant: standard (or retry if `is_retry` is true).

Run `cd /data/projects/wp-component-editor/ && git status` and `git diff --stat` to ground the session in filesystem reality. Note that git will show only the task folder handoffs, NOT MEMORY.md changes.

Required content for the session prose:

- **Summary** — one or two sentences capturing the section deletion + detail-file classification outcomes.
- **Files Changed** — split into two groups:
  - *In repo (git-tracked):* the handoff artefacts under `tasks/mwpr-5-1/handoffs/` plus any spec metadata updates.
  - *In user auto-memory tree (not git-tracked):* `MEMORY.md` plus any detail files deleted or surgically edited.
- **Memory Files Audit** — copy the generator's classification table verbatim so the progress entry carries the audit forward (the generator-result handoff itself is preserved as audit artefact, but the table is load-bearing enough to duplicate into the session).
- **Acceptance Verification** — quote the generator's Acceptance Reasoning grep results.
- **Deviations** — copy from generator handoff if any; omit if none.
- **Lessons Applied** — omit (no lessons prescribed).

Write prose as clear flowing sentences. Use markdown tables for the Memory Files Audit.

### Step 2 — Update the progress index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-5-1
    task_title: "Remove Parallel Worktree Execution Notes from MEMORY.md and associated detail files"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

The two-step order matters: Write the `.md` file first, then Edit the index.

### Step 3 — Update task status and top-level index fields

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`.

**Task-level fields** for the `mwpr-5-1` entry:

1. `status`: set to `passed` (if `overall_status: passed`) or `failed` (if `overall_status: failed`).
2. `failure_count`: increment by 1 if failed; leave unchanged if passed (do not reset).
3. `last_failure_reason`: set to a brief reason if failed; clear to empty if passed.

**Top-level fields** (at the root of the index):

4. `current_phase`: `mwpr-5-1` is in phase 5. Compare against existing `current_phase`. If 5 > current, set `current_phase: 5`. Otherwise leave unchanged.
5. `next_task`: recompute using priority order — retry candidates first, then next pending task whose dependencies are all `passed` or `superseded`. After `mwpr-5-1` passes, the next task is `mwpr-5-review` (depends on `mwpr-5-1`, currently pending).

### Step 3a — Assumption Validation Log audit

The spec at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` has an Assumption Validation Log. Walk it as a checklist:

The Phase 5 scope (MEMORY.md cleanup) does not directly map to any of the rows A1–A9, which describe docker-layout, Make-target, work-next-cleanness, lint-leak, and source-DB concerns. None of those rows should change as a result of this task.

In the documentation result handoff, include a brief Assumption Log audit notes block stating: "Rows A1–A9 considered; none updated. Phase 5 (MEMORY.md cleanup) does not validate or invalidate any assumption in the log — the assumptions describe docker, Make, work-next, lint, and source-DB concerns, not memory-tree cleanup."

### Step 3b — Deviation Meta-Counter Update

The `tasks/index.yaml` `meta.deviation_tracking` block tracks budget-counted deviations across the spec. Read this task's `deviations` array — if the generator recorded any entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `mwpr-5-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

If `deviations` is empty (the expected case for this narrow-surface task), skip this step entirely.

### Step 4 — Diagrams

The task's `diagrams` array is `[]`. Skip this step.

### Step 5 — Craft the commit message

The commit message string goes in the `commit_message` field of your documentation-result handoff. The orchestrator runs `git commit` after you return.

Use the format:

```
[mwpr-5-1]: chore - Remove Parallel Worktree Execution Notes from auto-memory

Excise the parallel-mode guidance from the user's auto-memory MEMORY.md
and {N} detail file{s, if plural} so future conversations no longer load
parallel-mode framing into context. Memory-tree changes are not
git-tracked; this commit covers only the task-folder handoff artefacts
and the spec index updates.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adapt the body to reflect the actual number of detail-file actions (the generator's Memory Files Audit table tells you how many files were deleted / surgically edited / left alone). If only the section deletion happened and no detail file was touched, replace "and {N} detail file{s}" with "(no detail-file actions required — all six existing detail files classified as unrelated)".

Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder.

### Step 6 — Write process reflection

Write a brief process reflection to `tasks/mwpr-5-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: any index-Edit retries, progress-file write/path-confirmation friction, anything that slowed the bookkeeping pass. Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, the top-level index fields updated, the commit message, and the Assumption Log audit notes block.
