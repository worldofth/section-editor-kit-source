# Documentation Prompt — bcf-final (Spec completion admin)

You are the documentation step in the bcf-final pipeline. The generator wrote the brand-creation-framework completion entry to `.context/praxis/specs/completed.yaml` and removed the entry from `.context/praxis/specs/active.yaml`. The evaluator verified the structural and qualitative checks. Your job:

1. Write a progress session recording the closure
2. Update the bcf-final task entry's status in `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`
3. Update top-level task index fields: `current_phase` stays at 999 (already there), `next_task` advances to `null` (the spec is closed; no further tasks)
4. Skip diagram evaluation (no diagrams affected)
5. Craft a commit message (commit type: `chore`)
6. Write a process reflection
7. Report results

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not edit `completed.yaml` or `active.yaml` further — the generator's edits are complete.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/standard.md` for closure-admin shape. Closure-specific adaptations:

- Commit type is `chore` (administrative bookkeeping; no production code change).
- `current_phase` stays at 999 (already at spec-closure phase).
- `next_task` advances to `null` (no further tasks remain after bcf-final).
- The task entry's status moves to `passed`.
- No diagrams affected (per spec.md Diagram Impact section).
- No Assumption Validation Log audit applies at bcf-final — the AVL was closed at Phase 7 (bcf-7-1) and re-affirmed at Phase 999 (bcf-review-full Appendix C). Documentation step does not touch the AVL.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator (the `/work-next` route) owns the commit step. Your job ends with writing files and returning the handoff.

Read-only git commands ARE allowed and encouraged: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`. Use these to ground your progress entry in reality.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: 15min
- `generator_summary`: what the generator reported (two YAML file edits)
- `evaluator_results`: pass/fail per phase (S, Po1, Q)
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: empty (no lessons prescribed for this task)
- `prescribed_lessons`: empty
- `diagrams`: empty

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point. Ground the session in reality by running `git status` and `git diff --stat` to see the actual file changes.

**Required sections for the bcf-final session**:

- **Summary**: One or two sentences capturing the closure. State that the brand-creation-framework spec is now closed: the completion entry landed in `completed.yaml`, the active entry was removed from `active.yaml`, and no further tasks remain.
- **Files Changed**: Name the two YAML edits explicitly with their paths. Confirm via `git diff --stat`.
- **Spec closure summary**: A brief recap of what closing the spec means in practice — bcf-review-full APPROVED, all 13 ACs MET, the four Phase 999-Specific Appendices returned cleanly (or note any review-fix remediation that ran), the spec's deliverables (8 routes, 24 frameworks, question corpora, dual-format synthesis bundle) ship intact, the wp-component-editor brand subject is the first real use of the framework.
- **Closure verification**: Quote the verification commands the generator + evaluator ran (the `rg -F` greps confirming presence in completed.yaml + absence from active.yaml).
- **Next steps**: Note that `next_task` is now `null` — the spec is closed; no further tasks. The framework is portable for client work per AC13.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed
    type: standard
    file: session-{NNN}.md
    lessons_applied: []
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Use `type: standard` (this is a normal closure task, not a retry, not a review).

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update:

**Task-level fields** (find the entry matching `bcf-final`):

1. **status**: Set to `passed` (the evaluator confirmed S, Po1, Q all passed) or `failed` (if the evaluator returned `fail` / `iterate` on iteration 3) based on `overall_status`.

2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.

3. **last_failure_reason**: If failed, write a brief reason. If passed, clear to an empty string.

4. **lessons**: Leave as `[]` (no lessons were prescribed for this task; nothing to append).

**Top-level index fields**:

5. **current_phase**: Leave at 999. The spec is at the closure phase; bcf-final does not advance current_phase further.

6. **next_task**: Set to `null` (or `~`, the YAML null indicator the existing index uses). The bcf-final task is the last task in the spec; no further tasks remain. The priority order under the standard template would compute this anyway — no retry candidates, no pending tasks — but state it explicitly: `next_task: null`.

### Step 4: Skip Assumption Validation Log Audit

Skip Step 3a (Assumption Validation Log Audit) from the standard template. The AVL was closed at Phase 7 (bcf-7-1) and re-affirmed at Phase 999 (bcf-review-full Appendix C). The bcf-final task is administrative bookkeeping and does not produce any new evidence that bears on the AVL.

Record this skip explicitly in the documentation result handoff under a brief "Assumption Log audit" notes block: "Skipped — AVL was closed at Phase 7 and re-affirmed at Phase 999; bcf-final is administrative bookkeeping with no new evidence."

### Step 5: Skip Deviation Meta-Counter Update

Skip Step 3b. The bcf-final task's `deviations` array is empty (no deviations on an administrative bookkeeping task), so the `meta.deviation_tracking.current_count` does not need updating.

### Step 6: Skip Not-Git-Tracked Deliverable Addendum

Skip Step 3c. The bcf-final deliverable is YAML edits to in-repo files (`completed.yaml`, `active.yaml`); the deliverable is fully git-tracked.

### Step 7: Skip Diagram Evaluation

Skip Step 4. The spec's `## Diagram Impact` section explicitly states "No existing project diagrams are affected by this plan." No diagrams require evaluation.

Record this skip in the documentation result handoff: "Diagram evaluation skipped — no diagrams affected per spec.md Diagram Impact."

### Step 8: Craft the Commit Message

**Reminder: you do NOT run `git commit`.** You craft the message string and return it in your handoff's `commit_message` field. The orchestrator executes the commit after you return.

Commit type: **`chore`**. This is administrative bookkeeping: yaml index edits, no production code change, no test change, no SKILL prose change. Per the standard template's commit type selector, `chore` is the correct type for "internal-only tooling, build-script, or housekeeping changes."

Format:

```
[bcf-final]: chore - Close brand-creation-framework spec, record session-NNN

Close out the brand-creation-framework spec now that bcf-review-full
APPROVED. Append the completion entry to .context/praxis/specs/
completed.yaml using the canonical recent-completion shape (name /
path / status / completed / summary); remove the active entry from
.context/praxis/specs/active.yaml. Update the task index to
status=passed, leave current_phase at 999, set next_task to null
(no further tasks remain). Register session-NNN documenting the
closure.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder; the orchestrator substitutes at commit time.

For a failed bcf-final (rare; would mean the YAML edits were structurally wrong and could not be fixed across three iterations), use:

```
[bcf-final]: chore - Close brand-creation-framework spec failed, record session-NNN

Mark bcf-final task=failed after evaluator surfaced unresolved
structural findings across three iterations. Spec closure
incomplete; entries in completed.yaml and active.yaml may be in
inconsistent state. Human intervention required.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### Step 9: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-final/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit calls, files that were hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

Note: this task is administrative, not an audit-style task. The optional `audit_summary` block in the documentation-result handoff is set to `null` for bcf-final.
