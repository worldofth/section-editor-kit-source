# Documentation Prompt: e2e-3-3 — globalSetup / globalTeardown lifecycle wiring

You are the documentation step for task `e2e-3-3` of the `automated-e2e-tests` spec. The generator has produced the lifecycle scripts and the playwright.config.ts edit; the evaluator has assessed the full mechanical-check suite plus the lifecycle smoke. Your job is to record the outcome and prepare a clean handoff.

This adapts `templates/documentation/standard.md`. Read that template before writing.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-3-3`
- `task_title`: "globalSetup/globalTeardown TS scripts copy-mounting mu-plugin + lifecycle integration into playwright.config.ts"
- `task_complexity`: 3hr
- `prescribed_lessons`: `[fixture-isolation-for-round-trip-tests]`
- `diagrams`: `[]`

## Step 1: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded — e.g., `session-009.md`). Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

The session content should include:
- Task summary (one paragraph)
- What was created (the 2 new TS files, the playwright.config.ts edit, the lifecycle hook chain)
- Verification outcomes (mechanical checks, structural checks, lifecycle smoke result with the post-teardown `git status` evidence)
- Lessons applied (`fixture-isolation-for-round-trip-tests` plus any guidance-driven additions the generator reported)
- Carry-forward considerations: Phase 3 closes with this task — note for the e2e-3-review reviewer (1) the path-parity coordination outcome between e2e-3-1's resolution scheme and this task's env-var contributions, (2) any environmental gap if the lifecycle smoke was `skipped-environmental`, (3) any Vitest-exclude regression risk if it surfaced.

Update `progress/index.yaml` to register the new session entry.

## Step 2: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update the `e2e-3-3` entry:
- Set `status: passed` (or `failed` per `overall_status`).
- Update `failure_count` if any iteration failed.
- If the generator reported applying lessons not already in the entry's `lessons` array, append them.
- Copy any reported deviations into the entry's `deviations` array using the schema.

Update `next_task` at the top to `e2e-3-review` (priority logic surfaces the next pending task — the Phase 3 review gates the close-out of Phase 3).

Do NOT advance `current_phase` past `3` — the review task at the same phase has not yet completed; phase advancement happens after `e2e-3-review` closes.

## Step 3: Diagram Evaluation

`diagrams` is empty — skip diagram evaluation.

## Step 3a: Assumption Validation Log Audit (conditional)

The spec has an Assumption Validation Log. This task produces direct evidence for two A-rows:

- **A4** ("test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in production environments") — if the lifecycle smoke (Phase 3 of the evaluator) verified the mu-plugin loads with `WCE_E2E_FIXTURES=1` set AND is removed cleanly at teardown, update A4 to **Confirmed**. Fill in `Validated When: Phase 3 (e2e-3-3)`, `Validation Method: globalSetup copy-mount + globalTeardown unlink + post-run git status diff`, and an `Outcome:` summarising the result. If the lifecycle smoke was `skipped-environmental`, note in the documentation handoff that A4 awaits a manual smoke run by the reviewer at e2e-3-review.

- **A9** (if applicable: "pre-building both free and premium dist artefacts once before each test session is acceptable wall-clock cost") — this task's lifecycle smoke does NOT exercise the dist-artefact build step (Phase 6+ does). Leave A9 as **Pending**.

Walk all other A-rows briefly. Update only when this task's evidence directly supports a change.

If you change any A-row, perform the Edit on `spec.md` (Current Status, Validated When, Validation Method, Outcome columns) and note the change in the documentation handoff.

## Step 3b: Deviation Meta-Counter Update (conditional)

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1) and append `e2e-3-3` to `tasks_with_deviations` if not already present.

This task is moderate-complexity (3hr) and straddles two technical surfaces (TypeScript + Playwright config), so a deviation here is more likely than for the lighter Phase 3 siblings. Examples that would trigger an increment: a generator who chose a different mount strategy (symlink rather than copy) for path-parity reasons; a generator who added a Docker exec call to set the container-side env var because runner-side mutation was insufficient; a generator who added an additional cleanup hook on `process.on('exit', ...)` for crash safety beyond Playwright's globalTeardown contract.

`pre_approved: true` deviations (e.g., a planner-approved divergence from the spec's "set process.env" recipe to a more robust alternative confirmed at task creation) go into the entry's `deviations` array but do NOT increment `current_count`.

## Step 4: Craft the Commit Message

The commit type is `feat`. Match the existing commit style:

```
[ce]: feat - Wire E2E setup/teardown lifecycle hooks (e2e-3-3)

Adds tests/e2e/shared/global-setup.ts (copy-mount the mu-plugin into
site/web/app/mu-plugins/wce-e2e-fixtures.php and set WCE_E2E_FIXTURES=1
after a per-site Docker preflight) and global-teardown.ts (unlink the
mu-plugin and clear the env var). Wires both into playwright.config.ts
via top-level globalSetup / globalTeardown keys, completing the
fixture-isolation lifecycle for the spec.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Match the format and length of recent commits in `git log --oneline -10`.

## Step 5: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 6: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:
- Session number written
- Task status, lessons array, deviations array as updated
- Commit message proposed
- A-row updates made to spec.md (especially A4 if confirmed)
- Any deviation-counter increments
- Carry-forward findings flagged for e2e-3-review (path-parity outcome, environmental gaps, vitest-exclude risk)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
