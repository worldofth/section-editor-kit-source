# Documentation Prompt: e2e-6-1 — Spot-Check Suite v1

You are the documentation step in the e2e-6-1 task pipeline. The generator step has authored six new Playwright spot-check spec files and the evaluator has run mechanical checks, Playwright dispatch, and qualitative review. Your job is to record the outcome.

This adapts `.context/praxis/templates/documentation/standard.md`. Read that template first if you have not internalised the universal documentation discipline (write `.md` first then Edit index, two-step pattern; do not modify source code; do not run validation; do not run git stage/commit/push). The notes below add task-specific guidance for spot-check documentation.

## Task Identity

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-6-1`
- `task_title`: "Author 4–6 spot-checks across free + premium covering save round-trip, live-preview fragment update, clipboard"
- `task_complexity`: `6hr`
- `prescribed_lessons`: `[data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects]`
- `diagrams`: `[]`

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded to 3 digits). Write the session file to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

Use the standard session template structure (or the retry variant if `is_retry` is true). Ground the entry in reality by running `git status` and `git diff --stat` to see actual file changes — the generator's report tells you what it intended; the filesystem tells you what actually happened.

For e2e-6-1 specifically, the session should capture:

- **Files produced**: Six new `.spec.ts` files under `tests/e2e/free/` and `tests/e2e/premium/`. Note any shared helper modules under `tests/e2e/shared/` if the generator authored them, including the consumer count (helpers consumed by <3 specs are a flag for the next reflection).
- **Multi-layer assertion shape applied**: name how each save-path spec (section-free, section-premium, post-type-free, post-type-premium) layered UI + on-disk YAML assertions, and how the live-preview / clipboard specs verified their respective side effects.
- **Wall-clock budget verifiability**: cite the per-environment dispatch wall-clock from the evaluator's handoff (e.g., "spot-check-free completed in 87s; spot-check-premium completed in 92s — both under the 120s acceptance criterion budget").
- **Carry-forward reality check outcome**: state whether the generator's smoke verification of `WCE_E2E_FIXTURES_PATH` propagation through the Docker → PHP-FPM chain succeeded. If it failed and the generator escalated, the session captures the escalation; if it succeeded, the session captures e2e-3-3's S7 carry-forward as effectively closed (and note in the Assumption Validation Log audit below).
- **Cleanup invariant verification**: cite the post-run `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, and `ls site/web/app/mu-plugins/` outputs from the evaluator's handoff. Confirm zero modifications to the shipping theme and zero leftover runtime mu-plugin.

Include a `### Lessons Applied` section recording how each prescribed lesson was applied:

- `data-layer-context-flow`: the multi-layer assertion shape in save-path specs is the regression-net mechanism for the load-time-reconciliation surface and the mutation-wiring surface. Cite specific spec file + line where the on-disk YAML assertion lives.
- `fixture-isolation-for-round-trip-tests`: the per-spec unique-handle pattern (or whatever pattern the generator used) preserved committed shipped fixtures. Cite the teardown approach used.
- `wp-apifetch-parse-false-rejects`: applied if any spec exercises non-2xx production-code paths; otherwise marked `not-applicable`.

Write entries as flowing prose. Use markdown for inline code references and simple headings; do not fragment into bullet lists where prose reads naturally.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append the session entry with `task_id: e2e-6-1`, `status: passed | failed`, `type: standard | retry`, `lessons_applied: [...]`.

Two-step order matters: write the `.md` file first, then edit the index. The index must never reference a file that does not exist.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. You own these fields and must update each explicitly:

**Task-level fields** (find the `e2e-6-1` entry):

1. `status`: `passed` or `failed` based on `overall_status`. Honour any `task_status_intent` from the orchestrator.
2. `failure_count`: increment by 1 if status is `failed`; leave unchanged if `passed`.
3. `last_failure_reason`: brief description if failed; clear to empty if passed.

**Top-level index fields**:

