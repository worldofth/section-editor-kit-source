# Integration Sites — ifm-6-3

This file enumerates the exact code locations and conventions the generator must follow when adding the write strategy + scale test. Cite the file:line references below alongside the current source.

---

## The three-step write strategy — verbatim sequence

Inside each iteration of the apply / apply-all handler's per-post loop, after `Runner::migrateAfterReconcile` returns successfully:

```php
// Step 1 — revision precondition (best-effort)
$revisionId = wp_save_post_revision($postId);
// returns: int (revision post ID) | 0 | null | WP_Error
// Treat WP_Error as soft-warning; do not block the write.

// Step 2 — direct meta write (bypasses save_post)
$transformedData = $existingData;                  // Keep existing keys (preview, previewDebounce, etc.)
$transformedData['values']     = $runnerResult['values'];
$transformedData['lostValues'] = $runnerResult['lostValues'];

$writeResult = update_post_meta(
    $postId,
    '_wce_data',
    wp_slash(wp_json_encode($transformedData))
);
// returns: int (meta_id) | true (existing row updated) | false (failure)
// Treat false as a per-post failure; continue with the next post.

// Step 3 — explicit index refresh (compensates for save_post bypass)
$this->indexer->index_post($postId);
```

**Critical ordering invariant**: Step 3 MUST come AFTER Step 2. `UsageIndexer::index_post` reads `_wce_data` fresh from post meta (UsageIndexer.php line 162) — if the meta write hasn't committed yet, the indexer sees stale data.

**Critical bypass invariant**: do NOT call `wp_update_post`. That function fires the `save_post` action chain, which:
1. Triggers our own `PostMeta::save` handler (no-ops because no nonce) — wasted call but harmless.
2. Triggers third-party hooks (Yoast, ACF, autosave) — defeats the bypass purpose at scale.
3. Triggers `UsageIndexer::on_save_post` — redundant given the explicit `index_post` call.

The evaluator's confirmatory grep `rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` MUST return zero hits.

---

## RestController.php — apply / apply-all handler refactor

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

**Read first**: `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration) — the actual handler method names and structure as ifm-6-1 produced them. The likely method names are `handleMigrationsApply` and `handleMigrationsApplyAll`, with the per-post loop inside `handleMigrationsApplyAll` and a single-post invocation in `handleMigrationsApply`. Read both methods' current shape before editing.

**Refactor approach**: replace the `preview_only: true` envelope construction with the three-step write sequence. The bulk of the handler structure (auth gate, scope resolution, config loading, Runner instantiation) stays unchanged. Only the post-Runner branch — currently returning the preview_only envelope — gets replaced.

**Per-post failure handling**:

- If `Runner::migrateAfterReconcile` returns failures: do NOT write to post meta for that post (the rule failed; preserving the original state is correct). Aggregate the failures into the apply-all response's `results[].failures` array, mark `results[].applied = false`.
- If `update_post_meta` returns `false`: record a per-post failure with reason `'meta-write-failed'` (a new sentinel reason, NOT in Runner's closed enum — the failure happens in the write layer, not the transform layer). Mark `results[].applied = false`.
- If `wp_save_post_revision` returns `WP_Error`: log via `error_log` (best-effort), proceed with the write. Revision is a rollback aid, not a precondition.
- If `index_post` throws or fails: record per-post warning; the write succeeded but the index is stale until a manual rebuild. Document this as a known edge.

**No transactional rollback**: per FR-13's spec framing, if rule N succeeds and rule N+1 fails (for the same post), the post is partially-migrated. The spec does NOT require all-or-nothing transactional semantics. The handler proceeds rule-by-rule per post; the failure list captures everything. Document this clearly in the handler's docblock so future maintainers understand.

---

## PHPUnit test extensions — RestEndpointsTest.php (or new RestEndpointsWriteTest.php)

**File choice**: extend the existing `RestEndpointsTest.php` (added in ifm-6-1) OR create a new `RestEndpointsWriteTest.php`. Default: extend. Split if the test count exceeds 30+ methods in one file.

**New test methods required**:

```php
public function test_apply_writes_to_post_meta(): void
{
    // Setup: post with _wce_data containing { values: { heading: 'Old' } }
    // Setup: section config with migration rule { from: 'heading', to: 'title' }
    // Action: POST /wce/v1/migrations/apply with this post + rule
    // Assert Layer 1: response status 200, applied: true
    // Assert Layer 2a: get_post_meta(_wce_data) decodes to values.title === 'Old'
    // Assert Layer 2b: get_post_meta(_wce_data) values.heading is absent
}

