# Scale Test (PHP) Generator Template

You are a generator authoring a PHPUnit scale-test method that captures an elapsed-time baseline against a fixture topology of N≥100 records (posts, table rows, etc.). This template inherits the discipline from `generator/general.md` and adds scale-test-shape-specific patterns proven costly to violate.

Use this template for tasks whose deliverable is a scale-baseline assertion against an operation that may regress as data scales (mass-migration apply-all, bulk-index rebuild, multi-post REST queries).

## Selection Guidance

Pick this template when:

- The task explicitly requires a scale baseline (e.g., "scale-test against N≥100 fixture posts").
- The operation under test has a documented per-record cost (e.g., FR-13 three-step write strategy per post).
- The acceptance criterion includes "performance measured" or similar.

Pick `generator/general.md` instead when the test is a happy-path PHPUnit test that happens to use multiple fixtures (e.g., 3-5 posts to exercise pagination); the scale-test discipline is for measuring elapsed time across a loose-threshold N≥100 run, not for functional coverage with multiple records.

## What This Template Adds Beyond `generator/general.md`

### 1. Fixture topology

The scale-test method creates N≥100 fixture records via the appropriate WP factory or direct DB inserts. The canonical shape (from `ifm-6-3`'s `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts`):

```php
private function createScaleFixturePosts(int $count): array
{
    $postIds = [];
    for ($i = 0; $i < $count; $i++) {
        $postId = self::factory()->post->create([
            'post_title'   => sprintf('Scale Fixture Post %d', $i),
            'post_status'  => 'publish',
            'post_type'    => '<post-type>',
        ]);

        // Seed the per-post data the operation under test consumes.
        update_post_meta($postId, '_<meta-key>', wp_slash(wp_json_encode([
            // <fixture data shape matching the operation's input contract>
        ])));

        $postIds[] = $postId;
    }
    return $postIds;
}
```

- **Factory creation over manual `wp_insert_post`**: the WP factory handles the test-harness's transactional semantics correctly. Manual `wp_insert_post` requires explicit transaction management and is error-prone.
- **`wp_slash(wp_json_encode(...))`** for post meta: WordPress's `update_post_meta` un-slashes its input, so meta values must be pre-slashed to round-trip cleanly. JSON-encoding then slashing is the canonical shape.
- **`return $postIds`**: the caller (the scale-test method) needs the IDs both to invoke the operation under test and to clean up in tearDown.

### 2. Cleanup in tearDown

```php
private array $scaleFixturePostIds = [];

public function tearDown(): void
{
    foreach ($this->scaleFixturePostIds as $postId) {
        wp_delete_post($postId, true);  // true = force delete (skip trash)
    }
    $this->scaleFixturePostIds = [];

    parent::tearDown();
}
```

- **`wp_delete_post($postId, true)`** (force delete) — the second arg `true` skips the trash. Trashed posts persist in the DB and would accumulate across test runs.
- **Reset the array after cleanup** — `tearDown` may run multiple times if PHPUnit's process-isolation or data-provider patterns are in use.
- **Class-level property + tearDown reset** — the array tracks which IDs need cleanup; the createFixturePosts helper appends to it, and tearDown reads it.

### 3. The scale-test method

```php
public function test_<operation>_scale_baseline_<N>_<unit>(): void
{
    $adminId = self::factory()->user->create(['role' => 'administrator']);
    wp_set_current_user($adminId);

    // Setup fixture topology.
    $postIds = $this->createScaleFixturePosts(100);
    $this->scaleFixturePostIds = $postIds;

    // Capture elapsed time around the operation under test.
    $start = microtime(true);

    $request = new \WP_REST_Request('<METHOD>', '/<namespace>/v1/<route>');
    $request->set_body_params([
        // <operation params>
    ]);
    $response = rest_do_request($request);

    $elapsed = microtime(true) - $start;

    // Verify the operation succeeded.
    $this->assertSame(200, $response->get_status(), '<operation> must succeed against N=100 fixture');

    // Verify the operation processed every post.
    $body = $response->get_data();
    $this->assertSame(100, $body['processed'] ?? null, 'all 100 posts must be processed');
    $this->assertSame(0, $body['failed'] ?? null, 'no posts should fail under the scale baseline');

    // Loose-threshold assertion. The threshold is intentionally generous;
    // the goal is to catch order-of-magnitude regressions, not to enforce
    // a tight performance budget.
    $this->assertLessThan(
        60.0,
        $elapsed,
        sprintf('<operation> against 100 posts must complete in < 60s (observed: %.2fs)', $elapsed)
    );

    // Log the baseline for tracking. fwrite(STDERR) is the canonical shape
    // because PHPUnit's --testdox output absorbs stdout but lets stderr through;
    // the log line appears in the test output for human review.
    fwrite(STDERR, sprintf("\n[scale-baseline] <operation> %d %s: %.2fs\n", 100, '<unit>', $elapsed));
}
```

### 4. Threshold-selection discipline

The threshold must be LOOSE — typically 60s for N=100 operations. The threshold's job is to catch order-of-magnitude regressions (10s baseline → 60s = 6× regression caught; 10s baseline → 5s = improvement not flagged), not to enforce a tight budget. Tight thresholds produce flaky CI on slow runners and create churn-pressure on the test.

The first run captures the baseline; subsequent runs verify the operation has not regressed by more than the loose threshold's headroom. If the baseline turns out to be much smaller than the threshold (e.g., 0.12s observed against a 60s threshold — three orders of magnitude headroom — `ifm-6-3` Phase 6 baseline), the threshold is correct: it's not tracking the absolute speed; it's tracking the absence of an order-of-magnitude regression.

DO NOT tighten the threshold after observing a fast baseline. The headroom IS the value.

### 5. Premium-suite default-test discipline

The scale-test class must run unconditionally under `make test` — no per-class env-var gates, no `@group scale` annotation that the default config excludes. See lesson `premium-suite-default-test` (weight 2) for the rationale.

Confirm discovery: `vendor/bin/phpunit --testdox` includes the scale-test method by name. If the method does not appear, the class is not in the testsuite path or the namespace mapping is wrong.

### 6. Fixture isolation

Fixtures created by the scale-test must NOT leak into other test methods or other test classes' fixtures. The createScaleFixturePosts helper + tearDown cleanup combination guarantees per-method isolation; do NOT use class-level `setUpBeforeClass` for fixture seeding (the BeforeClass fixtures share across all tests in the class and leak across test ordering).

If the scale-test fixtures must coexist with other test methods' fixtures in the same class, namespace the post titles (`'Scale Fixture Post %d'` vs `'Happy Path Fixture %d'`) so accidental cross-pollination is visible in failed assertions.

### 7. Multi-N variants (rare)

Most scale-tests run a single N (100 is the canonical default). When the spec requires multiple N points (e.g., "verify the operation is sub-linear: N=100 vs N=1000"), use a data provider with explicit N values rather than a parameterised test:

```php
/**
 * @dataProvider scaleProvider
 */
public function test_<operation>_scale_baseline(int $n, float $threshold): void
{
    // ... fixture topology with $n records ...
    $this->assertLessThan($threshold, $elapsed, sprintf('N=%d: ...', $n));
    fwrite(STDERR, sprintf("\n[scale-baseline] N=%d: %.2fs\n", $n, $elapsed));
}

public function scaleProvider(): array
{
    return [
        'N=100'  => [100, 60.0],
        'N=1000' => [1000, 600.0],
    ];
}
```

Each data-provider entry is a separate test invocation; PHPUnit's tearDown runs between invocations, so the fixture cleanup is automatic. Do NOT loop inside a single test method to vary N — the failure mode "N=100 passed, N=1000 failed" is easier to diagnose when the failures are separate test outputs.

### 8. Acceptance gates

Before declaring done:

1. **PHPUnit pass**: the scale-test method passes against the loose threshold. Capture the observed elapsed time in the generator handoff (e.g., "observed baseline 0.12 s for N=100").
2. **`--testdox` discovery**: the scale-test method appears in `phpunit --testdox` output. Missing methods indicate the class is not in the testsuite path.
3. **Cleanup verification**: after the test runs, query the DB for the post type's row count and confirm it matches the pre-test count. The tearDown's `wp_delete_post(force=true)` should fully purge the fixtures.
4. **fwrite(STDERR) baseline log present**: grep the test file for `fwrite\(STDERR` and confirm the baseline log line is present. The log is the audit trail for future regression reviews.

## Composition with Other Templates

- For tasks that pair the scale-test with new REST endpoints (e.g., `ifm-6-3`'s apply-all + scale baseline), compose with `templates/generator/rest-endpoint-php.md`. The REST endpoint template owns the route registration + happy-path tests; this template owns the scale-baseline addition.
- For tasks where the scale-test is the only deliverable (no new endpoints — measuring an existing operation's baseline), this template is sufficient on its own.

## Output

Follow `generator/general.md`'s output format. The "Files changed" list must include the new `tests/<ScaleTest>.php` file and the observed elapsed-time baseline value (so the documentation step can record it in the progress session for historical tracking).
