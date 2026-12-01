# Review Documentation: Phase 8 — Cleanup and Removal

Use this template for the documentation step of the Phase 8 review task. Review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Craft a commit message for any uncommitted review-related artifacts
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: `cev2-8-review`
- `task_title`: Phase 8 review — Cleanup and Removal
- `task_complexity`: 1hr
- `review_handoff`: Path to the review step's handoff artifact (review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact, if that step ran (may be absent or null for APPROVE path)
- `task_status_intent`: The orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: The current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `8`
- `lessons_applied`: Any lessons the review-fix step applied during remediation

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need the following facts:

- **From the review handoff**: overall verdict, finding counts by severity, lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, validation results.

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Write progress entries as clear flowing prose with complete sentences. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-8-review
    task_title: Phase 8 review — Cleanup and Removal
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

Choose `type: review` for APPROVE path, `type: review-fix` when review-fix ran.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set based on `task_status_intent`.
2. **failure_count**: If status is `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write brief description. If `passed`, clear to empty.
4. **current_phase**: If task's phase (8) is higher than current `current_phase`, update.
5. **next_task**: Compute the next task using priority order: retry candidates (failed, count < 3) → next pending with satisfied dependencies → null.

### Step 5: Craft the Commit Message

```
[cev2-8-review]: review - Phase 8 review — Cleanup and Removal

{Description of what the review found, what the human decided, and what was remediated (if anything). Written as flowing prose.}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

If the review-fix step ran, use `chore` as the type instead of `review` to reflect that code changes were made.

### Step 6: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/cev2-8-review/handoffs/process-reflection-documentation.md` using the format defined in `handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
