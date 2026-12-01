<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\SectionRenderer;
use SEKEditor\SectionRenderService;

/**
 * Tests for the bundled starter source tree (`starter/`) and its demo fixture.
 *
 * The tree is read-only here: nothing is written under the plugin or any theme
 * directory (lesson fixture-isolation-for-round-trip-tests). The only record
 * created is a metadata-only test attachment (no file is written to disk).
 */
class StarterSourceRenderTest extends \WP_UnitTestCase
{
    private ?\Closure $themeDirFilter = null;
    private ?\Closure $renderModeFilter = null;

    public function tearDown(): void
    {
        if ($this->themeDirFilter !== null) {
            remove_filter('sekeditor/theme_directory', $this->themeDirFilter);
            $this->themeDirFilter = null;
        }
        if ($this->renderModeFilter !== null) {
            remove_filter('sekeditor/render_mode', $this->renderModeFilter);
            $this->renderModeFilter = null;
        }
        parent::tearDown();
    }

    private function starterDir(): string
    {
        return rtrim(SEKEDITOR_PLUGIN_DIR, '/') . '/starter';
    }

    private function loader(): ConfigLoader
    {
        return new ConfigLoader($this->starterDir(), 'sek.yml');
    }

    /** @return array<string,mixed> */
    private function fixture(): array
    {
        $json = file_get_contents(SEKEDITOR_PLUGIN_DIR . 'demo-content/fixtures/starter-demo.json');
        $this->assertIsString($json);
        $decoded = json_decode($json, true);
        $this->assertIsArray($decoded);
        return $decoded;
    }

    /** @return array<string,mixed> */
    private function envelope(string $handle): array
    {
        foreach ($this->fixture()['content'] as $envelope) {
            if ($envelope['handle'] === $handle) {
                return $envelope;
            }
        }
        $this->fail('Fixture has no envelope for ' . $handle);
    }

    private function service(): SectionRenderService
    {
        $dir = $this->starterDir();
        $this->themeDirFilter = static fn(): string => $dir;
        add_filter('sekeditor/theme_directory', $this->themeDirFilter);
        $this->renderModeFilter = static fn(): string => 'classic';
        add_filter('sekeditor/render_mode', $this->renderModeFilter);

        return new SectionRenderService($this->loader(), new SectionRenderer());
    }

    // ---------------------------------------------------------------------
    // Bundled loader
    // ---------------------------------------------------------------------

    public function test_bundled_loader_yields_sections_and_page_config(): void
    {
        $loader = $this->loader();

        $this->assertNotNull($loader->getSection('sek-hero'));
        $this->assertNotNull($loader->getSection('sek-feature-highlights'));
        $this->assertSame('sections.sek-hero', $loader->getSection('sek-hero')['templatePath']);

        $config = $loader->getConfigForPostType('page');
        $this->assertNotNull($config);
        $content = null;
        foreach ($config['fields'] as $field) {
            if (($field['handle'] ?? '') === 'content') {
                $content = $field;
            }
        }
        $this->assertNotNull($content, 'page config must have a flat top-level content field');
        $this->assertSame('sections', $content['type']);
        $handles = array_map(
            static fn($s) => is_array($s) ? ($s['handle'] ?? '') : $s,
            $content['sections']
        );
        sort($handles);
        $this->assertSame(['sek-feature-highlights', 'sek-hero'], $handles);
    }

    public function test_default_filename_finds_nothing_in_starter_dir(): void
    {
        $loader = new ConfigLoader($this->starterDir());

        $this->assertNull($loader->getSection('sek-hero'));
        $this->assertNull($loader->getPostTypeConfig('page'));
    }

    public function test_config_file_argument_rejects_paths(): void
    {
        $this->assertNull((new ConfigLoader($this->starterDir(), '../starter/sek.yml'))->getSection('sek-hero'));
        $this->assertNull((new ConfigLoader(dirname($this->starterDir()), 'starter/sek.yml'))->getSection('sek-hero'));
        $this->assertNull((new ConfigLoader($this->starterDir(), ''))->getSection('sek-hero'));
    }

    // ---------------------------------------------------------------------
    // Classic render
    // ---------------------------------------------------------------------