public function test_apply_creates_revision_before_write(): void
{
    // Setup: a published post with _wce_data
    // Action: POST /wce/v1/migrations/apply
    // Assert: $wpdb->get_var('SELECT COUNT(*) FROM wp_posts WHERE post_type = revision AND post_parent = %d', $postId) increased by 1
}

public function test_apply_refreshes_index_after_write(): void
{
    // Setup: a published post with _wce_data containing a section
    // Pre-state: ensure wp_wce_section_usage has rows for this post
    // Action: POST /wce/v1/migrations/apply with a rule that ADDS new section data
    // Assert: wp_wce_section_usage rows for this post reflect the post-migration state
    //   (Either: row count changed, OR a specific row's section_identifier matches the post-migration section)
}

public function test_apply_all_processes_multiple_posts(): void
{
    // Setup: 5 posts with _wce_data; section config with one migration rule
    // Action: POST /wce/v1/migrations/apply-all with scope: section:hero
    // Assert: response status 200, processed: 5, failed: 0
    // Assert each post: meta updated + revision created + index refreshed
}

public function test_apply_all_handles_per_post_failure(): void
{
    // Setup: 3 posts; one with malformed _wce_data
    // Action: apply-all
    // Assert: processed: 3, failed: 1
    // Assert: the well-formed posts were migrated; the malformed post was skipped
    //   (its meta is unchanged; no revision created)
}

public function test_apply_does_not_fire_save_post(): void
{
    // Setup: register a test save_post listener that increments a counter
    // Action: POST /wce/v1/migrations/apply
    // Assert: the counter did NOT increment (save_post bypass confirmed)
}

public function test_apply_does_not_invoke_post_meta_handler(): void
{
    // Setup: the free plugin's PostMeta::save would no-op without _POST nonce anyway,
    // but verify by registering a save_post listener and checking it didn't fire.
    // (This may be the same test as test_apply_does_not_fire_save_post — combine if redundant.)
}
```

**The `save_post` bypass verification** is load-bearing for FR-13. Use WP's `add_action` with a counter closure:

```php
$saveCount = 0;
add_action('save_post', function () use (&$saveCount) {
    $saveCount++;
});

// ... trigger the apply ...

$this->assertSame(0, $saveCount, 'save_post fired despite mass-migration bypass');
remove_all_actions('save_post');
```

---

## Scale test — RestEndpointsScaleTest.php (or merged)

**File**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` (or merged into RestEndpointsTest.php if the test count is manageable).

```php
<?php

declare(strict_types=1);

namespace WCEPro\Tests\Migrations;

use WP_UnitTestCase;
use WP_REST_Request;

class RestEndpointsScaleTest extends WP_UnitTestCase
{
    /** @var list<int> */
    private array $postIds = [];

    public function setUp(): void
    {
        parent::setUp();

        // Create admin user, set as current.
        $adminId = $this->factory->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        // Seed 100 posts.
        $this->postIds = $this->createScaleFixturePosts(100);

        // Set up section config with one migration rule.
        $this->setupSectionConfigWithMigrations();
    }

    public function tearDown(): void
    {
        // Clean up posts (also cleans revisions via cascade).
        foreach ($this->postIds as $postId) {
            wp_delete_post($postId, true);
        }
        $this->postIds = [];
        parent::tearDown();
    }

    public function test_apply_all_scale_baseline_100_posts(): void
    {
        $request = new WP_REST_Request('POST', '/wce/v1/migrations/apply-all');
        $request->set_param('scope', 'section:hero');

        $start = microtime(true);
        $response = rest_do_request($request);
        $elapsed = microtime(true) - $start;

        $this->assertSame(200, $response->get_status());

        $body = $response->get_data();
        $this->assertSame(100, $body['processed']);
        $this->assertSame(0, $body['failed']);

        // Loose baseline — tightens with future runs.
        $this->assertLessThan(60.0, $elapsed,
            sprintf('apply-all for 100 posts took %.2fs (threshold 60s)', $elapsed));

        // Capture for tracking (visible in --testdox output).
        fwrite(STDERR, sprintf("\n[scale-baseline] apply-all 100 posts: %.2fs\n", $elapsed));
    }

    /**
     * @return list<int>
     */
    private function createScaleFixturePosts(int $count): array
    {
        $sectionData = [
            'values' => ['heading' => 'Old title'],
            'lostValues' => [],
        ];
        $ids = [];
        for ($i = 0; $i < $count; $i++) {
            $postId = $this->factory->post->create([
                'post_type'   => 'page',
                'post_status' => 'publish',
                'post_title'  => "Scale fixture {$i}",
            ]);
            update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($sectionData)));
            $ids[] = $postId;
        }
        return $ids;
    }

    private function setupSectionConfigWithMigrations(): void
    {
        // Stub the ConfigLoader to return a section with a migration rule.
        // Or set up a real theme dir + YAML fixtures via `__DIR__` + realpath().
        // Match the convention used in RestEndpointsTest::setUp from ifm-6-1.
    }
}
```

