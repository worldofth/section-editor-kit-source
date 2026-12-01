# Documentation — ifm-7.7-review: Phase 7.7 review documentation

You are the documentation step in a **review task** pipeline. The review step produced a review report, the human-decision step recorded the human's decisions, and (conditionally) the review-fix step applied remediation. Your job is to record what the review found, what the human decided, what review-fix applied (if any), and close out the task.

Adapts `templates/documentation/review.md`. You do NOT modify source code. You do NOT run tests. You do NOT run git state-changing commands.

## Context

Spec path: `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/`
Task ID: `ifm-7.7-review`
Task title: `Phase 7.7 review`

You receive from the orchestrator:

- `review_handoff` — path to the review step's handoff (the review report)
- `human_decision_handoff` — path to the human-decision handoff
- `review_fix_handoff` — path to the review-fix handoff (may be absent on APPROVE or BLOCK path)
- `task_status_intent` — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session` — last session number from progress index
- `review_type` — `phase-review`
- `phase_number` — `7.7`

## How to Work

### Step 1: Read Prior Handoffs

Read all three (or two, if review-fix didn't run):

- **review handoff** — overall verdict recommendation, finding counts by severity, Section 2 lesson recommendations, Section 3 template catalogue recommendations, Appendix A and B findings
- **human-decision handoff** — three decision verdicts (code findings, lessons, templates), any out-of-scope items surfaced
- **review-fix handoff** (if present) — which findings were applied, deviations from scope, validation results, follow-on tasks suggested

Do not paraphrase into a lossy summary. The session entry captures concrete decisions and outcomes — severity counts, deferred items, applied lessons, applied templates, any out-of-scope items carved forward.

### Step 2: Write the Progress Session File

Determine the next session number from the progress index. Write to:

```
/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/session-{NNN}.md
```

Use `.context/praxis/templates/session.md` as a structural starting point; populate with review-specific content:

- Phase number and title
- Review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
- Finding counts by severity
- Lesson actions applied (per recommendation)
- Template catalogue actions applied (per recommendation)
- Appendix A findings (refactor cleanup verdict for ifm-7.7-1)
- Appendix B findings (three-outcome diagnostic audit for ifm-7.7-2)
- Out-of-scope items carved forward (with explicit note that they will be authored as a future phase via lightweight create-tasks)
- Review-fix applied (if REQUEST_CHANGES path)

Ground the entry in reality via `git status` and `git diff --stat`.

### Step 3: Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry with `task_id: ifm-7.7-review`, `type: review` (or `review-fix` if remediation applied), `lessons_applied: [...]`

### Step 4: Update Task Status and Index Fields

Edit `tasks/index.yaml`:

1. **status**: honour the orchestrator's `task_status_intent`:
   - APPROVE → `passed`
   - REQUEST_CHANGES after successful review-fix → `passed`
   - REQUEST_CHANGES with unresolved findings → `failed`
   - BLOCK → `failed`
2. **failure_count**: increment on `failed`; leave unchanged on `passed`
3. **last_failure_reason**: brief description if failed
4. **current_phase**: stays at 7.7 (or moves to 999 if all of phase 7.7 is now closed including this review — apply the priority algorithm)
5. **next_task**: apply the priority algorithm — likely `ifm-final-2` (the spec-completion task) if all of phase 7.7 is closed

If `task_status_intent` is BLOCK, the orchestrator may also pass an `affected_task_id` to mark as failed (the most relevant Phase 7.7 task); honour that intent.

### Step 4a: Lessons system updates (if review-fix authored new lessons)

If the review-fix step authored new lessons (`lessons/<id>.md` files plus index updates), confirm via `git status` that the index changes landed. The lessons-system convention requires writing the detail file FIRST, then Editing `lessons/index.yaml` to append the entry — verify both were done.

If lesson weight adjustments or summary rewrites landed, confirm the index changes in the diff.

### Step 4b: Template catalogue updates (if review-fix applied template recommendations)

If the review-fix step applied template recommendations (additions, modifications, selection-guidance updates), confirm via `git status` that the template file changes landed.

### Step 4c: Out-of-scope items carried forward

If the human-decision handoff's "Out-of-Scope Items Surfaced During Decision" section lists items, append a "Carry-forward to Phase 7.8 (or equivalent)" section to the progress session prose. List each item verbatim. State explicitly that they will be authored as a future phase via lightweight create-tasks.

### Step 5: Evaluate Diagrams

Review-fix changes may affect diagrams. If the review-fix touched architectural code (especially the migration runner or the mass-migration admin component tree), invoke `/mermaid-diagram update-status <path> outdated "Code changed in task ifm-7.7-review: <reason>"` to flag for human review.

For ifm-7.7-review specifically, the candidate diagrams are:

- `.context/praxis/diagrams/architecture/reconciliation-flow.md` (if ifm-7.7-2 Outcome B touched the runner)
- `.context/praxis/diagrams/architecture/overall-architecture.md` (if ifm-7.7-1 significantly changed the mass-migration admin component graph)

### Step 6: Craft the Commit Message

Use `review` commit type (review task remediation, regardless of underlying remediation type).

```
[ifm-7.7-review]: review - Phase 7.7 review closure

<Body: name the verdict (APPROVE / REQUEST_CHANGES + remediation /
BLOCK), finding counts, applied lessons and templates, any out-of-
scope items carved forward to a future phase.>

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder.

### Step 7: Write Process Reflection

Write to `handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Write to `handoffs/documentation-result-{iteration}.md`.
