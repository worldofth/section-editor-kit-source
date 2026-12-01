# Documentation — wpi-6-review

Use `.context/praxis/templates/documentation/review.md` (the review variant — different inputs than standard.md / deviation.md).

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-review`
- `task_title`: `Phase 6 review — Premium shortcode field`
- `task_complexity`: `1hr`
- `review_handoff`: `tasks/wpi-6-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/wpi-6-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/wpi-6-review/handoffs/review-fix-result.md` (present if Decision 1 was REQUEST_CHANGES; absent if APPROVE or BLOCK)
- `review_type`: `phase-review`
- `phase_number`: `6`

## Steps

Follow `templates/documentation/review.md` for the full procedure. Phase 6-specific anchors:

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Capture verdict counts, deferrals, wave splits if any.

### Step 2: Write the Review Progress Session

Write `progress/session-{NNN}.md` per the review-session structure. Required sections per `review.md`:

- **Summary**: review verdict (APPROVE / REQUEST_CHANGES / BLOCK), remediation outcome (applied / skipped / waved), final phase status (clean / blocked).
- **Review findings**: organised by severity. For each: fixed / deferred / skipped + rationale.
- **Human decisions**: code findings + lessons + template catalogue outcomes per the three decision gates.
- **Remediation applied**: what the review-fix step actually changed (grouped by area). Include commit hashes if the review-fix waved into separate commits.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work the review-fix flagged but didn't execute.
- **Lessons applied**: cited by review-fix.
- **Validation**: final test counts, type-check / lint / build results from the review-fix wave(s).

Write as flowing prose; tables for findings + remediation summaries are fine where genuinely clearer.

### Step 3: Update Progress Index

Type: `review` (clean APPROVE) or `review-fix` (most common — REQUEST_CHANGES → remediation ran). `lessons_applied`: IDs cited by review-fix.

### Step 4: Update Task Status + Index Fields

- `wpi-6-review.status`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings (per `task_status_intent` passed by orchestrator).
- `wpi-6-review.failure_count`: increment on `failed`, leave unchanged on `passed`.
- `wpi-6-review.last_failure_reason`: brief if failed, empty if passed.
- `wpi-6-review.lessons`: append any lessons cited by review-fix.
- `current_phase`: if `wpi-6-review.phase` (= 6) > existing `current_phase`, update. (Already 6 after wpi-6-7 closed; no change expected.)
- `next_task`: recompute. Expected: `wpi-review-full` (phase 999; deps include all phase reviews including the now-passed wpi-6-review).

### Step 5: Diagram Evaluation (Conditional)

Skip unless the review-fix step modified architectural code that affects the existing Phase 6 diagrams (`architecture/overall-architecture.md`, `architecture/recursive-nesting.md`). The wpi-6-6 documentation step already updated those for the in-scope component changes; review-fix changes typically don't re-touch them unless the cross-plugin discovery refactor (sub-phase scope) landed.

### Step 6: Craft Commit Message

Per `documentation/review.md` Step 6, the commit covers documentation artefacts only (the review-fix waves committed their own changes if review-fix ran).

APPROVE (clean):

```
[wpi-6-review]: chore - Mark Phase 6 review passed (clean), record session-NNN

Close out wpi-6-review with no remediation needed. The Phase 6 review
report verified the ShortcodeField integration end-to-end, the
cross-phase wce_text remediation, the cross-plugin field-type
discovery infrastructure, and the CF7 functional submission evidence.

Update wpi-6-review status to passed, advance next_task to
wpi-review-full, register a session-NNN progress entry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

REQUEST_CHANGES (successful remediation):

```
[wpi-6-review]: chore - Mark Phase 6 review passed (remediated), record session-NNN

Close out wpi-6-review after the review-fix wave landed. The Phase 6
review found {N findings}; {N remediated inline / N spawned as
follow-on tasks}. Validation passed cleanly post-remediation.

Update wpi-6-review status to passed, advance next_task to
wpi-review-full, register a session-NNN progress entry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

BLOCK:

```
[wpi-6-review]: chore - Mark Phase 6 review failed (blocked), record session-NNN

Phase 6 review flagged Critical finding(s) requiring human intervention
before the pipeline can proceed: {brief description}. wpi-6-review
status set to failed; full-spec review (wpi-review-full) is gated on
resolution.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Substitute your actual model name in `Co-Authored-By` (per `documentation/review.md` — this step substitutes; not the placeholder used in implementation-task templates).

### Step 7: Process Reflection

`handoffs/process-reflection-documentation.md`. Focus on friction reading prior handoffs + updating indexes — not on review content itself.

## Output Format

Per `templates/handoff/documentation-result.md`. Include re-review recommendation (typically yes for REQUEST_CHANGES outcomes with non-trivial remediation).
