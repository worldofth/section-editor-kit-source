# Documentation — ifm-6-1: REST endpoints — preview / apply / apply-all with auth and PHPUnit coverage

You are the documentation step in a standard task pipeline. This adapts `templates/documentation/deviation.md` — the deviation variant is chosen because REST endpoint authoring against an existing namespace routinely surfaces discoveries (ConfigLoader accessor edges, get_posts content-type edges, constructor injection vs theme-dir resolution choices, auth-test setUp friction).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-6-1`
- `task_title`: "REST endpoints — preview / apply / apply-all with auth and PHPUnit coverage"
- `task_complexity`: 4hr
- `generator_handoff`: path to the latest generator-result handoff
- `evaluator_handoff`: path to the latest evaluator-result handoff
- `verdict`: the evaluator's verdict (`pass` / `iterate` / `fail`)
- `last_session`: current last session number from the progress index

## Step 1 — Read prior handoffs

Read the generator-result handoff and the evaluator-result handoff. Capture:

- **From the generator handoff**: which routes were registered, the handler logic per route, the constructor extension decision (ConfigLoader injected vs instantiated inside handlers), the value_override handling strategy in `handleMigrationsApply`, file paths created/modified, deviations narrative (quoted verbatim — load-bearing), lessons-applied narrative.
- **From the evaluator handoff**: `php-test` result (both suite counts), `npm run build` result, `--testdox` discovery confirmation for `RestEndpointsTest`, the scope-boundary audit (no write functions in the apply/apply-all diff), the free/premium boundary audit, the handle-pattern audit, the auth-callback audit, qualitative findings if any.

Do not paraphrase the generator's Deviations section — quote it verbatim into the progress session. The deviation narrative is the input for ifm-6-review's appendix on REST endpoint contracts and the task design assessment.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as a structural starting point. Populate:

- **Summary**: One or two sentences. Example: "Added four REST endpoints to the wce/v1 namespace (`/migrations/preview` for section + content-type scopes, `/migrations/apply`, `/migrations/apply-all`) with manage_options auth gating. Added 12+ PHPUnit cases in RestEndpointsTest covering happy-path + auth-rejection + scope discriminators. Apply handlers are preview-only — write integration deferred to ifm-6-3 per scope boundary."

- **What was implemented**: The four routes with their auth callbacks, args validation, handler responsibilities. The constructor decision (`ConfigLoader` injection vs inline). The `RestEndpointsTest` test class with its setUp pattern and test-method enumeration.

- **Files changed**: Group as new vs modified.
  - New: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  - Modified: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (route registrations + four handler methods + optional constructor extension)
  - Modified (if constructor extended): the premium Bootstrap call site that instantiates `RestController`
  - If `composer.lock` regenerated, note as benign

- **Validation**: `php-test` result (both suite counts; new `RestEndpointsTest` discovery confirmed via `--testdox`); `build` result (npm run build passed). `type-check`, `lint`, `test` (Vitest), `browser` are `not-applicable` for this task.

- **Deviations**: Quote every deviation from the generator's handoff verbatim. Use the deviation template's structure:

  ```
  ### Deviation N

  Description: <verbatim quote from generator-result>

  Pre-approved at task-creation time: yes / no.

  Budget counted: yes / no. <Rationale.>

  Why this deviation matters for ifm-6-review and downstream:
  <one short paragraph explaining the cross-task implication — e.g., "constructor extension
  with ConfigLoader is the cleaner shape but required touching the premium Bootstrap. Flagged
  for ifm-6-review's Appendix on REST endpoint contracts as an architectural decision worth
  endorsing or revisiting; impacts ifm-6-2's RestController constructor signature awareness.">
  ```

  If the generator reports zero deviations, write: "No deviations from the task plan. The four routes registered cleanly into the existing `wce/v1` namespace; auth gates uniformly use `manage_options`; the apply/apply-all handlers return `preview_only: true` envelopes pending ifm-6-3's write integration."

- **Lessons applied**: Narratives for each lesson:

  1. **`wp-cross-plugin-hook-contract` (prescribed, weight 3)** — Free→premium import direction was honoured: `RestController.php` adds `use WCE\ConfigLoader` (and continues to use `WCE\Migrations\Path` transitively via `Runner`). No `WCEPro\…` symbols appear in any free-plugin file. The evaluator's `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` audit returned zero hits, confirming the boundary.

  2. **`premium-suite-default-test` (prescribed, weight 2)** — The new `RestEndpointsTest` class lives in the premium suite and runs unconditionally under default `make test`. No per-class env-var gates were introduced. `--testdox` confirmed N test methods discovered.

  3. **`host-vs-container-path-discipline` (prescribed, weight 3)** — Any fixture file the test loads resolves via `__DIR__` + `realpath()`. No hardcoded `/var/www/html/` paths in `RestEndpointsTest.php`.

  4. **`test-failures-never-out-of-scope` (universal, weight 5)** — Any baseline test failures encountered during iteration were fixed in scope or escalated; never passed with caveats. If the iteration count > 1, note which iteration cleared which finding.

- **Cross-task continuity**: One paragraph stating that ifm-6-2 (admin page + React island) consumes these endpoints — the React island will fetch `GET /wce/v1/migrations/preview` on mount and POST to `/apply` / `/apply-all` on user action. ifm-6-3 (write strategy) will replace the `preview_only: true` envelope in the apply handlers with the actual `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post()` integration. The ifm-6-review will audit:
  - REST endpoint contract (Appendix B): routes, auth, args, response shapes
  - Write-path scope strict-separation (Appendix A): no write functions in this task's diff
  - Free/premium boundary audit (Appendix E)
  - `premium-suite-default-test` discipline

  This paragraph is the cross-task signal for ifm-6-review's reviewer to find the audit anchors.

Write as clear flowing prose. Use markdown for code references, the validation-status table, and the deviation entries where genuinely clearer.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a `sessions` entry:
   - `id`: the new session number (zero-padded)
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-6-1`
   - `phase`: 6
   - `date`: today's date in `YYYY-MM-DD` form (today is 2026-05-15 per system info; use today's actual date at execution)
   - `type`: `implementation`
   - `verdict`: pass / iterate / fail
   - `iterations`: read the handoffs index to count
   - `lessons_applied`: `[wp-cross-plugin-hook-contract, premium-suite-default-test, host-vs-container-path-discipline]`

