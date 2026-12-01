# Documentation — wpi-review-full (Full-Spec Review)

Use `.context/praxis/templates/documentation/review.md` (the review variant — different inputs from `standard.md` / `deviation.md`).

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-review-full`
- `task_title`: `Full-spec review — wordpress-integrations`
- `task_complexity`: `2hr`
- `review_handoff`: `tasks/wpi-review-full/handoffs/review-result.md` (full-spec review report; canonical copy also at `reviews/full-spec-review.md`)
- `human_decision_handoff`: `tasks/wpi-review-full/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/wpi-review-full/handoffs/review-fix-result.md` (present if Decision 1 was REQUEST_CHANGES; absent if APPROVE or BLOCK)
- `review_type`: `full-spec-review`
- `phase_number`: 999 (closure phase)

## Steps

Follow `templates/documentation/review.md` for the full procedure. Phase 999-specific anchors:

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Capture:
- Section 1 finding counts by severity.
- Section 2 lesson recommendations and Decision 2 verdicts (Approve/Modify/Skip per item).
- Section 3 template recommendations and Decision 3 verdicts (Approve/Modify/Skip per item).
- Phase 999-specific appendix outcomes (A dual-write sweep result; B end-to-end data flow trace verdict; C cross-phase remediation audit; D assumption-log closure; E cross-phase lesson application; F template catalogue evolution; G deferred findings carryforward audit).
- If review-fix ran: what was fixed, what was deferred, any cross-phase remediations applied, any follow-on-spec recommendations.

Do not paraphrase into a lossy summary. The session entry should capture concrete severity counts, deferred items, follow-on recommendations, and any wave split if review-fix split into multiple commits.

### Step 2: Write the Full-Spec Review Progress Session

Write `progress/session-{NNN}.md` per the review-session structure. Required sections per `templates/documentation/review.md`:

- **Summary**: review verdict (APPROVE / REQUEST_CHANGES / BLOCK), remediation outcome (applied / skipped / waved), final spec status (closed cleanly / closed with remediation / blocked).
- **Review findings**: organised by severity. For each: fixed / deferred / skipped + rationale.
- **Phase 999 appendix outcomes**: one paragraph per appendix (A–G) summarising the audit verdict.
- **Human decisions**: code findings + lessons + template catalogue outcomes per the three decision gates.
- **Remediation applied**: what review-fix actually changed (grouped by area: code, tests, meta-config, templates, lessons, spec.md). Include commit hashes if review-fix waved.
- **Deferrals**: any findings deferred to follow-on specs. State explicitly which spec or open issue captures the deferral.
- **Follow-on tasks suggested**: any work the review-fix flagged but didn't execute (typically recommendations for future specs).
- **Lessons applied**: cited by review-fix.
- **Validation**: final test counts, type-check / lint / build results from the review-fix wave(s).

Write as flowing prose; tables for findings + remediation summaries are fine where genuinely clearer.

### Step 3: Update Progress Index

Type: `review` (clean APPROVE) or `review-fix` (most common — REQUEST_CHANGES → remediation ran). `lessons_applied`: IDs cited by review-fix.

### Step 4: Update Task Status + Index Fields

- `wpi-review-full.status`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings (per `task_status_intent` passed by orchestrator).
- `wpi-review-full.failure_count`: increment on `failed`, leave unchanged on `passed`.
- `wpi-review-full.last_failure_reason`: brief if failed, empty if passed.
- `wpi-review-full.lessons`: append any lessons cited by review-fix.
- `current_phase`: if `wpi-review-full.phase` (= 999) > existing `current_phase`, update to 999. (current_phase advanced to 6 after wpi-6-review closed; this task advances it to 999.)
- `next_task`: recompute. Expected: `wpi-final` (phase 999; depends on `wpi-review-full`).

### Step 4a: Assumption Validation Log Audit

The spec has an Assumption Validation Log (A1–A7 in `spec.md`). Walk it as an explicit checklist per `templates/documentation/standard.md` Step 3a. By Phase 999 close, every row should be `Confirmed` / `Invalidated` / `Refined` — no row should remain `Pending` or `Assumed`. If any row is still in an interim state despite Phase 6 producing evidence, update the row inline as part of this documentation step (Read spec.md, Edit the row, set Validated When, Validation Method, Outcome).

Record the audit's per-row outcomes in the documentation result handoff under "Assumption Log audit": rows considered, rows updated, rows left as-is and why.

### Step 4b: Deviation Meta-Counter Update

The spec's `tasks/index.yaml` has `meta.deviation_tracking` with `current_count: 2` and `tasks_with_deviations: [wpi-6-4, wpi-6-5, wpi-6-7]` at last check (count may have shifted by Phase 999 close depending on Phase 6 review-fix outcomes). This task (`wpi-review-full`) typically has no budget-counted deviations of its own — review tasks themselves rarely deviate. Skip the increment if the review-fix step did not produce a `budget_counted: true` deviation.

If review-fix applied a cross-phase remediation that warrants a budget-counted deviation entry (per Step 4 of review-fix.md), record it on this task's entry and increment `meta.deviation_tracking.current_count` accordingly.

### Step 5: Diagram Evaluation (Conditional)

Skip unless the review-fix step modified architectural code that affects spec-level diagrams. The spec's diagram impact was already absorbed at Phase 2 (preview/initial-load-sequence, preview/live-update-cycle), Phase 4 (architecture/overall-architecture, architecture/wordpress-integration-bridge), Phase 5 (architecture/overall-architecture), Phase 6 (architecture/overall-architecture, architecture/recursive-nesting). Closure-phase review-fix changes typically don't re-touch architectural code — they touch docs, spec.md, lessons, and templates.

If review-fix DID modify architectural code (rare for closure-phase), assess impact per `templates/documentation/review.md` Step 5.

### Step 6: Craft Commit Message

Per `documentation/review.md` Step 6, the commit covers documentation artefacts only (the review-fix waves committed their own changes if review-fix ran). Three variants:

**APPROVE (clean):**

```
[wpi-review-full]: chore - Mark full-spec review passed (clean), record session-NNN

