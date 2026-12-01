# Troubleshooting Guide

Common issues, solutions, and recovery strategies for Praxis v3.1.

## Table of Contents

- [Task Failures and the Retry Loop](#task-failures-and-the-retry-loop)
- [Phase Boundary Behaviour](#phase-boundary-behaviour)
- [Deviation Management](#deviation-management)
- [Recovery Strategies for Stalled Specs](#recovery-strategies-for-stalled-specs)
- [Utility Skills for Troubleshooting](#utility-skills-for-troubleshooting)
- [Git and Commits](#git-and-commits)
- [File Structure Problems](#file-structure-problems)
- [Preventive Best Practices](#preventive-best-practices)

---

## Task Failures and the Retry Loop

### How the Generator-Evaluator Cycle Works

Each task runs through a generator-evaluator pipeline. The generator implements the task; the evaluator checks it against the task's acceptance criteria. If the evaluator finds failures, the generator runs again with the failure context passed in — this is the retry loop.

The pipeline tracks failures in `tasks/index.yaml` under `failure_count` for each task. The retry loop continues until the evaluator passes or the task hits three failures.

### Three-Failures Guardrail

**Symptom**: Task has `failure_count: 3`, system won't automatically retry.

**Why this happens**: Three consecutive failures signal that the task is blocked in a way that automated retries won't resolve. The problem is usually one of:
- The task is under-specified or contains conflicting requirements
- A missing dependency was not captured in task metadata
- The codebase state is different from what the task assumes
- The validation command is wrong or tests a different thing than intended

**Resolution**:

1. **Diagnose using progress sessions**:
   Read `progress/index.yaml`, filter sessions where `task_id` matches the blocked task, then read the corresponding session `.md` files for evaluator feedback.

2. **Choose a resolution path**:

   **Option A: Fix the underlying issue, reset the task**
   Use `/praxis manage-tasks` to set the task status back to `pending` and reset `failure_count` to `0`. Update the task description if the specification was wrong.

   **Option B: Restructure into smaller tasks**
   Use `/praxis manage-tasks` to mark the blocked task as `superseded`. Write new task `.md` files with more focused scope, then register them in `tasks/index.yaml`.

   **Option C: Implement manually, mark as passed**
   Implement the change yourself, then use `/praxis manage-tasks` to set `status: passed`. Record a progress session explaining what you did.

### Failure Intent Passing

When a task fails and retries, the generator receives the previous attempt's failure context. This means repeated failures from the same root cause will have accumulating context. If you see three failures all pointing to the same issue, the problem is structural — a retry won't fix it. Use the guardrail resolution paths above.

### Validation Keeps Failing

**Symptom**: Evaluator consistently rejects work that seems correct.

**Common causes**:

1. **Wrong validation commands**: Check `.context/praxis/config/commands.json`. The evaluator reads this file — if the commands there don't match what the project actually requires, evaluation will fail even when implementation is correct.

2. **Test environment mismatch**: Some tests require specific setup (database state, environment variables, mock services). Ensure any prerequisite commands are documented in the task or project configuration.

3. **Acceptance criteria too broad**: If acceptance criteria test something outside the task's scope, the evaluator may import failure signals from pre-existing problems. Use `/praxis manage-tasks` to tighten the criteria.

---

## Phase Boundary Behaviour

### Review Tasks Are Part of the Phase

Each phase ends with a review task (e.g., `pv31-7-review`). This task is a standard pipeline task — it runs through the generator-evaluator cycle like any other. **It is not a stop signal.**

`/praxis work-next` continues through review tasks automatically. The `requires_human_review` flag in task metadata is an internal pipeline annotation that affects how the review task is authored, not whether the orchestrator continues.

If you want to pause at a phase boundary to inspect the review before the next phase begins, do that manually — stop invoking `/praxis work-next` after the review task completes, then resume when ready.

### Wrong Task Gets Selected

**Symptom**: `/praxis work-next` picks an unexpected task.

**Why**: The pipeline selects tasks by priority: retry candidates (failed tasks with `failure_count < 3`) first, then blocked tasks, then the next pending task by phase order. If a failed task exists, it will be retried before advancing to the next pending task.

**Resolution**:

1. **Check for stuck failed tasks**: Read `tasks/index.yaml` and look for tasks with `status: failed`. If a task is failing in a loop, apply the three-failures resolution paths above.

2. **Check dependencies**: Find the task you want and verify all entries in its `dependencies` array have `status: passed` or `superseded`.

3. **Force a specific task** (temporary): Use `/praxis manage-tasks` to set the unwanted task to `in-progress` (which skips it in selection), run `/praxis work-next`, then restore the original status.

---

## Deviation Management

### Expected Rate and What Deviations Mean

Deviations occur when a generator makes a different implementation choice than the task plan specified. A rate of up to 3-4 deviations per 10 tasks is normal — tasks are authored before implementation begins, and some assumptions will be wrong.

Deviations are tracked in `tasks/index.yaml` under `meta.deviation_tracking`. The documentation agent records deviations in progress sessions. They are informational — they do not cause task failure.

**When to worry about deviations**:
- More than 4-5 deviations per 10 tasks suggests the plan is misaligned with the codebase
- Multiple deviations in the same area suggest a spec assumption was wrong
- Deviations that expand scope (doing more than the task asked) may indicate the task boundaries need tightening

### Too Many Deviations

**Resolution**:

1. **Review the deviation sessions**: Read recent progress sessions from `progress/index.yaml` and look for patterns. Are deviations in the same area? Do they share a root cause?

2. **Update the spec**: Use `/praxis review-spec` to surface and correct wrong assumptions.

3. **Restructure remaining tasks**: Use `/praxis manage-tasks` to update task descriptions based on what implementation has revealed.

4. **Extract lessons**: Use `/praxis pause` to reflect and capture what was learned into `lessons/index.yaml` and `lessons/*.md`.

### Deviation Not Recorded

**Symptom**: Implementation deviated from the plan but no deviation entry appears in task data.

**Resolution**: Use `/praxis manage-tasks` to add a deviation entry to the task's `deviations` array and increment `meta.deviation_tracking.current_count`. Then add a progress session entry explaining what changed and why.

---

## Recovery Strategies for Stalled Specs

### Diagnosing a Stalled Spec

When a spec stops progressing — due to blocked tasks, accumulated failures, or returning after a long break — start with `/praxis review-progress`. This provides a dashboard of:
- Current task status across all phases
- Recent progress sessions
- Failure counts and patterns
- Suggested next actions

If you need more detail, read `progress/index.yaml` directly and load the relevant session files.

### Continuing After a Long Break

1. **Run `/praxis review-progress`**: Get a status dashboard and reorient without loading full context.

2. **Read recent progress sessions**: Load the last 3-5 sessions from `progress/index.yaml` to understand recent decisions and deviations.

3. **Check git history**: `git log --oneline -10` shows what was committed and when.

4. **Resume with `/praxis work-next`**.

### Recovering from a Bad Plan

**Scenario**: Implementation revealed that the plan was wrong.

1. **Run `/praxis pause`**: Reflect on what assumptions were wrong before making changes.

2. **Update the spec**: Use `/praxis review-spec` to correct invalidated assumptions. Mark them in the spec's validation log.

3. **Restructure remaining tasks**: Use `/praxis manage-tasks` to mark superseded tasks and add new ones that reflect the corrected understanding. Or use `/praxis create-tasks` to regenerate from the updated spec.

4. **Document the restructuring**: Add a progress session explaining why tasks were restructured.

### Task Restructuring Mid-Flight

**Scenario**: The current task breakdown doesn't work — tasks need to be split, merged, or added.

Use `/praxis manage-tasks` for targeted operations:

**Split a task**: Mark the original as `superseded`, write new `.md` files with focused scope, register them in `tasks/index.yaml` with incremented `meta.total_tasks`.

**Merge tasks**: Mark one task as `superseded`, update the remaining task's `.md` to cover the merged scope.

**Add a missing task**: Write a new `.md` file with implementation context, register it in `tasks/index.yaml`.

Document the restructuring in a progress session.

### Starting Fresh After a Catastrophe

1. **Preserve what worked**: Copy the spec folder to a backup location before resetting.

2. **Reset to last good state**: Use `git log --oneline` to find the last good commit, then `git reset --hard <commit>`. **Warning**: this is destructive and cannot be undone — all uncommitted changes and commits after the target will be lost. Only run this after completing step 1.

3. **Restore the spec files** from the backup.

4. **Regenerate plan and tasks** with `/praxis create-plan` and `/praxis create-tasks`.

---

## Utility Skills for Troubleshooting

### `/praxis review-progress` — Status Dashboard

Use this for:
- Cold start after a break
- Checking overall health of a spec
- Identifying which tasks are blocked or failed

### `/praxis manage-tasks` — Query and Update Tasks

Use this for:
- Inspecting task details without loading the full index
- Resetting failure counts
- Adding deviations or changing task status
- Splitting, merging, or adding tasks

### `/praxis manage-progress` — Progress Session Management

Use this for:
- Adding a manual progress entry when work happens outside `/praxis work-next`
- Querying what was done in recent sessions
- Recording context about deviations or restructuring decisions

### `/praxis pause` — Deliberate Reflection

Use this for:
- Extracting lessons from completed phases
- Resetting after a bad plan is discovered
- Summarising patterns across many sessions before continuing

### `/praxis review-spec` — Spec Maintenance

Use this for:
- Updating the spec when implementation reveals wrong assumptions
- Marking assumption validation log entries as invalidated
- Triggering re-planning after significant spec changes

---

## Git and Commits

### Commit Format

Commits follow the format: `[task-id]: type - Description`

The orchestrator owns all commits. Generators and documentation agents write files; the orchestrator stages and commits after all agents complete.

### Uncommitted Changes

If uncommitted changes are present from a previous session:

**Option A: Commit** — Stage and commit with an appropriate message referencing the task.

**Option B: Stash** — `git stash` before running `/praxis work-next`, then `git stash pop` after.

**Option C: Discard** — `git reset --hard` if the changes are unwanted.

---

## File Structure Problems

### Spec Folder Not Created

**Symptom**: After `/praxis create-spec`, files aren't where expected.

Check `.context/praxis/specs/` — the spec folder should appear there. If not, verify the spec name used during creation and check whether the active specs index was updated.

### Templates Missing

**Symptom**: Skills create malformed files or reference templates that don't exist.

Check `.frameworks/praxis/templates/` to verify template files are present. Restore missing files from the Praxis repository if needed.

### Skills Won't Start

**Symptom**: A skill does nothing or errors when invoked.

Common causes:
1. **YAML syntax error in the skill file** — Check the frontmatter block at the top of the skill's `SKILL.md`. YAML is whitespace-sensitive.
2. **Skill file missing** — Verify `.frameworks/praxis/routes/` contains the route directory and `SKILL.md`.
3. **Required fields missing** — Skills require `name` and `description` fields in frontmatter.

---

## Preventive Best Practices

1. **Check `/praxis review-progress` regularly** — Stay aware of recent work and failure patterns before they accumulate.
2. **Run `/praxis pause` every 5-7 tasks** — Integrate learning before continuing.
3. **Trust the contemplative process** — Don't rush Phase 1 of spec creation.
4. **Document deviations immediately** — Use `/praxis manage-progress` to record deviations while context is fresh.
5. **Update lessons during reviews** — Capture wisdom into `lessons/*.md` while the phase is recent.
6. **Commit after each task** — Each task completion is a checkpoint; the orchestrator handles this automatically in `/praxis work-next`.
7. **Read validation failures carefully** — They indicate what the system understands, which is often different from what was intended.

---

Praxis is designed to surface problems early and recover gracefully. If something isn't working, treat it as information. Document what you learned, adjust your approach, and continue. The guardrails exist to force a pause when automated retries won't help — not to block progress permanently.
