# Predecessor Output Briefing — ifm-6-3

This file is the load-bearing predecessor briefing for ifm-6-3's generator. It quotes the public API and code contracts of the completed predecessor tasks **verbatim** where it can. The generator MUST treat these quotes as the source of truth for what already exists; runtime read of the source files is authoritative when in doubt.

---

## ifm-6-1 — REST endpoints (immediate predecessor)

ifm-6-1 added four REST routes to `wce/v1`:

- `GET /wce/v1/migrations/preview` (section + content-type scopes)
- `POST /wce/v1/migrations/apply`
- `POST /wce/v1/migrations/apply-all`

The apply / apply-all handlers from ifm-6-1 implement the transform via `Runner::migrateAfterReconcile` and return a `preview_only: true` envelope per the Phase 6 scope boundary:

```json
{
  "preview_only": true,
  "post_id": 42,
  "transformed": { "values": {...}, "lostValues": {...} },
  "failures": []
}
```

**Runtime read mandatory**: `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration). The handler code's exact shape — variable names, helper functions, response key ordering — matters for this task's refactor scope. Lesson `handoff-runtime-read` (weight 5) — the briefing here is best-estimate; the runtime handoff is authoritative.

**This task's scope**: replace the `preview_only: true` envelope in the apply and apply-all handlers with the actual three-step write strategy from spec FR-13. After this task lands, the response shape changes to:

```json
{
  "applied": true,
  "post_id": 42,
  "revision_id": 123,
  "failures": []
}
```

(Or whatever shape the generator chooses — the spec doesn't constrain the exact response keys, only the write actions.)

---

## FR-13 — Mass-migration write strategy (spec verbatim)

Quote from `spec.md`:

> Writes bypass the `save_post` action chain to avoid firing third-party hooks (autosave, Yoast, ACF) across hundreds of posts and to avoid routing through our own `PostMeta` save handler (which expects editor form `$_POST` data with nonce verification — semantics that do not apply in a mass-migration context). Before each post write:
>
> 1. `wp_save_post_revision($postId)` — captures one revision per post for rollback.
> 2. `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` — direct write.
> 3. `UsageIndexer::index_post($postId)` — explicit index refresh.

The three calls happen in this exact order per post. Once for each post the apply / apply-all handler processes. The handler iterates affected posts; the three-step sequence is the per-post unit of work.

---

## UsageIndexer::index_post — verbatim signature

**Location**: `site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php` lines 149-217.

```php
/**
 * Index (or clear) the section-usage rows for a single post.
 *
 * Called by on_save_post() for in-flight saves, and will be called
 * directly by pa-6-4's REST rebuild endpoint for historical posts.
 *
 * Delete-then-insert handles every status transition correctly:
 * - published  → published  : deletes stale rows, inserts fresh ones
 * - published  → draft/trash: deletes existing rows, inserts nothing
 * - invalid JSON             : deletes existing rows, inserts nothing
 *
 * @param int $post_id
 */
public function index_post(int $post_id): void
```

**Behaviour**:
- Reads `_wce_data` post meta freshly (line 162: `get_post_meta($post_id, '_wce_data', true)`).
- Decodes JSON; handles invalid JSON by deleting existing rows and stopping.
- Deletes existing rows for the post unconditionally.
- For published posts with valid JSON, walks the section data via `SectionWalker` and inserts new usage tuples.
- Sets `updated_at` to `gmdate('Y-m-d H:i:s')`.

**Critical ordering invariant**: `UsageIndexer::index_post` reads `_wce_data` from post meta. Therefore the apply handler MUST call `update_post_meta(..., '_wce_data', ...)` BEFORE `index_post($postId)`. Reversed order = stale index reflecting pre-migration data.

**Constructor / instantiation**: `UsageIndexer` is constructed by the premium Bootstrap and injected into `RestController` (see RestController.php constructor at line ~52: `UsageIndexer $indexer`). The apply / apply-all handlers can call `$this->indexer->index_post($postId)` directly — no new instantiation needed.

---

## PostMeta::save — the handler being bypassed (verbatim from free plugin)

**Location**: `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` lines 19-48.

```php
public function save(int $postId): void
{
    if (
        !isset($_POST['wce_data_nonce'])
        || !wp_verify_nonce($_POST['wce_data_nonce'], 'wce_save_data')
    ) {
        return;
    }

    if (wp_is_post_autosave($postId) || wp_is_post_revision($postId)) {
        return;
    }

    if (!current_user_can('edit_post', $postId)) {
        return;
    }

    if (!isset($_POST['wce_data'])) {
        return;
    }

    $value = wp_unslash($_POST['wce_data']);

    json_decode($value);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return;
    }

    update_post_meta($postId, '_wce_data', wp_slash($value));
}
```

**Why bypass**: this handler hard-requires `$_POST['wce_data_nonce']` and `$_POST['wce_data']` — semantics that do not apply to a REST mass-migration context. Routing through this handler would no-op silently (no nonce → early return). Additionally, the handler is wired to `save_post`, which fires third-party hooks (Yoast, ACF, autosave) for every write. At N=100+ posts, that's 100+ fires per plugin per write — slow and noisy.

**The bypass mechanism**: directly call `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))`. This skips the `save_post` action chain entirely. WP's `update_post_meta` does NOT fire `save_post` by itself — only `wp_update_post` and the post-save flow do. Direct meta writes are silent.

**Consequence**: `UsageIndexer::on_save_post` hook does NOT fire (it's wired to `save_post`). The indexer becomes stale immediately after the meta write. **Mitigation**: the apply handler MUST explicitly call `UsageIndexer::index_post()` after each meta write to keep the index fresh.

---

## WordPress core API — wp_save_post_revision contract

```php
/**
 * Creates a revision for the current version of a post.
 *
 * @since 2.6.0
 *
 * @param int $post_id The ID of the post to save as a revision.
 * @return int|WP_Error|void Void or 0 if error, new revision ID, if success.
 */
