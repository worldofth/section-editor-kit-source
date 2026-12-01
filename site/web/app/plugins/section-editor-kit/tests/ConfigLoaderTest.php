<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;

class ConfigLoaderTest extends \WP_UnitTestCase
{
    private string $themeDir;

    public function setUp(): void
    {
        parent::setUp();

        $this->themeDir = sys_get_temp_dir() . '/sek-config-test-' . uniqid();
        mkdir($this->themeDir . '/sections', 0755, true);
        mkdir($this->themeDir . '/post-types', 0755, true);

        file_put_contents($this->themeDir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");
    }

    public function tearDown(): void
    {
        $this->removeDir($this->themeDir);
        parent::tearDown();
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
            if (is_dir($path)) {
                $this->removeDir($path);
            } else {
                unlink($path);
            }
        }
        rmdir($dir);
    }

    /**
     * Helper: writes a post-type YAML with a single sections-type field wrapping
     * the given section handles. This is the new format that replaced the old
     * top-level `sections:` array.
     */
    private function writeFieldsPostType(string $filename, array $sectionHandles, array $extra = []): void
    {
        $sectionsYaml = '';
        foreach ($sectionHandles as $handle) {
            $sectionsYaml .= "      - {$handle}\n";
        }

        $yaml = "fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n{$sectionsYaml}";

        foreach ($extra as $key => $value) {
            if (is_bool($value)) {
                $yaml .= "{$key}: " . ($value ? 'true' : 'false') . "\n";
            } else {
                $yaml .= "{$key}: {$value}\n";
            }
        }

        file_put_contents($this->themeDir . '/post-types/' . $filename, $yaml);
    }

