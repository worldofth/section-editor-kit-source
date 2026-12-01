# Documentation: e2e-2-1 — Auth setup specs + project topology + storageState wiring

You are the documentation step in the e2e-2-1 pipeline. The generator step has produced two setup specs and an extension of `playwright.config.ts`; the evaluator step has run mechanical checks, browser tests against both Docker sites, and qualitative cross-source-schema-parity verification. Your job is to record the outcome, update indexes, craft a commit message, and write a process reflection. This adapts `templates/documentation/standard.md`.

You do not modify source code. You do not run tests. You do not run git commit / stage / push — the orchestrator owns commits after the documentation step returns.

## Context Provided by the Orchestrator

- `spec_path`: `.context/praxis/specs/automated-e2e-tests/`
- `task_id`: `e2e-2-1`
- `task_title`: `"Auth setup specs (REST-based login) + four-project topology + per-environment storageState writers"`
- `task_complexity`: `3hr`
- `generator_summary`: what the generator reported (changes, files, deviations from the e2e-2-1 prompt)
- `evaluator_results`: pass/fail per check (type-check, lint, test, build, browser), with baseline flags and full error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which lessons the generator reported applying (typically `cross-source-schema-parity` for this task; the task's prescribed `lessons` array in `tasks/index.yaml` is empty, but the generator may report applying it as a guidance-driven discipline)
- `prescribed_lessons`: `[]` (the task's `lessons` array in `tasks/index.yaml` is empty)
- `diagrams`: `[]` (the task has no associated diagrams)

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write `<spec_path>/progress/session-{NNN}.md` (zero-padded to 3 digits). Do **not** write to `/tmp/` or any other location.

Use `.context/praxis/templates/session.md` as the structural starting point. Choose the `standard` variant unless `is_retry` is true.

Ground the session in reality: run `cd /data/projects/wp-component-editor/ && git status` and `cd /data/projects/wp-component-editor/ && git diff --stat` to see actual file changes. The generator's report tells you what it intended; the filesystem tells you what actually happened.

The session must capture:

- **What was implemented** — the two new files (`tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts`) and the extended `playwright.config.ts` (six projects total, per-project storageState + dependencies wiring, removed e2e-1-review forward-pointer comments).
- **Validation outcomes** — type-check, lint, test, build (with any baseline-confirmed pre-existing failures explicitly acknowledged as a "Pre-existing Baseline Failures Acknowledgement" subsection), and browser (the setup-free and setup-premium projects passed against the live Docker sites; storageState files materialised with non-empty cookie data).
- **Cross-source-schema-parity discipline applied** — even though the task's prescribed `lessons` array is empty, the generator likely cited `cross-source-schema-parity` as an applied lesson because URL/credential/path consistency is the primary risk for this task. Record the lesson application in a `### Lessons Applied` section if the generator reported it.
- **Tests-never-commit invariant held** — the storageState files at `playwright/.auth/free.json` and `playwright/.auth/premium.json` exist but are gitignored; `git status` shows no commit-eligible artefacts under `playwright/.auth/` or `tests/e2e/test-results/`.
- **Phase 2 boundary** — this task does NOT advance `current_phase` past 2. That happens after `e2e-2-review` passes. Note this explicitly in the session prose.

Write the session as flowing prose with complete sentences. Use markdown for inline code references and simple headings. Tables are appropriate for the validation outcomes; bullets are appropriate for the lessons-applied list.

## Step 2 — Update the Progress Index

Read `<spec_path>/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp, e.g., 2026-05-07T15:30:00Z}
    task_id: e2e-2-1
    task_title: "Auth setup specs (REST-based login) + four-project topology + per-environment storageState writers"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity]   # or [] if generator did not report applying it
```

Two-step order matters: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

If the generator did not report applying any lessons, use `lessons_applied: []`. If the generator reported applying `cross-source-schema-parity` as a guidance-driven discipline (likely for this task), include it even though it is not in the task's prescribed `lessons` array.

## Step 3 — Update Task Status and Index Fields

Read `<spec_path>/tasks/index.yaml`. You own the following fields and must update each explicitly:

**Task-level fields** (find the entry where `id: e2e-2-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`. Honour any `task_status_intent` the orchestrator passed — that takes precedence over raw `overall_status`.
2. **failure_count**: If status is `failed`, increment by 1. If `passed`, leave unchanged (do not reset — history is retained for diagnostics).
3. **last_failure_reason**: If `failed`, write a brief reason (e.g., `"Browser phase failed: setup-free project could not authenticate against free.wp-component-editor.dev.tom-hopkins.com"`). If `passed`, clear to an empty string.
4. **lessons** (on the task entry): The prescribed array is `[]`. If the generator reported applying `cross-source-schema-parity`, append it to the entry's `lessons` array — this reflects what actually influenced the work, not what was prescribed upfront. Otherwise leave as `[]`.

**Top-level index fields** (root of the index, NOT inside any task entry):

5. **current_phase**: This task is in phase 2. Compare `phase: 2` against the existing `current_phase`. If `current_phase` is 1 (which it currently is — Phase 1 review passed but the index has not advanced past Phase 1 yet, awaiting e2e-2-1 + e2e-2-review), update `current_phase` to `2`. Phase advancement past 2 happens later, when e2e-2-review passes.
6. **next_task**: Recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **No tasks remain**: set to `null`.

   For this task's `passed` outcome, the next pending task is `e2e-2-review` (its dependency `e2e-2-1` is now passed). Write `next_task: e2e-2-review` to the top-level field.

   For a `failed` outcome with `failure_count < 3`, `next_task` should be `e2e-2-1` (retry candidate).

After updating all fields, check whether all phase-2 tasks now have `status: passed` or `status: superseded`. They will not yet — `e2e-2-review` is still pending. Note this in your handoff output.

## Step 4 — Evaluate Diagrams

This task's `diagrams` array is empty (`[]`). Skip diagram evaluation.

## Step 5 — Craft the Commit Message

Use the format `[task-id]: type - message`. Type is `feat` for this task — the auth setup is documented public test infrastructure (a permanent surface tests will read against), not infrastructure churn:

```
[e2e-2-1]: feat - Auth setup specs and per-environment storageState wiring

Add tests/e2e/auth/setup-free.setup.ts and setup-premium.setup.ts using
RequestUtils.setupRest() from @wordpress/e2e-test-utils-playwright. Extend
playwright.config.ts to define setup-free and setup-premium projects with
testMatch regexes; wire each of the four primary projects (kitchen-sink-free,
kitchen-sink-premium, spot-check-free, spot-check-premium) with per-project
storageState and dependencies pointing at the matching setup project.
Credentials are read from WP_USER/WP_PASS env vars with the project's
documented 'admin'/'admin' fallback for local dev. Storage state files
land at playwright/.auth/{free,premium}.json (gitignored).

Co-Authored-By: {your model name, e.g., Claude Haiku 4.5} <noreply@anthropic.com>
```

Adjust the message body if the generator deviated from the planned approach (e.g., the v1.45.0 API differed from the exemplar in the generator prompt). For a `failed` outcome, replace "Add" with the failure reason and shift the type to `chore`.

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 6 — Write Process Reflection

Write a brief process reflection to `<spec_path>/tasks/e2e-2-1/handoffs/process-reflection-documentation.md` following `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction encountered while reading prior handoffs, updating indexes, and writing the session file (failed Read/Edit calls, retries, files hard to locate). Do not describe what you documented — that belongs in the documentation-result handoff.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Top-level index fields updated (current_phase advanced from 1 to 2; next_task set to e2e-2-review)
- The commit message
- Whether all phase-2 tasks are passed (no — e2e-2-review still pending)

This task is NOT an audit-style task. The optional `audit_summary` block in the documentation-result handoff should be `null` or omitted.
