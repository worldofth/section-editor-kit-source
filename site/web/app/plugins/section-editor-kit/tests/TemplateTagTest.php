<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\SectionRenderer;
use SEKEditor\SectionRenderService;

/**
 * Tests for the theme-facing page render: SectionRenderService::renderPage()
 * and the sekeditor_render_sections() template tag (pds-2-2).
 *
 * Every test builds its own config tree (`.sek.yml`, post-type YAML, section
 * YAML) and classic `.php` section templates in a throwaway directory under
 * get_temp_dir(), and points `sekeditor/theme_directory` at it (lesson
 * fixture-isolation-for-round-trip-tests). No committed fixture or theme is
 * read or written. Classic mode is forced through the `sekeditor/render_mode` filter
 * so the tests do not depend on the plugin default.
 */
class TemplateTagTest extends \WP_UnitTestCase
{
    private ?string $themeDir = null;
    private ?\Closure $themeDirFilter = null;
    private ?\Closure $renderModeFilter = null;
    private ?\Closure $globalSectionAction = null;

    /** @var array<int, string> */
    private array $globalSectionCalls = [];

    private bool $slotSaved = false;
    private mixed $savedSlot = null;

    public function setUp(): void
    {
        parent::setUp();
        SectionRenderer::clearOverride();

        $this->renderModeFilter = static fn(): string => 'classic';
        add_filter('sekeditor/render_mode', $this->renderModeFilter);
    }

    public function tearDown(): void
    {
        SectionRenderer::clearOverride();

        if ($this->renderModeFilter !== null) {
            remove_filter('sekeditor/render_mode', $this->renderModeFilter);
            $this->renderModeFilter = null;
        }
        if ($this->themeDirFilter !== null) {
            remove_filter('sekeditor/theme_directory', $this->themeDirFilter);
            $this->themeDirFilter = null;
        }
        if ($this->globalSectionAction !== null) {
            remove_action('sekeditor/render_global_section', $this->globalSectionAction, 10);
            $this->globalSectionAction = null;
        }
        if ($this->slotSaved) {
            $GLOBALS['sekeditor_section_render_service'] = $this->savedSlot;
            $this->slotSaved = false;
            $this->savedSlot = null;
        }
        if ($this->themeDir !== null) {
            $this->removeDir($this->themeDir);
            $this->themeDir = null;
        }

        parent::tearDown();
    }

    // =========================================================================
    // Fixture helpers
    // =========================================================================

    /**
     * Write a throwaway theme dir: `.sek.yml`, `post-types/page.yaml` with the
     * given fields YAML, the section configs, and the section templates.
     *
     * @param string                $pageFieldsYaml YAML for the page post type's `fields:` list.
     * @param array<string, string> $sectionYaml    Handle => section YAML.
     * @param array<string, string> $templates      File name under sections/ => PHP contents.
     */
    private function makeTheme(string $pageFieldsYaml, array $sectionYaml, array $templates): string
    {
        $dir = get_temp_dir() . 'sek-template-tag-test-' . uniqid();
        mkdir($dir . '/sections', 0755, true);
        mkdir($dir . '/post-types', 0755, true);

        file_put_contents($dir . '/.sek.yml', "sections: sections\npostTypes: post-types\n");
        file_put_contents($dir . '/post-types/page.yaml', "fields:\n" . $pageFieldsYaml);
        foreach ($sectionYaml as $handle => $yaml) {
            file_put_contents($dir . '/sections/' . $handle . '.yaml', $yaml);
        }
        foreach ($templates as $file => $php) {
            file_put_contents($dir . '/sections/' . $file, $php);
        }

        $this->themeDir = $dir;
        $this->themeDirFilter = static fn(): string => $dir;
        add_filter('sekeditor/theme_directory', $this->themeDirFilter);

        return $dir;
    }

    private function removeDir(string $dir): void
    {
        if (!is_dir($dir)) {
            return;
        }

        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \RecursiveDirectoryIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($items as $item) {
            if ($item->isDir() && !$item->isLink()) {
                rmdir($item->getPathname());
            } else {
                unlink($item->getPathname());
            }
        }
        rmdir($dir);
    }

