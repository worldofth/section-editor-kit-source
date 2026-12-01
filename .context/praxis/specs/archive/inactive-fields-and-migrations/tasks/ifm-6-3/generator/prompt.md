# Generator — ifm-6-3: Mass-migration write strategy — save_post bypass + per-post revision + explicit index refresh + scale test

You are a generator integrating FR-13's three-step write strategy into ifm-6-1's REST apply / apply-all handlers, plus authoring a scale-test fixture (N≥100 posts) that establishes a latency baseline. The write strategy is:

1. `wp_save_post_revision($postId)` — revision precondition (rollback aid)
2. `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` — direct meta write (save_post bypass)
3. `UsageIndexer::index_post($postId)` — explicit index refresh (compensates for the bypassed save_post hook)

This task adapts `templates/generator/general.md` for PHP write-integration work. You are NOT writing TypeScript, NOT touching React, NOT modifying the Runner class. You ARE refactoring ifm-6-1's apply / apply-all handlers — replacing the `preview_only: true` envelope with the actual write strategy — and you ARE adding new PHPUnit cases that pin the write behaviour.

## Context files (read these first)

1. `generator/predecessor-output.md` — verbatim quotes of ifm-6-1's apply handler envelope shape, `UsageIndexer::index_post` signature, the bypassed `PostMeta::save` handler from the free plugin, FR-13 from spec.md, and the WordPress core API contracts for `wp_save_post_revision` and `update_post_meta`.
2. `generator/integration-sites.md` — the exact three-step sequence with code sketch, the refactor approach for the apply / apply-all handlers, the new PHPUnit test methods required (with shape examples), the scale-test fixture pattern, the MySQL TEMPORARY-table reopen avoidance, the host-vs-container path discipline, the premium-suite-default-test discipline.

Then read at runtime:

- `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration) — the actual apply / apply-all handler method names and structure as ifm-6-1 produced them. Lesson `handoff-runtime-read` (weight 5) — the briefing's expected shape is best-estimate; the runtime handoff is authoritative.
- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` — FR-13 (write strategy), Testing Strategy Layer 5 (scale test), AC-8 (mass migration end-to-end), AC-11 (indexer refreshable + last-indexed badge).
- `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md` — Phase 6, ifm-6-3 task block.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the file you are extending (refactoring apply / apply-all handlers).
- `site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php` — the `index_post` method you call.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — extending this file (or splitting into RestEndpointsWriteTest.php / RestEndpointsScaleTest.php).
- `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` — the handler being bypassed.

## Working directory

```
cd /data/projects/wp-component-editor/ && <command>
```

## Predecessor output

ifm-6-1 produced the apply / apply-all REST handlers returning a `preview_only: true` envelope. ifm-6-2 produced the admin page + React island consuming the endpoints. **Read both predecessors' generator-result handoffs** before drafting — the handler method names, the envelope shape, the constructor extension decision (ConfigLoader injection vs inline), and the value_override handling are all load-bearing for this task's refactor scope.

This task is the LAST implementation task in Phase 6. After this lands, AC-8 ("Mass migration works end-to-end") is closed.

## Deliverable

### 1. RestController.php — refactor apply / apply-all handlers

Read `RestController.php` to find `handleMigrationsApply` and `handleMigrationsApplyAll` (the method names ifm-6-1 produced). Replace the `preview_only: true` envelope construction with the three-step write strategy:

```php
// Inside the per-post branch of handleMigrationsApply / handleMigrationsApplyAll,
// after Runner::migrateAfterReconcile returns successfully:

if (!empty($runnerResult['failures'])) {
    // Per-post failure recorded; do NOT write.
    $results[] = [
        'post_id' => $postId,
        'applied' => false,
        'failures' => $runnerResult['failures'],
    ];
    continue;
}

// Step 1 — revision (best-effort)
$revisionId = wp_save_post_revision($postId);
$revisionIdForResponse = is_int($revisionId) && $revisionId > 0 ? $revisionId : null;

// Step 2 — direct meta write (bypasses save_post action chain)
$transformedData = $existingData;
$transformedData['values']     = $runnerResult['values'];
$transformedData['lostValues'] = $runnerResult['lostValues'];

$writeResult = update_post_meta(
    $postId,
    '_wce_data',
    wp_slash(wp_json_encode($transformedData))
);

if ($writeResult === false) {
    $results[] = [
        'post_id' => $postId,
        'applied' => false,
        'failures' => [
            ['reason' => 'meta-write-failed', 'rule' => null]
        ],
    ];
    continue;
}

// Step 3 — explicit index refresh (compensates for the bypassed save_post hook)
$this->indexer->index_post($postId);

$results[] = [
    'post_id'     => $postId,
    'applied'     => true,
    'revision_id' => $revisionIdForResponse,
    'failures'    => [],
];
```

For the single-post `handleMigrationsApply`, the same three-step sequence runs once (no loop). Return shape:

```json
{
  "applied": true,
  "post_id": 42,
  "revision_id": 123,
  "failures": []
}
```

For `handleMigrationsApplyAll`, the response aggregates:

```json
{
  "scope": "section:hero",
  "processed": 12,
  "failed": 0,
  "results": [
    { "post_id": 42, "applied": true, "revision_id": 123, "failures": [] }
  ]
}
```

**The apply handler's `value_override` behaviour from ifm-6-1 is preserved unchanged** — read the ifm-6-1 handoff for the exact handling. The override affects the Runner input or the post-Runner write; either way, this task adds the three-step write strategy AFTER the Runner returns.

### 2. PHPUnit test extensions — RestEndpointsTest.php

Extend the existing test class with write-path test methods:

- `test_apply_writes_to_post_meta` — Layer 2 readback via `get_post_meta('_wce_data')` decode + assertion on transformed values.
- `test_apply_creates_revision_before_write` — count `wp_posts` revisions before/after; assert delta = 1.
- `test_apply_refreshes_index_after_write` — assert `wp_wce_section_usage` rows reflect post-migration state.
- `test_apply_does_not_fire_save_post` — register a `save_post` listener with a counter; assert counter is 0 after apply.
- `test_apply_all_processes_multiple_posts` — 5 posts, apply-all, assert all migrated.
- `test_apply_all_handles_per_post_failure` — 3 posts with one malformed; assert processed=3, failed=1, others migrated.
- `test_apply_response_includes_revision_id` — assert response.revision_id is a positive integer.

Each test method:
1. Sets up at least one post with `_wce_data` containing values to migrate.
2. Sets up section config with at least one migration rule (stub ConfigLoader or use real YAML fixture per integration-sites discipline).
3. POSTs to the REST endpoint via `rest_do_request`.
4. Asserts the response shape (Layer 1) AND the post-state effect (Layer 2 — meta value, revision count, index rows).

### 3. Scale test — RestEndpointsScaleTest.php (or merged)

Create the scale test pinning the N=100 baseline:

- `test_apply_all_scale_baseline_100_posts` — seed 100 fixture posts, apply-all, capture `microtime(true)` elapsed, assert response shape (processed=100, failed=0), assert elapsed < 60s (loose baseline), log elapsed to STDERR for tracking.

Seed posts via `$this->factory->post->create([...])` + `update_post_meta` per the integration-sites pattern. Clean up in tearDown via `wp_delete_post($postId, true)`.

### 4. Optional: refactor extraction

If the three-step write strategy block becomes large (~30+ lines), extract it into a private helper method:

```php
private function applyMigrationToPost(int $postId, array $runnerResult, array $existingData): array
{
    // Returns: ['applied' => bool, 'revision_id' => ?int, 'failures' => list<array>]
}
```

Both `handleMigrationsApply` and `handleMigrationsApplyAll` then call the helper. This is optional but cleaner. Document the choice in the handoff.

