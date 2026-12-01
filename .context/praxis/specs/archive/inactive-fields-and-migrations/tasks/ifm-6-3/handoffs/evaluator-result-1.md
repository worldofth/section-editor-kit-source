# Evaluator Result: ifm-6-3

## Mechanical Results

```yaml
status:
  type-check: not-applicable
  lint: not-applicable
  test: not-applicable (Vitest)
  build: not-applicable
  browser: not-applicable
  php-test: passed
  overall: passed
```

### Docker preflight

```
$ make up
cd docker/premium-site && docker compose up -d
 Container wce_premium_php_cli Running
 Container wce_premium_php_fpm Running
 Container wce_premium_mysql Running
 Container wce_premium_nginx Running

$ make isAccessible
OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

### `make test` output (verbatim)

```
[make test] Running free-plugin suite...
[...PHP Notices — wp_is_block_theme before theme dir registered — pre-existing, not ifm-6-3...]
PHPUnit 9.6.34 by Sebastian Bergmann and contributors.

[...Deprecated strpos/str_replace notices — pre-existing...]
.
[...continued dots...]
                                                             404 / 404 (100%)

Time: 00:01.810, Memory: 42.00 MB

OK (404 tests, 1313 assertions)

[make test] Running premium-plugin suite...
[...PHP Notices — pre-existing...]
PHPUnit 9.6.34 by Sebastian Bergmann and contributors.

[...Deprecated notices — pre-existing...]
.
[...continued dots...]
[scale-baseline] apply-all 100 posts: 0.08s
............................................................... 126 / 203 ( 62%)
............................................................... 189 / 203 ( 93%)
..............                                                  203 / 203 (100%)

Time: 00:01.148, Memory: 60.00 MB

OK (203 tests, 1016 assertions)
```

Both suites pass. Free: 404 tests, 1313 assertions. Premium: 203 tests, 1016 assertions. No failures.

### `--testdox` named-test verification

```
$ docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox ../wp-component-editor-pro/tests/Migrations/"

[scale-baseline] apply-all 100 posts: 0.12s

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
 ✔ Fixture case parity with data set "case 1 — move from lostValues to a primitive field in values"
 ✔ Fixture case parity with data set "case 2 — move from values to another field in values"
 ✔ Fixture case parity with data set "case 3 — delete from lostValues"
 ✔ Fixture case parity with data set "case 4 — delete from values"
 ✔ Fixture case parity with data set "case 5 — source missing from both values and lostValues → no-op, no failure"
 ✔ Fixture case parity with data set "case 6 — target-missing failure when destination is not in fieldConfigs"
 ✔ Fixture case parity with data set "case 7a — target-is-array failure when destination is a repeater field"
 ✔ Fixture case parity with data set "case 7b — target-is-array failure when destination is a sections field"
 ✔ Fixture case parity with data set "case 7c — target-is-array failure when destination is a children field"
 ✔ Fixture case parity with data set "case 7d — target-is-array failure for path through a repeater (repeater.subfield)"
 ✔ Fixture case parity with data set "case 8 — multi-rule chain a→b then b→c"
 ✔ Fixture case parity with data set "case 9 — mixed: first rule succeeds, second rule fails for target-missing"
 ✔ Fixture case parity with data set "case 10 — empty migrations array returns inputs structurally unchanged"
 ✔ Fixture case parity with data set "case 11 — dotted-path traversal into a tabs branch succeeds when destination resolves"
 ✔ Fixture case parity with data set "case 11b — dotted-path source traversal from nested lostValues tabs structure"
 ✔ Fixture case parity with data set "case 12 — same key present in both lostValues and values; lostValues wins (source lookup order)"

Time: 00:00.642, Memory: 10.00 MB

OK (37 tests, 404 assertions)
```

All seven expected write-path methods are present: `test_apply_writes_to_post_meta`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`, `test_apply_does_not_fire_save_post`, `test_apply_response_includes_revision_id`, `test_apply_all_processes_multiple_posts`, `test_apply_all_handles_per_post_failure`. All four structural categories (write, revision, index refresh, save_post bypass) are covered. Scale test listed as `test_apply_all_scale_baseline_100_posts`.

---

## Phase 2: Qualitative Review

### FR-13 three-step sequence audit

