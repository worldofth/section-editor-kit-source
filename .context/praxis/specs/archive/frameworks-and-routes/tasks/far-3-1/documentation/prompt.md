# Documentation Prompt — far-3-1

You are the documentation step in the far-3-1 pipeline. The generator has authored `frameworks/praxis/routes.md` and the evaluator has produced its verdict. Your job is to record what happened, update task status, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles commits after you return.

## Context You Receive

From the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-3-1`
- `task_title`: "Author frameworks/praxis/routes.md as grouped route index"
- `task_complexity`: `1hr`
- `generator_summary`: the far-3-1 generator-result handoff content
- `evaluator_results`: the far-3-1 evaluator-result handoff content
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: what the generator reported for `acceptance-criteria`
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[]` (this task has no associated diagrams)

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session to `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory. Never write to `/tmp/` or any other location.

Base the session on `.claude/templates/session.md`. Pick the standard variant by default; pick the retry variant if `is_retry` is true.

Before writing, run `git status` and `git diff --stat` to ground the entry in reality. The generator's report tells you what it intended; the filesystem shows what actually happened. For this task, expect exactly one new file (`frameworks/praxis/routes.md`) plus any task-folder bookkeeping (handoffs, process reflections).

Include these content dimensions in the session:

- **Summary**: one or two sentences on the outcome — the new routes.md file exists, group count and route count, whether the init placeholder is in place, and the verdict from the evaluator.
- **What was built**: the preamble's framing approach (Claude-facing vs user-facing), the six groups and their route counts, any description choices worth recording (e.g., how the create-spec/create-plan/create-tasks trio was disambiguated).
- **Evaluator outcome**: verdict, and any findings that were raised across iterations.
- **Lessons Applied**: a section for `acceptance-criteria` — how the generator (and any retry iterations) tested descriptions against the disambiguation-pair map before handing off.
- **Notes for downstream phases**: Phase 4 far-4-2 will replace the init placeholder with the real description after far-4-1 authors the init route. Flag this so future-reader context is preserved.

Write the session as clear flowing prose with complete sentences, per `.claude/references/communication-style.md`. Use markdown sparingly — inline code for paths, code blocks only where a literal structural example is clearer than prose. Do not fragment content into bullet lists unless a list is genuinely the clearest form.

## Step 2: Update the Progress Index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array with `number`, ISO `timestamp`, `task_id: far-3-1`, `task_title`, `status` (`passed` or `failed`), `type` (`standard` or `retry`), `file: session-{NNN}.md`, and `lessons_applied: [acceptance-criteria]` (if the generator reported genuinely applying it) or `[]`.

Two-step order: write the `.md` file first, then Edit the index. The index must never reference a file that does not exist.

## Step 3: Update Task Status and Index Fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the far-3-1 entry:

1. **status**: `passed` if `overall_status` is `passed`; `failed` otherwise. Honour `task_status_intent` if the orchestrator passed one.
2. **failure_count**: if status is `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: if `failed`, a brief description of what failed. If `passed`, clear to empty.

Update top-level index fields:

4. **current_phase**: compare far-3-1's phase (3) with the current `current_phase` value. If far-3-1's phase is higher, update. Otherwise leave unchanged.
5. **next_task**: compute the next task per priority:
   - retry candidates (failed with `failure_count < 3`) first;
   - else the first task with `status: pending` whose dependencies are all `passed` or `superseded`.
   
   If far-3-1 passed, the next task is likely `far-3-review` (its only dependency is far-3-1). Verify by reading the tasks list.
   
   Write the selected task ID or `null` to the top-level `next_task` field.

After updating, check whether all tasks in Phase 3 are now `passed` or `superseded`. Note any phase-completion transitions in your output.

## Step 4: Evaluate Diagrams

This task's `diagrams` array is empty. Skip this step entirely.

## Step 5: Craft the Commit Message

Format: `[far-3-1]: type - message`. Use `feat` for the new routes.md file (this is a genuinely new file authored for the first time).

```
[far-3-1]: feat - Author frameworks/praxis/routes.md grouped route index

Brief description of the preamble approach and the six-group structure,
written as flowing prose. Reference disambiguation decisions where they
aid understanding. Note the init Bootstrap placeholder as Phase 4 work.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters. If the task failed, use `chore` and note the failure reason.

## Step 6: Write the Process Reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-3-1/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