function wp_save_post_revision( $post_id );
```

**Return values**:
- Positive integer: the revision post ID
- 0 or null: no revision created (e.g., revisions disabled for this post type via `wp_revisions_to_keep` filter)
- `WP_Error`: should not occur under normal conditions but possible

**Error handling**: if `wp_save_post_revision` returns 0 or null, the migration write should still proceed (the revision is best-effort rollback support). If it returns `WP_Error`, treat as a soft warning — log and continue. The migration is not gated on revision success.

**Revision contract**: revisions go to `wp_posts` table with `post_type = 'revision'` and `post_parent = $post_id`. Counting revisions before / after the write confirms the precondition fired: `SELECT COUNT(*) FROM wp_posts WHERE post_type = 'revision' AND post_parent = %d`.

---

## WordPress core API — update_post_meta + wp_slash + wp_json_encode

```php
update_post_meta(int $post_id, string $meta_key, mixed $meta_value, mixed $prev_value = ''): int|bool
```

WordPress slashes meta values automatically before INSERT (mirrors the `$_POST` slashing convention). When writing JSON, the conventional pattern is:

```php
update_post_meta($post_id, '_wce_data', wp_slash(wp_json_encode($transformed)));
```

The `wp_slash` wrapper ensures the JSON string survives WP's automatic unslash on read (`get_post_meta` returns the unslashed value). Without `wp_slash`, backslashes and quotes in the JSON might be mangled.

**Edge case**: if `$transformed` contains nested JSON strings (rare in this context but possible if a field value contains JSON), double-slashing may occur. The risk is low because `_wce_data` is the editor's data envelope, not arbitrary user input.

---

## Runner::migrateAfterReconcile — reminder

The apply handler already calls `Runner::migrateAfterReconcile` (from ifm-6-1). This task does NOT change the Runner usage — it only adds the write strategy AFTER the runner returns the transformed shape.

```php
$result = $runner->migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations);
// $result = ['values' => ..., 'lostValues' => ..., 'failures' => ...]

