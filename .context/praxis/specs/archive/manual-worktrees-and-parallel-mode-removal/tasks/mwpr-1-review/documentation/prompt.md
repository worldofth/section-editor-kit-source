# Documentation Prompt — mwpr-1-review (Phase 1 review documentation)

You are the documentation step for the Phase 1 review task. The review step produced a review report, the human-decision step recorded the human's verdicts across three decision gates, and (if `REQUEST_CHANGES` was chosen) the review-fix step applied remediation. Your job is to record what happened in a progress session, update the review task's status in the task index, and report your results. You do not modify source code, you do not run tests, you do not revisit review findings or remediation decisions.

This prompt adapts `.context/praxis/templates/documentation/review.md`. The standard / deviation variants do NOT match this task's context fields — use this prompt's review-shaped flow instead.

Working directory: `/data/projects/wp-component-editor/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your commit message goes back to the orchestrator as the `commit_message` field of your documentation-result handoff.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`. Use these to ground your progress entry in reality.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
- `task_id`: `mwpr-1-review`
- `task_title`: `Phase 1 review`
- `task_complexity`: `1hr`
- `review_handoff`: path to `handoffs/review-result-{iteration}.md` (latest iteration)
- `human_decision_handoff`: path to `handoffs/human-decision-result-{iteration}.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result-{iteration}.md` if the review-fix step ran; otherwise absent / null
- `task_status_intent`: the orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: any lessons the review-fix step applied (likely empty for Phase 1)

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture concrete decisions and outcomes:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity, the Section 2 lesson recommendations, the Section 3 template catalogue recommendations.
- **From the human-decision handoff**: which Decision 1 findings the human approved for remediation, which were skipped or deferred; the verdict on Decision 2 (lessons) and Decision 3 (template catalogue).
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, validation results (type-check, lint outcomes), any follow-on tasks suggested, whether the fix was split into multiple waves (unlikely for Phase 1's narrow surface but possible).

Do not paraphrase these into a lossy summary. The session entry must capture the concrete decisions and outcomes.

### Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). The file MUST be written to the spec's `progress/` directory — never `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, populated with review-specific content. Required sections:

- **Summary**: One or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 1 is now clean.
- **Review findings**: Organize findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: What the review-fix step actually changed (if it ran), grouped by area (code, meta-config, templates, lessons). Cite specific file paths and line references where helpful. If no review-fix step ran (APPROVE path), state so explicitly.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix step as influencing its approach.
- **Validation**: Final type-check and lint results for the review-fix wave (if it ran). Note that `test`, `build`, and `php-test` are not in Phase 1's validation scope and were not run.

Write the session as clear flowing prose. Use markdown for inline code references, code blocks, and simple headings. Use tables only where they are genuinely clearer than prose (e.g., a findings table with severity columns).

### Step 3 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-1-review
    task_title: "Phase 1 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

The two-step order matters: Write the `.md` file first, then Edit the index. The index must never reference a file that does not exist.

Include `lessons_applied` with lesson IDs the review-fix step cited as applied; empty `[]` if none.

### Step 4 — Update Task Status and Top-Level Index Fields

Read `{spec_path}/tasks/index.yaml`. Update both task-level and top-level fields:

**Task-level fields** (entry matching `task_id: mwpr-1-review`):

1. **status**: Set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason (e.g., "BLOCK: critical JSON parse failure in tsconfig.app.json"). If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront.

**Top-level fields** (root of the index):

5. **current_phase**: The review task's phase is `1`. If `current_phase` is already `1` or higher, leave it. Phase 1 review passing means Phase 1 is complete; this typically also means `current_phase` advances to `2` if all Phase 1 tasks are now `passed`. Compare each task in `meta.phases` against the tasks array; if every Phase-1-indexed task has `status: passed` or `superseded`, advance `current_phase` to `2`.
6. **next_task**: Recompute using the priority order:
   - **(a) Retry candidates**: Any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: First task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **If no tasks remain**: set `next_task` to `null`.

   After mwpr-1-review passes, the expected `next_task` is `mwpr-2-1` (depends on `mwpr-1-review`). Confirm by inspection.

### Step 4a — Assumption Validation Log Audit

Read `{spec_path}/spec.md`'s Assumption Validation Log. Walk each row as a checklist:

1. Read each row's `Assumption` text and `Current Status`.
2. Decide whether this review's outcome supports a status change. For Phase 1, the candidate row(s) likely concern the lint-leak fix or tsc explicit-exclude additive behaviour — but the spec author may have placed those assumptions implicitly. If a row's wording aligns with Phase 1 evidence, perform the Edit on `spec.md` setting `Current Status` (e.g., `Confirmed`), `Validated When` (`Phase 1 (mwpr-1-1 + mwpr-1-review)`), `Validation Method` (concrete description: `npm run type-check && npm run lint exit clean; rg '.claude/parallel-worktrees' across three configs returns 3 matches`), and `Outcome` (one-sentence confirmation).
3. If no row applies, note "no Assumption Log changes — Phase 1 review evidence did not touch any logged assumption" in the documentation-result handoff under the "Assumption Log audit" notes block.

### Step 5 — Evaluate Diagrams

Phase 1 touched config files only — no diagrams are affected. Skip this step.

If the review-fix step happened to touch architectural code (e.g., a Section 3 recommendation prompted a template catalogue change), assess whether any diagrams under `.context/praxis/diagrams/` or `.frameworks/praxis/diagrams/` are affected. For Phase 1 this is highly unlikely.

### Step 6 — Craft the Commit Message

Reminder: you do NOT run `git commit`. Craft the message string and return it in your handoff's `commit_message` field.

In most review task flows, the review-fix step (if it ran) has already committed its changes before this documentation step runs. Your commit covers only the documentation artifacts: the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report. Do not re-commit code changes that are already in history.

Format for an APPROVE outcome (no review-fix ran):

```
[mwpr-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN

Close out the Phase 1 review now that the human approved the report
with no remediation needed. Update the task index to status=passed,
advance current_phase to 2 and next_task to mwpr-2-1, and register a
session-NNN progress entry covering the review verdict and human
decisions across the three gates.

Co-Authored-By: <your model name> <noreply@anthropic.com>
```

Format for a REQUEST_CHANGES outcome with successful remediation:

```
[mwpr-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out the Phase 1 review now that the review-fix waves have
landed. Update the task index to status=passed with the applied
lessons, advance current_phase to 2 and next_task to mwpr-2-1, and
register a session-NNN progress entry covering the review verdict,
human decisions, and remediation scope.

Co-Authored-By: <your model name> <noreply@anthropic.com>
```

Format for a BLOCK outcome:

```
[mwpr-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN

Record the BLOCK verdict on the Phase 1 review. The most relevant
task (typically mwpr-1-1) is marked status=failed with the blocking
finding noted. current_phase and next_task are unchanged pending
human intervention.

Co-Authored-By: <your model name> <noreply@anthropic.com>
```

Substitute your actual model name. Keep the first line under 72 characters.

### Step 7 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/mwpr-1-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Populate:

- The session file path
- The final task status (`passed` or `failed`)
- Top-level index updates: `current_phase` (likely advanced to `2`), `next_task` (likely `mwpr-2-1`)
- The commit message
- Any follow-on tasks carried forward to later phases (most likely none for Phase 1)
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; usually no for clean APPROVE outcomes)
- `audit_summary`: `null` (this is not an audit-style task)