## Boundaries — what you do NOT do

- DO NOT call `wp_update_post` ANYWHERE. The save_post bypass requires direct `update_post_meta`. The evaluator's `rg -F 'wp_update_post'` audit MUST return zero hits.
- DO NOT modify `Runner.php`. The transform is complete and tested.
- DO NOT modify `AdminPages.php`. UI changes are ifm-6-2's territory; this task's UI impact is the React island parsing the new `applied: true` envelope (which ifm-6-2 already coded to handle).
- DO NOT modify the free plugin. Premium-only changes.
- DO NOT modify the test bootstrap or Makefile.
- DO NOT add `getenv` gates on test methods. Premium suite runs unconditionally per `premium-suite-default-test`.
- DO NOT introduce transactional all-or-nothing semantics for apply-all. Per-post atomicity is the spec's contract. If post N succeeds and post N+1 fails, the response captures both states; post N is NOT rolled back.
- DO NOT commit. The orchestrator owns git.

## Lessons to apply

1. **`mysql-temporary-table-reopen` (prescribed, weight 2)** — the WP test harness wraps tables as TEMPORARY. ANY UNION / self-JOIN / correlated subquery against `$wpdb->posts` / `$wpdb->postmeta` / plugin tables with duplicated table references errors with `Can't reopen table`. The scale test's queries are mostly single-table SELECTs / COUNTs / wp_posts factory creates — low risk. If a multi-condition query is needed, use distinct aliases (`p1`, `p2`) or derived-table wrapping.

2. **`premium-suite-default-test` (applied, weight 2)** — new tests run unconditionally under default `make test`. No per-class env-var gates. The evaluator verifies via `--testdox`.

3. **`host-vs-container-path-discipline` (applied, weight 3)** — if the scale test loads YAML fixtures, use `__DIR__` + `realpath()`. Hardcoded `/var/www/html/...` or `/data/projects/...` paths break in either environment.

4. **`test-failures-never-out-of-scope` (universal, weight 5)** — any baseline test failures encountered during iteration are fixed in scope or escalated as a blocker. Never pass with caveats.

5. **`out-of-scope-validation` (universal, weight 5)** — same discipline at the evaluator level.

6. **`handoff-runtime-read` (universal, weight 5)** — ifm-6-1's actual apply handler structure (variable names, helper functions, response key ordering) is in `tasks/ifm-6-1/handoffs/generator-result-*.md`. Read it at runtime; do not rely solely on this briefing's quotes.

## Validation

After your changes, run:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make test
```

Capture verbatim output. Both PHPUnit suites must pass. The new test count includes the write-path methods (7+ new) and the scale baseline (1 new) — typically +8 tests delta in the premium suite.

Verify discovery via `--testdox`:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox ../wp-component-editor-pro/tests/Migrations/"
```

Expected: all Migrations test classes' methods listed (RunnerTest, RestEndpointsTest with new write-path methods, RestEndpointsScaleTest if separated).

## Output

### 1. Handoff: `handoffs/generator-result.md`

Use `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Summary**: one paragraph on the three-step write integration + scale test.
- **Files Changed**: complete list.
- **Implementation Details**: refactor approach (preview_only → write strategy), helper extraction decision, error handling (revision soft-fail, meta-write-failed sentinel, per-post atomicity), scale-test fixture setup, latency baseline captured.
- **Validation Results**: verbatim `make test` output, `--testdox` discovery, scale-test latency.
- **Deviations**: enumerate explicitly. Each with description (quoted, not paraphrased), pre_approved, budget_counted, rationale.
- **`file:line` citations** for every modification.

### 2. Process reflection: `handoffs/process-reflection-generator.md`

Per `.context/praxis/templates/handoff/process-reflection.md`.

## Final scope-boundary audit (run before submitting)

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'index_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
```

First two MUST return zero hits. Last three MUST return at least one hit each — they ARE the FR-13 write strategy.
