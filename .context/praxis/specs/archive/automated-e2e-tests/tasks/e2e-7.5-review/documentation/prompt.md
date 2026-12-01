# Documentation Prompt — e2e-7.5-review

This prompt adapts `templates/documentation/review.md` for the Phase 7.5 review task's documentation step. The review pipeline's documentation step is the single writer of the review task's status to `tasks/index.yaml` and the progress session in `progress/index.yaml`.

You do not modify source code, run tests, or run git commit/push.

## Context

You receive from the orchestrator:

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-review`
- `task_title`: "Phase 7.5 review — chain-coverage gap closure + A10 validation"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (`handoffs/review-result-{N}.md`)
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff (if review-fix ran; null if APPROVE path)
- `task_status_intent`: orchestrator's intended task status:
  - `passed` for APPROVE OR successful REQUEST_CHANGES remediation
  - `failed` for BLOCK OR unresolved REQUEST_CHANGES
- `last_session`: current last session number from progress index
- `review_type`: `phase-review`
- `phase_number`: 7.5
- `lessons_applied`: lessons cited by review-fix (if it ran)

## Step 1 — Read prior handoffs

Read all three (or two, if APPROVE) handoffs:

- **review-result**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson and template catalogue recommendations, the Phase 7.5-Specific Analyses appendix's outcomes (chain-coverage closure verification, A10 validation outcome, cross-task coordination, kitchen-sink growth).
- **human-decision**: which findings the human approved for remediation, lesson recommendation verdicts (Approve/Modify/Skip), template catalogue verdicts.
- **review-fix** (if present): which findings were applied, deviations from planned scope, validation results, follow-on tasks suggested, wave splits.

Do not paraphrase these into a lossy summary. The session entry captures concrete decisions and outcomes including severity counts, deferred items, wave splits.

## Step 2 — Write the progress session file

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded).

Use `templates/session.md` structurally and populate with review-specific content per `documentation/review.md`:

- **Summary**: one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 7.5 is now closed.
- **Review findings**: organise by severity per the report. State whether each was fixed / deferred / skipped.
- **Human decisions**: what the human approved/modified/skipped for code findings, lessons, template catalogue.
- **Remediation applied**: what review-fix actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths and line refs where helpful.
- **Phase 7.5 closure narrative**: this is the load-bearing closure of the chain-coverage gap closure phase. Cite the audit re-run's catch verdict (CAUGHT / PARTIALLY CAUGHT / MISSED) and the spec.md A10 status flip (Confirmed / PARTIALLY CONFIRMED / Invalidated). The phase's success metric is the A10 validation outcome.
- **Deferrals**: any findings deferred to Phase 8 or to a Phase 7.6 sub-phase. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work review-fix flagged but didn't execute.
- **Lessons applied**: lessons cited by review-fix.
- **Validation**: final test counts, type-check, lint, build, kitchen-sink dispatch results.

Write as flowing prose with complete sentences. Use markdown for inline code, code blocks, simple headings. Tables / lists where genuinely clearer (findings table with severity columns).

## Step 3 — Update progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-review
    task_title: "Phase 7.5 review — chain-coverage gap closure + A10 validation"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [<lesson-ids cited by review-fix, or [] if none>]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes (no remediation needed)
- `review-fix` when review-fix ran (most REQUEST_CHANGES outcomes)

Two-step order: write .md first, then edit index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `e2e-7.5-review` entry:

1. **status**: per `task_status_intent.status`:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES

2. **failure_count**: increment if failed; unchanged if passed.

3. **last_failure_reason**: brief reason if failed; empty if passed.

4. **lessons** (on the task entry): append any lesson IDs review-fix cited as applied.

5. **current_phase** (top-level): if Phase 7.5 closes successfully (status=passed), advance `current_phase` to `8`. If status=failed, leave at `7.5`.

6. **next_task** (top-level): recompute via priority order:
   - **(a) Retry candidates**: failed task with failure_count < 3
   - **(b) Next pending task**: first pending task with all dependencies passed/superseded
   - **null** if all tasks done
   
   For passed Phase 7.5 review, the next task is `e2e-8-1` (its dependency e2e-6-1 + e2e-7-2 are passed; e2e-8-1's status is pending).

## Step 5 — Evaluate diagrams

`diagrams: []` (the Phase 7.5 review task has no diagrams). Skip this step.

If review-fix touched architectural code that may affect spec diagrams (e.g., the validation-flow diagram if review-fix changed the kitchen-sink dispatch shape), evaluate impact and flag via `/mermaid-diagram update-status` if needed. For most Phase 7.5 review-fix scenarios, no diagram impact.

## Step 6 — Craft the commit message

Format `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`:

For APPROVE outcomes:

```
[e2e-7.5-review]: chore - Mark Phase 7.5 review passed, record session-NNN

Close out the e2e-7.5-review task: A10 validation {confirmed via Chain 4.3
catch verdict / PARTIALLY confirmed via {chain} on {env} / remained
invalidated pending Phase 7.6 follow-up}. All Phase 7 findings (C1, C2,
H1, H2, M2) closed cleanly. Update tasks/index.yaml advancing
current_phase to 8 and next_task to e2e-8-1, register session-NNN.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes after successful review-fix:

```
[e2e-7.5-review]: chore - Mark Phase 7.5 review passed (after review-fix), record session-NNN
```

For BLOCK outcomes:

```
[e2e-7.5-review]: chore - Mark Phase 7.5 review failed (blocked), record session-NNN
```

Use your actual model name. Keep first line under 72 characters.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard template. Focus on friction patterns reading the prior handoffs and updating indexes. Do not describe the review content itself.

## Output Format

Per `templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (current_phase to 8, next_task to e2e-8-1)
- The commit message
- Any follow-on tasks carried forward to Phase 8 or to a Phase 7.6 sub-phase
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; usually no for APPROVE)

The `audit_summary` block is null (the deliverable is a review report + remediation, not a categorised findings document — though the review report DOES contain categorised findings, the documentation step's job is to record the closure, not to re-summarise the audit).
