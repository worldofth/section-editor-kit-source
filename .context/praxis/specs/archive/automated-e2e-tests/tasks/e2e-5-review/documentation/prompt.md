# Documentation Prompt: e2e-5-review — Phase 5 Review

You are the documentation step for the Phase 5 review task. The prior steps (review, human-decision, optional review-fix) have produced their handoffs. Your job is to record the review outcome, advance task status / phase counter as appropriate, and prepare a clean handoff.

This adapts `.context/praxis/templates/documentation/review.md`. Read that template before writing — it owns the universal review-pipeline documentation flow (handoff reading, progress session, status updates, diagram evaluation, commit message, process reflection). The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-5-review`
- `task_title`: "Phase 5 review — triage summariser"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 5
- `prescribed_lessons`: `[]` (review tasks typically have no prescribed lessons in their index entry)
- `diagrams`: `[]`

## Step 1: Read Prior Handoffs

Read:
- `handoffs/review-result.md` — the review report and recommendation (APPROVE/REQUEST_CHANGES/BLOCK)
- `handoffs/human-decision-result.md` — the three sequential decisions
- `handoffs/review-fix-result.md` if present (only when human chose REQUEST_CHANGES on Section 1 OR ACCEPT on Section 2/3)

Do NOT paraphrase these into a lossy summary. The session entry should capture concrete decisions and outcomes (severity counts, deferred items, wave splits if any, four-source schema parity audit results).

## Step 2: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded — e.g., `session-0XX.md`). Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

Required sections (per the base template):

- **Summary** — one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 5 is now clean and ready for Phase 6.
- **Review findings** — organize by severity (Critical/High/Medium/Low). For each, state whether fixed, deferred, or skipped, and why if deferred or skipped.
- **Phase-5-Specific Analyses outcome** — separate sub-section capturing the appendix's six dimensions (subprocess discipline outcome, fixture redaction outcome, schema parity audit, 5-second budget verification, heuristic discrimination assessment, Phase 6/7 readiness). Each should record the actual outcome at review time, not just "the review checked it".
- **Human decisions** — Decision 1 (code), Decision 2 (lessons), Decision 3 (templates). For each, what the human approved/modified/skipped.
- **Remediation applied** — what the review-fix step actually changed, grouped by area (code, lessons, templates). Cite file paths. Include any sweep tables (especially for cross-source schema parity fixes — Phase 5's four-source application makes the sweep table especially load-bearing).
- **Deferrals** — findings deferred to future phases or follow-on tasks; where the deferral is recorded.
- **Follow-on tasks suggested** — any follow-on work the review-fix step flagged but did not execute.
- **Validation** — final mechanical-check results from the review-fix wave (type-check, lint, test full Vitest run, test targeted triage-summariser run, build).
- **Phase 6 readiness** — explicit statement of whether Phase 5 closes cleanly with no carry-forward blockers, or whether specific concerns must be tracked into Phase 6.

Update `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the new entry.

## Step 3: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update:

### e2e-5-review entry

- Set `status: passed` if the human chose APPROVE OR REQUEST_CHANGES with successful remediation.
- Set `status: failed` if the human chose BLOCK OR REQUEST_CHANGES with unresolved findings.
- Update `failure_count` if the review went through multiple iterations (typically not, since reviews are single-pass with optional fix).
- Append any lessons applied by review-fix to the entry's `lessons` array.
- Copy any deviations recorded in review-fix into the entry's `deviations` array.

### Top-level fields

On `passed` outcome (APPROVE OR successful REQUEST_CHANGES):
- Advance `current_phase` from `5` to `6` — Phase 5 closes; Phase 6 (spot-check suite v1) begins.
- Update `next_task` to `e2e-6-1` (per priority logic — first pending task in Phase 6 with dependencies satisfied; e2e-6-1 depends on `[e2e-2-1, e2e-3-3, e2e-5-2]` which are all passed by close of Phase 5).

