# ftc-6-1 Documentation Prompt

You are the documentation step for `ftc-6-1` — the authoring of `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` (closing the originating bug of the `field-type-coverage-audit` spec, the second instance of the missing-premium-YAML pattern after shortcode).

Follow the standard documentation flow defined in `.context/praxis/templates/documentation/standard.md`. The instructions below adapt the standard template to this task's specifics. The working directory for any read-only git command is `/data/projects/wp-component-editor/`.

## Task Inputs You Receive

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-6-1`
- `task_title`: "Author global-section.yaml in pro plugin"
- `task_complexity`: `1hr`
- `generator_summary`: Read from `tasks/ftc-6-1/handoffs/generator-result-*.md` (latest iteration)
- `evaluator_results`: Read from `tasks/ftc-6-1/handoffs/evaluator-result-*.md` (latest iteration)
- `overall_status`: From the orchestrator
- `prescribed_lessons`: `[live-user-reproductions-belong-to-agent-browser-not-playwright]`
- `diagrams`: `[]` (no diagrams associated with this task; the coverage table is updated in Phase 10, NOT here)

## Step 1 — Write the Progress Session

Use the standard session template variant (not retry, unless `is_retry` is true). Ground the session in `git status` + `git diff --stat` to record what landed on disk:

- One new file: `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`
- Plus task-folder bookkeeping (handoff result files, this session file, the tasks index update).

Session prose should narrate: the originating-bug context (this closes the second instance of the missing-premium-YAML pattern; the first was shortcode in wpi-6), the chosen `category` value with rationale (if WordPress Relational per recommendation, name it; if alternative, explain), the common-fields-block pattern parity with shortcode.yaml, the BaseFieldConfig-only contract (no type-specific options block), and the evaluator's verdict on Acceptance Criterion #7. Include a `### Lessons Applied` subsection summarising the generator's reported application of `live-user-reproductions-belong-to-agent-browser-not-playwright`.

## Step 2 — Update the Progress Index

Append the new session entry to `progress/index.yaml` with `lessons_applied: [live-user-reproductions-belong-to-agent-browser-not-playwright]` (if the generator's handoff reports it was applied; if the generator reports the lesson did not apply because no Playwright was authored regardless, still record the id — the lesson was internalised). Two-step pattern: Write the `.md` first, then Edit `progress/index.yaml`.

## Step 3 — Update Task Status and Index Fields

In `tasks/index.yaml`:

- ftc-6-1's `status`: set to `passed` or `failed` per `overall_status`.
- `failure_count`: increment on failure, leave on pass.
- `last_failure_reason`: set on failure, clear on pass.
- `current_phase` at the top of the index: 6 if ftc-6-1 passed (Phase 6 just produced its substantive deliverable). If ftc-6-1 passed AND ftc-6-review still exists as pending in the same phase, leave `current_phase` at 6 (the phase is not closed until the review passes too).
- `next_task` at the top of the index: per the priority logic in standard.md Step 3. After ftc-6-1 passes, the next task is `ftc-6-review` (dependencies on ftc-6-1 are now satisfied, no retry candidates from prior phases).

## Step 3a — Assumption Validation Log Audit

The spec has an Assumption Validation Log in `spec.md` lines 60–68. All seven rows (A1 through A7) were already resolved by Phases 1–5. Walk the log as a checklist:

- A1 (SearchCombobox loading state) — Phase 7 scope; remains `Pending` after ftc-6-1, no update.
- A2 (no callers depend on empty-search-disabled) — Phase 7 scope; remains `Pending`, no update.
- A3 (loader collision-warning is `error_log` only) — `Confirmed` in Phase 4; no update needed.
- A4 (no test/fixture hardcodes the 11 misplaced premium YAML paths) — `Confirmed` in Phase 5; no update needed.
- A5 (Phase 1 coverage table is canonical) — `Confirmed` in Phase 1; no update needed.
- A6 (schema generation integrates cleanly) — `Confirmed` in Phase 3; no update needed.
- A7 (no React-side feature-flag filter) — `Confirmed` in Phase 5; no update needed.

ftc-6-1 introduces NO new assumption row. Document the audit-pass result in the documentation result handoff under "Assumption Log audit" with a brief note: "All A-rows audited; A1/A2 remain Pending (Phase 7 scope); A3–A7 already Confirmed in prior phases; ftc-6-1 introduces no new rows."

Run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` after the checklist pass. The diff should be empty (no rows were updated by this task). A non-empty diff is a finding — the documentation step modified spec.md without justification.

## Step 3b — Deviation Meta-Counter Update

Read the generator's handoff Deviations section. If the generator recorded any deviation with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `ftc-6-1` to `meta.deviation_tracking.tasks_with_deviations`. Pre-approved planner divergences (`pre_approved: true, budget_counted: false`) and orchestrator-level out-of-task-scope deviations do NOT increment the counter.

ftc-6-1 is a small one-file task; the most likely deviation surface is the category choice (if the generator picked a non-recommended canonical value) or an In-Scope Override (cf. ftc-3-1's post-process-schema.js fix shape). Both are typically `budget_counted: false`.

## Step 3c — Not-Git-Tracked Deliverable Addendum

Skip. The deliverable (the new YAML) is git-tracked.

## Step 4 — Evaluate Diagrams

The task's `diagrams` array is empty. The coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`) has a `global-section` row at line 52 currently marked `missing ❌`. Flipping that cell to `pro ✅` is **Phase 10's deliverable (ftc-10-1)**, not this task's. Do NOT update the coverage table here.

The prevention diagram (`.context/praxis/diagrams/architecture/field-type-addition-surface.md`) already documents the premium-YAML-in-pro rule at Step 5 — no update needed.

Skip Step 4.

## Step 5 — Craft the Commit Message

Use the `feat` type — a new production capability ships (the global-section field becomes selectable in the premium config-editor picker for the first time).

```
[ftc-6-1]: feat - Add global-section field-type YAML to pro plugin

Authors site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml,
closing the second instance of the missing-premium-YAML pattern (first was shortcode in wpi-6).
Global-section now surfaces in the premium config-editor picker; the YAML conforms to
field-type.schema.json and mirrors the shortcode.yaml common-fields pattern.

Closes Acceptance Criterion #7 of the field-type-coverage-audit spec.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adapt the body if the generator deviated from the recommended category, applied an In-Scope Override, or named anything else load-bearing in their handoff. Keep the first line under 72 characters. If the task failed, replace the body with a brief failure reason.

## Step 6 — Write Process Reflection

Write the process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (any file-locate retries, index-update edit failures, git diff interpretation). Do not describe what you documented.

## Output Format

Return the documentation result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Populate the `commit_message` field with the message above (or the failure-case adaptation). Omit the `audit_summary` block (this is not an audit task).

## Hard Constraints

- DO NOT commit. DO NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`. The orchestrator owns the commit step after you return.
- Read-only git commands are allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show` (without state-changing flags).
- Do not modify source code. Do not modify the YAML. Do not run tests.