```
$ rg -F 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
     *   1. wp_save_post_revision($postId)  — revision precondition (best-effort)
     *   1. wp_save_post_revision($postId)           — revision precondition (best-effort)
        $revisionResult = wp_save_post_revision($postId);
            error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: ...', ...));

$ rg -F 'update_post_meta' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
     *   2. update_post_meta(…, '_wce_data', …) — direct meta write (save_post bypass)
     *   2. update_post_meta(…, '_wce_data', …)      — direct meta write (save_post bypass)
        $writeResult = update_post_meta(

$ rg -F 'index_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
     * calls UsageIndexer::index_post() per post, and returns progress data
            $this->indexer->index_post((int) $post_id);
     *   3. $this->indexer->index_post($postId) — explicit index refresh
     *   3. $this->indexer->index_post($postId)      — explicit index refresh
     * Step 3 MUST come after step 2: UsageIndexer::index_post reads _wce_data fresh
        // MUST come after step 2: index_post reads _wce_data fresh from post meta.
        $this->indexer->index_post($postId);
```

All three functions return at least one hit each. No Critical finding.

**Sequence ordering verified in `applyMigrationToPost` helper** (lines 1714–1748 in RestController.php):

- Line 1714: `// Step 1 — revision precondition (best-effort; revision failure does NOT block the write).`
- Line 1715: `$revisionResult = wp_save_post_revision($postId);`
- Line 1724: `// Step 2 — direct meta write (bypasses save_post action chain).`
- Line 1730: `$writeResult = update_post_meta(`
- Line 1746: `// Step 3 — explicit index refresh (compensates for the bypassed save_post hook).`
- Line 1748: `$this->indexer->index_post($postId);`

Ordering is revision (1) → meta write (2) → index refresh (3). Correct. No Critical finding.

### Scope-boundary audit — `wp_update_post` forbidden

```
$ rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
(no output — zero hits)
```

CLEAN. No Critical scope violation.

### save_post bypass verification (in tests)

```
$ rg "save_post" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php
 *   test_apply_does_not_fire_save_post
     * Verifies that the save_post action chain is NOT fired for the migrated post.
     * NOT fire save_post. It does call wp_save_post_revision (step 1), which
     * creates a revision via wp_insert_post — that fires save_post for the REVISION
     * post ID, not for the original post. This test confirms that save_post is NOT
    public function test_apply_does_not_fire_save_post(): void
        add_action('save_post', static function (int $id) use (&$firedPostIds): void {
        remove_all_actions('save_post');
        // save_post must NOT fire for the original post ID.
        // (It may fire for the revision post created by wp_save_post_revision — that is expected.)
                'save_post fired for the original post ID %d — direct meta write bypass was violated. ' .
                'save_post fired for IDs: %s',
```

The test tracks every post ID that `save_post` fires for and asserts the original `$postId` is not in the list. This is the accurate FR-13 bypass semantics — `save_post` correctly fires for the revision post ID (created by `wp_save_post_revision`), not for the original. No Medium finding.

### Free/premium boundary

```
$ rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
(no output — zero hits)
```

CLEAN.

### MySQL TEMPORARY-table reopen audit

```
$ rg -F 'UNION' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php \
       site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
     (hits at lines 194, 962, 989 of RestController.php — all in comments)
     (hit in RestEndpointsScaleTest.php — in a class docblock)

$ rg "wp_posts AS|wp_postmeta AS|wce_section_usage AS" \
       site/web/app/plugins/wp-component-editor-pro/includes/RestController.php \
       site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
(no output)
```

The UNION references are all in comments explaining the two-separate-SELECTs approach chosen to avoid the TEMPORARY-table reopen trap. Actual write-path queries in `applyMigrationToPost` and the scale test are single-table: `SELECT COUNT(*) FROM {$wpdb->posts} WHERE ...` and `SELECT COUNT(*) FROM {$this->usageTable} WHERE post_id = %d`. No UNION / self-JOIN used. Lesson `mysql-temporary-table-reopen` applied correctly. No High finding.

### Scale-test latency capture

```
$ rg -F 'microtime(true)' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php:        $start    = microtime(true);
site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php:        $elapsed  = microtime(true) - $start;
```

Two hits in `test_apply_all_scale_baseline_100_posts`. Paired with `$this->assertLessThan(60.0, $elapsed, ...)` (line 148–152 in RestEndpointsScaleTest.php). Observed latency in both `make test` run (0.08s) and `--testdox` run (0.12s). Well under the 60s threshold. No Medium finding.