    private function service(string $dir): SectionRenderService
    {
        return new SectionRenderService(new ConfigLoader($dir), new SectionRenderer());
    }

    private function createPage(?array $sekData = null): int
    {
        $postId = self::factory()->post->create(['post_type' => 'page']);
        if ($sekData !== null) {
            update_post_meta($postId, '_sekeditor_data', wp_slash(wp_json_encode($sekData)));
        }

        return $postId;
    }

    /** A flat `content` sections field allowing hero (and the given extra handles). */
    private function flatContentField(array $handles = ['hero']): string
    {
        $yaml = "  - label: Page Sections\n    handle: content\n    type: sections\n    sections:\n";
        foreach ($handles as $handle) {
            $yaml .= '      - ' . $handle . "\n";
        }

        return $yaml;
    }

    private function heroYaml(string $templatePath = 'sections.hero'): string
    {
        return "label: Hero\nhandle: hero\ntemplatePath: {$templatePath}\nfields:\n"
            . "  - label: Heading\n    handle: heading\n    type: text\n";
    }

    private function heroTemplate(): string
    {
        return '<?php echo \'<section\' . $sekAttr . \' class="hero"><h2>\' . esc_html($data[\'heading\'] ?? \'\') . \'</h2></section>\';';
    }

    private function heroInstance(string $id, string $heading): array
    {
        return ['id' => $id, 'handle' => 'hero', 'templatePath' => 'sections.hero', 'values' => ['heading' => $heading]];
    }

    // =========================================================================
    // Wrapper and data-section-id
    // =========================================================================

    public function test_renderPage_wraps_sections_and_emits_no_section_id_outside_preview(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['content' => [
            $this->heroInstance('hero-1', 'Stored One'),
            $this->heroInstance('hero-2', 'Stored Two'),
        ]]);

        $html = $this->service($dir)->renderPage($postId);

