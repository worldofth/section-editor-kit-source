# Documentation: audit-6-review — Phase 6 Review Close-out

You are the documentation step in the `audit-6-review` task pipeline. The review step produced `reviews/phase-6-review.md`; the human-decision step recorded `handoffs/human-decision-result-1.md`; the review-fix step ran (or was skipped per the human's APPROVE decision) and produced `handoffs/review-fix-result-1.md` if it ran. Your job is to close out the review task per `templates/documentation/review.md`, with one task-specific augmentation: this is the final phase-review documentation before the cross-spec Phase 999 review (`audit-review-full`).

You do NOT run `git commit` or any state-changing git command. The orchestrator owns commits.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. Read-only git commands are allowed (`git status`, `git diff`, `git log`).

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/audit-route`
- `task_id`: `audit-6-review`
- `task_title`: `Phase 6 review (documentation + composition-diagram integration)`
- `task_complexity`: `1hr`
- `review_handoff`: `handoffs/review-result-1.md`
- `human_decision_handoff`: `handoffs/human-decision-result-1.md`
- `review_fix_handoff`: `handoffs/review-fix-result-1.md` (present if review-fix ran; absent or null if Decision 1 = APPROVE)
- `task_status_intent`: per the orchestrator's interpretation:
  - APPROVE → `passed`
  - REQUEST_CHANGES with successful remediation → `passed`
  - REQUEST_CHANGES with unresolved findings → `failed`
  - BLOCK → `failed`
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: 6
- `lessons_applied`: any lesson IDs the review-fix step cited as applied

## Working Directory

All commands run from `/data/projects/wp-component-editor/`.

## How to Work

### Step 1: Read Prior Handoffs

Read the three (or two — if review-fix didn't run) prior handoffs in full. Do not paraphrase into a lossy summary. Capture:

- **From the review handoff**: overall verdict, finding counts by severity (Critical / High / Medium / Low), Phase 6-Specific Analyses D1-D3 outcomes, Section 2 lesson recommendations summary, Section 3 template catalogue recommendations summary.

- **From the human-decision handoff**: Decision 1 verdict (APPROVE / REQUEST_CHANGES with scope / BLOCK) and per-finding disposition; Decision 2 per-recommendation Approve/Modify/Skip; Decision 3 per-recommendation Approve/Modify/Skip.

- **From the review-fix handoff** (if present): findings addressed table (Finding / Severity / Status / Notes); deferred findings table; lesson changes applied; template catalogue changes applied; composition-diagram sync outcome; validation results.

### Step 2: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`). Write `.context/praxis/specs/audit-route/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as a structural starting point. Populate with review-specific content per `templates/documentation/review.md`:

**Required sections**:

- **Summary**: one or two sentences capturing the outcome (Phase 6 review verdict; whether remediation applied; whether the phase is now clean and ready for Phase 999 audit-review-full).
- **Review findings**: findings by severity from the review report. For each, state whether fixed/deferred/skipped per the human-decision handoff and (if review-fix ran) the review-fix handoff.
- **Human decisions**: Decision 1 verdict and scoping; Decision 2 per-recommendation outcomes; Decision 3 per-recommendation outcomes.
- **Remediation applied** (if review-fix ran): what was actually changed, grouped by area (code edits, composition-diagram sync, lesson changes, template catalogue changes). Cite specific file paths.
- **Deferrals**: findings deferred to Phase 999 (audit-review-full) or post-v1. State where each deferral is recorded.
- **Follow-on tasks suggested**: any work the review-fix step flagged but did not execute.
- **Lessons applied**: lesson IDs the review-fix step cited as influencing its approach.
- **Validation**: lint result for the review-fix wave (or "review-fix did not run — APPROVE path"); baseline reproduces, no new failures.

Write as clear flowing prose with complete sentences. Use markdown for inline code references and simple headings. Tables are appropriate for the findings-by-severity disposition list.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/audit-route/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: audit-6-review
    task_title: "Phase 6 review (documentation + composition-diagram integration)"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [<lesson-ids if review-fix cited any, else empty list>]
```

Type: `review` if Decision 1 = APPROVE (no review-fix ran); `review-fix` if Decision 1 = REQUEST_CHANGES and remediation was applied.

Write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Update fields for `audit-6-review`:

1. **status**: per `task_status_intent.status`:
   - APPROVE or successful REQUEST_CHANGES remediation → `passed`
   - BLOCK or unresolved REQUEST_CHANGES → `failed`

2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.

3. **last_failure_reason**: if `failed`, write a brief reason (e.g., "Critical D2 finding unresolved after review-fix"). If `passed`, clear to empty.

4. **lessons** (on the task entry): append lesson IDs the review-fix step cited as applied. If no review-fix ran or no lessons were cited, leave empty.

**Top-level index fields**:

5. **current_phase**: audit-6-review is the last task in `phase: 6`. On `passed`, advance `current_phase` to `999` (the cross-spec full-spec-review phase). On `failed` (BLOCK), leave at `6`.

6. **next_task**: on `passed`, set to `audit-review-full` (the Phase 999 full-spec review). On `failed`, recompute per priority order (retry candidates first; otherwise next pending task whose dependencies are passed). If `audit-6-review` failed, retry-eligible if `failure_count < 3`.

### Step 5: Evaluate Diagrams (Conditional)

Skip — audit-6-review's `diagrams` array is empty (review tasks don't have associated diagrams). If the review-fix step touched architectural code that affected diagrams, evaluate per the base template. For Phase 6 (markdown/YAML only), this is highly unlikely.

### Step 6: Craft the Commit Message

The orchestrator owns the commit. Craft the message string and return it in the handoff's `commit_message` field.

For APPROVE outcomes (review-fix didn't run):

```
[audit-6-review]: chore - Mark Phase 6 review passed (clean), record session-NNN

Close out the audit-6-review task — Phase 6 (documentation + composition-diagram
integration) is approved without remediation. Audit-6-1's four deliverables
landed cleanly: routes.md § Audit verified consistent, composition-diagram.md
audit pass confirmed cross-source schema parity across the 10-entry audit
catalogue, spec.md A4 row Outcome carries the multi-run-validation caveat
(closes audit-5-review M2 DEFERRAL), and the new .frameworks/praxis/routes/
audit/README.md establishes the route's getting-started convention. Advance
current_phase to 999 and next_task to audit-review-full; register
a session-NNN progress entry covering the review verdict.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[audit-6-review]: chore - Mark Phase 6 review passed, record session-NNN

Close out audit-6-review with the review-fix wave landed. Update task index
to status=passed with the applied lessons, advance current_phase to 999 and
next_task to audit-review-full, and register a session-NNN progress entry
covering the review verdict, human decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[audit-6-review]: chore - Mark Phase 6 review failed (blocked), record session-NNN

Close out audit-6-review marking task as failed per BLOCK verdict. {Briefly
name the blocking finding.} Current_phase stays at 6; next_task is
audit-6-review (retry) if failure_count < 3, otherwise null.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction reading the prior handoffs and updating the indexes. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format at `templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status (passed | failed).
- Top-level index fields updated (`current_phase: 999`, `next_task: audit-review-full` on pass; `current_phase: 6` on BLOCK).
- The commit message.
- Any follow-on tasks suggested by review-fix that didn't execute.
- A re-review recommendation only if Decision 1 was REQUEST_CHANGES with non-trivial remediation. For APPROVE outcomes, no re-review needed.

This is NOT an audit-style task whose deliverable is a categorised findings document — set the optional `audit_summary` block to `null` or omit.
