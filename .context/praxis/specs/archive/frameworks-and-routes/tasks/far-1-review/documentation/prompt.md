# Documentation — far-1-review

You are the documentation step in the far-1-review task pipeline. The review step produced a report, the human-decision step recorded the human's three decisions, and (if Decision 1 was REQUEST_CHANGES) the review-fix step applied remediation. Your job is to record the outcome and update state.

You do not modify source code, revisit findings, or make remediation decisions. You do not run git commands — the orchestrator handles commits after you return. Everything you need is in the prior handoff artifacts.

Base template: `.claude/templates/documentation/review.md`. This is the review-task variant of the documentation template; it knows how to read `review` / `human-decision` / `review-fix` handoffs instead of `generator` / `evaluator` handoffs.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-1-review`
- `task_title`: "Phase 1 review — framework tree"
- `task_complexity`: `1hr`
- `review_handoff`: path to `tasks/far-1-review/handoffs/review-result-*.md` (latest)
- `human_decision_handoff`: path to `tasks/far-1-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `tasks/far-1-review/handoffs/review-fix-result.md` if that step ran; absent or null on APPROVE with no lesson/template approvals
- `task_status_intent`: orchestrator's intended task status:
  - `status: passed` for APPROVE, or for successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK, or for unresolved REQUEST_CHANGES
- `last_session`: current last session number from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: lessons the review-fix step cited (if any)

## How to work

### Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture these facts:

- **From the review handoff**: the overall recommendation (APPROVE / REQUEST_CHANGES / BLOCK), finding counts per severity, any lesson and template catalogue recommendations, and the list of specific findings (C1, H1, M1, etc.) with one-line descriptions.
- **From the human-decision handoff**: the three decisions' verbatim responses. Which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, the validation outcome (migration sweep re-run result, any other validations), any follow-on tasks suggested.

Do not paraphrase these into a lossy summary. The session entry should capture the concrete decisions and outcomes — severity counts, deferred items, the specific findings addressed vs. deferred.

### Step 2: Write the progress session file

Determine the next session number: `last_session + 1`.

Write `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). CRITICAL: the file MUST be written to the spec's `progress/` directory, never `/tmp/` or elsewhere.

Use `.claude/templates/session.md` as the structural starting point, populated with review-specific content:

**Required sections:**

- **Summary**: one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, whether Phase 1 is now clean and ready for Phase 2.
- **Review findings**: organise by severity. For each, state whether it was fixed, deferred, or skipped, and if deferred/skipped, why.
- **Human decisions**: what the human approved / modified / skipped across all three decisions — code findings (Decision 1), lesson recommendations (Decision 2), template catalogue updates (Decision 3).
- **Remediation applied**: what the review-fix step actually changed. For Phase 1, group by area: path-rewrite remediation (which files, what families), gotcha remediation (composition-diagram wording, archive-path frontmatter, scout/ disposition), sweep-table reissues, metadata edits (lessons, catalogue).
- **Deferrals**: any findings deferred. State clearly where the deferral is recorded (e.g., flagged in `project-plan.md` for a later phase, noted in the session for follow-up).
- **Follow-on tasks suggested**: any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: any lessons the review-fix step cited as influencing its approach.
- **Validation**: the migration-sweep re-run result (zero hits on pass), any other validations run.

Write as clear flowing prose with complete sentences. Use markdown for inline code references, simple headings, and tables where a table is genuinely clearer (e.g., a findings table with severity columns).

### Step 3: Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-1-review
    task_title: "Phase 1 review — framework tree"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type` based on what happened:

- `review` for clean APPROVE outcomes where no review-fix ran.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the index.

Include `lessons_applied` with lesson IDs the review-fix step cited as applied. Empty array `[]` if none.

### Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update these fields explicitly:

**Task-level fields** (on the `far-1-review` entry):

1. `status`: based on `task_status_intent.status`:
   - `passed` for APPROVE, or for successful REQUEST_CHANGES remediation
   - `failed` for BLOCK, or for unresolved REQUEST_CHANGES
2. `failure_count`: if failed, increment by 1. If passed, leave unchanged.
3. `last_failure_reason`: if failed, write a brief reason (e.g., "Critical finding C1 unresolved after review-fix"). If passed, clear to empty string.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront (review tasks typically have empty prescribed lessons).

**Top-level index fields**:

5. `current_phase`: if `far-1-review` passed, Phase 1 is now complete. Advance `current_phase` to `2` (the next integer phase with pending tasks). If `far-1-review` failed, leave `current_phase` at `1`.
6. `next_task`: recompute using the priority order:
   - **(a) Retry candidates**: any `status: failed` with `failure_count < 3`, ordered by phase then position. If `far-1-1` or `far-1-review` itself is a retry candidate, that's the next task.
   - **(b) Next pending**: the first `status: pending` whose dependencies are all `passed` or `superseded`. On a clean Phase 1 pass, this should be `far-2-1`.
   - If nothing remains: `null`.

### Step 5: Evaluate diagrams

The Phase 1 review task itself does not carry a diagrams array. However, if the review-fix step touched any praxis diagrams (unlikely for Phase 1 but possible if a finding was "praxis diagram X has a frontmatter rewrite leak"), assess whether the content *describing the pipelines* changed. For Phase 1, the expected answer is no — the diagrams' subject matter (task execution, orchestrator control flow, etc.) hasn't changed, only their file locations and internal path references.

Conclusion in most cases: **no diagram action**. Note the disposition in your documentation-result handoff.

### Step 6: Craft the commit message

**Important**: if the review-fix step ran, it may have already produced remediation artifacts. However, per this repo's commit-ownership discipline (orchestrator owns commits), nothing has been committed yet. Your commit covers everything not yet in history: the review report, the review-fix remediation (if any), the session file, the updated progress index, the updated task index, and all handoff artifacts.

Format: `[far-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`.

For APPROVE:

```
[far-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN

Close out the Phase 1 review with no code remediation required. Advance
current_phase to 2 and next_task to far-2-1. Register session-NNN covering
the review verdict and the human's decisions on lessons and template
catalogue updates.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[far-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out the far-1-review task now that the review-fix remediation has
landed. Update the task index to status=passed with the applied lessons,
advance current_phase to 2 and next_task to far-2-1, and register a
session-NNN progress entry covering the review verdict, human decisions,
and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[far-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

Use your actual model name. Keep the first line under 72 characters.

### Step 7: Write the process reflection

Write a brief process reflection to `{spec_path}/tasks/far-1-review/handoffs/process-reflection-documentation.md` using `.claude/templates/handoff/process-reflection.md`. Focus on friction encountered reading prior handoffs and updating the indexes — not on the review content itself.

## Output format

Return your results using `.claude/templates/handoff/documentation-result.md`. Include:

- The session file path and number
- The final task status (`passed` or `failed`)
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Whether a re-review is recommended (reviewer's recommendation from the review-fix handoff, if present)
- Lessons applied by the review-fix step (if any)
