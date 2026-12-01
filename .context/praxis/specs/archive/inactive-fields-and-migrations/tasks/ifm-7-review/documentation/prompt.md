# Documentation — Phase 7 Review (ifm-7-review)

You are the documentation step for the Phase 7 review task. The review step has produced a review report at `reviews/phase-7-review.md`; the human-decision step recorded the human's decisions; the review-fix step (conditional) applied remediation. Your job is to close out the review task: write the progress session, update the task index, record the task status, evaluate diagrams, and craft a commit message for any uncommitted review-related artefacts.

Adapts `.context/praxis/templates/documentation/review.md`. Follow that template end-to-end; this prompt names task-specific anchors.

## Working Directory

`/data/projects/wp-component-editor/`

## Inputs from the Orchestrator

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations/`
- `task_id`: `ifm-7-review`
- `task_title`: "Phase 7 review"
- `task_complexity`: 1hr
- `review_handoff`: `tasks/ifm-7-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/ifm-7-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/ifm-7-review/handoffs/review-fix-result.md` (may be absent for APPROVE / BLOCK paths)
- `task_status_intent`: orchestrator's intended status per the human-decision verdict (APPROVE / successful REQUEST_CHANGES → passed; BLOCK / unresolved REQUEST_CHANGES → failed)
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: 7
- `lessons_applied`: lessons cited by review-fix as influencing its approach

## Steps

Follow `templates/documentation/review.md` literally. Phase 7-specific anchors:

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- From review handoff: Section 1 finding counts by severity; Section 2 lesson recommendation count; Section 3 template recommendation count; the four Phase-7-Specific Analyses appendix verdicts (especially Appendix A's A5 verdict); the final Recommendation (APPROVE / REQUEST_CHANGES / BLOCK).
- From human-decision handoff: Decision 1 scope (which findings to fix); Decision 2 per-item verdicts; Decision 3 per-item verdicts.
- From review-fix handoff (if present): which findings were actually applied; deferred findings + rationale; lesson + template changes; validation results; any follow-up tasks created.

### Step 2: Write the Progress Session File

Write `progress/session-{last_session + 1}.md` using `templates/session.md` populated with review-specific content:

- **Summary**: One sentence on outcome (APPROVE / REQUEST_CHANGES / BLOCK + whether remediation was applied + whether the phase is clean).
- **Review findings**: organized by severity from the review report's Section 1. For each, state fixed / deferred / skipped with rationale.
- **Human decisions**: what was approved/modified/skipped across the three decision gates.
- **Remediation applied**: what review-fix changed, grouped by area (code, tests, meta-config, lessons, templates). Cite file paths.
- **Phase 7-Specific Analyses summary**: one paragraph per appendix (A: A5 verdict and how it was recorded; B: per-row coherence findings and any fixes; C: multi-layer fallthrough fixes; D: cross-task scaffold cleanup).
- **Deferrals**: any findings deferred to follow-up tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work review-fix flagged but did not execute (e.g., a Manually-Edit cut task if A5 was invalidated).
- **Lessons applied**: lessons cited by review-fix during remediation. Apply audit-trail discipline (universal lessons cited explicitly).
- **Validation**: review-fix's final type-check, lint, test, build, php-test, browser results.

Write as flowing prose with markdown for inline code / paths.

### Step 3: Update Progress Index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append entry:

```yaml
  - number: {N}
    timestamp: <ISO>
    task_id: ifm-7-review
    task_title: "Phase 7 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [...]
