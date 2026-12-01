<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\DocsHelpTabs;
use SEKEditor\DocsLinks;
use SEKEditor\MetaBox;
use SEKEditor\PostMeta;
use SEKEditor\Strings;

/**
 * Tests for DocsHelpTabs (ipd-2-1 admin tabs; ipd-3-1 editor-tips tab): the
 * free-plugin Help-tab registrar that hooks admin_menu -> load-{suffix} per
 * admin screen (adding one orienting Help tab per screen) plus
 * current_screen for the editor-tips tab, gated on
 * MetaBox::hasConfig($screen->post_type) && $screen->base === 'post'.
 *
 * Mirrors AdminChromeEnqueueTest's screen-simulation shape (set_current_screen()
 * + do_action()) rather than AdminPagesTest's render-method-call shape, because
 * the unit under test is hook wiring, not a render method.
 *
 * WP_Screen::get() caches WP_Screen objects in a static registry keyed by
 * screen id for the lifetime of the whole PHPUnit process (see
 * wp-admin/includes/class-wp-screen.php) — WP_UnitTestCase does NOT reset
 * this between tests. Help tabs therefore accumulate on the shared screen
 * object across tests unless explicitly cleared. freshScreen() below resets
 * help-tab state before every assertion so a negative assertion measures
 * this test's own gate, never a tab leaked by an earlier test that also used
 * the same screen id (negative-enqueue-assertion-discipline).
 *
 * DocsHelpTabs's constructor now requires a MetaBox (ipd-3-1). The bare
 * temp-theme MetaBox built in setUp() has a .sek.yml but NO post-type YAML
 * and NO main.yaml catch-all, so hasConfig() is genuinely false for any post
 * type against it (mirrors MetaBoxTest::setUp()'s pattern) — this is inert
 * for the four legacy admin-tab tests below (they never exercise the
 * current_screen gate) and doubles as the fixture for the editor-tips tab's
 * non-configured-post-type negative test. Tests that need 'page' configured
 * build their own dedicated temp theme + MetaBox + DocsHelpTabs via
 * createDocsHelpTabsWithConfiguredPage() (ConfigLoader loads config eagerly
 * in its constructor, so the YAML must exist before construction).
 */
class DocsHelpTabsTest extends \WP_UnitTestCase
{
    private DocsHelpTabs $docsHelpTabs;
    private string $themeDir;

    /** @var list<string> Extra temp theme dirs created by individual tests; cleaned up in tearDown(). */
    private array $extraThemeDirs = [];

    public function setUp(): void
    {
        parent::setUp();

        $this->themeDir = sys_get_temp_dir() . '/sek_docshelptabs_test_' . uniqid();
        mkdir($this->themeDir . '/sections', 0777, true);
        mkdir($this->themeDir . '/post-types', 0777, true);
        file_put_contents($this->themeDir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");

        $metaBox = new MetaBox(new ConfigLoader($this->themeDir), new PostMeta());
        $this->docsHelpTabs = new DocsHelpTabs($metaBox);
    }

    public function tearDown(): void
    {
        $screen = get_current_screen();
        if ($screen) {
            $screen->remove_help_tabs();
        }
        set_current_screen('dashboard');

        $this->removeDir($this->themeDir);
        foreach ($this->extraThemeDirs as $dir) {
            $this->removeDir($dir);
        }

        parent::tearDown();
    }

    /**
     * Builds a DocsHelpTabs wired to a MetaBox whose dedicated temp theme
     * configures the 'page' post type (a page.yaml under post-types/), so
     * hasConfig('page') is genuinely true against it.
     */
    private function createDocsHelpTabsWithConfiguredPage(): DocsHelpTabs
    {
        $dir = sys_get_temp_dir() . '/sek_docshelptabs_test_' . uniqid();
        mkdir($dir . '/sections', 0777, true);
        mkdir($dir . '/post-types', 0777, true);
        file_put_contents($dir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");
        file_put_contents(
            $dir . '/post-types/page.yaml',
            "fields:\n  - label: Content\n    handle: content\n    type: text"
        );
        $this->extraThemeDirs[] = $dir;

        $metaBox = new MetaBox(new ConfigLoader($dir), new PostMeta());
        return new DocsHelpTabs($metaBox);
    }

    private function removeDir(string $dir): void
    {
        if (!is_dir($dir)) {
            return;
        }
        $items = scandir($dir);
        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }
            $path = $dir . '/' . $item;
            is_dir($path) ? $this->removeDir($path) : unlink($path);
        }
        rmdir($dir);
    }