On `failed` outcome (BLOCK OR unresolved REQUEST_CHANGES):
- Do NOT advance `current_phase`.
- Update `next_task` to surface the most relevant pending task per priority logic — typically the failed implementation task that needs remediation, or a new follow-on task if the review surfaced one.

## Step 4: Diagram Evaluation

`diagrams` is empty for this task — skip diagram evaluation.

If review-fix touched code that affects diagrams owned by Phase 6+ tasks (e.g., the `architecture/validation-flow.md` diagram referenced in e2e-5-2's documentation step), the diagram-update responsibility was already exercised by e2e-5-2's documentation step on close of e2e-5-2; no action here. If the review surfaced a finding that the e2e-5-2 documentation step's diagram update was incorrect (e.g., the wrong node was added or the structural diff was Major rather than Minor), the review-fix step would have addressed it and the documentation step here records the correction.

## Step 5: Assumption Validation Log Audit (review-task variant)

Review tasks have a special role in the Assumption Validation Log: they verify what implementation tasks claimed. Walk the log carefully:

- **A2** ("`pwtrace` produces a trace summary sufficient for the fix-agent without custom heuristics") — Phase 5 has now produced the wrapper AND wired it into the route. A2's full confirmation requires a real-failure consumption (Phase 6/7 — specifically a fix-agent successfully triaging a failing trace through the new pipeline). Leave A2 at Pending unless the review's own evidence demonstrates a fix-agent successfully triaged a failing trace through the pipeline (the review itself is unlikely to have exercised this — it would be a Phase 6 outcome). Refined-status update is acceptable if the review's evidence shows the wrapper produces the seven-section report cleanly against the committed fixture (necessary but not sufficient for full Confirmation).
- **A8** ("scope-change-vs-regression heuristic at prompt level reliably distinguishes intentional spec changes from genuine regressions") — Phase 5 has documented the rubric with three worked examples. Reliability is exercised in Phase 7's deliberate-regression sanity test. Leave A8 at Pending. Refined-status update is acceptable if the review's evidence shows the three worked examples are discriminating enough that the rubric is non-trivially specified.
- All other A-rows: walk briefly. The review pass is the right time to catch any A-row that drifted at "Pending" despite supporting evidence existing in the phase's evaluator handoffs. Update only when the review's evidence directly supports a status change.

If you change any A-row, perform the Edit on `spec.md` and note the change in the documentation handoff. Note any rows where the review surfaced evidence but no status change is appropriate.

## Step 6: Deviation Meta-Counter Update

Review tasks themselves typically don't add to the deviation budget — but if review-fix introduced any `budget_counted: true` deviations (rare, but possible if review-fix discovered a third-level fix outside the original scope), increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1) and append `e2e-5-review` to `tasks_with_deviations`.

## Step 7: Craft the Commit Message

The commit type depends on the review outcome:

- APPROVE (no review-fix ran, no remediation commits): the commit covers the review report itself (saved to `reviews/phase-5-review.md`) plus the documentation session and index updates.
  ```
  [e2e-5-review]: chore - Phase 5 review APPROVE + close-out
  ```
- REQUEST_CHANGES with successful remediation: the review-fix subagent's commit (or commits — wave-split) carries the substantive changes; this commit covers the post-review-fix documentation.
  ```
  [e2e-5-review]: chore - Mark Phase 5 review passed (post-review-fix), record session-NNN
  ```
- BLOCK: the commit covers only the review report + documentation; no remediation has happened.
  ```
  [e2e-5-review]: chore - Phase 5 review BLOCK + record findings for human follow-up
  ```

Match the format and length of recent commits in `git log --oneline -10`. The first-line tag is `[e2e-5-review]` for review-task work — match the project's pattern from prior reviews (`[e2e-4-review]`, `[e2e-3-review]`, `[e2e-2-review]`, `[e2e-1-review]`).

## Step 8: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 9: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status, lessons array, deviations array as updated
- Top-level field changes (`current_phase`, `next_task`)
- A-row updates made to spec.md (especially A2 / A8 if Refined or Confirmed)
- Any deviation-counter increments
- Commit message proposed
- Carry-forward findings flagged for Phase 6 (if any)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