Match the entry shape of recent sessions — read the most recent 2-3 entries before editing.

## Step 4 — Update the task index

Read `{spec_path}/tasks/index.yaml`. Edit the `ifm-6-1` entry to set:

- `status: passed` (if verdict is `pass`)
- `status: failed` (if verdict is `fail`)
- `failure_count`: read the iteration counts from handoffs
- `last_failure_reason`: empty if pass; brief reason if fail
- `deviations`: a list of deviation entries quoted from the generator-result handoff. Each entry: `{description, pre_approved, budget_counted, [notes | rationale]}`. Mirror the shape of existing deviation entries (look at ifm-3-2 or ifm-5-2 in the index for reference).

Also update the top-level fields:

- `current_phase`: stay at 6
- `next_task`: `ifm-6-2` (the next task in Phase 6's pipeline)

If deviations were captured, increment `meta.deviation_tracking.current_count` and add `ifm-6-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

## Step 5 — Evaluate diagrams

Read the architectural diagrams under `.context/praxis/diagrams/architecture/`:

- `overall-architecture.md` — the REST endpoints are part of the premium plugin's API surface. If the diagram has a "REST endpoints" or "wce/v1 namespace" node, consider adding the four new `/migrations/*` routes. If the diagram doesn't currently enumerate routes, deferring to ifm-6-2 (when the admin page wires them up end-to-end) may be cleaner. Flag the decision.

- `crud-operations.md` — the write path is ifm-6-3's territory. This task does NOT write; the diagram should NOT be updated to show migration writes yet. Defer to ifm-6-3.

- `reconciliation-flow.md` — unrelated to REST endpoints. No update needed.

Flag in the documentation-result: which diagram updates (if any) were applied, and which were deferred and to which downstream task.

## Step 6 — Craft commit message

Compose a commit message:

```
[ifm-6-1]: feat - Add /wce/v1/migrations/* REST endpoints (preview/apply/apply-all)

Registered four new routes in the wce/v1 namespace gated on manage_options:
GET /migrations/preview (section + content-type scopes), POST /migrations/apply,
POST /migrations/apply-all. Handlers invoke WCEPro\Migrations\Runner for transform
computation; write integration deferred to ifm-6-3 per scope boundary (apply
handlers return preview_only envelopes today). RestEndpointsTest pins
happy-path + auth-rejection coverage with N test methods.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Hand this to the orchestrator. Do NOT run `git add` or `git commit` yourself.

## Step 7 — Write process reflection

Write to `handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction (Edit calls that failed, Read calls returning empty, Bash command retries, index-file YAML edits that introduced syntax errors). Do not narrate what you wrote.

## Step 8 — Report

Return a structured summary following `templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status set (`passed`/`failed`)
- Index updates applied (progress index + tasks index, with deviation entries quoted)
- Diagrams evaluated (which updated, which deferred, rationale)
- Commit message proposed
- Any anomalies surfaced during documentation

## Boundaries

- Do not modify source code or fixture files. The generator and review-fix are the only writers of source code.
- Do not re-run tests or validation. The evaluator is the only test runner.
- Do not run git commands that modify state.
- Do not interpret the evaluator's verdict — pass through.

## Deviation template variant choice rationale

This task uses `documentation/deviation.md` not `documentation/standard.md` because REST endpoint authoring against an existing namespace routinely surfaces discoveries:

- **ConfigLoader accessor extension**: if `getSection` / `getConfigForPostType` did not expose `migrations` in the shape the handler expected, a small accessor adjustment may have been required. Document as a deviation if it happened.

- **Constructor injection vs theme-dir resolution**: the constructor extension with `?\WCE\ConfigLoader` is the preferred shape, but the alternative (instantiating ConfigLoader inside each handler) is documented in the integration-sites file. Document which was chosen and why.

- **Apply / apply-all preview_only envelope**: the apply handlers' `preview_only: true` framing is the scope-boundary mechanism. If the generator chose a different framing (e.g., scaffolding the write functions with TODO comments to be replaced in ifm-6-3, or splitting the apply handler into a "compute" private method that ifm-6-3 will wire), document the choice and the reasoning. ifm-6-3's handover depends on this decision being visible.

- **Test fixture setUp friction**: the auth-rejection tests require a deterministic WP user-role setup. If the existing `RestControllerTest::setUp` pattern didn't transfer cleanly to `RestEndpointsTest`, document the adaptation.

- **`--testdox` test-name legibility**: if any test method name landed as generic ("with data set #0") rather than meaningful, that's a Medium finding from the evaluator and should be reflected as a deviation if not fixed in iteration.

If the generator reports zero deviations and the evaluator pass is clean, the deviation template gracefully degrades to "No deviations" + the cross-task continuity paragraph; the structural overhead is minimal.