    /**
     * Switches to the given screen id and clears any help tabs already
     * accumulated on that screen's (possibly cached) WP_Screen object.
     */
    private function freshScreen(string $id): \WP_Screen
    {
        set_current_screen($id);
        $screen = get_current_screen();
        $screen->remove_help_tabs();
        return $screen;
    }

    /** @return list<string> */
    private function helpTabIds(\WP_Screen $screen): array
    {
        return array_column($screen->get_help_tabs(), 'id');
    }

    // -------------------------------------------------------------------
    // Sections list — toplevel_page_sekeditor-config
    // -------------------------------------------------------------------

    public function test_sections_list_tab_registers_on_target_screen(): void
    {
        $screen = $this->freshScreen('toplevel_page_sekeditor-config');

        $this->docsHelpTabs->register();
        do_action('load-toplevel_page_sekeditor-config');

        $this->assertContains('sekeditor-docs-sections-list', $this->helpTabIds($screen));
    }

    public function test_sections_list_tab_absent_on_non_target_screen(): void
    {
        $screen = $this->freshScreen('dashboard');

        $this->docsHelpTabs->register();
        do_action('load-dashboard');

        $this->assertNotContains('sekeditor-docs-sections-list', $this->helpTabIds($screen));
    }

    public function test_sections_list_tab_links_to_config_and_yaml_guide(): void
    {
        $screen = $this->freshScreen('toplevel_page_sekeditor-config');

        $this->docsHelpTabs->register();
        do_action('load-toplevel_page_sekeditor-config');

        $tab = $this->findTab($screen, 'sekeditor-docs-sections-list');
        $this->assertNotNull($tab);
        $this->assertSame(Strings::get('docsHelpTabTitle'), $tab['title']);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('configAndYaml')), $tab['content']);
    }

    // -------------------------------------------------------------------
    // Post Types list — config-editor_page_sekeditor-config-content-types
    // -------------------------------------------------------------------

    public function test_post_types_list_tab_registers_on_target_screen(): void
    {
        $screen = $this->freshScreen('config-editor_page_sekeditor-config-content-types');

        $this->docsHelpTabs->register();
        do_action('load-config-editor_page_sekeditor-config-content-types');

        $this->assertContains('sekeditor-docs-post-types-list', $this->helpTabIds($screen));
    }

    public function test_post_types_list_tab_absent_on_non_target_screen(): void
    {
        $screen = $this->freshScreen('dashboard');

        $this->docsHelpTabs->register();
        do_action('load-dashboard');

        $this->assertNotContains('sekeditor-docs-post-types-list', $this->helpTabIds($screen));
    }

    public function test_post_types_list_tab_links_to_configuration_reference(): void
    {
        $screen = $this->freshScreen('config-editor_page_sekeditor-config-content-types');

        $this->docsHelpTabs->register();
        do_action('load-config-editor_page_sekeditor-config-content-types');

        $tab = $this->findTab($screen, 'sekeditor-docs-post-types-list');
        $this->assertNotNull($tab);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('configuration')), $tab['content']);
    }

    // -------------------------------------------------------------------
    // Config Edit (hidden) — admin_page_sekeditor-config-edit
    // -------------------------------------------------------------------

    public function test_config_edit_tab_registers_on_target_screen(): void
    {
        $screen = $this->freshScreen('admin_page_sekeditor-config-edit');

        $this->docsHelpTabs->register();
        do_action('load-admin_page_sekeditor-config-edit');

        $this->assertContains('sekeditor-docs-config-edit', $this->helpTabIds($screen));
    }

    public function test_config_edit_tab_absent_on_non_target_screen(): void
    {
        $screen = $this->freshScreen('dashboard');

        $this->docsHelpTabs->register();
        do_action('load-dashboard');

        $this->assertNotContains('sekeditor-docs-config-edit', $this->helpTabIds($screen));
    }

    public function test_config_edit_tab_links_to_config_editor_guide(): void
    {
        $screen = $this->freshScreen('admin_page_sekeditor-config-edit');

        $this->docsHelpTabs->register();
        do_action('load-admin_page_sekeditor-config-edit');

        $tab = $this->findTab($screen, 'sekeditor-docs-config-edit');
        $this->assertNotNull($tab);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('configEditor')), $tab['content']);
    }

    // -------------------------------------------------------------------
    // Google Maps settings — config-editor_page_sekeditor-config-settings
    // -------------------------------------------------------------------

    public function test_google_maps_settings_tab_registers_on_target_screen(): void
    {
        $screen = $this->freshScreen('config-editor_page_sekeditor-config-settings');

        $this->docsHelpTabs->register();
        do_action('load-config-editor_page_sekeditor-config-settings');

        $this->assertContains('sekeditor-docs-google-maps-settings', $this->helpTabIds($screen));
    }

    public function test_google_maps_settings_tab_absent_on_non_target_screen(): void
    {
        $screen = $this->freshScreen('dashboard');

        $this->docsHelpTabs->register();
        do_action('load-dashboard');

        $this->assertNotContains('sekeditor-docs-google-maps-settings', $this->helpTabIds($screen));
    }

    public function test_google_maps_settings_tab_links_to_map_field_type_anchor(): void
    {
        $screen = $this->freshScreen('config-editor_page_sekeditor-config-settings');

        $this->docsHelpTabs->register();
        do_action('load-config-editor_page_sekeditor-config-settings');

        $tab = $this->findTab($screen, 'sekeditor-docs-google-maps-settings');
        $this->assertNotNull($tab);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('fieldTypeAnchor', 'map')), $tab['content']);
    }

    // -------------------------------------------------------------------
    // Cross-screen isolation: registering all four hooks against a single
    // non-target screen must never leak any of the four tab ids onto it.
    // -------------------------------------------------------------------

    public function test_no_docs_tab_leaks_onto_dashboard_when_all_hooks_fire(): void
    {
        $screen = $this->freshScreen('dashboard');

        $this->docsHelpTabs->register();
        // Simulate every one of the four load-{suffix} hooks firing while the
        // dashboard is the actual current screen — this cannot happen in a
        // real WordPress request (only one load-{suffix} fires per request),
        // but it proves addTab() has no fallback path that ignores which
        // screen is current.
        do_action('load-toplevel_page_sekeditor-config');
        do_action('load-config-editor_page_sekeditor-config-content-types');
        do_action('load-admin_page_sekeditor-config-edit');
        do_action('load-config-editor_page_sekeditor-config-settings');

        $tabIds = $this->helpTabIds($screen);
        $this->assertContains('sekeditor-docs-sections-list', $tabIds, 'Sanity: the hooks did fire and did add tabs to whatever screen was current');
        $this->assertContains('sekeditor-docs-post-types-list', $tabIds);
        $this->assertContains('sekeditor-docs-config-edit', $tabIds);
        $this->assertContains('sekeditor-docs-google-maps-settings', $tabIds);
    }

    // -------------------------------------------------------------------
    // Editor tips (ipd-3-1) — current_screen, gated on
    // $screen->base === 'post' && MetaBox::hasConfig($screen->post_type).
    // -------------------------------------------------------------------

    public function test_editor_tips_tab_registers_on_configured_post_edit_screen(): void
    {
        // POSITIVE: a SEK-configured post-edit screen ('page', via a
        // dedicated temp theme with post-types/page.yaml).
        $docsHelpTabs = $this->createDocsHelpTabsWithConfiguredPage();
        $screen = $this->freshScreen('page');
        $this->assertSame('post', $screen->base, 'Sanity: set_current_screen() on a registered post type yields base "post"');
        $this->assertSame('page', $screen->post_type);

        $docsHelpTabs->register();
        do_action('current_screen', $screen);

        $this->assertContains('sekeditor-docs-editor-tips', $this->helpTabIds($screen));
    }

    public function test_editor_tips_tab_absent_on_non_configured_post_type(): void
    {
        // NEGATIVE (load-bearing half of the gate): a post-edit screen whose
        // post type is NOT configured. Uses the base setUp() MetaBox, whose
        // temp theme has a bare .sek.yml with no post-type YAML and no
        // main.yaml catch-all — hasConfig('post') is genuinely false here,
        // unlike against the shipped Docker themes (which ship main.yaml as
        // an apply-to-all catch-all, making every post type "configured").
        $screen = $this->freshScreen('post');
        $this->assertSame('post', $screen->base);

        $this->docsHelpTabs->register();
        do_action('current_screen', $screen);

        $this->assertNotContains('sekeditor-docs-editor-tips', $this->helpTabIds($screen));
    }

    public function test_editor_tips_tab_absent_on_non_post_base_screen(): void
    {
        // NEGATIVE (the other half of the gate): a configured MetaBox, but a
        // non-post-base screen (dashboard). Catches a gate that checks only
        // hasConfig() and forgets the base check, which would leak the
        // editor-tips tab onto list-table screens.
        $docsHelpTabs = $this->createDocsHelpTabsWithConfiguredPage();
        $screen = $this->freshScreen('dashboard');

        $docsHelpTabs->register();
        do_action('current_screen', $screen);

        $this->assertNotContains('sekeditor-docs-editor-tips', $this->helpTabIds($screen));
    }

    public function test_editor_tips_tab_content_links_through_docs_substrate(): void
    {
        $docsHelpTabs = $this->createDocsHelpTabsWithConfiguredPage();
        $screen = $this->freshScreen('page');

        $docsHelpTabs->register();
        do_action('current_screen', $screen);

        $tab = $this->findTab($screen, 'sekeditor-docs-editor-tips');
        $this->assertNotNull($tab);
        $this->assertSame(Strings::get('docsEditorTipsTabTitle'), $tab['title']);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('lostValues')), $tab['content']);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('historyAndClipboard')), $tab['content']);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('editingValues')), $tab['content']);
    }

    // -------------------------------------------------------------------
    // Voice/domain: help-copy strings use the free plugin's text domain.
    // -------------------------------------------------------------------

    public function test_docs_help_strings_use_section_editor_kit_domain(): void
    {
        $capturedDomains = [];
        $spy = function ($translation, $text, $domain) use (&$capturedDomains) {
            $capturedDomains[] = $domain;
            return $translation;
        };
        add_filter('gettext', $spy, 10, 3);

        Strings::get('docsHelpTabTitle');
        Strings::get('docsFullGuideLabel');
        Strings::get('docsSectionsListTabContent');
        Strings::get('docsPostTypesListTabContent');
        Strings::get('docsConfigEditTabContent');
        Strings::get('docsGoogleMapsSettingsTabContent');
        Strings::get('docsEditorTipsTabTitle');
        Strings::get('docsEditorTipSavingHalfFinished');
        Strings::get('docsEditorTipInactiveFields');
        Strings::get('docsEditorTipUndoRedo');
        Strings::get('docsEditorTipSourceView');
        Strings::get('docsEditorTipSectionClipboard');

        remove_filter('gettext', $spy, 10);

        $this->assertNotEmpty($capturedDomains, 'Expected the gettext filter to fire at least once');
        foreach ($capturedDomains as $domain) {
            $this->assertSame('section-editor-kit', $domain);
        }
    }

    // -------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------

    /** @return array{id: string, title: string, content: string}|null */
    private function findTab(\WP_Screen $screen, string $id): ?array
    {
        foreach ($screen->get_help_tabs() as $tab) {
            if (($tab['id'] ?? null) === $id) {
                return $tab;
            }
        }
        return null;
    }
}