4. `current_phase`: e2e-6-1 is in phase 6. If the existing `current_phase` is less than 6, update to 6. (If e2e-5-review's documentation step ran clean, `current_phase` should already be 6.)
5. `next_task`: after updating e2e-6-1's status, recompute. Priority order:
   - Retry candidates first (any task with `status: failed` and `failure_count < 3`).
   - Otherwise, the first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - For the `passed` case here, the next task is `e2e-6-review` (depends on e2e-6-1; all other Phase 6 work is done).
   - For the `failed` case, `e2e-6-1` itself remains the retry candidate as long as `failure_count < 3`.

### Step 3a: Assumption Validation Log Audit

Walk the spec's Assumption Validation Log (in `spec.md`) as an explicit checklist. For e2e-6-1, the rows that may shift on this task's evidence:

- **A2** (`pwtrace` is sufficient as the trace consumer without custom heuristics): Phase 5 produced and wired the wrapper. e2e-6-1's run-e2e dispatch may exercise the wrapper for the first time on a real failing trace IF any spec failed during the iterations. If the evaluator handoff shows the triage-summariser composed a seven-section report from a real spot-check failure trace AND the report was sufficient for a fix-agent to iterate without custom heuristics, A2 may move from `Pending` to `Confirmed` or `Refined`. If no spot-check ever failed (clean pass first try), A2 stays `Pending` — the evidence isn't here.
- **A5** (REST-based login storageState survives across spec runs in the same suite): e2e-6-1 is the FIRST phase where storageState is consumed across multiple spec runs in one execution (six specs across two projects). A clean Phase 6 run is direct evidence for cross-suite-run survival → may move A5 from `Refined` to `Confirmed`. Cite the per-environment wall-clock (six specs running per environment with no re-login between them) and the cookie-domain spot-check from the evaluator's handoff.
- **A7** (twelve-step or natural-reset chain split produces useful diagnostic granularity): NOT applicable to e2e-6-1 (spot-checks are independent). Leave at current state.
- **A8** (scope-change-vs-regression heuristic reliability): touched only if a spot-check failed AND the route's heuristic was exercised. Most likely stays `Pending`.
- **A9** (pre-building both free and premium dist artefacts is acceptable wall-clock cost): e2e-6-1's evaluator pre-builds both. Cite the build durations from the evaluator's handoff. If both completed in under ~30s each, A9 may move to `Confirmed`.

For each row considered, perform the Edit on `spec.md` if evidence supports a change. Otherwise, note in the documentation handoff which rows were considered and why no change was applied.

### Step 3b: Deviation Meta-Counter Update

Read `meta.deviation_tracking` in `tasks/index.yaml`. If e2e-6-1's `deviations` array contains entries with `budget_counted: true`, count them (`n`) and increment `current_count` by `n`; append `e2e-6-1` to `tasks_with_deviations` if not already present. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) and orchestrator-level out-of-scope deviations (`budget_counted: false` with `notes`) do NOT increment.

If the generator's smoke verification revealed the e2e-3-3 carry-forward S7 propagation chain is still broken and required an in-scope adjustment (e.g., the generator had to author a wrapper around `process.env` to inject the var into Docker compose, OR the generator authored the specs against a workaround path), that's a runtime-discovered deviation and counts toward the budget. Pre-approved Phase 3 carry-forward as a known prerequisite does NOT count — it's a planner-acknowledged gap, not a runtime divergence.

### Step 4: Evaluate Diagrams

`diagrams: []` for this task — skip diagram evaluation.

### Step 5: Craft the Commit Message

Format: `[e2e-6-1]: feat - <brief summary>`. Spot-check authoring is a `feat` (new functionality) — six new test spec files are net-new code.

```
[e2e-6-1]: feat - Author 6 Playwright spot-checks for save round-trip, live preview, clipboard

<flowing prose: what spot-checks were authored, where they live, what
multi-layer assertion shape they apply, what carry-forward state they
verified (e2e-3-3 S7 closure if confirmed), and what acceptance
criterion they pin (under-2-minutes-per-environment wall-clock).>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

If the task failed, use `chore` instead of `feat` and note the failure reason. Use your actual model name in `Co-Authored-By`. Keep the first line under 72 characters.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/automated-e2e-tests/tasks/e2e-6-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path written.
- The final task status.
- Top-level index fields updated (`current_phase`, `next_task`).
- Any Assumption Validation Log rows updated, with rationale (or which rows were considered and left unchanged).
- The commit message.
- Any follow-on work surfaced (e.g., "the carry-forward S7 was confirmed broken; recommend a separate fix commit before invoking work-next on e2e-6-review or e2e-7-1").