    public function test_hero_renders_in_classic_mode_with_each_image_shape(): void
    {
        $service  = $this->service();
        $envelope = $this->envelope('sek-hero');
        // Metadata-only attachment: _wp_attached_file is set but no file is written
        // to disk, so wp_get_attachment_image() still resolves a URL and emits <img>.
        $imageId = self::factory()->attachment->create([
            'post_mime_type' => 'image/jpeg',
            'post_title'     => 'Starter backdrop',
            'file'           => 'sek-starter-test.jpg',
        ]);

        // The stored object is what the editor and the demo importer write; a
        // bare id is legacy stored data the template still tolerates.
        $shapes = [
            'legacy bare id' => $imageId,
            'stored object'  => ['id' => $imageId, 'url' => 'http://example.org/x.jpg', 'alt' => '', 'thumbnail' => ''],
        ];

        foreach ($shapes as $label => $shape) {
            $values                  = $envelope['values'];
            $values['backdropImage'] = $shape;
            $html = $service->renderSection($envelope['templatePath'], $values, ' data-section-id="sek-hero-1"');

            $this->assertStringContainsString('sek-starter-hero', $html, $label);
            $this->assertStringContainsString($values['eyebrow'], $html, $label);
            $this->assertStringContainsString($values['headline'], $html, $label);
            $this->assertStringContainsString('data-section-id="sek-hero-1"', $html, $label);
            $this->assertStringContainsString('id="sek-hero"', $html, $label);
            $this->assertStringContainsString('.sek-starter-hero#sek-hero', $html, $label);
            $this->assertStringNotContainsString('sek-preview-error', $html, $label);
            $this->assertStringContainsString('<img', $html, $label . ': backdrop image');
        }
    }

    public function test_hero_without_image_renders_no_img(): void
    {
        $service  = $this->service();
        $envelope = $this->envelope('sek-hero');
        $values   = $envelope['values'];
        $values['backdropImage'] = null;

        $html = $service->renderSection($envelope['templatePath'], $values);

        $this->assertStringContainsString('sek-starter-hero', $html);
        $this->assertStringNotContainsString('<img', $html);
        $this->assertStringNotContainsString('sek-preview-error', $html);
    }

    public function test_feature_highlights_renders_in_classic_mode(): void
    {
        $service  = $this->service();
        $envelope = $this->envelope('sek-feature-highlights');
        $values   = $envelope['values'];

        $html = $service->renderSection($envelope['templatePath'], $values);

        $this->assertStringContainsString('sek-starter-features', $html);
        $this->assertStringContainsString($values['heading'], $html);
        foreach ($values['features'] as $feature) {
            $this->assertStringContainsString($feature['title'], $html);
            $this->assertStringContainsString($feature['description'], $html);
        }
        $this->assertStringNotContainsString('sek-preview-error', $html);
        $this->assertStringContainsString('id="sek-features"', $html);
    }

    public function test_hero_cta_links_to_an_anchor_the_demo_page_renders(): void
    {
        $service = $this->service();
        $hero    = $this->envelope('sek-hero');
        $cta     = $hero['values']['primaryCta'];
        $this->assertSame('See how it works', $cta['label'], 'a label that says where the button goes');
        $this->assertStringStartsWith('#', $cta['url']);

        $heroHtml     = $service->renderSection($hero['templatePath'], $hero['values']);
        $features     = $this->envelope('sek-feature-highlights');
        $featuresHtml = $service->renderSection($features['templatePath'], $features['values']);

        $this->assertStringContainsString('href="' . esc_url($cta['url']) . '"', $heroHtml);
        $this->assertStringContainsString('id="' . substr($cta['url'], 1) . '"', $featuresHtml, 'the CTA target exists on the page');
    }

    public function test_starter_sections_use_the_theme_font_stack(): void
    {
        foreach (['sek-hero.php', 'sek-feature-highlights.php'] as $file) {
            $source = (string) file_get_contents($this->starterDir() . '/sections/' . $file);
            $this->assertStringContainsString('font-family: inherit;', $source, $file);
            $this->assertStringNotContainsString('system-ui', $source, $file);
        }
    }

    // ---------------------------------------------------------------------
    // Fixture shape
    // ---------------------------------------------------------------------

    public function test_fixture_envelopes_are_complete_and_resolvable(): void
    {
        $fixture = $this->fixture();
        $this->assertNotEmpty($fixture['content']);
        $loader = $this->loader();

        foreach ($fixture['content'] as $envelope) {
            foreach (['id', 'handle', 'templatePath', 'values'] as $key) {
                $this->assertNotEmpty($envelope[$key] ?? null, 'envelope key ' . $key);
            }
            $section = $loader->getSection($envelope['handle']);
            $this->assertNotNull($section, 'handle ' . $envelope['handle'] . ' exists in bundled loader');
            $this->assertSame($section['templatePath'], $envelope['templatePath']);
        }
    }

    public function test_fixture_only_token_is_att_hero(): void
    {
        $json = file_get_contents(SEKEDITOR_PLUGIN_DIR . 'demo-content/fixtures/starter-demo.json');
        preg_match_all('/@@[^"]*/', (string) $json, $matches);

        $this->assertSame(['@@att:hero'], array_values(array_unique($matches[0])));
    }
}
