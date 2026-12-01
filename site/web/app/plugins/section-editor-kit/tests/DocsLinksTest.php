<?php

namespace SEKEditor\Tests;

use SEKEditor\DocsLinks;

class DocsLinksTest extends \WP_UnitTestCase
{
    // ── sekeditor_docs_url() ────────────────────────────────────────────────

    public function test_sekeditor_docs_url_joins_base_and_path(): void
    {
        $this->assertSame(SEKEDITOR_DOCS_BASE_URL . 'foo', sekeditor_docs_url('foo'));
    }

    public function test_sekeditor_docs_url_trims_leading_slash_to_avoid_double_slash(): void
    {
        $this->assertSame(SEKEDITOR_DOCS_BASE_URL . 'foo', sekeditor_docs_url('/foo'));
    }

    // The join tests above derive their expected value from the constant, so
    // they cannot see a broken base. This test pins the base URL's shape: the
    // trailing slash is load-bearing, because sekeditor_docs_url() concatenates the
    // path directly after it.
    public function test_sekeditor_docs_base_url_is_https_with_trailing_slash(): void
    {
        $this->assertStringStartsWith('https://', SEKEDITOR_DOCS_BASE_URL);
        $this->assertStringEndsWith('/', SEKEDITOR_DOCS_BASE_URL);
    }

    public function test_sekeditor_docs_url_applies_sekeditor_docs_url_filter(): void
    {
        $callback = function (string $url, string $path): string {
            return 'https://overridden.example/' . $path;
        };
        add_filter('sekeditor_docs_url', $callback, 10, 2);

        $result = sekeditor_docs_url('foo');

        remove_filter('sekeditor_docs_url', $callback, 10);

        $this->assertSame('https://overridden.example/foo', $result);
    }

    // ── DocsLinks registry ───────────────────────────────────────────

    public function test_sek_yml(): void
    {
        $this->assertSame('defining-sections/sek-yml', DocsLinks::get('sekYml'));
    }

    public function test_config_editor(): void
    {
        $this->assertSame('defining-sections/config-editor', DocsLinks::get('configEditor'));
    }

    public function test_config_and_yaml(): void
    {
        $this->assertSame('defining-sections/config-and-yaml', DocsLinks::get('configAndYaml'));
    }

    public function test_field_types(): void
    {
        $this->assertSame('defining-sections/field-types', DocsLinks::get('fieldTypes'));
    }

    public function test_global_sections_authoring(): void
    {
        $this->assertSame('defining-sections/global-sections-authoring', DocsLinks::get('globalSectionsAuthoring'));
    }

    public function test_field_types_catalogue(): void
    {
        $this->assertSame('reference/field-types-catalogue', DocsLinks::get('fieldTypesCatalogue'));
    }

    public function test_configuration(): void
    {
        $this->assertSame('reference/configuration', DocsLinks::get('configuration'));
    }

    public function test_editing_values(): void
    {
        $this->assertSame('editing/editing-values', DocsLinks::get('editingValues'));
    }

    public function test_history_and_clipboard(): void
    {
        $this->assertSame('editing/history-and-clipboard', DocsLinks::get('historyAndClipboard'));
    }

    public function test_live_preview(): void
    {
        $this->assertSame('editing/live-preview', DocsLinks::get('livePreview'));
    }

    public function test_lost_values(): void
    {
        $this->assertSame('editing/lost-values', DocsLinks::get('lostValues'));
    }

    public function test_composing_pages(): void
    {
        $this->assertSame('editing/composing-pages', DocsLinks::get('composingPages'));
    }

    public function test_mass_migration(): void
    {
        $this->assertSame('schema-evolution/mass-migration', DocsLinks::get('massMigration'));
    }

    public function test_global_sections(): void
    {
        $this->assertSame('core-concepts/global-sections', DocsLinks::get('globalSections'));
    }

    public function test_field_type_anchor(): void
    {
        $this->assertSame('reference/field-types-catalogue/#map', DocsLinks::get('fieldTypeAnchor', 'map'));
    }

    // ── Version-gate constant (free-plugin side) ────────────────────

    public function test_sekeditor_version_is_1_0_1(): void
    {
        $this->assertSame('1.0.1', SEKEDITOR_VERSION);
    }
}
