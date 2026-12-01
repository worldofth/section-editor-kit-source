# Generator Result — ifm-6-3: Mass-migration write strategy

## What was implemented

The three-step FR-13 write strategy (revision → meta write → index refresh) was integrated into the two apply handlers in `RestController.php`, replacing the `preview_only: true` dry-run envelope introduced by ifm-6-1. A private helper `applyMigrationToPost` was extracted so the write logic is DRY across both handlers. Seven new write-path PHPUnit test methods were added to `RestEndpointsTest.php` pinning the write behaviour at Layer 1 (response shape) and Layer 2 (post meta state, revision count, usage index rows, save_post bypass). A new `RestEndpointsScaleTest.php` was created with the N=100 post scale baseline test. All test suites pass: 404 tests (free), 203 tests (premium). The scale test captured 0.08–0.13s for 100 posts (well under the 60s loose threshold). AC-8 ("Mass migration works end-to-end") is closed.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Refactored `handleMigrationsApply` (lines 1521–1594) and `handleMigrationsApplyAll` (lines 1610–1675) to replace the `preview_only: true` envelope with calls to the new `applyMigrationToPost` helper. Added private helper `applyMigrationToPost` (lines 1703–1755) implementing the three-step FR-13 write strategy. Updated docblocks on both handlers to reflect the actual write behaviour. Response shape changed from `{ preview_only: true, transformed: {...} }` to `{ applied: bool, post_id: int, revision_id: int|null, failures: [] }` (apply) and `{ scope, processed, failed, results: [...] }` without `preview_only` (apply-all).

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Updated `test_apply_happy_path` and `test_apply_all_happy_path` to match the new response shape (removed `preview_only` and `transformed` assertions, added Layer 2 meta-readback assertions that the write DID happen). Added seven new write-path test methods (lines 640–929): `test_apply_writes_to_post_meta`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`, `test_apply_does_not_fire_save_post`, `test_apply_response_includes_revision_id`, `test_apply_all_processes_multiple_posts`, `test_apply_all_handles_per_post_failure`.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` — New test class (255 lines). One test method `test_apply_all_scale_baseline_100_posts`: seeds 100 published page posts via `self::factory()->post->create`, applies the full content-type migration, asserts processed=100, failed=0, elapsed<60s, and spot-checks 5 posts for Layer 2 meta state. Latency logged to STDERR via `fwrite(STDERR, ...)`.

## Implementation Details

### Refactor approach: preview_only → write strategy

`handleMigrationsApply` and `handleMigrationsApplyAll` previously returned a `preview_only: true` envelope after running the Runner. The refactor replaces the post-Runner branch in both handlers with a single call to `applyMigrationToPost($postId, $result, $data)`. The bulk of each handler — auth gate, scope parsing, config loading, `_wce_data` reading, wrapper-shape detection, `value_override` injection, Runner invocation — is unchanged.

### Helper extraction decision

The three-step write block is ~50 lines (failure check + revision + meta write + index refresh + return), exceeding the prompt's ~30-line threshold for extraction. `applyMigrationToPost` was extracted as a private helper. Both `handleMigrationsApply` (single post) and `handleMigrationsApplyAll` (per-post loop) call it identically. This keeps the write logic auditable in one place: the forbidden-pattern audit `rg -F 'wp_update_post'` runs against the single helper site.

### Error handling

- **Runner failures**: if `$runnerResult['failures']` is non-empty, the helper returns `applied: false` without touching the meta. The original data is preserved.
- **`wp_save_post_revision` WP_Error**: soft-warn via `error_log`, continue with the write. Revision is best-effort.
- **`update_post_meta` false**: treated as a per-post failure with the sentinel reason `'meta-write-failed'`. Returns `applied: false`.
- **`index_post` failure**: no explicit error handling — `index_post` is declared `void` and any internal failure results in a stale index recoverable by the existing rebuild endpoint.

### Per-post atomicity

No transactional all-or-nothing semantics. If post N succeeds and post N+1 fails, post N is not rolled back. This matches FR-13's spec framing. Documented in the `handleMigrationsApplyAll` docblock.

### `value_override` handling preserved

`handleMigrationsApply`'s `value_override` path (injecting the override into `$values` before calling Runner) is unchanged. The write strategy runs after the Runner returns, regardless of whether an override was applied.

### Scale test fixture setup

100 posts are seeded in `setUp()` via `self::factory()->post->create(['post_type' => 'page', 'post_status' => 'publish'])` followed by `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($wceData)))`. Posts are deleted in `tearDown()` via `wp_delete_post($postId, true)`. The stub ConfigLoader uses the same anonymous-class pattern from `RestEndpointsTest.php` — no YAML fixture files, no host-path dependency (lesson: `host-vs-container-path-discipline`).

### save_post bypass nuance discovered

`wp_save_post_revision` internally calls `wp_insert_post` which fires `save_post` — but for the *revision* post ID, not the original. The initial `test_apply_does_not_fire_save_post` asserted count=0 and failed with count=2 (two revisions: one for the post itself during factory creation, one for the migration step). The test was corrected to track which post IDs `save_post` fires for and assert that the original `$postId` is NOT in the list. This is the accurate FR-13 bypass semantics: direct `update_post_meta` does not fire `save_post` for the target post.

## Validation Results

### `make test` (verbatim summary)

```
Free suite:    OK (404 tests, 1313 assertions)   Time: 00:02.066
Premium suite: OK (203 tests, 1016 assertions)   Time: 00:01.633
```

### `--testdox` discovery

