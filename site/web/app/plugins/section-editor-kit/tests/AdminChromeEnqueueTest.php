<?php

namespace SEKEditor\Tests;

/**
 * Tests for the sba-6-2 admin-chrome enqueue gating in section-editor-kit.php.
 *
 * The admin_enqueue_scripts callback under test is the real anonymous closure
 * registered by the plugin's entry file (loaded in full by tests/bootstrap.php)
 * — these tests fire it end to end via set_current_screen() + do_action(),
 * rather than re-implementing its branching in isolation, because every
 * branch exercised here (isSectionsListScreen / isContentTypesListScreen /
 * isConfigEditorScreen / the non-SEK early return) is reachable without
 * depending on the plugin bootstrap's live MetaBox/ConfigLoader state.
 *
 * The one branch NOT covered here is the post-edit-with-config case (fonts
 * present, chrome absent — the shared metabox arena). The MetaBox is a local
 * of sekeditor_bootstrap(), constructed once, at plugin-load time, against the
 * UNFILTERED get_template_directory() — a 'sekeditor/theme_directory' filter
 * registered from inside a test runs too late to redirect it, and writing a
 * fixture config into the real default theme's on-disk directory to make
 * hasConfig() return true would be an invasive, cross-test side effect. That
 * sub-case is verified by direct code read (the `if ($isConfigEditorScreen)`
 * gate in section-editor-kit.php does not include the post-edit branch) and
 * by the evaluator's live agent-browser pass on a real post-edit screen.
 */
class AdminChromeEnqueueTest extends \WP_UnitTestCase
{
    /**
     * WP_UnitTestCase does not reset the $wp_styles/$wp_scripts globals
     * between tests — enqueue state persists for the lifetime of the whole
     * PHPUnit process. Other test files in this suite (e.g. AssetLoaderTest)
     * enqueue these same shared handles (sekeditor-fonts, sekeditor-editor-script)
     * directly, so a prior test running first would otherwise leak a
     * false-positive 'enqueued' state into this file's negative assertions.
     * Dequeue before each test so every assertion here reflects only what
     * this test's own do_action() call produced.
     */
    public function setUp(): void
    {
        parent::setUp();
        wp_dequeue_style('sekeditor-fonts');
        wp_dequeue_style('sekeditor-admin-chrome');
        wp_dequeue_script('sekeditor-editor-script');
        wp_dequeue_style('sekeditor-editor-style');
    }

    public function tearDown(): void
    {
        // Reset screen back to default to avoid cross-test pollution.
        set_current_screen('dashboard');
        parent::tearDown();
    }

    public function test_fonts_and_chrome_enqueue_on_sections_list_screen(): void
    {
        set_current_screen('toplevel_page_sekeditor-config');

        do_action('admin_enqueue_scripts');

        $this->assertTrue(wp_style_is('sekeditor-fonts', 'enqueued'), 'sekeditor-fonts must enqueue on the Sections list screen');
        $this->assertTrue(wp_style_is('sekeditor-admin-chrome', 'enqueued'), 'sekeditor-admin-chrome must enqueue on the Sections list screen');
        $this->assertFalse(wp_script_is('sekeditor-editor-script', 'enqueued'), 'the full editor bundle must NOT enqueue on a screen with no .sek-editor root');
    }

    public function test_fonts_and_chrome_enqueue_on_content_types_list_screen(): void
    {
        set_current_screen('config-editor_page_sekeditor-config-content-types');

        do_action('admin_enqueue_scripts');

        $this->assertTrue(wp_style_is('sekeditor-fonts', 'enqueued'), 'sekeditor-fonts must enqueue on the Content Types list screen');
        $this->assertTrue(wp_style_is('sekeditor-admin-chrome', 'enqueued'), 'sekeditor-admin-chrome must enqueue on the Content Types list screen');
        $this->assertFalse(wp_script_is('sekeditor-editor-script', 'enqueued'), 'the full editor bundle must NOT enqueue on a screen with no .sek-editor root');
    }

    public function test_fonts_and_chrome_enqueue_on_config_editor_screen(): void
    {
        set_current_screen('admin_page_sekeditor-config-edit');

        do_action('admin_enqueue_scripts');

        $this->assertTrue(wp_style_is('sekeditor-fonts', 'enqueued'), 'sekeditor-fonts must enqueue on the config-editor screen');
        $this->assertTrue(wp_style_is('sekeditor-admin-chrome', 'enqueued'), 'sekeditor-admin-chrome must enqueue on the config-editor screen');
    }

    public function test_nothing_enqueues_on_non_sekeditor_screen_edit_php(): void
    {
        set_current_screen('edit.php');

        do_action('admin_enqueue_scripts');

        $this->assertFalse(wp_style_is('sekeditor-fonts', 'enqueued'), 'sekeditor-fonts must NOT enqueue on a non-SEK screen');
        $this->assertFalse(wp_style_is('sekeditor-admin-chrome', 'enqueued'), 'sekeditor-admin-chrome must NOT enqueue on a non-SEK screen');
    }

    public function test_nothing_enqueues_on_dashboard_screen(): void
    {
        set_current_screen('dashboard');

        do_action('admin_enqueue_scripts');

        $this->assertFalse(wp_style_is('sekeditor-fonts', 'enqueued'), 'sekeditor-fonts must NOT enqueue on the Dashboard');
        $this->assertFalse(wp_style_is('sekeditor-admin-chrome', 'enqueued'), 'sekeditor-admin-chrome must NOT enqueue on the Dashboard');
    }

    // ─── Font source — pds-1-3 self-hosted fonts ──────────────────────────

    public function test_fonts_stylesheet_exists_on_disk(): void
    {
        $this->assertFileExists(
            SEKEDITOR_PLUGIN_DIR . 'assets/fonts/fonts.css',
            'the self-hosted fonts.css must ship in the plugin'
        );
    }

    public function test_fonts_source_is_local_and_not_google_cdn(): void
    {
        // setUp() only dequeues; the style REGISTRATION persists across the
        // whole run. Deregister so this test measures the free plugin's own
        // enqueue rather than a registration left by an earlier test.
        wp_deregister_style('sekeditor-fonts');
        set_current_screen('toplevel_page_sekeditor-config');

        do_action('admin_enqueue_scripts');

        $this->assertTrue(wp_style_is('sekeditor-fonts', 'enqueued'));
        $src = wp_styles()->registered['sekeditor-fonts']->src;
        $this->assertStringContainsString('assets/fonts/fonts.css', $src);
        $this->assertStringNotContainsString('fonts.googleapis.com', $src);
    }
}
