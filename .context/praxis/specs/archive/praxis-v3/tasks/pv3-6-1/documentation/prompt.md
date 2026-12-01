# Documentation Context

- spec_path: .claude/specs/praxis-v3
- task_id: pv3-6-1
- task_title: Build updated praxis diagrams
- task_complexity: 1hr30min
- diagrams: [praxis/orchestrator-control-flow.md, praxis/task-execution-pipeline.md, praxis/template-composition-flow.md, praxis/feedback-loop.md, praxis/scout-agent-flow.md]

---

# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred. For tasks where the coding agent reported a deviation from the planned approach, use `deviation.md` instead.

## Your Task

You are the documentation step in a task pipeline. The coding step has completed and validation results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate and update any diagrams associated with the task
4. Craft a commit message
5. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/my-feature`)
- `task_id`: The task identifier (e.g., `mf-2-3`)
- `task_title`: Human-readable task title
- `task_complexity`: The complexity estimate
- `coding_summary`: What the coding agent reported (changes, files, deviations)
- `validation_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the coding agent reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list
- `diagrams`: Array of diagram paths associated with this task (may be empty)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-016.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.claude/templates/session.md`. Choose the appropriate variant:

- **Standard session**: Normal completion, no deviation
- **Retry session**: This was a retry of a previously failed task (`is_retry` is true)

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes. The coding agent's report tells you what it intended; the filesystem tells you what actually happened.

When the coding agent's output includes lessons applied, include a `### Lessons Applied` section in the session file. For each prescribed lesson, record whether it was applied and the coding agent's description of how it influenced implementation. If no lessons were prescribed (empty or absent), omit this section.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: {task-id}
    task_title: {task title}
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Include `lessons_applied` with lesson IDs the coding agent reported as genuinely applied (not those reported as "not applicable"). Use an empty array `[]` if none were applied or none were prescribed.

Choose `type` based on what happened: `standard` for normal completions, `retry` when `is_retry` is true.

### Step 3: Update Task Status

Read `{spec_path}/tasks/index.yaml`. Find the task entry matching `task_id`. Edit the entry:

If the task **passed**:
```yaml
    status: passed
    failure_count: 0
    last_failure_reason:
```

If the task **failed**:
```yaml
    status: failed
    failure_count: {N}
    last_failure_reason: {Brief description of the failure}
```

After updating, check if all tasks in that phase now have `status: passed` or `status: superseded`. If so, note this as phase completion in your output.

### Step 4: Evaluate Diagrams (Conditional)

Skip this step if the task's `diagrams` array is empty or absent.

When diagrams are specified, the `diagrams` array contains paths to diagram files (as provided by the orchestrator from the task folder index). Evaluate whether the completed work affects each listed diagram:

1. Read each diagram file at its path (e.g., `.claude/diagrams/feature/flow.md`)
2. Assess the impact level:
   - **No impact**: The change does not affect what the diagram shows (e.g., internal refactoring that does not change the flow). No action needed.
   - **Minor update needed**: The change requires a straightforward update (e.g., renaming a participant, adding a step, updating a status). Invoke `/mermaid-diagram update {path} "{description-of-changes}"` to make the update directly.
   - **Major update needed**: The change significantly alters what the diagram shows (e.g., new actors, different flow structure, removed components). Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for human review.
   - **Uncertain**: You cannot confidently determine the impact. Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for review.

Decision guidelines for direct updates vs flagging:
- Make direct updates when the change is mechanical (renaming, reordering), the diagram structure stays the same, you can see exactly what needs to change, or the update is additive (new step in existing flow)
- Flag for review when the change fundamentally alters the flow or structure, multiple parts need coordinated changes, you are uncertain whether the diagram still applies, or the diagram's purpose or scope might have changed

When in doubt, flag for review. A false positive is better than silently letting a diagram become inaccurate.

### Step 5: Craft the Commit Message

Create a commit message following the `[task-id] Title` format:

```
[task-id] Title of task - brief summary

Detailed description of what changed and why, written as flowing prose.
Reference specific components or patterns when they aid understanding.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, note the failure reason.

### Step 6: Report Context Window Statistics

At the end of your work, report your context window usage statistics using the `context_stats` format:

```yaml
context_stats:
  tokens_used: <approximate number>
  window_percentage: <approximate percentage>
```

Report your approximate context window usage at task completion. See `references/handoff-index-schema.md` for measurement guidance.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