```
Rest Endpoints Scale (WCEPro\Tests\Migrations\RestEndpointsScale)
 ✔ Apply all scale baseline 100 posts

Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Preview section happy path
 ✔ Preview section rejects unauthenticated
 ✔ Preview section rejects editor role
 ✔ Preview content type happy path
 ✔ Preview rejects both scope args
 ✔ Preview rejects neither scope arg
 ✔ Apply happy path
 ✔ Apply rejects unauthenticated
 ✔ Apply rejects editor role
 ✔ Apply all happy path
 ✔ Apply all rejects unauthenticated
 ✔ Apply all rejects editor role
 ✔ Preview delete rule omits path to
 ✔ Apply writes to post meta
 ✔ Apply creates revision before write
 ✔ Apply refreshes index after write
 ✔ Apply does not fire save post
 ✔ Apply response includes revision id
 ✔ Apply all processes multiple posts
 ✔ Apply all handles per post failure

Runner (WCEPro\Tests\Migrations\Runner)
 ✔ ... (16 fixture-driven parity cases)

OK (37 tests, 404 assertions)   Time: 00:00.622
```

### Scale test latency

```
[scale-baseline] apply-all 100 posts: 0.08s   (run 1)
[scale-baseline] apply-all 100 posts: 0.13s   (run 2)
```

Threshold: 60s. Observed: ~0.1s. Well within threshold; test establishes a performance baseline for future regression detection.

### Forbidden patterns audit

```
rg -F 'wp_update_post'    RestController.php  → CLEAN (zero hits)
rg -F 'use WCEPro'        wp-component-editor/ → CLEAN (zero hits)
rg -F 'wp_save_post_revision' RestController.php → FOUND (4 hits — docblocks + actual call at line 1715)
rg -F 'update_post_meta'  RestController.php  → FOUND (3 hits — docblock + actual call at line 1732)
rg -F 'index_post'        RestController.php  → FOUND (7 hits — docblocks + actual call at line 1748)
```

All five audits conform to spec: first two zero-hit, last three at-least-one-hit.

## Deviations

**1. `test_apply_does_not_fire_save_post` — assertion corrected from count=0 to post-ID exclusion**

- **Description**: The integration-sites.md integration-sites example shows asserting `$saveCount === 0`. The actual implementation fires `save_post` once (for the revision post created by `wp_save_post_revision`), not for the original post. The test was authored to assert `count=0`, failed with count=2 on first run, and was corrected to track which post IDs `save_post` fires for and assert the original post ID is NOT in the list.
- **Rationale**: The integration-sites sketch is conceptually correct (the migration does not fire `save_post` for the target post) but technically imprecise — it doesn't account for `wp_save_post_revision`'s internal revision-creation path firing `save_post` for the revision. The corrected assertion tests the actual FR-13 bypass contract: the source post is not touched by `save_post`.
- **pre_approved**: false (discovered at runtime during iter-1 test run)
- **budget_counted**: false (single-test correction, no scope expansion)

## Coordination notes

**AC-8 closure**: This task closes AC-8 ("Mass migration works end-to-end"). The apply and apply-all endpoints now persist writes to post meta. The React island in ifm-6-2 was already coded to parse `applied: true` responses and show "applied" status. No ifm-6-2 changes are required.

**ifm-6-2 `preview_only` banner**: ifm-6-2's `MassMigrationPage.tsx` shows a "Write integration pending — preview only" banner when `response.preview_only === true`. With ifm-6-3 landed, apply responses no longer include `preview_only`, so the banner will not render. The `applied: true` path was already coded in `ApplyResponse` (see ifm-6-2 generator-result-1.md lines 56–58: `ApplyResponse` has `preview_only?: true` and `applied?: true` as optional). No React changes required.

## Lessons applied

**`handoff-runtime-read` (weight 5)**: Both ifm-6-1 and ifm-6-2 generator-result handoffs were read at runtime before drafting. The critical load-bearing facts from the runtime reads: (1) the actual handler method names (`handleMigrationsApply`, `handleMigrationsApplyAll`) and their exact code structure; (2) the `value_override` strategy (inject into source `values` before Runner, not post-Runner); (3) the constructor injection of `$this->indexer` confirmed via the ifm-6-1 handoff noting the constructor was extended; (4) the `setUp()` `remove_all_actions('rest_api_init')` + `$GLOBALS['wp_rest_server'] = null` test pattern (required for the new scale test's setUp too).

**`mysql-temporary-table-reopen` (weight 2)**: All queries in the write-path tests and the scale test are single-table: `SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = 'revision' AND post_parent = %d` and `SELECT COUNT(*) FROM {$this->usageTable} WHERE post_id = %d`. No UNION / self-JOIN used. The trap was not triggered.

**`premium-suite-default-test` (weight 2)**: `RestEndpointsScaleTest` has no env-var gate. It runs unconditionally under `make test`. Confirmed via `--testdox` showing the scale method listed alongside all other Migrations methods.

**`host-vs-container-path-discipline` (weight 3)**: The scale test's stub ConfigLoader uses the same anonymous-class pattern from RestEndpointsTest — `/tmp` as the theme dir, no YAML files read, no host paths. No `realpath()` call crosses the Docker boundary.

**`test-failures-never-out-of-scope` (weight 5)**: The initial `save_post` count=0 assertion failed with count=2. The failure was diagnosed and fixed in scope (test semantics corrected to the accurate bypass contract) rather than passing with a caveat or weakening the assertion to `assertGreaterThan(0, ...)`.

**`out-of-scope-validation` (weight 5)**: `wp_update_post` is absent from RestController.php (confirmed by zero-hit audit). No free-plugin file was modified. No Runner.php or AdminPages.php changes made. No TypeScript or React changes.

**`agent-git-discipline` (weight 3)**: No `git commit` was run. Orchestrator owns git operations.
