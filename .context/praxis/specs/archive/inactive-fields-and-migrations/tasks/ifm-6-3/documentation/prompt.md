# Documentation — ifm-6-3: Mass-migration write strategy — save_post bypass + per-post revision + explicit index refresh + scale test

You are the documentation step. This adapts `templates/documentation/deviation.md` — the deviation variant is chosen because write-strategy integration historically surfaces 1-3 deviations (revision return-value semantics, wp_slash double-slashing edges, scale-test fixture friction, per-post atomicity vs transactional rollback decisions, helper-extraction refactor choices).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-6-3`
- `task_title`: "Mass-migration write strategy — save_post bypass + per-post revision + explicit index refresh + scale test"
- `task_complexity`: 2hr
- `generator_handoff`, `evaluator_handoff`, `verdict`, `last_session` — from orchestrator

## Step 1 — Read prior handoffs

Read the generator-result and evaluator-result handoffs:

- **Generator**: the refactor approach (preview_only → three-step write), helper-extraction decision (extract `applyMigrationToPost` private method vs inline), response shape changes (apply: `{ applied, post_id, revision_id, failures }`; apply-all: `{ scope, processed, failed, results }`), the scale-test fixture setup, latency baseline captured (the measured elapsed time for 100 posts), file paths, deviations narrative (quoted verbatim — load-bearing).
- **Evaluator**: `php-test` result (both suites), `--testdox` discovery confirmation (new write-path methods listed by name), the FR-13 three-step sequence audit, the wp_update_post forbidden audit, the save_post bypass test verification, the MySQL TEMPORARY-table audit, the host-vs-container path audit.

Do not paraphrase the generator's Deviations section.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md`.

Use `templates/session.md` as starting point. Populate:

- **Summary**: One or two sentences. Example: "Implemented FR-13's three-step write strategy in /wce/v1/migrations/apply and /apply-all handlers: wp_save_post_revision → update_post_meta(wp_slash + wp_json_encode) → UsageIndexer::index_post. Per-post atomicity preserved; no transactional rollback. 7 new write-path PHPUnit cases pin the strategy + save_post bypass; scale-test baseline captures 100-post elapsed time as X.XX seconds. AC-8 closed."

- **What was implemented**: The handler refactor (preview_only → three-step), the helper extraction choice, the response shape changes, the new test methods enumerated by name, the scale-test fixture creation pattern (factory->post->create + update_post_meta), the latency capture mechanism (microtime).

- **Files changed**: Group as new vs modified.
  - Modified: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  - New: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` (or merged into RestEndpointsTest)

- **Validation**: `php-test` result (both suite counts, delta vs ifm-6-2's count; scale-test latency captured in output). Other validations `not-applicable`.

- **Deviations**: Quote each verbatim:

  ```
  ### Deviation N

  Description: <verbatim quote>

  Pre-approved at task-creation time: yes / no.

  Budget counted: yes / no. <Rationale.>

  Why this matters for ifm-6-review and downstream:
  <one paragraph on the cross-task implication>
  ```

  If zero deviations: "No deviations. The three-step write strategy was implemented as the integration-sites file prescribed; the helper extraction defaulted to the simpler inline approach; the scale-test fixture seeded 100 posts cleanly via the WP test factory."

- **Lessons applied**:

  1. **`mysql-temporary-table-reopen` (prescribed, weight 2)** — the scale test's queries are single-table SELECTs/COUNTs (counting revisions, counting usage rows). No UNION / self-JOIN. The lesson's trap was avoided structurally.

  2. **`premium-suite-default-test` (applied, weight 2)** — new write-path tests and the scale test run unconditionally under `make test`. Evaluator confirmed via `--testdox`.

  3. **`host-vs-container-path-discipline` (applied, weight 3)** — if YAML fixtures loaded, `__DIR__` + `realpath()` resolution used.

  4. **`test-failures-never-out-of-scope` (universal, weight 5)** — any baseline failures fixed in scope or escalated.

  5. **`handoff-runtime-read` (universal, weight 5)** — ifm-6-1's actual apply handler shape was read from the generator-result handoff before drafting the refactor.

- **Cross-task continuity**: One paragraph. ifm-6-3 closes AC-8 (mass migration end-to-end) and AC-11 (indexer refreshable). Phase 6 is implementation-complete; ifm-6-review will audit:
  - FR-13 three-step sequence presence + ordering (Appendix A — Mass migration write-path audit)
  - REST endpoint contracts updated correctly (Appendix B — REST endpoint contract audit)
  - Scale-test baseline captured (Appendix C)
  - A2 assumption shift (Pending → Confirmed): "Bypassing save_post + wp_save_post_revision is correct mass-migration write strategy" — Phase 6's scale test is the validation point.
  - Free/premium boundary preserved (Appendix E)
  - `premium-suite-default-test` discipline confirmed via `--testdox`

  Phase 7 (per-change interactive surface) consumes the now-write-integrated apply endpoint. ifm-7-1 will add per-row Apply / Delete Value / Manually Edit actions on the React island; the write strategy is already in place — Phase 7 only changes the React UI plus extends the response handling for the manually-edit shape.

## Step 3 — Update the progress index

Edit `{spec_path}/progress/index.yaml`:

1. Increment `total_sessions`.
2. Update `last_session`.
3. Append sessions entry:
   - `id`: zero-padded new number
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-6-3`
   - `phase`: 6
   - `date`: actual date
   - `type`: `implementation`
   - `verdict`: pass / iterate / fail
   - `iterations`: from handoffs index
   - `lessons_applied`: `[mysql-temporary-table-reopen, premium-suite-default-test, host-vs-container-path-discipline]`