// NEW in ifm-6-3 (replaces the preview_only envelope):
if (empty($result['failures'])) {
    // All transforms succeeded; commit to post meta.
    $revisionId = wp_save_post_revision($postId);

    $transformedData = $existingData;                  // start from existing _wce_data
    $transformedData['values']     = $result['values'];
    $transformedData['lostValues'] = $result['lostValues'];

    update_post_meta(
        $postId,
        '_wce_data',
        wp_slash(wp_json_encode($transformedData))
    );

    $this->indexer->index_post($postId);

    return new WP_REST_Response([
        'applied'      => true,
        'post_id'      => $postId,
        'revision_id'  => is_int($revisionId) ? $revisionId : null,
        'failures'     => [],
    ], 200);
}
```

(The exact code structure is the generator's call — the above is a sketch, not a verbatim implementation.)

---

## Scale test fixture — N≥100 posts

Per spec Testing Strategy Layer 5:

> Mass migration executed against a fixture site with N≥100 posts to measure performance characteristics (latency per rule per post, end-to-end batch time). Captured as a baseline for future regression detection.

**Fixture creation pattern**:

```php
// In tests/Migrations/scale-fixture-setup.php (or similar):
class ScaleFixture
{
    public static function createPosts(int $count = 100): array
    {
        $postIds = [];
        $sectionData = json_encode([
            'values' => ['heading' => 'Old title'],  // value that will be migrated
            'lostValues' => [],
        ]);
        for ($i = 0; $i < $count; $i++) {
            $postId = wp_insert_post([
                'post_type'   => 'page',
                'post_status' => 'publish',
                'post_title'  => "Scale fixture {$i}",
            ]);
            update_post_meta($postId, '_wce_data', wp_slash($sectionData));
            $postIds[] = $postId;
        }
        return $postIds;
    }
}
```

Use `wp_insert_post` (NOT `$wpdb->insert` direct) so the post-creation chain produces well-formed posts with the correct status and type. The single `setUp` for the scale test can call `ScaleFixture::createPosts(100)`.

**Latency capture pattern**:

```php
public function test_apply_all_scale_baseline(): void
{
    $postIds = ScaleFixture::createPosts(100);
    // ... set up section config with migrations ...

    $start = microtime(true);
    $request = new \WP_REST_Request('POST', '/wce/v1/migrations/apply-all');
    $request->set_param('scope', 'section:hero');
    $response = rest_do_request($request);
    $elapsed = microtime(true) - $start;

    $this->assertSame(200, $response->get_status());
    $body = $response->get_data();
    $this->assertSame('section:hero', $body['scope']);
    $this->assertSame(100, $body['processed']);
    $this->assertSame(0, $body['failed']);

    // Latency baseline assertion (loose — tightens over time):
    $this->assertLessThan(60.0, $elapsed, "apply-all for 100 posts exceeded 60s — perf regression?");

    // Optional: log the elapsed time for tracking:
    fwrite(STDERR, "[scale-baseline] apply-all 100 posts: {$elapsed}s\n");
}
```

The 60s threshold is intentionally loose for the baseline run. Future regression detection tightens it.

---

## MySQL TEMPORARY-table reopen — Phase 6's canonical trap

Lesson `mysql-temporary-table-reopen` (weight 2): WP test harness wraps `wp_posts`, `wp_postmeta`, and all plugin tables as TEMPORARY. Any UNION / self-JOIN / correlated subquery against a `$wpdb` table that aliases it more than once errors with `Can't reopen table: '<alias>'`.

**Avoid** in the scale test:

```sql
-- BAD (errors in PHPUnit, runs fine in prod):
SELECT post_id FROM wp_posts AS p
WHERE p.post_status = 'publish'
UNION ALL
SELECT id FROM wp_posts AS p WHERE p.post_type = 'page';
```

**OK** (distinct aliases):

```sql
SELECT post_id FROM wp_posts AS p1 WHERE ...
UNION ALL
SELECT id FROM wp_posts AS p2 WHERE ...;
```

The scale test mostly enumerates posts via `get_posts(['post__in' => ..., ...])` and `wp_query`, neither of which UNION. If the test uses raw `$wpdb` queries for assertion (e.g., counting revisions or usage rows), keep them simple — single-table SELECT or single-table COUNT.

---

## ifm-6-1 deviations (runtime-read placeholder)

Likely shapes (read the actual handoff at `tasks/ifm-6-1/handoffs/generator-result-*.md`):

- The apply handler's value_override handling — if ifm-6-1 substitutes the source value before calling Runner, this task preserves that path. If ifm-6-1 writes the override at the destination after Runner, this task preserves that path.
- The constructor extension decision (`ConfigLoader` injected vs instantiated inline) — affects how this task accesses configs in the apply handlers.
- The scope discriminator implementation (`scope: "section:<handle>"` parsing) — preserve unchanged.

---

## Files this task creates or modifies

**Modified files**:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — refactor `handleMigrationsApply` and `handleMigrationsApplyAll` to replace the `preview_only: true` envelope with the three-step write strategy
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — extend with write-path test cases asserting revision creation + meta state change + index refresh. (OR a new `RestEndpointsWriteTest.php` if the generator prefers separation)

**New files**:
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/scale-fixture-setup.php` (or similar) — fixture-creation helper
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` (or merged into RestEndpointsTest) — the N≥100 scale test

**Files NOT touched**:
- `Runner.php` — already complete
- `AdminPages.php` — ifm-6-2's territory
- Any free plugin file
- Any `.tsx` / `.ts` source

---

## Forbidden patterns in this task

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
```

The first MUST return zero hits — the save_post bypass requires direct `update_post_meta`, NOT `wp_update_post` (which fires save_post). The second MUST return zero hits — free→premium-imports-free direction.