The fixture creation uses `$this->factory->post->create([...])` (WP test factory pattern). For 100 posts, this is fast — typically under 5 seconds on a healthy test harness.

---

## MySQL TEMPORARY-table reopen — concrete avoidance

Per lesson `mysql-temporary-table-reopen` (weight 2):

**Safe query patterns** in the scale test:

```php
// Counting revisions (single-table COUNT — safe):
$revisionCount = $wpdb->get_var($wpdb->prepare(
    "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = 'revision' AND post_parent = %d",
    $postId
));

// Counting usage rows (single-table — safe):
$usageCount = $wpdb->get_var($wpdb->prepare(
    "SELECT COUNT(*) FROM {$wpdb->prefix}wce_section_usage WHERE post_id = %d",
    $postId
));
```

**Unsafe patterns to avoid**:

```sql
-- BAD: same alias 'p' in both branches:
SELECT id FROM wp_posts AS p WHERE p.post_status = 'publish'
UNION ALL
SELECT post_parent FROM wp_posts AS p WHERE p.post_type = 'revision';
```

```sql
-- BAD: self-JOIN with same alias:
SELECT p1.id FROM wp_posts AS p
INNER JOIN wp_posts AS p ON p.id = p.post_parent;
```

If a multi-condition query is needed, use distinct aliases (`p1`, `p2`) or derived-table wrapping (`FROM (SELECT * FROM wp_posts) AS p`).

The scale test's typical queries are single-table (factory->post->create, get_post_meta, wp_delete_post, get_posts), so this trap is unlikely to bite — but the lesson is prescribed precisely because Phase 6 is the most likely surface for it.

---

## Host-vs-container path discipline

If the scale fixture or the write-path tests load any YAML config fixture (e.g., a section config with migration rules), the fixture path MUST resolve via `__DIR__` + `realpath()`:

```php
// In setupSectionConfigWithMigrations() or wherever YAML is loaded:
$fixturePath = realpath(__DIR__ . '/fixtures/section-with-migrations.yaml');
if ($fixturePath === false || !is_readable($fixturePath)) {
    $this->markTestSkipped('Fixture not found at expected path');
}
```

Hardcoded paths like `/var/www/html/...` or `/data/projects/wp-component-editor/...` break in either the host or container environment. Lesson `host-vs-container-path-discipline` (weight 3).

---

## Premium-suite default-test discipline

The new test cases and the scale test must run unconditionally under `make test`. No per-class env-var gates. The evaluator verifies via `--testdox`:

```bash
make up && docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox ../wp-component-editor-pro/tests/Migrations/"
```

Expected: ALL Migrations test classes' methods listed (RunnerTest, RestEndpointsTest with the new write-path methods, RestEndpointsScaleTest if separated).

---

## Working directory

`/data/projects/wp-component-editor/`

ALL `cd` lines cite this absolute path.

---

## Files this task creates or modifies

**Modified**:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — refactor `handleMigrationsApply` and `handleMigrationsApplyAll` to replace the preview_only envelope with the three-step write strategy
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — extend with write-path test cases (revision creation, meta state change, index refresh, save_post bypass verification)

**New** (or merged into RestEndpointsTest):
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` — N=100 scale baseline

**Not touched**:
- `Runner.php`, `AdminPages.php`, any React island, any free-plugin file

---

## Forbidden patterns audit (run before submitting)

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
```

Both MUST return zero hits.

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'index_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
```

All three MUST return at least one hit each — these are the three FR-13 write-strategy steps the handler implements.