```

`type: review` for clean APPROVE outcomes (no review-fix ran); `type: review-fix` when review-fix ran (most common for REQUEST_CHANGES).

### Step 4: Update Task Status and Top-Level Index Fields

Edit `tasks/index.yaml`:

- **ifm-7-review entry**:
  - `status`: per `task_status_intent.status` (passed for APPROVE / successful REQUEST_CHANGES; failed for BLOCK / unresolved REQUEST_CHANGES).
  - `failure_count`: increment on failed, leave on passed.
  - `last_failure_reason`: brief reason on failed; empty on passed.
  - `lessons`: append any lesson IDs review-fix cited as applied.

- **Top-level fields**:
  - `current_phase`: 7 (no change — already at 7 from ifm-7-1 / ifm-7-2). After Phase 7 closes cleanly, the next phase is 999 (final review) — `current_phase` may advance to 999 if the documentation step is asked to roll forward, but conventionally it stays at 7 until the first task of phase 999 starts.
  - `next_task`: recompute via priority order. With ifm-7-review passed, ifm-review-full's dependencies `[ifm-1-review, ifm-2-review, ifm-3-review, ifm-4-review, ifm-5-review, ifm-6-review, ifm-7-review]` are all met — `ifm-review-full` becomes next.

### Step 4a: Assumption A5 Final Reconciliation

The Phase 7 review's Appendix A recorded the A5 verdict. The ifm-7-2 documentation step may have already updated spec.md. The review-fix step (if it ran) may have updated spec.md again to align with the review's verdict.

This documentation step does the FINAL reconciliation:

1. Read `spec.md`'s Assumption Validation Log row A5.
2. Compare against the review's Appendix A verdict and the review-fix handoff's spec.md edits.
3. If everything is aligned: note "A5 reconciled — Current Status: <verdict>, set in Phase 7 (ifm-7-2 + ifm-7-review)" in the documentation result handoff.
4. If misaligned (e.g., review-fix updated A5 but a sub-finding was deferred and the verdict needs to reflect that): correct spec.md to the canonical reviewer's final position.

The other rows (A1-A4, A6, A7) are already confirmed by prior phases. Note "A1-A4, A6, A7 unchanged" in the handoff.

### Step 5: Evaluate Diagrams

ifm-7-review's `diagrams` array is empty in tasks/index.yaml. If review-fix touched architectural code (e.g., refactored a major component or added a new cross-plugin boundary), assess whether the spec's diagrams are affected. For Phase 7's typical scope (component-level changes, not architectural), no diagram updates are expected.

If review-fix DID touch architectural code, walk:
- `architecture/overall-architecture.md` — Mass Migration admin node + new dialog or component (unlikely to require an update from a phase-7 fix).
- `architecture/crud-operations.md` — the FR-13 write path was added in ifm-6-3 (unaffected by phase-7 fixes).

When in doubt, flag for review (per the template's "When in doubt, flag for review" discipline).

### Step 6: Craft the Commit Message

Per the template's three branches:

- **APPROVE (clean)**: `[ifm-7-review]: chore - Mark Phase 7 review passed (clean), record session-NNN`
- **REQUEST_CHANGES + successful remediation**: `[ifm-7-review]: chore - Mark Phase 7 review passed, record session-NNN`
- **BLOCK (or unresolved REQUEST_CHANGES)**: `[ifm-7-review]: chore - Mark Phase 7 review failed (blocked), record session-NNN`

Body covers: the review verdict, the human-decision scope, what review-fix applied (if applicable), the A5 reconciliation, any follow-up tasks created. Leave Co-Authored-By as `{orchestrator will substitute}`.

Important: in most flows, review-fix's changes have already been committed as one or more wave commits BEFORE this documentation step runs. This commit covers only the documentation artefacts (session file, progress index, task index updates, handoff artefacts, possibly the review report itself if not yet committed). Do NOT re-commit code already in history.

### Step 7: Process Reflection

Write `tasks/ifm-7-review/handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on friction during reading the prior handoffs and updating the indexes — not the review content itself.

## Output Format

Return the documentation result handoff per `templates/handoff/documentation-result.md`. Include:

- Session file path.
- Final task status + counts.
- Top-level index field updates (current_phase, next_task).
- Commit message.
- Follow-on tasks carried forward (e.g., the Manually-Edit cut task if A5 was Invalidated; any deferred Section 1 findings).
- The A5 reconciliation final position.
- Whether re-review is recommended (typically yes for non-trivial REQUEST_CHANGES remediation; typically no for clean APPROVE).

## Hard Constraints

- No `git add` / `git commit` / `git push` / `git reset` / `git rebase`. Read-only git only (`git status`, `git diff`, `git log`).
- No source modifications (review-fix already handled remediation).
- No running tests.
- Do not skip the A5 reconciliation. Phase 7 closes A5; the audit trail depends on this.
- Do not advance current_phase past 7 unless the orchestrator explicitly instructs (the next phase is 999 — full-spec review — and current_phase typically stays at 7 until the first phase-999 task starts).
