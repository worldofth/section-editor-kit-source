# Documentation: e2e-7-1 (kitchen-sink scenario)

This is the documentation step for a standard task that authored a Playwright **scenario suite** at scale. The generator was given latitude on three task-shaping decisions (Page Object Model extraction, chain-split decisions, live-preview free-build branch handling); the deviation template applies because at least one of these decisions will differ from the plan's stated default.

Use the **deviation** documentation template at `.context/praxis/templates/documentation/deviation.md` as the structural starting point. Adapt it as described below.

## Per-task identity

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7-1`
- `task_title`: "Author the kitchen-sink scenario across six describe.serial chains (sections, post-type, page+live preview, publish+render, global sections, clipboard) for both environments"
- `task_complexity`: `16hr`
- `prescribed_lessons`: `[data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects, browser-crash-fallback-via-analysis]`
- `diagrams`: `[]`

## Step 1 — Progress Session File

Use the deviation session template variant from `.context/praxis/templates/session.md` (the variant with `### Deviations from Plan` and `### Disposition Shifts`).

The session entry MUST include:

- **Summary**: one-or-two-sentence outcome covering: (a) chains authored across both spec files; (b) total assertion count; (c) per-environment wall-clock; (d) deviation choices made.
- **What was built**: per-chain narrative — for each of the six chains, name the environment(s), the layer coverage achieved (Layer 1 / 2 / 3), the side-effect surface asserted against, and the cleanup mechanism. Include the two Blade fixture authors (kitchen-sink-{free,premium}.blade.php).
- **Multi-layer assertion shape application**: cite per-chain file:line evidence for Layer 1 (UI notice), Layer 2 (on-disk YAML / postMessage / REST meta), and Layer 3 (rendered HTML data-dump readback) where applicable. The kitchen-sink IS the canonical exercise of `lessons/playwright-spec-multi-layer-assertion-shape` at scale; this section is the single most-load-bearing record for future readers.
- **Wall-clock budget compliance**: per-environment ms (e.g., `kitchen-sink-free 248 132 ms / 300 000 ms = 1.21× headroom`); whether any chain split was applied to stay under budget.
- **Predecessor closure verification**: name which Phase 6 closures were re-verified at runtime (env-var propagation through PHP-FPM; AdminPages.php filter routing; WP_DEBUG_DISPLAY false; free-site permalink_structure /%postname%/) and that all held.
- **Lessons applied**: one paragraph per prescribed lesson with file:line evidence in the spec body; plus cross-source-schema-parity (not prescribed but applied) and out-of-scope-validation (if any predecessor closure was found regressed and escalated).

### Deviations from Plan section (mandatory)

The deviation session template's `### Deviations from Plan` section captures three named decisions. Each must be recorded:

1. **Page Object Model extraction**: name the choice (extracted to `tests/e2e/shared/pages/{ConfigEditorPage,PostEditorPage,GlobalSectionPage}.ts` OR kept logic inline). Quote the rationale from the generator-result handoff verbatim. Note the Phase 6 precedent (no extraction) and whether this task departed from or aligned with it.
2. **Chain-split decisions**: if any chain was split at a natural reset point per the wall-clock heuristic, name which chain, where the split landed, and why. If no split was needed, state that explicitly.
3. **Live-preview free-build branch handling**: name the choice (skip via `test.skip(true, ...)` keyed on `process.env.WCE_BUILD_PROFILE`, OR omit-from-`tests/e2e/free/kitchen-sink.spec.ts`, OR per-test feature-flag check). Quote the rationale.

### Disposition Shifts section

For each pattern observed during e2e-7-1's authoring:

- **Reinforced**: e.g., "Multi-layer assertion shape held at scale across 11 chain runs (5 free + 6 premium); each Layer 2 caught a distinct failure mode that Layer 1 alone could not see — the lesson's pattern is now validated at scale, not just at spot-check granularity."
- **Challenged**: any pattern that had to be adapted, e.g., "Phase 6's no-POM precedent was challenged by the kitchen-sink's surface area — the chosen approach (extracted POMs / kept inline) reconciles the trade-off."
- **New**: any new pattern emerging from this work, e.g., "Per-chain afterAll cleanup (rather than per-test afterEach) is the appropriate cleanup pattern for chain-shape specs where multiple tests share a fixture."

## Step 2 — Update the Progress Index

