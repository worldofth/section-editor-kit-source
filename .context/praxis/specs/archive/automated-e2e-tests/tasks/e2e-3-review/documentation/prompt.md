# Documentation Prompt: e2e-3-review — Phase 3 Review

You are the documentation step for the Phase 3 review task. The prior steps (review, human-decision, optional review-fix) have produced their handoffs. Your job is to record the review outcome, advance task status / phase counter as appropriate, and prepare a clean handoff.

This adapts `.context/praxis/templates/documentation/review.md`. Read that template before writing — it owns the universal review-pipeline documentation flow (handoff reading, progress session, status updates, diagram evaluation, commit message, process reflection). The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-3-review`
- `task_title`: "Phase 3 review — fixture infrastructure"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 3
- `prescribed_lessons`: `[]` (review tasks typically have no prescribed lessons in their index entry)
- `diagrams`: `[]`

## Step 1: Read Prior Handoffs

Read:
- `handoffs/review-result.md` — the review report and recommendation (APPROVE/REQUEST_CHANGES/BLOCK)
- `handoffs/human-decision-result.md` — the three sequential decisions
- `handoffs/review-fix-result.md` if present (only when human chose REQUEST_CHANGES on Section 1 OR ACCEPT on Section 2/3)

Do NOT paraphrase these into a lossy summary. The session entry should capture concrete decisions and outcomes (severity counts, deferred items, wave splits if any).

## Step 2: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded — e.g., `session-0XX.md`). Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

Required sections (per the base template):

- **Summary** — one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 3 is now clean and ready for Phase 4.
- **Review findings** — organize by severity (Critical/High/Medium/Low). For each, state whether fixed, deferred, or skipped, and why if deferred or skipped.
- **Phase-3-Specific Analyses outcome** — separate sub-section capturing the appendix's six dimensions (path-parity coordination, tests-never-commit verification, Vitest exclude integrity, schema-parity audit, A4 confirmation, Phase 4 readiness). Each should record the actual outcome at review time, not just "the review checked it".
- **Human decisions** — Decision 1 (code), Decision 2 (lessons), Decision 3 (templates). For each, what the human approved/modified/skipped.
- **Remediation applied** — what the review-fix step actually changed, grouped by area (code, lessons, templates). Cite file paths. Include any sweep tables.
- **Deferrals** — findings deferred to future phases or follow-on tasks; where the deferral is recorded.
- **Follow-on tasks suggested** — any follow-on work the review-fix step flagged but did not execute.
- **Validation** — final mechanical-check results from the review-fix wave (type-check, lint, test, build, php-test, lifecycle smoke if re-run).
- **Phase 4 readiness** — explicit statement of whether Phase 3 closes cleanly with no carry-forward blockers, or whether specific concerns must be tracked into Phase 4.

Update `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the new entry.

## Step 3: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update:

### e2e-3-review entry

- Set `status: passed` if the human chose APPROVE OR REQUEST_CHANGES with successful remediation.
- Set `status: failed` if the human chose BLOCK OR REQUEST_CHANGES with unresolved findings.
- Update `failure_count` if the review went through multiple iterations (typically not, since reviews are single-pass with optional fix).
- Append any lessons applied by review-fix to the entry's `lessons` array.
- Copy any deviations recorded in review-fix into the entry's `deviations` array.

### Top-level fields

On `passed` outcome (APPROVE OR successful REQUEST_CHANGES):
- Advance `current_phase` from `3` to `4` — Phase 3 closes; Phase 4 (praxis route authoring) begins.
- Update `next_task` to `e2e-4-1` (per priority logic — first pending task in Phase 4 with dependencies satisfied; e2e-4-1 depends on e2e-1-1 which is passed).

On `failed` outcome (BLOCK OR unresolved REQUEST_CHANGES):
- Do NOT advance `current_phase`.
- Update `next_task` to surface the most relevant pending task per priority logic — typically the failed implementation task that needs remediation, or a new follow-on task if the review surfaced one.

## Step 4: Diagram Evaluation

`diagrams` is empty for this task — skip diagram evaluation.

If review-fix touched code that affects diagrams owned by Phase 4+ tasks (e.g., the architecture/validation-flow diagram referenced in e2e-4-1), the diagram-update responsibility stays with that downstream task; no action here.

## Step 5: Assumption Validation Log Audit (review-task variant)

Review tasks have a special role in the Assumption Validation Log: they verify what implementation tasks claimed. Walk the log carefully:

- **A4** ("test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert") — the review prompt's Phase-3-Specific Analyses appendix verifies A4 explicitly. If the review's appendix confirms A4 with concrete evidence (the lifecycle smoke ran cleanly, the without-env-var WP-CLI eval printed `INERT`, the post-teardown working tree was clean), update A4 to **Confirmed** in spec.md if e2e-3-3's documentation step did not already do so. Provide a comprehensive `Outcome:` summarising the multi-task evidence.
- All other A-rows: walk briefly. The review pass is the right time to catch any A-row that drifted at "Pending" despite supporting evidence existing in the phase's evaluator handoffs. Update only when the review's evidence directly supports a status change.

If you change any A-row, perform the Edit on `spec.md` and note the change in the documentation handoff. Note any rows where the review surfaced evidence but no status change is appropriate (e.g., A6 "kitchen-sink runtime under five minutes" — Phase 3's lifecycle smoke is too short to be evidence, leave Pending).

## Step 6: Deviation Meta-Counter Update

Review tasks themselves typically don't add to the deviation budget — but if review-fix introduced any `budget_counted: true` deviations (rare, but possible if review-fix discovered a third-level fix outside the original scope), increment `meta.deviation_tracking.current_count` and append `e2e-3-review` to `tasks_with_deviations`.

## Step 7: Craft the Commit Message

The commit type depends on the review outcome:

- APPROVE (no review-fix ran, no remediation commits): the commit covers the review report itself (saved to `reviews/phase-3-review.md`) plus the documentation session and index updates.
  ```
  [e2e-3-review]: chore - Phase 3 review APPROVE + close-out
  ```
- REQUEST_CHANGES with successful remediation: the review-fix subagent's commit (or commits — wave-split) carries the substantive changes; this commit covers the post-review-fix documentation.
  ```
  [e2e-3-review]: chore - Mark Phase 3 review passed (post-review-fix), record session-NNN
  ```
- BLOCK: the commit covers only the review report + documentation; no remediation has happened.
  ```
  [e2e-3-review]: chore - Phase 3 review BLOCK + record findings for human follow-up
  ```

Match the format and length of recent commits in `git log --oneline -10`. The first-line tag is `[e2e-3-review]` for review-task work — match the project's pattern from prior reviews (`[e2e-2-review]`, `[e2e-1-review]`).

## Step 8: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 9: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:
- Session number written
- Task status, lessons array, deviations array as updated
- Top-level field changes (`current_phase`, `next_task`)
- A-row updates made to spec.md (especially A4 if confirmed)
- Any deviation-counter increments
- Commit message proposed
- Carry-forward findings flagged for Phase 4 (if any)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