        $this->assertSame(
            '<div data-sek-sections>'
            . '<section class="hero"><h2>Stored One</h2></section>'
            . '<section class="hero"><h2>Stored Two</h2></section>'
            . '</div>',
            $html
        );
        $this->assertStringNotContainsString('data-section-id', $html);
    }

    public function test_renderPage_in_preview_marks_every_top_level_root_and_renders_override_values(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['content' => [$this->heroInstance('hero-1', 'Stored')]]);

        SectionRenderer::setOverride($postId, ['content' => [
            $this->heroInstance('hero-a', 'Override A'),
            $this->heroInstance('hero-b', 'Override B'),
        ]]);

        $html = $this->service($dir)->renderPage($postId);

        $this->assertSame(
            '<div data-sek-sections>'
            . '<section data-section-id="hero-a" class="hero"><h2>Override A</h2></section>'
            . '<section data-section-id="hero-b" class="hero"><h2>Override B</h2></section>'
            . '</div>',
            $html
        );
        $this->assertStringNotContainsString('Stored', $html);
    }

    public function test_renderPage_in_preview_with_empty_override_returns_the_empty_wrapper(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['content' => [$this->heroInstance('hero-1', 'Stored')]]);

        SectionRenderer::setOverride($postId, []);

        $this->assertSame('<div data-sek-sections></div>', $this->service($dir)->renderPage($postId));
    }

    // =========================================================================
    // Descent
    // =========================================================================

    /**
     * The regression render() would fail: render() (the content-extraction
     * walker) also visits the nested child instance and renders it a second
     * time, so its child-text count is 2. renderPage() stops at the parent
     * instance, so the child text appears exactly once — and it comes from the
     * parent template's own output, not from the child's template.
     */
    public function test_renderPage_renders_a_nested_children_instance_exactly_once_via_its_parent(): void
    {
        $parentYaml = "label: Parent\nhandle: parent\ntemplatePath: sections.parent\nfields:\n"
            . "  - label: Members\n    handle: members\n    type: children\n    sections:\n"
            . "      - label: Child\n        handle: child\n        templatePath: sections.child\n        fields:\n"
            . "          - label: Name\n            handle: name\n            type: text\n";
        $parentTemplate = '<?php echo \'<section\' . $sekAttr . \' class="parent">\';'
            . ' foreach (($data[\'members\'] ?? []) as $m) { echo \'<p class="from-parent">\' . esc_html($m[\'values\'][\'name\'] ?? \'\') . \'</p>\'; }'
            . ' echo \'</section>\';';
        $childTemplate = '<?php echo \'<p class="from-child">\' . esc_html($data[\'name\'] ?? \'\') . \'</p>\';';

        $dir = $this->makeTheme(
            $this->flatContentField(['parent']),
            ['parent' => $parentYaml],
            ['parent.php' => $parentTemplate, 'child.php' => $childTemplate]
        );
        $sekData = ['content' => [[
            'id' => 'parent-1',
            'handle' => 'parent',
            'templatePath' => 'sections.parent',
            'values' => ['members' => [
                ['id' => 'child-1', 'handle' => 'child', 'values' => ['name' => 'NESTED-CHILD-TEXT']],
            ]],
        ]]];
        $postId = $this->createPage($sekData);
        $service = $this->service($dir);

        $html = $service->renderPage($postId);

        $this->assertSame(1, substr_count($html, 'class="parent"'));
        $this->assertSame(1, substr_count($html, 'NESTED-CHILD-TEXT'));
        $this->assertStringContainsString('<p class="from-parent">NESTED-CHILD-TEXT</p>', $html);
        $this->assertStringNotContainsString('from-child', $html);

        // render() is the content-extraction walker: it visits the nested
        // instance too, which is exactly why renderPage() cannot reuse it.
        $this->assertSame(2, substr_count($service->render($postId, $sekData), 'NESTED-CHILD-TEXT'));
    }

    public function test_renderPage_finds_instances_inside_a_tabs_wrapper(): void
    {
        $tabsField = "  - label: Page Layout\n    handle: page_tabs\n    type: tabs\n    fields:\n"
            . "      - label: Content\n        handle: content_tab\n        type: tab\n        fields:\n"
            . "          - label: Page Sections\n            handle: content\n            type: sections\n            sections:\n"
            . "              - hero\n";
        $dir = $this->makeTheme($tabsField, ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['page_tabs' => ['content_tab' => ['content' => [
            $this->heroInstance('hero-tab', 'Inside A Tab'),
        ]]]]);

        $this->assertSame(
            '<div data-sek-sections><section class="hero"><h2>Inside A Tab</h2></section></div>',
            $this->service($dir)->renderPage($postId)
        );
    }

    public function test_renderPage_fires_the_global_section_action_and_renders_resolved_children_without_section_id(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage();

        $this->globalSectionAction = function (array &$resolvedSections, string $uniqueId): void {
            $this->globalSectionCalls[] = $uniqueId;
            $resolvedSections = [
                ['id' => 'g-child-1', 'handle' => 'hero', 'templatePath' => 'sections.hero', 'values' => ['heading' => 'Global One']],
                ['id' => 'g-child-2', 'handle' => 'hero', 'templatePath' => 'sections.hero', 'values' => ['heading' => 'Global Two']],
            ];
        };
        add_action('sekeditor/render_global_section', $this->globalSectionAction, 10, 2);

        // Preview context: a top-level hero is marked, the resolved children are not.
        SectionRenderer::setOverride($postId, ['content' => [
            $this->heroInstance('hero-top', 'Top'),
            ['id' => 'gw-1', 'handle' => '__global_wrapper__', 'values' => ['reference' => ['unique_id' => 'global-abc']]],
        ]]);

        $html = $this->service($dir)->renderPage($postId);

        $this->assertSame(['global-abc'], $this->globalSectionCalls);
        $this->assertSame(
            '<div data-sek-sections>'
            . '<section data-section-id="hero-top" class="hero"><h2>Top</h2></section>'
            . '<section class="hero"><h2>Global One</h2></section>'
            . '<section class="hero"><h2>Global Two</h2></section>'
            . '</div>',
            $html
        );
        $this->assertStringNotContainsString('g-child', $html);
        $this->assertStringNotContainsString('gw-1', $html);
    }

    public function test_renderPage_skips_an_orphan_handle(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['content' => [
            ['id' => 'ghost-1', 'handle' => 'ghost', 'templatePath' => 'sections.hero', 'values' => ['heading' => 'Ghost']],
            $this->heroInstance('hero-1', 'Real'),
        ]]);

        $this->assertSame(
            '<div data-sek-sections><section class="hero"><h2>Real</h2></section></div>',
            $this->service($dir)->renderPage($postId)
        );
    }

    // =========================================================================
    // Errors carry $sekAttr
    // =========================================================================

    public function test_renderPage_disallowed_template_path_yields_an_error_div_carrying_sekAttr(): void
    {
        $dir = $this->makeTheme(
            $this->flatContentField(['bad']),
            ['bad' => "label: Bad\nhandle: bad\ntemplatePath: admin.secret\nfields: []\n"],
            []
        );
        $postId = $this->createPage();
        SectionRenderer::setOverride($postId, ['content' => [
            ['id' => 'bad-1', 'handle' => 'bad', 'values' => []],
        ]]);

        $html = $this->service($dir)->renderPage($postId);

        $this->assertStringContainsString('<div data-section-id="bad-1" class="sek-preview-error"', $html);
        $this->assertStringContainsString('Template &quot;admin.secret&quot; not found or disallowed', $html);
    }

    public function test_renderPage_render_exception_yields_an_error_div_carrying_sekAttr(): void
    {
        // Allowed prefix, but no sections/missing.php on disk: the classic
        // include branch throws, and renderPage() decorates it.
        $dir = $this->makeTheme(
            $this->flatContentField(['missing']),
            ['missing' => "label: Missing\nhandle: missing\ntemplatePath: sections.missing\nfields: []\n"],
            []
        );
        $postId = $this->createPage();
        SectionRenderer::setOverride($postId, ['content' => [
            ['id' => 'missing-1', 'handle' => 'missing', 'values' => []],
        ]]);

        $html = $this->service($dir)->renderPage($postId);

        $this->assertStringContainsString('<div data-section-id="missing-1" class="sek-preview-error"', $html);
        $this->assertStringContainsString('Template render failed: Unresolvable classic template path', $html);
    }

    // =========================================================================
    // sekeditor_render_sections()
    // =========================================================================

    private function swapSlot(mixed $value): void
    {
        if (!$this->slotSaved) {
            $this->savedSlot = $GLOBALS['sekeditor_section_render_service'] ?? null;
            $this->slotSaved = true;
        }
        $GLOBALS['sekeditor_section_render_service'] = $value;
    }

    public function test_sekeditor_render_sections_returns_empty_string_for_a_post_without_sekeditor_data(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $this->swapSlot($this->service($dir));
        $postId = $this->createPage();

        $this->assertSame('', sekeditor_render_sections($postId));

        // The bootstrap-published service (the real slot) agrees.
        $this->swapSlot($this->savedSlot);
        $this->assertSame('', sekeditor_render_sections($postId));
    }

    public function test_sekeditor_render_sections_returns_empty_string_when_the_slot_is_missing(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $postId = $this->createPage(['content' => [$this->heroInstance('hero-1', 'Stored')]]);

        $this->swapSlot(null);
        $this->assertSame('', sekeditor_render_sections($postId));

        $this->swapSlot(new \stdClass());
        $this->assertSame('', sekeditor_render_sections($postId));

        // Sanity: the same post renders once a service is in the slot.
        $this->swapSlot($this->service($dir));
        $this->assertSame(
            '<div data-sek-sections><section class="hero"><h2>Stored</h2></section></div>',
            sekeditor_render_sections($postId)
        );
    }

    public function test_sekeditor_render_sections_defaults_to_the_current_post(): void
    {
        $dir = $this->makeTheme($this->flatContentField(), ['hero' => $this->heroYaml()], ['hero.php' => $this->heroTemplate()]);
        $this->swapSlot($this->service($dir));
        $postId = $this->createPage(['content' => [$this->heroInstance('hero-1', 'Current Post')]]);

        $previousPost = $GLOBALS['post'] ?? null;
        $GLOBALS['post'] = get_post($postId);

        try {
            $this->assertSame($postId, get_the_ID());
            $this->assertSame(
                '<div data-sek-sections><section class="hero"><h2>Current Post</h2></section></div>',
                sekeditor_render_sections()
            );
        } finally {
            $GLOBALS['post'] = $previousPost;
        }
    }
}
