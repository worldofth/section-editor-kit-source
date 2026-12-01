<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class AssetLoader
{
    private ?array $manifest = null;

    public function __construct()
    {
        $manifestPath = SEKEDITOR_PLUGIN_DIR . 'dist/.vite/manifest.json';

        if (file_exists($manifestPath)) {
            $this->manifest = json_decode(file_get_contents($manifestPath), true);
        }
    }

    public function enqueue(): void
    {
        if ($this->manifest === null) {
            return;
        }

        $entry = $this->manifest['src/main.tsx'] ?? null;

        if ($entry === null) {
            return;
        }

        $jsUrl = SEKEDITOR_PLUGIN_URL . 'dist/' . $entry['file'];

        // Version must be null for ESM modules. WordPress appends ?ver= to script
        // URLs, but ES module identity is URL-based: the browser treats
        // main-abc.js?ver=1.0.0 and main-abc.js as two separate modules.
        // When a lazy-loaded chunk does `import ... from "./main-abc.js"`, it
        // resolves without the query string, causing the main bundle to load
        // twice — creating two React instances and "Invalid hook call" (#321).
        // The content hash in the filename already handles cache-busting.
        wp_enqueue_script(
            'sekeditor-editor-script',
            $jsUrl,
            ['wp-api-fetch'],
            // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Vite ES module: a ?ver= query string gives the bundle a second module URL and loads it twice (see above); the content-hashed filename busts the cache
            null,
            true
        );

        if (!empty($entry['css'])) {
            foreach ($entry['css'] as $index => $cssFile) {
                $handle = $index === 0 ? 'sekeditor-editor-style' : 'sekeditor-editor-style-' . $index;
                $cssUrl = SEKEDITOR_PLUGIN_URL . 'dist/' . $cssFile;

                wp_enqueue_style(
                    $handle,
                    $cssUrl,
                    [],
                    SEKEDITOR_VERSION
                );
            }
        }

        // Brand fonts: Manrope (body/UI), Roboto Mono (technical registers),
        // Bitter 500/600 (PHP admin dashboard page titles — Phase 6). One
        // request for all SEK surfaces. This call sits inside enqueue(),
        // which is only reached via the screen-gated admin_enqueue_scripts
        // callback in section-editor-kit.php — no additional gate needed here.
        $this->enqueueFonts();
    }

    /**
     * Enqueues the shared brand-font stylesheet (Manrope, Roboto Mono,
     * Bitter 500/600), self-hosted from assets/fonts/ so no admin screen
     * calls a third-party font CDN. Extracted so enqueue() (editor screens)
     * and enqueueAdminChrome() (PHP-rendered admin pages with no editor
     * root: Sections list, Content Types list) share one definition of the
     * handle and URL rather than risking drift between two call sites.
     *
     * The version is SEKEDITOR_VERSION so a release that changes the font files
     * busts the browser cache (a local file, unlike a static CDN URL, needs
     * that).
     */
    private function enqueueFonts(): void
    {
        wp_enqueue_style(
            'sekeditor-fonts',
            SEKEDITOR_PLUGIN_URL . 'assets/fonts/fonts.css',
            [],
            SEKEDITOR_VERSION
        );
    }

    /**
     * Enqueues the brand fonts plus the static admin-chrome stylesheet
     * (Bitter 500 page titles + the functional-register body touch — Phase 6,
     * php-admin-pages) on a plain PHP-rendered SEK admin page.
     *
     * Deliberately does NOT enqueue the editor bundle (sekeditor-editor-script /
     * sekeditor-editor-style) — the Sections list and Content Types list pages
     * mount no .sek-editor React root, so loading the full bundle there
     * would be dead weight.
     *
     * Callers must NOT invoke this on post-edit screens: the page title
     * there is WordPress's own ("Edit Page"), not ours, and Bitter must not
     * reach it (see the admin_enqueue_scripts gating in
     * section-editor-kit.php for the screen-ID split).
     */
    public function enqueueAdminChrome(): void
    {
        $this->enqueueFonts();

        wp_enqueue_style(
            'sekeditor-admin-chrome',
            SEKEDITOR_PLUGIN_URL . 'assets/admin-chrome.css',
            [],
            SEKEDITOR_VERSION
        );
    }

    public function enqueueYoastIntegration(): void
    {
        if ($this->manifest === null) {
            return;
        }

        $entry = $this->manifest['src/integrations/yoast/index.ts'] ?? null;

        if ($entry === null) {
            // Manifest entry absent — likely a dev/pre-build environment or the
            // Vite entry has not been built yet. Bail silently; the integration
            // will be available after `npm run build:free`.
            return;
        }

        // Gate: only enqueue when Yoast SEO is installed and active.
        // If the constant is absent the bundle would load on every post-edit
        // screen with no Yoast consumer present — wasted bandwidth.
        if (!defined('WPSEO_VERSION')) {
            return;
        }

        // Version-gate notice: Yoast <24.6 is below the minimum baseline used
        // by the yoast-acf-analysis integration. Still enqueue (the integration
        // may partially work on older versions), but emit a user-visible prompt
        // to upgrade so the user has a clear signal rather than silent failure.
        if (version_compare(WPSEO_VERSION, '24.6', '<')) {
            add_action('admin_notices', function (): void {
                echo '<div class="notice notice-warning is-dismissible"><p>';
                echo esc_html(Strings::get('yoastVersionNotice'));
                echo '</p></div>';
            });
        }

        $jsUrl = SEKEDITOR_PLUGIN_URL . 'dist/' . $entry['file'];

        // Version must be null for ESM modules. See the rationale comment in
        // enqueue() above — the same URL-identity discipline
        // applies here. The content hash in the Vite-emitted filename handles
        // cache-busting; ?ver= would create a duplicate-module trap.
        wp_enqueue_script(
            'sekeditor-yoast-integration',
            $jsUrl,
            ['wp-api-fetch'],
            // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Vite ES module: a ?ver= query string gives the bundle a second module URL and loads it twice (see above); the content-hashed filename busts the cache
            null,
            true
        );

        // Mirror the CSS-enqueue branch from enqueue() for parity.
        // The integration entry ships no CSS (wpi-4-2 shipped without adding CSS),
        // so this branch is an intentional parity no-op mirroring enqueue().
        if (!empty($entry['css'])) {
            foreach ($entry['css'] as $index => $cssFile) {
                $handle = $index === 0 ? 'sekeditor-yoast-integration-style' : 'sekeditor-yoast-integration-style-' . $index;
                $cssUrl = SEKEDITOR_PLUGIN_URL . 'dist/' . $cssFile;

                wp_enqueue_style(
                    $handle,
                    $cssUrl,
                    [],
                    SEKEDITOR_VERSION
                );
            }
        }
    }

    public function getPreviewScriptUrl(): ?string
    {
        if ($this->manifest === null) {
            return null;
        }

        $entry = $this->manifest['src/preview/preview.ts'] ?? null;

        if ($entry === null) {
            return null;
        }

        return SEKEDITOR_PLUGIN_URL . 'dist/' . $entry['file'];
    }
}
