# Review Documentation Step: Full-Spec Review

Use this template for the documentation step of the full-spec review task. The prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Your Task

You are the documentation step in the full-spec review pipeline. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Evaluate and update any diagrams affected by review-fix changes
5. Craft a commit message for any uncommitted review-related artifacts
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands -- the orchestrator handles all commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor-v2`)
- `task_id`: `cev2-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: 2hr
- `review_handoff`: Path to the review step's handoff artifact (full-spec review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact, if that step ran (may be absent or null for APPROVE path)
- `task_status_intent`: The orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: The current last session number from the progress index
- `review_type`: `full-spec-review`
- `lessons_applied`: Any lessons the review-fix step applied during remediation

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Extract:

- **From the review handoff**: overall verdict, finding counts by severity, lesson and template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from planned scope, validation results.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.claude/specs/config-editor-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

**Required sections for this full-spec review session:**

- **Summary**: One or two sentences capturing the outcome. This is the terminal review for the entire spec -- note whether the spec is ready for completion.
- **Review findings**: Organize findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: What the review-fix step actually changed (if it ran).
- **Deferrals**: Any findings deferred to future work outside this spec.
- **Lessons applied**: Any lessons cited by the review-fix step.
- **Validation**: Final test counts, type-check results, build results (if review-fix ran).

### Step 3: Update the Progress Index

Read `.claude/specs/config-editor-v2/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-review-full
    task_title: "Full-spec review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

### Step 4: Update Task Status and Index Fields

Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Update:

**Task-level fields** (find the `cev2-review-full` entry):

1. **status**: Set based on `task_status_intent.status`
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write reason. If passed, clear to empty string.

**Top-level index fields**:

4. **current_phase**: Update to `999` if the review passes (this is the final phase).
5. **next_task**: Recompute:
   - If the full-spec review passed, `next_task` should be `cev2-final` (the spec completion task).
   - If the review failed, `next_task` should be `cev2-review-full` (retry the review after fixes).

### Step 5: Evaluate Diagrams (Conditional)

Skip this step if the review-fix step did not run or did not touch architectural code. If it did, check spec diagrams for impact.

### Step 6: Craft the Commit Message

For APPROVE outcomes:
```
[cev2-review-full]: chore - Mark full-spec review passed (clean), record session-NNN
```

For REQUEST_CHANGES with successful remediation:
```
[cev2-review-full]: chore - Mark full-spec review passed, record session-NNN
```

For BLOCK:
```
[cev2-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line.

### Step 7: Write Process Reflection

Write a brief process reflection to `.claude/specs/config-editor-v2/tasks/cev2-review-full/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
