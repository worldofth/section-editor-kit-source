# Documentation Prompt — far-2-review

Adapted from `.claude/templates/documentation/review.md`. Use this template for the documentation step of the Phase 2 review task. Review tasks have a different pipeline shape than implementation tasks — the prior steps are `review`, `human-decision`, and (conditionally) `review-fix`. This template adapts the standard documentation flow to record the review outcome, lesson and template updates, and the scope of remediation applied.

## Your Task

You are the documentation step in the far-2-review task pipeline. The review step produced a review report, the human-decision step recorded decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step applied remediation. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what review-fix (if any) applied.
2. Update the far-2-review task's status in the task index.
3. Update top-level task index fields (`current_phase`, `next_task`).
4. Evaluate whether any diagrams are affected (Phase 2 route migration doesn't touch diagrams; this is almost certainly a skip).
5. Craft a commit message for uncommitted review artefacts.
6. Write a process reflection.
7. Report results.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles commits after the documentation step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes/`
- `task_id`: `far-2-review`
- `task_title`: `Phase 2 review — routes migration`
- `task_complexity`: `1hr`
- `review_handoff`: path to `.claude/specs/frameworks-and-routes/tasks/far-2-review/handoffs/review-result.md`
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` if review-fix ran (absent/null on APPROVE)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: lessons the review-fix step applied (if any)

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Capture these facts:

- **From the review handoff**: overall verdict (APPROVE/REQUEST_CHANGES/BLOCK recommendation), finding counts by severity, any lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation (Decision 1), which lesson recommendations accepted (Decision 2), which template catalogue updates accepted (Decision 3).
- **From the review-fix handoff (if present)**: which findings were actually applied, any scope deviations, validation results (grep sweep, any type-check/lint if template work touched `.claude/templates/`), follow-on tasks suggested, whether the fix was split into waves.

Do not paraphrase these into a lossy summary. The session entry captures concrete decisions and outcomes, including severity counts, deferred items, and wave splits.

### Step 2: Write the Progress Session File

Determine next session number: `last_session + 1`.

Write to `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md` (zero-padded).

CRITICAL: the file MUST land in the spec's `progress/` directory. Never write to `/tmp/`.

Use `.claude/templates/session.md` as a structural starting point, populated with review-specific content:

**Required sections:**

- **Summary**: one or two sentences — review verdict, whether remediation applied, whether Phase 2 is now clean.
- **Review findings**: organise by severity as in the review report. For each, state whether fixed / deferred / skipped, and if deferred or skipped, why.
- **Human decisions**: what the human approved/modified/skipped for code findings, lesson recommendations, template catalogue updates.
- **Remediation applied** (if review-fix ran): what changed, grouped by area (code, meta-config, templates, lessons). Cite file paths and line references where helpful. If split into waves, document each wave with commit hash.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (note in project-plan.md, new pending task, etc.).
- **Follow-on tasks suggested**: any review-fix-flagged work that wasn't executed.
- **Lessons applied**: any lessons cited by review-fix as influencing approach (not the lesson reinforcements applied — those go under Remediation Applied).
- **Validation**: grep sweep output for final state, type-check/lint/test/build results if template work touched source.

Write as clear flowing prose. Use markdown for inline code and code blocks. Tables are fine for findings lists; bullet lists for heterogeneous items.

### Step 3: Update the Progress Index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to new number.
3. Append entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-2-review
    task_title: "Phase 2 review — routes migration"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes (no remediation needed).
- `review-fix` when review-fix step ran (most common for REQUEST_CHANGES).

The two-step order matters: write `.md` first, Edit index second.

Include `lessons_applied` with lesson IDs review-fix cited as applied. Empty `[]` if none.

### Step 4: Update Task Status and Index Fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update:

**Task-level fields** on the `far-2-review` entry:

1. `status`: based on `task_status_intent.status` — `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. `failure_count`: increment if `failed`; unchanged if `passed`.
3. `last_failure_reason`: brief reason if `failed`; clear to empty if `passed`.
4. `lessons` (on the task entry): append any lesson IDs review-fix cited as applied. This reflects actual influence, not upfront prescription.

**Top-level index fields**:

5. `current_phase`: if the review task's phase (2) is higher than existing `current_phase`, update. Phase boundaries are only crossed when the phase review passes — so this is typically the place `current_phase` advances to 2.
6. `next_task`: recompute per priority order — retry candidates (failed, count < 3), then next pending task with deps passed, then null. For a clean Phase 2 pass, the next task is `far-3-1` (routes.md authoring).

### Step 5: Evaluate Diagrams (Conditional)

Skip unless review-fix touched architectural code affecting diagrams. Phase 2 is route-file migration with path rewrites — it doesn't touch `.claude/diagrams/` or `frameworks/praxis/diagrams/` content. If review-fix applied template catalogue changes that affected a diagram's documented flow (rare), evaluate:

- **No impact**: no action.
- **Minor update**: `/mermaid-diagram update {path} "{description}"`.
- **Major update or uncertain**: `/mermaid-diagram update-status {path} outdated "Review-fix far-2-review: {brief reason}"`.

When in doubt, flag for review.

### Step 6: Craft the Commit Message

In most review flows, review-fix commits its changes as wave commits before documentation runs. Your commit then covers documentation artefacts only: new session file, updated progress index, updated task index, handoff artefacts, and (if still uncommitted) the review report itself. Do not re-commit code already in history.

Format: `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`.

```
[far-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the far-2-review task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 2 and next_task to far-3-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE outcomes with no review-fix run:

```
[far-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN
```

For BLOCK outcomes:

```
[far-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN
```

Use your actual model name. Keep first line under 72 characters.

### Step 7: Process Reflection

Write `handoffs/process-reflection-documentation.md` using `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns while reading prior handoffs and updating indexes — not on the review content itself.

## Output Format

Return results using `.claude/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index fields updated (`current_phase`, `next_task`)
- Commit message (inline, full text)
- Follow-on tasks carried forward (if any)
- Whether re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation)
