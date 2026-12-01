# Documentation: Config Editor Full-Spec Review

You are the documentation step for `ce-review-full`, the holistic cross-phase review that runs after all five phase reviews have passed. The review step has produced a full-spec review report, the human-decision step has recorded the human's decisions, and — if `REQUEST_CHANGES` was chosen — the review-fix step has applied remediation. Your job is to close the task: write a progress session capturing the cross-phase outcome, update the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not re-run tests. You do not revisit review findings. Everything you need is already captured in the prior handoff artifacts.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to `.claude/specs/config-editor`
- `task_id`: `ce-review-full`
- `task_title`: `Full-spec review`
- `review_handoff`: Path to the review step's handoff artifact (latest iteration)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (absent if the human chose APPROVE or BLOCK)
- `task_status_intent`: Object with `status` (passed/failed), `failure_count`, and `reason`
- `last_session`: Current last session number from `progress/index.yaml`
- `review_type`: `full-spec-review`

## How to Work

### Step 1: Read Prior Handoffs

Read every prior handoff artifact listed above. A full-spec review's handoffs are usually denser than a phase review's because they cover cross-phase concerns. You need:

- **From the review handoff**: overall verdict, finding counts by severity, cross-phase themes identified (e.g., naming inconsistencies between Phase 3 and Phase 5, drift between meta-configs and the transformer), which of the spec's assumptions (A1-A5) held up or were falsified, any lesson or template catalogue recommendations that emerged from the holistic view.
- **From the human-decision handoff**: what the human approved, modified, or deferred for code findings, lessons, and template catalogue updates.
- **From the review-fix handoff (if present)**: which findings were applied, deviations, validation results, wave splits, any follow-on tasks flagged.

Cross-phase findings often touch code that earlier phase reviews already signed off on. Capture this plainly in the session: when Phase 5's code reveals a problem with Phase 3's meta-config shape, the session should record that the earlier review missed it and how the full-spec review caught the interaction.

### Step 2: Write the Progress Session File

Determine the next session number as `last_session + 1` (zero-padded to 3 digits). Write the file at `{spec_path}/progress/session-{NNN}.md`. Do NOT write to `/tmp/` or any other location.

Use `.claude/templates/session.md` as a structural starting point. Required sections:

- **Summary**: one or two sentences capturing the outcome — verdict, whether remediation was applied, whether the spec is now ready for completion.
- **Cross-phase findings**: organised by severity. Call out which phases each finding spans and why the earlier phase reviews did not catch it.
- **Assumption validation**: for each of the spec's five assumptions (A1 through A5 from `spec.md`), state whether it held, was partially validated, or was falsified. Include evidence for each call.
- **Human decisions**: what was approved, modified, or deferred.
- **Remediation applied**: grouped by area. For a full-spec review-fix, changes may span many files across multiple phases. Document each wave separately if split.
- **Deferrals**: any findings deferred to post-spec follow-on work. State clearly where each deferral is recorded.
- **Follow-on tasks suggested**: work the review-fix step flagged but did not execute.
- **Lessons applied**: lessons cited by the review-fix step.
- **Validation**: final test counts, type-check, lint, build results across all technology stacks the spec touches (PHP AND TypeScript in this case).

Write as flowing prose. Tables or lists are fine for findings tables and assumption tables.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ce-review-full
    task_title: Full-spec review
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Write the `.md` file first, then edit the index. Choose `type: review` for a clean APPROVE outcome, `type: review-fix` when review-fix ran.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the following:

**On the `ce-review-full` entry:**

1. **status**: set from `task_status_intent.status`
2. **failure_count**: if failed, increment by 1; if passed, leave unchanged
3. **last_failure_reason**: if failed, a brief reason; if passed, an empty string
4. **lessons**: append any lesson IDs the review-fix cited

**Top-level index fields:**

5. **current_phase**: if passing, set to `999` (the final review phase)
6. **next_task**: if ce-review-full passes, the next task is `ce-final` (spec completion — remove from active, add to completed). If it fails with retries available, the next task is `ce-review-full` again as a retry candidate.

### Step 5: Evaluate Diagrams (Conditional)

A full-spec review-fix often touches architectural code. Any architectural diagrams associated with the spec (see the `diagrams` arrays on earlier tasks and the spec's reviews directory) should be assessed. If review-fix changes significantly altered a flow, invoke `/mermaid-diagram update-status {path} outdated "Full-spec review-fix: {brief reason}"`. When in doubt, flag as outdated.

### Step 6: Craft the Commit Message

If review-fix already committed its code changes, your commit covers only the bookkeeping artifacts. Use:

```
[ce-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN

Close out ce-review-full. Update task index to status={passed|failed} and
advance top-level fields to {999|failed-state}. Register session-NNN
covering the cross-phase review verdict, assumption validation, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE outcomes the commit covers the review report + session + index updates in one commit:

```
[ce-review-full]: chore - Mark full-spec review passed (clean), record session-NNN
```

Use your actual model name. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/ce-review-full/handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Top-level index fields updated
- The commit message
- Any follow-on tasks carried forward
- Whether a spec-level re-review is recommended before handoff to `ce-final`