Close out wpi-review-full with no remediation needed. The full-spec
review report verified end-to-end data flow across Phases 1-6, the
cross-phase remediation audit-trail intact, A1-A7 assumption log
closed, all six phase reviews dual-written, and no deferred findings
left unresolved.

Update wpi-review-full status to passed, advance current_phase to 999
and next_task to wpi-final, register a session-NNN progress entry.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**REQUEST_CHANGES (successful remediation):**

```
[wpi-review-full]: review - Mark full-spec review passed after remediation, record session-NNN

Close out wpi-review-full after review-fix landed remediation for
{N} findings. {Brief description of what was fixed: e.g., "dual-write
sweep propagated phase-X review canonical copy; A6 row updated to
Confirmed; trust-model surface added to docker README."} Lesson and
template catalogue updates applied inline per Decisions 2 and 3.

Update wpi-review-full status to passed, advance current_phase to 999
and next_task to wpi-final, register a session-NNN progress entry.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**BLOCK:**

```
[wpi-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN

Block wpi-review-full close on {brief description of blocking finding}.
Human intervention required before spec closure can proceed; wpi-final
is not eligible while this task remains failed.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `{orchestrator will substitute}` as the literal placeholder per `templates/documentation/standard.md` guidance.

### Step 7: Process Reflection

Write a brief process reflection to `tasks/wpi-review-full/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns specific to closure-phase documentation: spec-wide progress-index reads (the spec has many sessions to read for context), assumption-log walk patterns, deviation-meta-counter update friction.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` → 999, `next_task` → `wpi-final` or null).
- The commit message (per the three variants above).
- Any follow-on-spec recommendations carried forward.
- Whether a re-review is recommended (usually NOT for closure-phase reviews — by definition the spec is closing; re-review would be unusual).

## What You Do NOT Do

- Do not commit. The orchestrator handles commits.
- Do not modify source code or run tests.
- Do not revisit review findings or remediation decisions.
- Do not run git state-changing commands.