Append a new session entry to `progress/index.yaml`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7-1
    task_title: "Author the kitchen-sink scenario across six describe.serial chains..."
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects, browser-crash-fallback-via-analysis]
```

## Step 3 — Update Task Status and Index Fields

Find the e2e-7-1 entry in `tasks/index.yaml`. Update:

1. **status**: `passed` or `failed` based on `overall_status` (or `task_status_intent` if provided).
2. **failure_count**: increment if failed; leave unchanged if passed.
3. **last_failure_reason**: brief description if failed; clear if passed.

Top-level:

4. **current_phase**: leave at 7 (Phase 7 not complete until e2e-7-review passes; the review task is what advances current_phase).
5. **next_task**: recompute. If e2e-7-1 passes and e2e-7-2 (depends on e2e-7-1) is now unblocked AND no failed tasks have failure_count < 3, `next_task` is `e2e-7-2`. If e2e-7-1 fails with failure_count < 3, `next_task` stays `e2e-7-1` (retry candidate). If e2e-7-1 fails with failure_count >= 3, surface the blocked state.

## Step 3a — Assumption Validation Log Audit

The spec at `.context/praxis/specs/automated-e2e-tests/spec.md` has an Assumption Validation Log. Walk each row as a checklist:

- **A2 (pwtrace sufficiency for fix-agent without custom heuristics)**: not directly exercised unless a kitchen-sink test failed and the run-e2e route was invoked on the trace. Most likely Pending unless e2e-7-1 had a real failure.
- **A6 (kitchen-sink runs in under five minutes per environment)**: directly exercised by this task's wall-clock measurement. If both environments under 300 000 ms, move to **Confirmed**; cite the per-environment ms. If at or over, move to **Refined** with notes on which chain dominates.
- **A7 (chain-split heuristic produces useful diagnostic granularity without losing integration confidence)**: directly exercised. If chain-split decisions were made, move to **Confirmed**; cite which chains were split. If no split was needed, move to **Confirmed** with note "all six chains stayed within budget without split".
- **A8 (scope-change-vs-regression heuristic reliable at prompt level)**: not directly exercised by e2e-7-1 unless a chain failure prompted heuristic application. Most likely Pending.
- **A10 (deliberate-regression catch within one run)**: exercised by e2e-7-2, NOT e2e-7-1. Leave as Pending.

For each row updated, perform the Edit on `spec.md`: update `Current Status`, set `Validated When` to `Phase 7 (e2e-7-1)`, set `Validation Method` to a concrete description (per-environment ms; chain count; split decisions), set `Outcome` to a one-sentence confirmation incorporating load-bearing facts.

For rows NOT updated, note the override decision in the documentation result handoff under "Assumption Log audit".

## Step 4 — Record the Deviation

The task has at least one deviation (PoM choice + live-preview branch handling are guaranteed; chain-split is conditional). Append entries to the e2e-7-1 task's `deviations` array in `tasks/index.yaml`:

```yaml
      - description: "Page Object Model: <extracted | inline> — <rationale>"
        pre_approved: false
        budget_counted: false
        notes: "Generator latitude per task plan. Phase 6 precedent was inline; this task <departed | aligned>."
      - description: "Live-preview free-build branch: <skip-via-WCE_BUILD_PROFILE | omit-from-free-spec | per-test-flag-check> — <rationale>"
        pre_approved: false
        budget_counted: false
        notes: "Generator latitude per task plan; spec.md Architecture Overview defines this as a multi-environment design split."
      # If chain-split was applied:
      - description: "Chain <N> split at <natural reset point> — <rationale>"
        pre_approved: false
        budget_counted: true | false
        notes: "Wall-clock pressure on iter <K>; split keeps chain assertions within the per-environment 5-minute budget."
```

`pre_approved: false` because they are runtime-discovered choices, not planner divergences.

`budget_counted` reasoning: the PoM and live-preview decisions are pre-authorised by the plan ("plan calls for POM split"; "Architecture Overview names two-environment topology") — `budget_counted: false`. The chain-split decision IS a runtime divergence from the plan's "no split needed unless chain blows budget" stated default — `budget_counted: true` if the split was applied unilaterally, `false` if the split followed the plan's heuristic.

**Meta-level**: edit `meta.deviation_tracking`:
- Count entries with `budget_counted: true` for this task; increment `current_count` by that count (0 if all are `budget_counted: false`).
- Append `e2e-7-1` to `tasks_with_deviations` if any entry exists (even pre_approved=false / budget_counted=false ones — the meta-level tracking captures any deviation, the budget counter is the strict count).

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

## Step 6 — Craft the Commit Message

```
[e2e-7-1]: feat - Author kitchen-sink scenario across six describe.serial chains

Implemented the long sequential-coupled scenario covering section
authoring, post-type creation, page authoring with live preview,
publish-and-render assertions, global section creation + reference,
and clipboard variants. Two spec files: tests/e2e/free/kitchen-sink.spec.ts
and tests/e2e/premium/kitchen-sink.spec.ts; two Blade templates:
tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php.
Multi-layer assertions throughout (UI + on-disk + rendered HTML data-dump).

Per-environment wall-clock under the spec's 5-minute / environment budget.
{Optional: POM extracted | logic stayed inline}; {chain-split decision if any};
{live-preview free-build branch handling decision}.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, use `feat` -> `wip` and note the failure reason in the body.

## Step 7 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Populate the `audit_summary` field as `null` (the kitchen-sink is not an audit-style deliverable; the audit-summary block is for e2e-7-2's documentation).
