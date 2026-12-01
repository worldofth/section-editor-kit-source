<?php

namespace SEKEditor\Tests;

use SEKEditor\AssetLoader;

class TestableAssetLoader extends AssetLoader
{
    public function __construct(?array $manifest)
    {
        // Skip parent constructor; inject manifest directly
        $this->setManifest($manifest);
    }

    private function setManifest(?array $manifest): void
    {
        $ref = new \ReflectionProperty(AssetLoader::class, 'manifest');
        $ref->setAccessible(true);
        $ref->setValue($this, $manifest);
    }
}

class AssetLoaderTest extends \WP_UnitTestCase
{
    public function test_get_preview_script_url_returns_url_when_manifest_has_entry(): void
    {
        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
            'src/preview/preview.ts' => ['file' => 'assets/preview-def456.js'],
        ]);

        $url = $loader->getPreviewScriptUrl();

        $this->assertNotNull($url);
        $this->assertStringContainsString('dist/assets/preview-def456.js', $url);
    }

    public function test_get_preview_script_url_returns_null_when_manifest_is_null(): void
    {
        $loader = new TestableAssetLoader(null);
        $url = $loader->getPreviewScriptUrl();

        $this->assertNull($url);
    }

    public function test_get_preview_script_url_returns_null_when_entry_missing(): void
    {
        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
        ]);

        $url = $loader->getPreviewScriptUrl();

        $this->assertNull($url);
    }

    public function test_enqueue_still_works_with_preview_entry_in_manifest(): void
    {
        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js', 'css' => ['assets/main-abc123.css']],
            'src/preview/preview.ts' => ['file' => 'assets/preview-def456.js'],
        ]);

        $loader->enqueue();

        $this->assertTrue(wp_script_is('sekeditor-editor-script', 'enqueued'));
        $this->assertTrue(wp_style_is('sekeditor-editor-style', 'enqueued'));
    }

    // ─── enqueueYoastIntegration — gate tests (wpi-4-1 / F-5 remediation) ─────
    //
    // These tests cover the four branches of AssetLoader::enqueueYoastIntegration():
    //  1. manifest is null               → bail silently, no script enqueued
    //  2. WPSEO_VERSION constant absent  → bail silently, no script enqueued
    //  3. WPSEO_VERSION < 24.6           → enqueue + admin_notices warning
    //  4. WPSEO_VERSION >= 24.6          → enqueue, no admin_notices warning
    //
    // The version-gate direction (`'<'`) is the load-bearing detail — a future
    // edit flipping it to `'>'` would silently invert the gate (notice fires on
    // current versions; no notice on old versions). Tests 3 and 4 lock that in.

    public function test_enqueue_yoast_integration_bails_when_manifest_null(): void
    {
        $loader = new TestableAssetLoader(null);

        // WPSEO constant value is irrelevant — the manifest-null guard runs first.
        $loader->enqueueYoastIntegration();

        $this->assertFalse(
            wp_script_is('sekeditor-yoast-integration', 'enqueued'),
            'sekeditor-yoast-integration must not enqueue when the manifest is null'
        );
    }

    public function test_enqueue_yoast_integration_bails_when_manifest_entry_missing(): void
    {
        // Manifest exists but the Yoast entry is absent (e.g., a build without
        // the yoast integration entry). The method must bail at the entry guard.
        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
        ]);

        $loader->enqueueYoastIntegration();

        $this->assertFalse(
            wp_script_is('sekeditor-yoast-integration', 'enqueued'),
            'sekeditor-yoast-integration must not enqueue when the manifest entry is missing'
        );
    }

    public function test_enqueue_yoast_integration_bails_when_wpseo_version_undefined(): void
    {
        // WPSEO_VERSION is a global PHP constant; ensure it is NOT defined for
        // this test (each PHPUnit case runs in the same PHP process, so a prior
        // test or fixture may have set it — guard with defined()).
        if (defined('WPSEO_VERSION')) {
            $this->markTestSkipped(
                'WPSEO_VERSION already defined (cannot be undefined within a single PHP process); '
                . 'run this test in isolation via --filter to exercise the undefined-constant branch'
            );
        }

        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
            'src/integrations/yoast/index.ts' => ['file' => 'assets/yoastIntegration-xyz789.js'],
        ]);

        $loader->enqueueYoastIntegration();

        $this->assertFalse(
            wp_script_is('sekeditor-yoast-integration', 'enqueued'),
            'sekeditor-yoast-integration must not enqueue when WPSEO_VERSION is undefined'
        );
    }

    /**
     * Counts the total number of callbacks registered on the admin_notices
     * action (across all priority buckets). The WP global `$wp_filter` indexes
     * callbacks by priority, so a plain `count($wp_filter['admin_notices']->callbacks)`
     * only counts priority buckets, not total callbacks — two callbacks both at
     * priority 10 still register as one bucket. This helper sums the inner
     * callback arrays so the count reflects real callback additions.
     */
    private function countAdminNoticesCallbacks(): int
    {
        global $wp_filter;
        if (!isset($wp_filter['admin_notices'])) {
            return 0;
        }
        $total = 0;
        foreach ($wp_filter['admin_notices']->callbacks as $priorityBucket) {
            $total += is_array($priorityBucket) ? count($priorityBucket) : 0;
        }
        return $total;
    }

    public function test_enqueue_yoast_integration_emits_admin_notice_when_wpseo_old(): void
    {
        // Define WPSEO_VERSION to a value below the 24.6 minimum baseline.
        // PHP constants cannot be redefined within a process, so this test must
        // be the first / only test that defines WPSEO_VERSION. If a sibling
        // test has already set it to a current value, this test cannot run.
        if (defined('WPSEO_VERSION') && version_compare(WPSEO_VERSION, '24.6', '>=')) {
            $this->markTestSkipped(
                'WPSEO_VERSION already defined to a current value (>=24.6); '
                . 'constant cannot be redefined to an old value within the same PHP process'
            );
        }

        if (!defined('WPSEO_VERSION')) {
            define('WPSEO_VERSION', '20.0'); // < 24.6 → admin-notice branch
        }

        // Sum total callbacks across all priority buckets (see helper docstring).
        $before = $this->countAdminNoticesCallbacks();

        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
            'src/integrations/yoast/index.ts' => ['file' => 'assets/yoastIntegration-xyz789.js'],
        ]);

        if (version_compare(WPSEO_VERSION, '24.6', '<')) {
            $loader->enqueueYoastIntegration();

            $this->assertTrue(
                wp_script_is('sekeditor-yoast-integration', 'enqueued'),
                'sekeditor-yoast-integration must still enqueue on old Yoast versions (defense-in-depth)'
            );

            $after = $this->countAdminNoticesCallbacks();
            $this->assertGreaterThan(
                $before,
                $after,
                'admin_notices callback must be added when WPSEO_VERSION < 24.6 — '
                . 'this asserts the version-gate direction is `<`, not `>`'
            );

            // Regression pin (Strings::get('yoastVersionNotice') wiring): the
            // rendered notice carries the composed literal, not a stale key.
            ob_start();
            do_action('admin_notices');
            $noticeOutput = ob_get_clean();
            $this->assertStringContainsString(
                esc_html('Section Editor Kit: Yoast SEO 24.6 or later is required for full Yoast integration. Please upgrade Yoast SEO.'),
                $noticeOutput
            );
        } else {
            // WPSEO_VERSION was already defined to a current value at process
            // startup; we cannot reach the old-version branch in this run.
            $this->markTestSkipped(
                'WPSEO_VERSION is ' . WPSEO_VERSION . ' (>=24.6); '
                . 'cannot exercise the < 24.6 admin-notice branch in this process'
            );
        }
    }

    public function test_enqueue_yoast_integration_enqueues_when_wpseo_current(): void
    {
        // This test verifies the >=24.6 branch: enqueue fires, no admin notice.
        //
        // PHP constants are immutable within a single PHP process, so this test
        // can only run when WPSEO_VERSION is not yet defined (or was defined
        // to a >=24.6 value by an earlier test). When the sibling old-version
        // test runs first and defines WPSEO_VERSION='20.0', this test is
        // skipped — that is acceptable because the old-version test by itself
        // locks the version-gate direction: a future edit flipping `<` to `>`
        // would invert the notice-fired predicate against the 20.0 fixture, and
        // the assertGreaterThan in the old test would fail.
        //
        // If both branches need simultaneous coverage in a single run, the
        // cleanest path forward is to inject the version through a
        // TestableAssetLoader hook rather than reading WPSEO_VERSION directly —
        // a refactor noted for a future iteration.
        if (!defined('WPSEO_VERSION')) {
            define('WPSEO_VERSION', '27.6');
        }

        if (version_compare(WPSEO_VERSION, '24.6', '<')) {
            $this->markTestSkipped(
                'WPSEO_VERSION is ' . WPSEO_VERSION . ' (<24.6) from a prior test; '
                . 'cannot redefine to a current value within the same PHP process. '
                . 'The old-version test alone locks the version-gate `<` direction.'
            );
        }

        $before = $this->countAdminNoticesCallbacks();

        $loader = new TestableAssetLoader([
            'src/main.tsx' => ['file' => 'assets/main-abc123.js'],
            'src/integrations/yoast/index.ts' => ['file' => 'assets/yoastIntegration-xyz789.js'],
        ]);

        $loader->enqueueYoastIntegration();

        $this->assertTrue(
            wp_script_is('sekeditor-yoast-integration', 'enqueued'),
            'sekeditor-yoast-integration must enqueue when WPSEO_VERSION >= 24.6'
        );

        $after = $this->countAdminNoticesCallbacks();
        $this->assertSame(
            $before,
            $after,
            'admin_notices callback must NOT be added when WPSEO_VERSION >= 24.6 — '
            . 'this asserts the version-gate direction is `<`, not `>` '
            . '(a flipped `>` would erroneously add the notice on current versions)'
        );
    }
}
