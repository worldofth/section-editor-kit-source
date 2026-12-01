# Documentation — scd-3-review: Phase 3 review documentation

You are the documentation step in the scd-3-review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status, advance the top-level `current_phase` from 3 to 999 on APPROVE, set `next_task` to `scd-review-full`, and craft a commit message.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run state-changing git commands.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-3-review`
- `task_title`: "Phase 3 review"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff artefact (review report at `.context/praxis/specs/slash-command-dispatch/reviews/phase-3-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff at `tasks/scd-3-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: Path to the review-fix step's handoff (if review-fix ran; absent for APPROVE path)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `3`
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if present — review-fix). You need the following facts:

- **From the review handoff**: the overall verdict, finding counts by severity, the Appendix A sweep verification grep outcomes, the Appendix B lesson authoring verifications, any lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped, the human's verdicts on Decisions 1, 2, and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied, post-fix sweep grep outcomes, post-fix lesson authoring verifications, any follow-on tasks suggested, validation results.

Do not paraphrase these documents into a lossy summary.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`, populated with review-specific content:

- **Summary**: One or two sentences. Include the review verdict, whether the three sweep greps came back clean, whether the new lesson is well-formed, whether remediation was applied, whether Phase 3 is now clean.
- **Review findings**: Organize by severity. For each, state whether fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Sweep verification**: Record the Appendix A grep outcomes (all three sweep greps). The audit is the structural catch for incomplete sweeps; the session is the audit trail.
- **Lesson authoring verification**: Record the Appendix B outcomes (lesson detail file present and well-formed; index entry well-formed; total_lessons at 58).
- **Remediation applied** (if review-fix ran): What the review-fix step actually changed, grouped by area.
- **Deferrals**: Any findings deferred to scd-review-full or scd-final.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix step.
- **Validation**: For Phase 3 there is no type-check / lint / test / build — the sweep greps and the lesson authoring verifications ARE the validation.

Write as flowing prose with complete sentences. The sweep grep outcomes warrant tables given the discrete columns.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-3-review
    task_title: "Phase 3 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lessons cited by review-fix, or empty list}]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`. You own:

**Task-level fields** (find the entry whose `id` is `scd-3-review`):

1. **status**: Set based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. **current_phase**: If `status: passed`, ADVANCE from `3` to `999`. Phase 999 ("Final review and admin closure") houses scd-review-full and scd-final. If `status: failed`, leave `current_phase` at `3`.

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain: `null`.

   For a clean APPROVE outcome, `next_task` should advance to `scd-review-full` (the first task in Phase 999, depends on `scd-1-review`, `scd-2-review`, `scd-3-review`).

### Step 4a: Assumption Validation Log Audit

Read `.context/praxis/specs/slash-command-dispatch/spec.md`'s Assumption Validation Log. Phase 3 has bearing on A3 specifically:

- **A3** ("Args-relay-verbatim works for discovery's varied arg shapes"): scd-3-3's sweep preserved the verbatim arg shapes (`{subject-id}`, `{subject-id} {category}`, `<operation> <framework-id> [question-id]`) inside the namespaced rewrites. If the post-sweep grep confirms these arg shapes survived intact across the discovery route SKILL.md files, A3 advances from `Pending` to `Confirmed` with `Validated When: Phase 3 (scd-3-3 / scd-3-review)` and `Validation Method: post-sweep grep of namespaced-form references inside .frameworks/discovery/routes/ confirms arg-shape preservation across all seven route SKILL.md files`.

A1, A2, A4, A5 have already been validated by Phase 1 and Phase 2. Leave them at whatever state those phases set them to.

For each row where the evidence supports a status change, perform the Edit on `spec.md`. If the evidence does NOT support a change, note the override decision in the documentation result handoff's "Assumption Log audit" notes block.

### Step 4b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If present and this task's `deviations` array has entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `scd-3-review` to `tasks_with_deviations` if not already present.

### Step 5: Evaluate Diagrams (Conditional)

Skip — `scd-3-review`'s `diagrams` array is empty. (If the review-fix step touched the `orchestrator-control-flow.md` diagram, evaluate per the standard template; but scd-3-1 swept the diagram caption already in the implementation phase, so post-review changes are unlikely.)

### Step 6: Craft the Commit Message

In the typical Phase 3 review flow, scd-3-1, scd-3-2, and scd-3-3's commits already landed. Any review-fix wave also already committed its changes before this documentation step runs. Your commit covers the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, the review report itself (if not already committed by review-fix), and any spec.md Assumption Log updates from Step 4a.

Use the format `[scd-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`:

```
[scd-3-review]: chore - Mark Phase 3 review passed, record session-NNN

Close out the scd-3-review task now that the Phase 3 review has completed. Update the task index to status=passed with the applied lessons, advance current_phase from 3 to 999, set next_task to scd-review-full, and register a session-NNN progress entry covering the review verdict, the sweep verification outcomes (Appendix A), the lesson authoring verifications (Appendix B), and the remediation scope. Update spec.md's Assumption Validation Log where post-sweep evidence supports A3 advancement.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE without review-fix, the commit message body should still mention the sweep grep outcomes and lesson authoring verifications — they are Phase 3's load-bearing validation surface.

For REQUEST_CHANGES with successful review-fix:

```
[scd-3-review]: chore - Mark Phase 3 review passed (post review-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[scd-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN
```

Leave the `Co-Authored-By` line as the literal placeholder.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/slash-command-dispatch/tasks/scd-3-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while reading the prior handoffs and updating the indexes.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` advanced to 999 on APPROVE, `next_task` set to `scd-review-full`).
- The commit message.
- Spec-level edits applied (Assumption Log row updates for A3).
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
