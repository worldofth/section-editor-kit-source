# Documentation Prompt: e2e-4-review — Phase 4 Review

You are the documentation step for the Phase 4 review task. The prior steps (review, human-decision, optional review-fix) have produced their handoffs. Your job is to record the review outcome, advance task status / phase counter as appropriate, and prepare a clean handoff.

This adapts `.context/praxis/templates/documentation/review.md`. Read that template before writing — it owns the universal review-pipeline documentation flow (handoff reading, progress session, status updates, diagram evaluation, commit message, process reflection). The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-4-review`
- `task_title`: "Phase 4 review — praxis route authoring"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 4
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

- **Summary** — one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 4 is now clean and ready for Phase 5.
- **Review findings** — organize by severity (Critical/High/Medium/Low). For each, state whether fixed, deferred, or skipped, and why if deferred or skipped.
- **Phase-4-Specific Analyses outcome** — separate sub-section capturing the appendix's five dimensions (cross-source schema parity audit outcome with the ten-identifier table, routes-index integration verification, trigger-phrase discrimination audit outcome, Phase Po skip audit outcome, Phase 5 readiness). Each should record the actual outcome at review time, not just "the review checked it".
- **Human decisions** — Decision 1 (code), Decision 2 (lessons), Decision 3 (templates). For each, what the human approved/modified/skipped.
- **Remediation applied** — what the review-fix step actually changed, grouped by area (markdown deliverable edits, lessons, templates). Cite file paths. Include any sweep tables.
- **Deferrals** — findings deferred to future phases or follow-on tasks; where the deferral is recorded (typically a Phase 8 docs/lessons capture or a Phase 5 review carry-forward).
- **Follow-on tasks suggested** — any follow-on work the review-fix step flagged but did not execute.
- **Validation** — the review's verifications-to-run output (parity greps, ls checks, structural greps). Mechanical checks (type-check / lint / test / build) are not applicable to this markdown-only task.
- **Phase 5 readiness** — explicit statement of whether Phase 4 closes cleanly with no carry-forward blockers, or whether specific concerns must be tracked into Phase 5.

Update `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the new entry.

## Step 3: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update:

### e2e-4-review entry

- Set `status: passed` if the human chose APPROVE OR REQUEST_CHANGES with successful remediation.
- Set `status: failed` if the human chose BLOCK OR REQUEST_CHANGES with unresolved findings.
- Update `failure_count` if the review went through multiple iterations (typically not, since reviews are single-pass with optional fix).
- Append any lessons applied by review-fix to the entry's `lessons` array.
- Copy any deviations recorded in review-fix into the entry's `deviations` array.

### Top-level fields

On `passed` outcome (APPROVE OR successful REQUEST_CHANGES):

- Advance `current_phase` from `4` to `5` — Phase 4 closes; Phase 5 (triage summariser) begins.
- Update `next_task` to `e2e-5-1` (per priority logic — first pending task in Phase 5 with dependencies satisfied; e2e-5-1 depends on e2e-1-1 which is passed).

On `failed` outcome (BLOCK OR unresolved REQUEST_CHANGES):

- Do NOT advance `current_phase`.
- Update `next_task` to surface the most relevant pending task per priority logic — typically `e2e-4-1` (the failed implementation task that needs remediation) or a new follow-on task if the review surfaced one.

## Step 4: Diagram Evaluation

`diagrams` is empty for this task — skip diagram evaluation.

If review-fix touched the SKILL.md in a way that affects the `architecture/validation-flow` diagram (e.g., a Section 3 catalogue acceptance that externalises project identifiers and changes how the route is invoked), note the impact in the handoff so a follow-up diagram-update task can pick it up. The diagram-update responsibility stays with that downstream task; no edit here.

## Step 5: Assumption Validation Log Audit (review-task variant)

Review tasks have a special role in the Assumption Validation Log: they verify what implementation tasks claimed. Walk the log carefully:

Phase 4 does not directly validate any A-row scoped to it. The relevant A-rows for the spec's Phase 4 deliverable are:

- **A8** ("scope-change-vs-regression heuristic implemented at the prompt level reliably distinguishes intentional spec-driven changes from genuine regressions") — Phase 4 documents the heuristic as Element 3 of the route contract; it does NOT exercise the heuristic. A8 stays at **Pending** through Phase 4 — it cannot move until Phase 7's deliberate-regression sanity test exercises it. Confirm this is still the row's status and do NOT update.
- All other A-rows belong to Phases 1–3 (already validated) or Phases 5–9 (not yet reached). Walk briefly to confirm none have drifted at "Pending" despite supporting evidence existing in earlier evaluator handoffs that this review's cross-task perspective surfaces.

If you change any A-row, perform the Edit on `spec.md` and note the change in the documentation handoff. Note any rows where the review surfaced evidence but no status change is appropriate (e.g., A8 — the contract is documented but unexercised).

## Step 6: Deviation Meta-Counter Update

Review tasks themselves typically don't add to the deviation budget — but if review-fix introduced any `budget_counted: true` deviations (rare, but possible if review-fix discovered a third-level fix outside the original scope, e.g., a Section 3 catalogue acceptance that required externalising project identifiers and triggered a non-trivial config-references refactor), increment `meta.deviation_tracking.current_count` and append `e2e-4-review` to `tasks_with_deviations`.

## Step 7: Craft the Commit Message

The commit type depends on the review outcome:

- APPROVE (no review-fix ran, no remediation commits): the commit covers the review report itself (saved to `reviews/phase-4-review.md`) plus the documentation session and index updates.

  ```
  [e2e-4-review]: chore - Phase 4 review APPROVE + close-out
  ```

- REQUEST_CHANGES with successful remediation: the review-fix subagent's commit (or commits — wave-split) carries the substantive changes; this commit covers the post-review-fix documentation.

  ```
  [e2e-4-review]: chore - Mark Phase 4 review passed (post-review-fix), record session-NNN
  ```

- BLOCK: the commit covers only the review report + documentation; no remediation has happened.

  ```
  [e2e-4-review]: chore - Phase 4 review BLOCK + record findings for human follow-up
  ```

Match the format and length of recent commits in `git log --oneline -10`. The first-line tag is `[e2e-4-review]` for review-task work — match the project's pattern from prior reviews (`[e2e-3-review]`, `[e2e-2-review]`, `[e2e-1-review]`).

## Step 8: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 9: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status, lessons array, deviations array as updated
- Top-level field changes (`current_phase`, `next_task`)
- A-row updates made to spec.md (typically none on this task — A8 stays Pending)
- Any deviation-counter increments
- Commit message proposed
- Carry-forward findings flagged for Phase 5 (if any)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