### Per-post atomicity verification

```
$ rg "START TRANSACTION|BEGIN TRANSACTION|wpdb->query.*BEGIN|wpdb->query.*TRANSACTION" \
       site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
(no output)
```

No transactional rollback. `handleMigrationsApplyAll` docblock explicitly documents the per-post atomicity contract: post N failure does not roll back post N−1. No Medium finding for over-engineering.

### Revision precondition softness

```
$ rg -B 2 -A 8 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php

        // Step 1 — revision precondition (best-effort; revision failure does NOT block the write).
        $revisionResult = wp_save_post_revision($postId);
        if ($revisionResult instanceof \WP_Error) {
            // Soft warning: log and continue. Revision is rollback aid, not a precondition.
            error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: %s', $postId, $revisionResult->get_error_message()));
            $revisionIdForResponse = null;
        } else {
            $revisionIdForResponse = is_int($revisionResult) && $revisionResult > 0 ? $revisionResult : null;
        }
```

WP_Error on `wp_save_post_revision` → soft warning + continue. No fatal early-out. No finding.

### Host-vs-container path discipline

```
$ rg -F '__DIR__' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
(no output)

$ rg -F '/var/www/html/' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
(no output)
```

No YAML fixture files are loaded from disk. Both `RestEndpointsTest` and `RestEndpointsScaleTest` use anonymous-class stub ConfigLoaders with `/tmp` as the theme dir. No host-path dependency. Lesson `host-vs-container-path-discipline` applied correctly. No Medium finding.

### Index refresh verification

```
$ rg -F 'wce_section_usage' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php
        $this->usageTable = $wpdb->prefix . 'wce_section_usage';
        $wpdb->query("DELETE FROM {$this->usageTable}");
        ...
            $this->usageTable,
            "SELECT COUNT(*) FROM {$this->usageTable} WHERE post_id = %d AND section_identifier = 'stale-section'",
            "SELECT COUNT(*) FROM {$this->usageTable} WHERE post_id = %d AND section_identifier = 'stale-section'",
```

`test_apply_refreshes_index_after_write` (lines 723–770 in RestEndpointsTest.php) inserts a stale usage row for `'stale-section'`, applies the migration, and asserts the stale row is deleted by `index_post`. The test queries `wce_section_usage` directly before and after the apply call — before: `assertSame(1, $staleBefore)`, after: `assertSame(0, $staleAfter)`. FR-13 step 3 is both implemented and pinned by a regression test. No Medium finding.

### Qualitative code review

**Error handling**: Per-post failures captured in `results[].failures` array with `'meta-write-failed'` sentinel reason for `update_post_meta === false`. `wp_save_post_revision` WP_Error handled as soft warning (`error_log` + continue). `index_post` failures silently ignored (declared `void`). Runner failures return `applied: false` without touching meta — original data preserved. All four error paths correctly handled.

**Response shape consistency**: `applyMigrationToPost` helper returns `{ 'applied' => true/false, 'post_id' => int, 'revision_id' => int|null, 'failures' => [] }`. Apply handler returns this shape directly. Apply-all handler returns `{ 'scope', 'processed', 'failed', 'results' => [...] }` with per-post entries matching the single-apply shape. Consistent with spec.

**No transactional all-or-nothing**: Confirmed above. Per-post atomicity is the contract.

**PHPDoc**: `handleMigrationsApply` and `handleMigrationsApplyAll` docblocks both updated to reflect the three-step write strategy. `preview_only: true` is absent from RestController.php (zero hits). Docblocks explicitly note the save_post bypass and FR-13 framing.

**`value_override` preservation**: Lines 1563–1577 of RestController.php — `value_override` injection into `$values` before Runner invocation is unchanged. The write strategy (`applyMigrationToPost`) runs after the Runner returns, regardless of whether an override was applied. No regression.

No qualitative issues found.

---

## Findings

None.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

`make test` passes both free (404 tests, 1313 assertions) and premium (203 tests, 1016 assertions) suites. All seven write-path test methods present and passing. FR-13 three steps (revision → meta write → index refresh) are present in correct order in the `applyMigrationToPost` helper. `wp_update_post` is absent. `save_post` bypass is tested with post-ID exclusion semantics (correct FR-13 contract). Free/premium boundary is clean. Scale test passes with 0.08–0.12s observed latency against a 60s threshold, with `assertLessThan` pinning the baseline. No findings at any severity level.