    public function test_get_section_returns_correct_structure(): void
    {
        $yaml = <<<YAML
label: Hero Section
handle: hero
templatePath: sections.hero
category: heroes
icon: layout
fields:
  - label: Heading
    handle: heading
    type: text
    description: Main heading displayed prominently at the top
YAML;
        file_put_contents($this->themeDir . '/sections/hero.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        $this->assertIsArray($result);
        $this->assertSame('Hero Section', $result['label']);
        $this->assertSame('hero', $result['handle']);
        $this->assertSame('sections.hero', $result['templatePath']);
        $this->assertSame('heroes', $result['category']);
        $this->assertSame('layout', $result['icon']);
        $this->assertCount(1, $result['fields']);
        $this->assertSame('Heading', $result['fields'][0]['label']);
        $this->assertSame('text', $result['fields'][0]['type']);
    }

    public function test_get_config_for_post_type_with_fields_and_sections(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        file_put_contents($this->themeDir . '/sections/tabs.yaml', "label: Tabs\nhandle: tabs\n");
        $this->writeFieldsPostType('page.yaml', ['hero', 'tabs']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('fields', $result);
        $this->assertArrayNotHasKey('sections', $result);
        $this->assertCount(1, $result['fields']);

        $sectionsField = $result['fields'][0];
        $this->assertSame('sections', $sectionsField['type']);
        $this->assertSame('content', $sectionsField['handle']);
        $this->assertCount(2, $sectionsField['sections']);
        $this->assertSame('Hero', $sectionsField['sections'][0]['label']);
        $this->assertSame('Tabs', $sectionsField['sections'][1]['label']);
    }

    public function test_fallback_to_main_yaml_when_post_type_missing(): void
    {
        file_put_contents($this->themeDir . '/sections/fallback.yaml', "label: Fallback\nhandle: fallback\n");
        $this->writeFieldsPostType('main.yaml', ['fallback']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('nonexistent');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('fields', $result);
        $sectionsField = $result['fields'][0];
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Fallback', $sectionsField['sections'][0]['label']);
    }

    public function test_post_type_specific_takes_precedence_over_main(): void
    {
        file_put_contents($this->themeDir . '/sections/specific.yaml', "label: Specific\nhandle: specific\n");
        file_put_contents($this->themeDir . '/sections/generic.yaml', "label: Generic\nhandle: generic\n");
        $this->writeFieldsPostType('page.yaml', ['specific']);
        $this->writeFieldsPostType('main.yaml', ['generic']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $sectionsField = $result['fields'][0];
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Specific', $sectionsField['sections'][0]['label']);
    }

    public function test_get_config_for_main_does_not_fallback(): void
    {
        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('main');

        $this->assertNull($result);
    }

    public function test_returns_null_when_no_configs_exist(): void
    {
        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertNull($result);
    }

    public function test_missing_section_handles_are_skipped(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        // 'missing_component' has no YAML file
        $this->writeFieldsPostType('page.yaml', ['hero', 'missing_component', 'hero']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $sectionsField = $result['fields'][0];
        $this->assertCount(2, $sectionsField['sections']);
        $this->assertSame('Hero', $sectionsField['sections'][0]['label']);
        $this->assertSame('Hero', $sectionsField['sections'][1]['label']);
    }

    public function test_malformed_section_yaml_is_skipped(): void
    {
        file_put_contents($this->themeDir . '/sections/good.yaml', "label: Good\nhandle: good\n");
        file_put_contents($this->themeDir . '/sections/bad.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");
        $this->writeFieldsPostType('page.yaml', ['good', 'bad']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $sectionsField = $result['fields'][0];
        // The bad section should be skipped, only 'good' remains
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Good', $sectionsField['sections'][0]['label']);
    }

    public function test_malformed_post_type_yaml_falls_back_to_main(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        file_put_contents($this->themeDir . '/post-types/page.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");
        $this->writeFieldsPostType('main.yaml', ['hero']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $sectionsField = $result['fields'][0];
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Hero', $sectionsField['sections'][0]['label']);
    }

    public function test_malformed_post_type_yaml_returns_null_without_main(): void
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertNull($result);
    }

    public function test_empty_fields_returns_empty_array(): void
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "fields: []\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertSame([], $result['fields']);
    }

    public function test_empty_post_types_directory_returns_null(): void
    {
        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertNull($result);
    }

    public function test_get_section_returns_null_for_missing_handle(): void
    {
        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('nonexistent');

        $this->assertNull($result);
    }

    // --- Theme-aware config resolution tests ---

    private function writeSekYml(string $content = "postTypes: post-types\nsections: sections\n"): void
    {
        file_put_contents($this->themeDir . '/.sek.yml', $content);
    }

    public function test_theme_section_config_loaded_via_sek_yml(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Theme Hero\nhandle: hero\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        $this->assertIsArray($result);
        $this->assertSame('hero', $result['handle']);
        $this->assertSame('Theme Hero', $result['label']);
    }

    public function test_glob_discovery_finds_nested_subdirectories(): void
    {
        mkdir($this->themeDir . '/sections/heroes', 0755, true);
        mkdir($this->themeDir . '/sections/ctas', 0755, true);
        file_put_contents($this->themeDir . '/sections/heroes/hero.yaml', "label: Hero\nhandle: hero\n");
        file_put_contents($this->themeDir . '/sections/ctas/cta.yaml', "label: CTA\nhandle: cta\n");

        $loader = new ConfigLoader($this->themeDir);

        $hero = $loader->getSection('hero');
        $cta = $loader->getSection('cta');

        $this->assertIsArray($hero);
        $this->assertSame('Hero', $hero['label']);
        $this->assertIsArray($cta);
        $this->assertSame('CTA', $cta['label']);
    }

    public function test_handle_based_lookup_when_filename_differs(): void
    {
        file_put_contents($this->themeDir . '/sections/my-hero.yaml', "label: My Hero\nhandle: hero-section\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero-section');

        $this->assertIsArray($result);
        $this->assertSame('My Hero', $result['label']);
        $this->assertSame('hero-section', $result['handle']);
    }

    public function test_no_sek_yml_produces_empty_loader(): void
    {
        // Remove the default .sek.yml written by setUp
        unlink($this->themeDir . '/.sek.yml');

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        $this->assertNull($result);
    }

    public function test_malformed_sek_yml_produces_empty_loader(): void
    {
        $this->writeSekYml("key: value\n  bad indent: broken\n\ttab: mixed");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        $this->assertNull($result);
    }

    public function test_sek_yml_missing_sections_key_returns_null(): void
    {
        $this->writeSekYml("postTypes: post-types\n");

        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        $this->assertNull($result);
    }

    public function test_yaml_without_handle_field_skipped_in_discovery(): void
    {
        file_put_contents($this->themeDir . '/sections/no-handle.yaml', "label: No Handle\ncategory: misc\n");
        file_put_contents($this->themeDir . '/sections/has-handle.yaml', "label: Has Handle\nhandle: valid\n");

        $loader = new ConfigLoader($this->themeDir);

        $valid = $loader->getSection('valid');
        $this->assertIsArray($valid);
        $this->assertSame('Has Handle', $valid['label']);

        // The no-handle file cannot be discovered by any handle
        $noHandle = $loader->getSection('no-handle');
        $this->assertNull($noHandle);
    }

    public function test_malformed_section_yaml_triggers_admin_notice(): void
    {
        file_put_contents($this->themeDir . '/sections/bad.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");

        new ConfigLoader($this->themeDir);

        $this->assertGreaterThan(0, has_action('admin_notices'));
    }

    public function test_post_type_yml_extension_loaded(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yml', ['hero']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $sectionsField = $result['fields'][0];
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Hero', $sectionsField['sections'][0]['label']);
    }

    public function test_preview_config_flows_through_assembled_result(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yaml', ['hero'], ['preview' => true, 'previewDebounce' => 300]);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('preview', $result);
        $this->assertSame(true, $result['preview']);
        $this->assertArrayHasKey('previewDebounce', $result);
        $this->assertSame(300, $result['previewDebounce']);
        $this->assertCount(1, $result['fields']);
    }

    public function test_absent_preview_omits_keys_from_assembled_result(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yaml', ['hero']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertArrayNotHasKey('preview', $result);
        $this->assertArrayNotHasKey('previewDebounce', $result);
    }

    public function test_preview_without_debounce_only_includes_preview(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yaml', ['hero'], ['preview' => true]);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('preview', $result);
        $this->assertSame(true, $result['preview']);
        $this->assertArrayNotHasKey('previewDebounce', $result);
    }

    public function test_preview_false_flows_through_assembled_result(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yaml', ['hero'], ['preview' => false]);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('preview', $result);
        $this->assertSame(false, $result['preview']);
    }

    public function test_duplicate_handle_in_theme_warns_and_last_wins(): void
    {
        mkdir($this->themeDir . '/sections/heroes', 0755, true);
        mkdir($this->themeDir . '/sections/alt', 0755, true);
        file_put_contents($this->themeDir . '/sections/heroes/hero.yaml', "label: First Hero\nhandle: hero\n");
        file_put_contents($this->themeDir . '/sections/alt/hero.yaml', "label: Second Hero\nhandle: hero\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        // One of the two wins (filesystem-dependent order) — the key point is
        // that it doesn't crash and the admin notice was triggered.
        $this->assertIsArray($result);
        $this->assertSame('hero', $result['handle']);
        $this->assertContains($result['label'], ['First Hero', 'Second Hero']);

        // Regression pin (Strings::get('duplicateSectionHandle', ...) wiring):
        // the composed notice text carries the handle and basename, not a
        // stale key or an empty string.
        ob_start();
        do_action('admin_notices');
        $noticeOutput = ob_get_clean();
        $this->assertStringContainsString(
            esc_html('Section Editor Kit: Duplicate section handle "hero" in theme:'),
            $noticeOutput
        );
    }

    // --- Fields-based resolution tests ---

    public function test_non_sections_fields_pass_through_unchanged(): void
    {
        $yaml = <<<YAML
fields:
  - label: Title
    handle: title
    type: text
  - label: Content
    handle: content
    type: sections
    sections:
      - hero
YAML;
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertCount(2, $result['fields']);
        $this->assertSame('text', $result['fields'][0]['type']);
        $this->assertSame('Title', $result['fields'][0]['label']);
        $this->assertSame('sections', $result['fields'][1]['type']);
        $this->assertCount(1, $result['fields'][1]['sections']);
    }

    public function test_children_field_sections_are_resolved(): void
    {
        file_put_contents($this->themeDir . '/sections/card.yaml', "label: Card\nhandle: card\nfields:\n  - label: Title\n    handle: title\n    type: text\n");

        $yaml = <<<YAML
fields:
  - label: Items
    handle: items
    type: children
    sections:
      - card
YAML;
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertCount(1, $result['fields']);
        $childrenField = $result['fields'][0];
        $this->assertSame('children', $childrenField['type']);
        $this->assertCount(1, $childrenField['sections']);
        $this->assertSame('Card', $childrenField['sections'][0]['label']);
        $this->assertSame('card', $childrenField['sections'][0]['handle']);
        $this->assertCount(1, $childrenField['sections'][0]['fields']);
    }

    public function test_tabs_field_resolves_nested_sections(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");

        $yaml = <<<YAML
fields:
  - label: Settings
    handle: settings
    type: tabs
    fields:
      - label: Tab 1
        handle: tab1
        type: tab
        fields:
          - label: Content
            handle: content
            type: sections
            sections:
              - hero
YAML;
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $tabsField = $result['fields'][0];
        $this->assertSame('tabs', $tabsField['type']);
        $tab1 = $tabsField['fields'][0];
        $sectionsField = $tab1['fields'][0];
        $this->assertSame('sections', $sectionsField['type']);
        $this->assertCount(1, $sectionsField['sections']);
        $this->assertSame('Hero', $sectionsField['sections'][0]['label']);
    }

    public function test_post_type_with_no_fields_key_returns_empty_fields(): void
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "preview: true\n");

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $this->assertIsArray($result);
        $this->assertSame([], $result['fields']);
        $this->assertSame(true, $result['preview']);
    }

    // --- Sections-inside-children validation tests ---

    public function test_sections_inside_children_throws_runtime_exception(): void
    {
        file_put_contents($this->themeDir . '/sections/nested.yaml', "label: Nested\nhandle: nested\nfields:\n  - label: Bad\n    handle: bad\n    type: sections\n    sections: []\n");

        $yaml = <<<YAML
fields:
  - label: Items
    handle: items
    type: children
    sections:
      - nested
YAML;
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage("Field 'sections' type cannot be nested inside a 'children' field. Found 'bad' at invalid nesting level.");

        $loader->getConfigForPostType('page');
    }

    public function test_sections_inside_tabs_at_root_is_allowed(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");

        $yaml = <<<YAML
fields:
  - label: Settings
    handle: settings
    type: tabs
    fields:
      - label: Tab 1
        handle: tab1
        type: tab
        fields:
          - label: Content
            handle: content
            type: sections
            sections:
              - hero
YAML;
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        // Should not throw — sections inside tabs at root level is valid
        $this->assertIsArray($result);
    }

    public function test_deeply_nested_children_tabs_sections_throws(): void
    {
        // children > section with tabs > tab with sections — should throw
        $sectionYaml = <<<YAML
label: Nested Section
handle: nested
fields:
  - label: Inner Tabs
    handle: inner_tabs
    type: tabs
    fields:
      - label: Tab A
        handle: tab_a
        type: tab
        fields:
          - label: Deep Sections
            handle: deep_sections
            type: sections
            sections: []
YAML;
        file_put_contents($this->themeDir . '/sections/nested.yaml', $sectionYaml);

        $yaml = <<<YAML
fields:
  - label: Items
    handle: items
    type: children
    sections:
      - nested
YAML;
        file_put_contents($this->themeDir . '/post-types/page.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage("Field 'sections' type cannot be nested inside a 'children' field. Found 'deep_sections' at invalid nesting level.");

        $loader->getConfigForPostType('page');
    }

    public function test_sections_at_root_level_is_valid(): void
    {
        file_put_contents($this->themeDir . '/sections/hero.yaml', "label: Hero\nhandle: hero\n");
        $this->writeFieldsPostType('page.yaml', ['hero']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        // Should not throw
        $this->assertIsArray($result);
        $this->assertCount(1, $result['fields']);
    }

    public function test_nested_sections_field_handles_are_resolved_recursively(): void
    {
        // Top-level section references `kitchen-sink`; kitchen-sink has a
        // nested `sections`-type field referencing `cta-1`. Both must be
        // resolved to full section configs before reaching the browser.
        file_put_contents($this->themeDir . '/sections/cta-1.yaml', "label: CTA\nhandle: cta-1\nfields:\n  - label: Heading\n    handle: heading\n    type: text\n");
        $ksYaml = "label: Kitchen Sink\nhandle: kitchen-sink\nfields:\n  - label: Nested\n    handle: nestedSections\n    type: sections\n    sections:\n      - cta-1\n";
        file_put_contents($this->themeDir . '/sections/kitchen-sink.yaml', $ksYaml);

        $this->writeFieldsPostType('page.yaml', ['kitchen-sink']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $kitchenSink = $result['fields'][0]['sections'][0];
        $this->assertSame('kitchen-sink', $kitchenSink['handle']);

        $nested = $kitchenSink['fields'][0];
        $this->assertSame('sections', $nested['type']);
        $this->assertIsArray($nested['sections']);
        $this->assertCount(1, $nested['sections']);

        // The nested `sections: [cta-1]` string reference must be expanded to
        // a full section config (not a bare string) so JS consumers don't crash.
        $this->assertIsArray($nested['sections'][0]);
        $this->assertSame('cta-1', $nested['sections'][0]['handle']);
        $this->assertSame('Heading', $nested['sections'][0]['fields'][0]['label']);
    }

    public function test_nested_children_field_handles_are_resolved_recursively(): void
    {
        file_put_contents($this->themeDir . '/sections/child-item.yaml', "label: Child Item\nhandle: child-item\nfields:\n  - label: Title\n    handle: title\n    type: text\n");
        $parentYaml = "label: Parent\nhandle: parent\nfields:\n  - label: Children\n    handle: items\n    type: children\n    sections:\n      - child-item\n";
        file_put_contents($this->themeDir . '/sections/parent.yaml', $parentYaml);

        $this->writeFieldsPostType('page.yaml', ['parent']);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getConfigForPostType('page');

        $parent = $result['fields'][0]['sections'][0];
        $childrenField = $parent['fields'][0];

        $this->assertSame('children', $childrenField['type']);
        $this->assertCount(1, $childrenField['sections']);
        $this->assertIsArray($childrenField['sections'][0]);
        $this->assertSame('child-item', $childrenField['sections'][0]['handle']);
    }

    // =========================================================================
    // Post types carrying global-section fields (free keeps the generic path)
    // =========================================================================

    /**
     * AC-8 (scope check): Regular post-type configs containing global-section
     * typed fields do NOT throw when fetched via getConfigForPostType(). The
     * globals-of-globals validation is an extension concern (Pro's
     * GlobalConfig::load()); the generic assembly path never runs it.
     */
    public function test_regular_post_type_with_global_section_field_does_not_throw(): void
    {
        // A 'main.yaml' that has a global-section-typed field (legitimate:
        // editors reference globals from a page).
        $yaml = <<<YAML
fields:
  - label: Sections
    handle: content
    type: sections
    sections: []
  - label: Hero Global
    handle: hero-global
    type: global-section
YAML;
        file_put_contents($this->themeDir . '/post-types/main.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);

        // Must NOT throw — this is the correct usage; global-section fields are
        // valid inside regular post-type configs.
        $result = $loader->getConfigForPostType('main');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('fields', $result);
        $this->assertCount(2, $result['fields']);
        $this->assertSame('global-section', $result['fields'][1]['type']);
    }

    /**
     * AC-8 extended: getConfigForPostType('global') also does NOT run any
     * globals-of-globals validation — it returns the assembled config without
     * the validation layer an extension adds on top (see Pro's GlobalConfig).
     * This is why Pro's helper carries its own validator.
     */
    public function test_get_config_for_post_type_global_does_not_invoke_global_validator(): void
    {
        // global.yaml with a global-section field but no sections field.
        // getConfigForPostType('global') should return a result (falling back to
        // main if global is absent, or assembling it directly), without throwing
        // the global-section validator error.
        $globalYaml = <<<YAML
fields:
  - label: Sections
    handle: content
    type: sections
    sections: []
  - label: Global Ref
    handle: global-ref
    type: global-section
YAML;
        file_put_contents($this->themeDir . '/post-types/global.yaml', $globalYaml);

        $loader = new ConfigLoader($this->themeDir);

        // getConfigForPostType runs no globals-of-globals validation —
        // it should return the config without throwing.
        $result = $loader->getConfigForPostType('global');

        $this->assertIsArray($result);
        $this->assertSame('global-section', $result['fields'][1]['type']);
    }

    // =========================================================================
    // Migration conflict validation (ifm-1-4)
    // =========================================================================

    /**
     * A config with two migration rules whose `to` paths collide is rejected at
     * load time with a RuntimeException.
     */
    public function test_conflict_in_migrations_raises_error(): void
    {
        $yaml = <<<YAML
label: Hero
handle: hero
migrations:
  - from: a
    to: b
  - from: c
    to: b
fields: []
YAML;
        file_put_contents($this->themeDir . '/sections/hero.yaml', $yaml);

        // The exception message is esc_html()'d at the throw site (an uncaught
        // exception can reach the HTML error page), so the quotes arrive as &quot;.
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Migration conflict in config &quot;hero&quot;');
        $this->expectExceptionMessage('&quot;b&quot;');

        new ConfigLoader($this->themeDir);
    }

    /**
     * A config with multiple non-conflicting migration rules loads without error.
     */
    public function test_non_conflicting_migrations_load_cleanly(): void
    {
        $yaml = <<<YAML
label: Hero
handle: hero
migrations:
  - from: heading
    to: title
  - from: subheading
    to: subtitle
  - from: old_cta
    delete: true
fields: []
YAML;
        file_put_contents($this->themeDir . '/sections/hero.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        // Should not throw and should return the section.
        $this->assertIsArray($result);
        $this->assertSame('hero', $result['handle']);
        $this->assertCount(3, $result['migrations']);
    }

    /**
     * Two delete rules with the same `from` value do NOT conflict — only `to`
     * collisions are conflicts. Idempotent deletions are allowed.
     */
    public function test_delete_rules_do_not_conflict_with_each_other_on_from(): void
    {
        $yaml = <<<YAML
label: Hero
handle: hero
migrations:
  - from: old_heading
    delete: true
  - from: old_heading
    delete: true
fields: []
YAML;
        file_put_contents($this->themeDir . '/sections/hero.yaml', $yaml);

        $loader = new ConfigLoader($this->themeDir);
        $result = $loader->getSection('hero');

        // Should not throw — delete rules are not subject to from-collision conflicts.
        $this->assertIsArray($result);
        $this->assertSame('hero', $result['handle']);
        $this->assertCount(2, $result['migrations']);
    }

    // =========================================================================
    // getPostTypeHandles — ifm-7.7-1
    // =========================================================================

    /**
     * getPostTypeHandles() returns an empty array when no post-types are registered.
     */
    public function test_getPostTypeHandles_returns_empty_when_no_post_types(): void
    {
        $loader = new ConfigLoader($this->themeDir);

        $this->assertSame([], $loader->getPostTypeHandles());
    }

    /**
     * getPostTypeHandles() returns all registered handles sorted alphabetically,
     * excluding 'global'.
     */
    public function test_getPostTypeHandles_returns_sorted_handles_excluding_global(): void
    {
        file_put_contents($this->themeDir . '/post-types/post.yaml', "fields: []\n");
        file_put_contents($this->themeDir . '/post-types/page.yaml', "fields: []\n");
        file_put_contents($this->themeDir . '/post-types/sek_e2e_test.yaml', "fields: []\n");
        file_put_contents($this->themeDir . '/post-types/global.yaml', "fields: []\n");

        $loader = new ConfigLoader($this->themeDir);

        $this->assertSame(
            ['page', 'post', 'sek_e2e_test'],
            $loader->getPostTypeHandles(),
            'getPostTypeHandles must return sorted handles excluding global'
        );
    }

    /**
     * getPostTypeHandles() returns a single handle when only one post-type is
     * registered (and it is not global).
     */
    public function test_getPostTypeHandles_single_non_global_handle(): void
    {
        file_put_contents($this->themeDir . '/post-types/main.yaml', "fields: []\n");

        $loader = new ConfigLoader($this->themeDir);

        $this->assertSame(['main'], $loader->getPostTypeHandles());
    }

    // ---------------------------------------------------------------------
    // Relative svgPath resolution (the editor read path)
    // ---------------------------------------------------------------------

    private const THEME_URI = 'https://kit.example.test/app/themes/kit';

    /** Writes a hero section (icon field), a page post type holding it and a global post type. */
    private function writeIconFixture(): void
    {
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields:\n  - label: Icon\n    handle: icon\n    type: icon\n"
            . "    options:\n      svgPath: public/icons/sprite.svg\n      icons:\n        - label: Home\n          value: home\n"
        );
        $this->writeFieldsPostType('page.yaml', ['hero']);
        file_put_contents(
            $this->themeDir . '/post-types/global.yaml',
            "fields:\n  - label: Allowed\n    handle: allowed\n    type: sections\n    sections:\n      - hero\n"
        );
    }

    private function filterThemeUri(): \Closure
    {
        $filter = static fn(): string => self::THEME_URI;
        add_filter('sekeditor/theme_uri', $filter);

        return $filter;
    }

    public function test_sekeditor_theme_uri_honours_the_sekeditor_theme_uri_filter(): void
    {
        $this->assertSame(get_template_directory_uri(), sekeditor_theme_uri());

        $filter = $this->filterThemeUri();
        $this->assertSame(self::THEME_URI, sekeditor_theme_uri());

        remove_filter('sekeditor/theme_uri', $filter);
        $this->assertSame(get_template_directory_uri(), sekeditor_theme_uri());
    }

    public function test_default_loader_resolves_svg_path_in_every_getter(): void
    {
        $this->writeIconFixture();
        $filter = $this->filterThemeUri();

        $loader = new ConfigLoader($this->themeDir);
        $expected = self::THEME_URI . '/public/icons/sprite.svg';

        $this->assertSame($expected, $loader->getSection('hero')['fields'][0]['options']['svgPath']);
        $this->assertSame(
            $expected,
            $loader->getConfigForPostType('page')['fields'][0]['sections'][0]['fields'][0]['options']['svgPath']
        );
        $this->assertSame(
            $expected,
            $loader->getConfigForPostType('global')['fields'][0]['sections'][0]['fields'][0]['options']['svgPath']
        );

        remove_filter('sekeditor/theme_uri', $filter);
    }

    public function test_loader_reads_the_theme_uri_filter_when_a_getter_runs(): void
    {
        $this->writeIconFixture();

        // Constructed BEFORE the filter exists (a theme's functions.php adds
        // filters after the plugin has built its loader).
        $loader = new ConfigLoader($this->themeDir);
        $filter = $this->filterThemeUri();

        $this->assertSame(
            self::THEME_URI . '/public/icons/sprite.svg',
            $loader->getSection('hero')['fields'][0]['options']['svgPath']
        );

        remove_filter('sekeditor/theme_uri', $filter);
    }

    public function test_opt_out_loader_returns_the_raw_svg_path(): void
    {
        $this->writeIconFixture();
        $filter = $this->filterThemeUri();

        $loader = new ConfigLoader($this->themeDir, '.sek.yml', false);

        $this->assertSame('public/icons/sprite.svg', $loader->getSection('hero')['fields'][0]['options']['svgPath']);
        $this->assertSame(
            'public/icons/sprite.svg',
            $loader->getConfigForPostType('page')['fields'][0]['sections'][0]['fields'][0]['options']['svgPath']
        );

        remove_filter('sekeditor/theme_uri', $filter);
    }

    public function test_explicit_base_uri_string_is_used_as_given(): void
    {
        $this->writeIconFixture();

        $loader = new ConfigLoader($this->themeDir, '.sek.yml', 'https://other.example.test/base/');

        $this->assertSame(
            'https://other.example.test/base/public/icons/sprite.svg',
            $loader->getSection('hero')['fields'][0]['options']['svgPath']
        );
    }

    public function test_get_post_type_config_stays_raw_and_yaml_on_disk_is_untouched(): void
    {
        $this->writeIconFixture();
        $filter = $this->filterThemeUri();
        $before = file_get_contents($this->themeDir . '/sections/hero.yaml');

        $loader = new ConfigLoader($this->themeDir);
        $loader->getSection('hero');
        $loader->getConfigForPostType('page');

        $this->assertSame($before, file_get_contents($this->themeDir . '/sections/hero.yaml'));
        $this->assertStringContainsString('svgPath: public/icons/sprite.svg', $before);
        // The unresolved post-type tree keeps its string handles.
        $this->assertSame(['hero'], $loader->getPostTypeConfig('page')['fields'][0]['sections']);

        remove_filter('sekeditor/theme_uri', $filter);
    }
}
