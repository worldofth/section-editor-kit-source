# Review Documentation Step Template

Use this template for the documentation step of a **review task** (phase review or full-spec review). Review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and (conditionally) `review-fix`. This template adapts the standard documentation flow to record review outcomes, lesson and template updates, and the scope of remediation applied.

For implementation tasks use `standard.md` (which switches to the `deviation.md` format at runtime when the generator reports a deviation) instead.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Evaluate and update any diagrams affected by review-fix changes
5. Craft a commit message for any uncommitted review-related artifacts
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns. Everything you need to know is already captured in the prior handoff artifacts.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: The review task identifier (e.g., `mf-4-review`)
- `task_title`: Human-readable task title (e.g., "Phase 4 review")
- `task_complexity`: The complexity estimate
- `review_handoff`: Path to the review step's handoff artifact (review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact, if that step ran (may be absent or null for APPROVE path)
- `task_status_intent`: The orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: The current last session number from the progress index
- `review_type`: `phase-review` or `full-spec-review`
- `phase_number`: The phase being reviewed (for phase reviews); absent for full-spec reviews
- `lessons_applied`: Any lessons the review-fix step applied during remediation

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need the following facts to write a meaningful session:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity, any lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, validation results (test counts, type-check, lint), any follow-on tasks suggested, whether the fix was split into multiple waves.

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes, including severity counts, deferred items, and the wave split if one happened.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory at `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, but populate it with review-specific content:

**Required sections for review sessions:**

- **Summary**: One or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether the phase is now clean.
- **Review findings**: Organize findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: What the review-fix step actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths and line references where helpful. If the fix was split into waves, document each wave separately including its commit hash.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (e.g., a note in `project-plan.md`, a new pending task). Write each deferred coordination note with the owner the review gave it (`templates/review/phase-review.md` step 9):
  - **(c) re-carried** to a not-yet-run phase: a new `COORDINATION-NOTE (open): [<origin> → <task or phase>] …` token in this session, and the older copy flipped as the register rules say;
  - **(d) re-addressed to a post-spec owner** (official launch, a named successor spec, product backlog, handbook maintenance): one token, `COORDINATION-NOTE (open): [<origin> → <owner> (follow-up.md)] … Close when …`, written once in this session, and the source copy flipped to `(closed: re-addressed to <owner> in session-NNN)`. Later review documentation steps do not re-carry it; the full-spec review moves it into `follow-up.md`.
  Never address a note to the spec's `<prefix>-final` task unless that task's manifest scope names the work. If the review left a note addressed to `<prefix>-final` without that scope, flag it in your handoff as a register gap rather than copying it forward. Origin: go-live gl-review-full Section 3 Rec 1 (23 gl-final notes, re-carried at gl-6-review, gl-8-review and gl-8.5-review; lesson `defer-to-a-successor-owner-not-the-closure-task`).
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix step as influencing its approach (not the lesson reinforcements applied — those go under "Remediation applied").
- **Validation**: Final test counts, type-check results, build results for the review-fix wave(s).

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists — except where a table or list is genuinely clearer (e.g., a findings table with severity columns).

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: {review task id, e.g., mf-4-review}
    task_title: {task title, e.g., "Phase 4 review"}
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Include `lessons_applied` with lesson IDs the review-fix step cited as applied. Use an empty array `[]` if none were applied or none were prescribed.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. You own the following fields and must update each explicitly:

**Task-level fields** (find the entry matching `task_id`):

1. **status**: Set based on `task_status_intent.status` passed by the orchestrator:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings

2. **failure_count**: If `task_status_intent.status` is `failed`, increment by 1. If `passed`, leave unchanged (do not reset — history is retained).

3. **last_failure_reason**: If failed, write a brief reason (e.g., "Critical finding C1 unresolved after three review-fix iterations"). If passed, clear to an empty string.

4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront.

**Top-level index fields** (at the root of the index, not inside any task entry):

5. **current_phase**: If the review task's phase is higher than the existing `current_phase` value, update it. Phase boundaries are only crossed when the phase review itself passes, so this is usually the place that advances `current_phase` for the completed phase.

6. **next_task**: Recompute the next task using the priority order:
   - **(a) Retry candidates**: Any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: The first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **If no tasks remain**: set `next_task` to `null`.

   Write the selected task ID or `null` to the top-level `next_task` field.

### Step 5: Evaluate Diagrams (Conditional)

Skip this step if the review-fix step did not touch any code that would affect diagrams, or if no diagrams are associated with the affected files.

When review-fix touched architectural code, check whether the spec's diagrams are affected. Use the review-fix handoff's file list to identify changed areas. For each potentially affected diagram:

1. Read the diagram file
2. Assess impact:
   - **No impact**: No action
   - **Minor update needed**: Invoke `/mermaid-diagram update {path} "{description}"`
   - **Major update needed**: Invoke `/mermaid-diagram update-status {path} outdated "Review-fix {task-id}: {brief reason}"`
   - **Uncertain**: Flag as `outdated` with a brief explanation

When in doubt, flag for review. A false positive is better than a silently drifting diagram.

### Step 6: Craft the Commit Message

**Important**: In most review task flows, the review-fix step will have already committed its changes as one or more wave commits before the documentation step runs. In that case, your commit covers only the documentation artifacts: the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report. Do not re-commit code changes that are already in the history.

Use the format `[task-id]: chore - Mark {phase/spec} review {passed|failed}, record session-NNN`:

```
[task-id]: chore - Mark Phase N review passed, record session-NNN

Close out the task-id task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons,
advance current_phase to {next-phase} and next_task to {next-id},
and register a session-NNN progress entry covering the review
verdict, human decisions, and remediation scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE outcomes where no review-fix ran, the commit covers the review report + session + index updates together:

```
[task-id]: chore - Mark Phase N review passed (clean), record session-NNN
```

For BLOCK outcomes, note the blocked status and the blocking finding:

```
[task-id]: chore - Mark Phase N review failed (blocked), record session-NNN
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time; if you fill in your documentation-step model name, the commit-time substitution will overwrite your value and the handoff's recorded co-author will no longer match the committed audit trail. Keeping the placeholder lets the orchestrator's substitution be the canonical source (same rule as `standard.md` Step 5 and `deviation.md`; go-live gl-1-review Section 3 Rec 4). Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` using the format defined in `handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (current_phase, next_task)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation)