## Step 4 — Update the task index

Edit `{spec_path}/tasks/index.yaml` ifm-6-3 entry:

- `status: passed` (if pass)
- `failure_count`: from handoffs
- `last_failure_reason`: empty if pass
- `deviations`: list quoted from generator-result

Top-level:
- `current_phase`: stay at 6
- `next_task`: `ifm-6-review`

Increment deviation_tracking if applicable.

## Step 5 — Evaluate diagrams

- **`crud-operations.md`** — Phase 6's mass-migration write path is now a distinct write path bypassing save_post. The plan called for adding a "Mass migration write path" node group to this diagram. Read the current diagram and assess whether to update. If the diagram has a "Write paths" section, add the new node showing the three-step sequence (wp_save_post_revision → update_post_meta direct → UsageIndexer::index_post). If the diagram is too high-level for this detail, defer to ifm-6-review (which gets opus context and can decide if the diagram needs the addition).

- **`overall-architecture.md`** — the mass migration admin (now end-to-end functional) may warrant a node update. Likely already covered by ifm-6-2's diagram evaluation; defer or note if a follow-up is needed.

- **`reconciliation-flow.md`** — unaffected (no per-page reconciliation changes in this task).

Flag in documentation-result which diagrams updated / deferred.

## Step 6 — Craft commit message

```
[ifm-6-3]: feat - Add FR-13 write strategy + scale test (AC-8 closed)

Refactored /wce/v1/migrations/apply and /apply-all handlers to invoke FR-13's
three-step write strategy: wp_save_post_revision (rollback aid) → update_post_meta
(direct, bypasses save_post action chain) → UsageIndexer::index_post (compensates
for the bypassed save_post hook). No wp_update_post call — the bypass is direct
meta write. Per-post atomicity preserved; no transactional all-or-nothing rollback.

7 new PHPUnit cases pin the strategy: meta write, revision precondition, index
refresh, save_post bypass verification, multi-post apply-all happy path, per-post
failure handling, response shape. Scale-test baseline at N=100 captures
end-to-end elapsed time as X.XX seconds (loose threshold 60s).

AC-8 closed: mass migration works end-to-end.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Step 7 — Process reflection

Write to `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`.

## Step 8 — Report

Return per `templates/handoff/documentation-result.md`.

## Boundaries

- Do not modify source code.
- Do not re-run tests.
- Do not commit.
- Do not interpret evaluator verdict.

## Deviation template variant choice rationale

Write-strategy integration surfaces deviation candidates routinely:

- **Revision return-value semantics**: `wp_save_post_revision` returns int|WP_Error|null|0. If the generator chose strict error handling (treating any non-int as fatal), document the deviation. The integration-sites prescribed soft handling (revision is best-effort).

- **wp_slash + wp_json_encode pairing edges**: if the input data contained already-slashed strings, double-slashing may have surfaced as a test failure. Document any compensating logic.

- **Helper extraction decision**: extracting `applyMigrationToPost` private helper (cleaner) vs inline three-step in both handlers (simpler). Either is acceptable; the generator's choice is documented.

- **Scale-test fixture creation performance**: 100 posts via factory->post->create may take longer than expected in some test harness configurations. If the generator chose `$wpdb->insert` direct for speed, document the trade-off.

- **value_override + write strategy interaction**: if ifm-6-1's value_override was applied at the destination after Runner, this task's write strategy must commit that override correctly. If the generator surfaced edge cases in this composition, document them.

- **save_post bypass test mechanism**: registering a save_post listener with a counter is the canonical pattern, but if the test harness already has save_post listeners from other plugins, the counter may reflect those. Document the cleanup approach.

If zero deviations: the template degrades gracefully.
