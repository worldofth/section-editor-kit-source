<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\SectionRenderer;
use SEKEditor\SectionRenderService;

/**
 * Tests for SectionRenderService.
 *
 * All tests use TestableSectionRenderService — a subclass that overrides
 * renderSectionInstance() to return stub HTML without calling the real Sage
 * view() function. This keeps the tests fast and environment-independent
 * while exercising the recursive descent logic, path-gate logic, and
 * empty-record fallback behaviour.
 *
 * Tests that specifically exercise the empty-record / meta fallback use a
 * real SectionRenderer (which reads post meta) but still override rendering.
 */
class SectionRenderServiceTest extends \WP_UnitTestCase
{
    private int $postId;

    public function setUp(): void
    {
        parent::setUp();
        $this->postId = self::factory()->post->create(['post_type' => 'post']);
        SectionRenderer::clearOverride();
    }

    public function tearDown(): void
    {
        SectionRenderer::clearOverride();
        $this->tearDownClassicThemeDirFixture();
        if ($this->sageModeFilter !== null) {
            remove_filter('sekeditor/render_mode', $this->sageModeFilter);
            $this->sageModeFilter = null;
        }
        parent::tearDown();
    }

    /** @var callable|null */
    private $sageModeFilter = null;

    /**
     * Opt this test into the Sage (Blade) render mode the way a Sage theme
     * does: the `sekeditor/render_mode` filter returning 'sage'. The plugin default
     * is 'classic', so tests that exercise the real Sage branch register this
     * explicitly; tearDown() removes it.
     */
    private function forceSageMode(): void
    {
        $this->sageModeFilter = static fn(): string => 'sage';
        add_filter('sekeditor/render_mode', $this->sageModeFilter);
    }

    // =========================================================================
    // Helper: temp theme dir fixture for classic-mode tests.
    //
    // Per lesson fixture-isolation-for-round-trip-tests: never reach a render
    // target by mutating a committed shipped fixture (e.g. the real Sage theme
    // dir). Every classic-mode `.php` template used below lives under
    // sys_get_temp_dir(), registered via the 'sekeditor/theme_directory' filter and
    // torn down unconditionally in tearDown() (mirrors
    // SectionRendererTest::useTempThemeDir() / tearDownResolveTemplateFileFixture()).
    // =========================================================================

    private ?string $classicThemeDir = null;

    /** @var callable|null */
    private $classicThemeDirFilter = null;

    private function useTempClassicThemeDir(): string
    {
        $themeDir = sys_get_temp_dir() . '/sek-classic-render-test-' . uniqid();
        mkdir($themeDir, 0755, true);

        $this->classicThemeDir = $themeDir;
        $this->classicThemeDirFilter = static fn(): string => $themeDir;
        add_filter('sekeditor/theme_directory', $this->classicThemeDirFilter);

        return $themeDir;
    }

    private function tearDownClassicThemeDirFixture(): void
    {
        if ($this->classicThemeDirFilter !== null) {
            remove_filter('sekeditor/theme_directory', $this->classicThemeDirFilter);
            $this->classicThemeDirFilter = null;
        }

        if ($this->classicThemeDir !== null) {
            $this->removeTempDir($this->classicThemeDir);
            $this->classicThemeDir = null;
        }
    }

    private function removeTempDir(string $dir): void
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

    // =========================================================================
    // Helper: build a stub ConfigLoader that returns a fixed resolved config
    // =========================================================================

    /**
     * Create a stub ConfigLoader backed by a non-existent theme dir so it loads
     * nothing from disk. Then inject the $resolvedConfig directly into the
     * service via a custom subclass that overrides getConfigForPostType().
     */
    private function makeService(
        ?array $resolvedConfig,
        SectionRenderer $renderer = null
    ): TestableSectionRenderService {
        $configLoader = new StubConfigLoader($resolvedConfig);
        $renderer = $renderer ?? new SectionRenderer();
        return new TestableSectionRenderService($configLoader, $renderer);
    }

    // =========================================================================
    // 1. render() returns empty string when config has no sections-type field
    // =========================================================================

    public function test_render_returns_empty_string_for_post_with_no_sections_field(): void
    {
        // Config exists but has only leaf fields — no sections/children/tabs.
        $config = [
            'fields' => [
                ['type' => 'text', 'handle' => 'title'],
                ['type' => 'wysiwyg', 'handle' => 'body'],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'title' => 'Hello',
            'body'  => '<p>World</p>',
        ];

        $result = $service->render($this->postId, $valuesRecord);

        $this->assertSame('', $result);
    }

    // =========================================================================
    // 2. render() concatenates section HTML for top-level sections field
    // =========================================================================

    public function test_render_concatenates_section_html_for_top_level_sections(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero',     'templatePath' => 'blocks.hero',     'fields' => []],
                        ['handle' => 'features', 'templatePath' => 'blocks.features', 'fields' => []],
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero',     'templatePath' => 'blocks.hero',     'values' => ['heading' => 'Hello']],
                ['id' => 'uuid-2', 'handle' => 'features', 'templatePath' => 'blocks.features', 'values' => ['title'   => 'Features']],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        // Both sections must appear in order.
        $this->assertStringContainsString('blocks.hero', $result);
        $this->assertStringContainsString('blocks.features', $result);

        // Confirm ordering: hero before features.
        $this->assertLessThan(
            strpos($result, 'blocks.features'),
            strpos($result, 'blocks.hero'),
            'Hero section must appear before features section'
        );
    }

    // =========================================================================
    // 3. render() recurses into tabs wrapper
    // =========================================================================

    public function test_render_recurses_into_tabs_wrapper(): void
    {
        // Canonical real-page shape: page_tabs.content_tab.content[]
        $config = [
            'fields' => [
                [
                    'type'   => 'tabs',
                    'handle' => 'page_tabs',
                    'fields' => [
                        [
                            'type'   => 'tab',
                            'handle' => 'content_tab',
                            'fields' => [
                                [
                                    'type'     => 'sections',
                                    'handle'   => 'content',
                                    'sections' => [
                                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                                        ['handle' => 'cta',  'templatePath' => 'sections.cta',  'fields' => []],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'page_tabs' => [
                'content_tab' => [
                    'content' => [
                        ['id' => 'uuid-a', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Tab Hero']],
                        ['id' => 'uuid-b', 'handle' => 'cta',  'templatePath' => 'sections.cta',  'values' => ['text'    => 'Click']],
                    ],
                ],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        $this->assertStringContainsString('blocks.hero', $result);
        $this->assertStringContainsString('sections.cta', $result);
        $this->assertNotSame('', $result, 'render() must visit sections nested inside a tabs wrapper');
    }

    // =========================================================================
    // 4. render() recurses into children wrapper
    // =========================================================================

    public function test_render_recurses_into_children_wrapper(): void
    {
        // A section that itself contains a children field with nested sections.
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        [
                            'handle'       => 'card-grid',
                            'templatePath' => 'blocks.card-grid',
                            'fields'       => [
                                [
                                    'type'     => 'children',
                                    'handle'   => 'cards',
                                    'sections' => [
                                        ['handle' => 'card', 'templatePath' => 'blocks.card', 'fields' => []],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'content' => [
                [
                    'id'           => 'uuid-grid',
                    'handle'       => 'card-grid',
                    'templatePath' => 'blocks.card-grid',
                    'values'       => [
                        'cards' => [
                            ['id' => 'uuid-c1', 'handle' => 'card', 'templatePath' => 'blocks.card', 'values' => ['title' => 'Card 1']],
                            ['id' => 'uuid-c2', 'handle' => 'card', 'templatePath' => 'blocks.card', 'values' => ['title' => 'Card 2']],
                        ],
                    ],
                ],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        // Parent section rendered.
        $this->assertStringContainsString('blocks.card-grid', $result);
        // Child sections rendered via recursion into instance values.
        $this->assertStringContainsString('blocks.card', $result);
    }

    // =========================================================================
    // 5. render() silently skips orphan section instances
    // =========================================================================

    public function test_render_skips_orphan_section_instances(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                        // 'missing-handle' is NOT in the sections config.
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero',           'templatePath' => 'blocks.hero',    'values' => []],
                ['id' => 'uuid-2', 'handle' => 'missing-handle', 'templatePath' => 'blocks.missing', 'values' => []],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        // Known section is rendered.
        $this->assertStringContainsString('blocks.hero', $result);
        // Orphan is silently skipped — no error div, no content for it.
        $this->assertStringNotContainsString('blocks.missing', $result);
        $this->assertStringNotContainsString('sek-preview-error', $result);
    }

    // =========================================================================
    // 6. render() emits error div for disallowed template path
    // =========================================================================

    public function test_render_emits_error_div_for_disallowed_template_path(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'bad-section', 'templatePath' => 'admin.secret', 'fields' => []],
                    ],
                ],
            ],
        ];

        // Use the REAL SectionRenderService (not the stub subclass) so that
        // renderSectionInstance() runs the actual isAllowedPath() gate.
        $configLoader = new StubConfigLoader($config);
        $renderer     = new SectionRenderer();
        $service      = new RealRenderSectionRenderService($configLoader, $renderer);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-bad', 'handle' => 'bad-section', 'templatePath' => 'admin.secret', 'values' => []],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        $this->assertStringContainsString('sek-preview-error', $result);
        $this->assertStringContainsString('Disallowed template path', $result);
        $this->assertStringContainsString('admin.secret', $result);
    }

    /**
     * rsh-4-1: the Sage-branch traversal-parity gap this task closes. Before the
     * isAllowedPath() hardening, 'blocks.../../../wp-config' passed the gate
     * (its prefix matches 'blocks.') and would have reached view()->render() in
     * the 'sage' render mode. The test opts into 'sage' through the
     * `sekeditor/render_mode` filter (the plugin default is 'classic'); renderMode()
     * is NOT overridden (this uses the real RealRenderSectionRenderService), so
     * this proves the traversal is rejected BEFORE callView()/view() is ever
     * reached — no real Blade/Acorn environment is exercised because the gate
     * short-circuits first.
     */
    public function test_render_emits_error_div_for_traversal_template_path_with_allowed_prefix(): void
    {
        $this->forceSageMode();

        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'evil-section', 'templatePath' => 'blocks.../../../wp-config', 'fields' => []],
                    ],
                ],
            ],
        ];

        $configLoader = new StubConfigLoader($config);
        $renderer     = new SectionRenderer();
        $service      = new RealRenderSectionRenderService($configLoader, $renderer);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-evil', 'handle' => 'evil-section', 'templatePath' => 'blocks.../../../wp-config', 'values' => []],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        $this->assertStringContainsString('sek-preview-error', $result);
        $this->assertStringContainsString('Disallowed template path', $result);
    }

    // =========================================================================
    // 7. render() empty-record fallback behaviour
    // =========================================================================

    /**
     * Implementation decision: when $valuesRecord is [] (empty array), render()
     * falls back to SectionRenderer::getData($postId) which reads the post's
     * _sekeditor_data post meta. If the stored meta is also empty, render() returns ''.
     *
     * This test asserts the "stored meta also empty → return ''" branch.
     * The "fallback reads stored meta and finds sections" branch is indirectly
     * covered by tests 2–4 (which pass a non-empty valuesRecord; the fallback path
     * is not reached there, but the meta-reading fallback itself is independently
     * tested here with an empty result).
     */
    public function test_render_returns_empty_string_when_values_record_is_empty_and_no_meta(): void
    {
        // Post has no _sekeditor_data meta — SectionRenderer::getData() returns [].
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        // Pass empty record — triggers fallback to post meta, which is empty.
        $result = $service->render($this->postId, []);

        $this->assertSame('', $result, 'Empty valuesRecord with no stored meta must return empty string');
    }

    /**
     * When $valuesRecord is [] and the post has _sekeditor_data stored in meta,
     * render() falls back to that stored data and renders sections from it.
     */
    public function test_render_loads_post_meta_when_values_record_is_empty(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                    ],
                ],
            ],
        ];

        // Store data in post meta.
        $storedData = [
            'content' => [
                ['id' => 'uuid-meta', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'From Meta']],
            ],
        ];
        update_post_meta($this->postId, '_sekeditor_data', json_encode($storedData));

        $service = $this->makeService($config);

        // Pass empty record — triggers fallback to stored meta.
        $result = $service->render($this->postId, []);

        $this->assertStringContainsString('blocks.hero', $result, 'render() with empty valuesRecord must fall back to stored _sekeditor_data');
    }

    // =========================================================================
    // 8. render() returns sections body HTML only (no theme wrap)
    // =========================================================================

    /**
     * Spec acceptance criterion (spec.md line 90): render() must return
     * "rendered HTML (sections body only, no theme wrap)".
     *
     * This test uses a non-empty valuesRecord (single hero section) to ensure
     * the result is non-empty, then asserts absence of <html>, <head>, <body>,
     * and theme-artefact strings from wp_head/wp_footer enqueues.
     *
     * The TestableSectionRenderService stub returns plain HTML (e.g.
     * '<section>blocks.hero</section>') without any theme framework markup,
     * confirming the service itself never injects theme wrap.
     */
    public function test_render_returns_sections_body_html_only_with_no_theme_wrap(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                    ],
                ],
            ],
        ];

        $service = $this->makeService($config);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello']],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        // Result must be non-empty (the section was rendered).
        $this->assertNotSame('', $result, 'render() must return non-empty HTML when sections are present');

        // Negative assertions: no theme wrap must appear.
        $this->assertStringNotContainsString('<html',       $result, 'render() must not include <html> tag');
        $this->assertStringNotContainsString('<head',       $result, 'render() must not include <head> tag');
        $this->assertStringNotContainsString('<body',       $result, 'render() must not include <body> tag');
        $this->assertStringNotContainsString('<!DOCTYPE',  $result, 'render() must not include DOCTYPE declaration');
        $this->assertStringNotContainsString('wp_head',    $result, 'render() must not include wp_head artefacts');
        $this->assertStringNotContainsString('wp_footer',  $result, 'render() must not include wp_footer artefacts');
    }

    // =========================================================================
    // Additional: render() returns empty string when config is null
    // =========================================================================

    public function test_render_returns_empty_string_when_config_is_null(): void
    {
        // StubConfigLoader returns null → post type has no config.
        $service = $this->makeService(null);

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => []],
            ],
        ];

        $result = $service->render($this->postId, $valuesRecord);

        $this->assertSame('', $result);
    }

    // =========================================================================
    // 9. $sekAttr threading (spec FR2 / Data Models)
    //
    // renderSection() (point A — fragments) forwards a supplied $sekAttr into the
    // view data and defaults to ''. renderSectionInstance() (point B — REST
    // render-content / Yoast consumer) always passes ''. Both funnel through the
    // callView() seam (`view($templatePath, $viewData)->render()`), which
    // ViewDataCapturingSectionRenderService overrides to capture the exact
    // view-data array without requiring a real Blade/Acorn environment — the
    // plugin's PHPUnit suite runs without the Sage theme active, so `view()` is
    // undefined there (same reason renderSectionInstance() is always stubbed
    // elsewhere in this file).
    // =========================================================================

    public function test_renderSection_forwards_supplied_sekAttr_into_view_data(): void
    {
        $configLoader = new StubConfigLoader(null);
        $service = new ViewDataCapturingSectionRenderService($configLoader, new SectionRenderer());

        $service->renderSection('blocks.hero', ['heading' => 'Hi'], ' data-section-id="sec-1"');

        $this->assertCount(1, $service->calls);
        $this->assertSame('blocks.hero', $service->calls[0]['templatePath']);
        $this->assertSame(
            ['data' => ['heading' => 'Hi'], 'sekAttr' => ' data-section-id="sec-1"'],
            $service->calls[0]['viewData']
        );
    }

    public function test_renderSection_defaults_sekAttr_to_empty_string(): void
    {
        $configLoader = new StubConfigLoader(null);
        $service = new ViewDataCapturingSectionRenderService($configLoader, new SectionRenderer());

        $service->renderSection('blocks.hero', ['heading' => 'Hi']);

        $this->assertCount(1, $service->calls);
        $this->assertSame('', $service->calls[0]['viewData']['sekAttr']);
    }

    public function test_renderSectionInstance_always_passes_empty_sekAttr(): void
    {
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                    ],
                ],
            ],
        ];

        $configLoader = new StubConfigLoader($config);
        $service = new ViewDataCapturingSectionRenderService($configLoader, new SectionRenderer());

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hi']],
            ],
        ];

        // render() walks the config tree and calls renderSectionInstance() (point
        // B), which must always thread '' regardless of preview state — even
        // with an active override, this walker must stay id-free.
        SectionRenderer::setOverride($this->postId, $valuesRecord);

        $service->render($this->postId, $valuesRecord);

        $this->assertCount(1, $service->calls);
        $this->assertSame('blocks.hero', $service->calls[0]['templatePath']);
        $this->assertSame('', $service->calls[0]['viewData']['sekAttr']);
    }

    // =========================================================================
    // 10. Classic render branch (skt-3-2)
    //
    // ClassicModeSectionRenderService overrides ONLY the renderMode() seam (to
    // return 'classic') — callView(), renderSection(), and renderSectionInstance()
    // are all the REAL, unstubbed production implementations, so these tests
    // exercise the actual includeClassicTemplate() include-and-buffer branch
    // end-to-end, not a stand-in.
    // =========================================================================

    public function test_classic_mode_includes_resolved_file_and_returns_buffered_output(): void
    {
        $themeDir = $this->useTempClassicThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);
        file_put_contents(
            $themeDir . '/blocks/hero.php',
            '<?php echo \'<section\' . $sekAttr . \'>\' . htmlspecialchars((string) ($data[\'heading\'] ?? \'\')) . \'</section>\';'
        );

        $configLoader = new StubConfigLoader(null);
        $service = new ClassicModeSectionRenderService($configLoader, new SectionRenderer());

        // Point A (fragments/popup): renderSection() threads a populated $sekAttr.
        $result = $service->renderSection(
            'blocks.hero',
            ['heading' => 'Hello Classic'],
            ' data-section-id="sec-99"'
        );

        $this->assertSame('<section data-section-id="sec-99">Hello Classic</section>', $result);

        // The fragments detection needle (PreviewController::renderFragments())
        // must be findable in classic output exactly as it is for Sage output.
        $this->assertStringContainsString('data-section-id="sec-99"', $result);
    }

    public function test_classic_mode_unresolvable_path_throws_and_caller_decorates_as_preview_error(): void
    {
        // Empty temp theme dir — 'blocks.nonexistent' passes isAllowedPath() (the
        // 'blocks.' prefix is allowed) but resolveTemplateFile() finds no file,
        // so it is NOT short-circuited by renderSectionInstance()'s pre-existing
        // allow-gate; it reaches the classic branch, which throws.
        $this->useTempClassicThemeDir();

        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'ghost', 'templatePath' => 'blocks.nonexistent', 'fields' => []],
                    ],
                ],
            ],
        ];

        $configLoader = new StubConfigLoader($config);
        $service = new ClassicModeSectionRenderService($configLoader, new SectionRenderer());

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-ghost', 'handle' => 'ghost', 'templatePath' => 'blocks.nonexistent', 'values' => []],
            ],
        ];

        // Drive through render() -> descendFields() -> renderSectionInstance()
        // (point B), which always threads $sekAttr = ''.
        $result = $service->render($this->postId, $valuesRecord);

        $this->assertStringContainsString('sek-preview-error', $result);
        $this->assertStringContainsString('Template render failed:', $result);

        // Point B must stay id-free regardless of render mode — no marker leaks
        // into the REST/Yoast walker's output.
        $this->assertStringNotContainsString('data-section-id', $result);
    }

    public function test_classic_mode_unresolvable_path_error_is_escaped_exactly_once(): void
    {
        // The classic resolver esc_html()s the path at the throw (Plugin Check
        // ExceptionNotEscaped), so the catch site must not re-encode it: an '&'
        // in the path renders as '&amp;', never '&amp;amp;' (pds-1-review L2).
        // 'blocks.a&b"<x>' passes isAllowedPath() (allowed prefix, no dangerous
        // token) but resolves to no file, so it reaches the classic throw.
        $this->useTempClassicThemeDir();

        $templatePath = 'blocks.a&b"<x>';
        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'amp', 'templatePath' => $templatePath, 'fields' => []],
                    ],
                ],
            ],
        ];

        $service = new ClassicModeSectionRenderService(new StubConfigLoader($config), new SectionRenderer());

        $result = $service->render($this->postId, [
            'content' => [
                ['id' => 'uuid-amp', 'handle' => 'amp', 'templatePath' => $templatePath, 'values' => []],
            ],
        ]);

        $this->assertStringContainsString(
            'Template render failed: Unresolvable classic template path &quot;blocks.a&amp;b&quot;&lt;x&gt;&quot;',
            $result
        );
        $this->assertStringNotContainsString('&amp;amp;', $result);
        $this->assertStringNotContainsString('&amp;quot;', $result);
        $this->assertStringNotContainsString('<x>', $result);
    }

    public function test_classic_mode_end_to_end_via_render_walker_covers_rest_render_content_route(): void
    {
        $themeDir = $this->useTempClassicThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);
        file_put_contents(
            $themeDir . '/blocks/hero.php',
            '<?php echo \'<section\' . $sekAttr . \'>\' . htmlspecialchars((string) ($data[\'heading\'] ?? \'\')) . \'</section>\';'
        );

        $config = [
            'fields' => [
                [
                    'type'     => 'sections',
                    'handle'   => 'content',
                    'sections' => [
                        ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'fields' => []],
                    ],
                ],
            ],
        ];

        $configLoader = new StubConfigLoader($config);
        $service = new ClassicModeSectionRenderService($configLoader, new SectionRenderer());

        $valuesRecord = [
            'content' => [
                ['id' => 'uuid-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'From REST Walker']],
            ],
        ];

        // render() serves the non-preview REST /render-content route (the Yoast
        // consumer) — this is the "blast radius" beyond the fragments path.
        $result = $service->render($this->postId, $valuesRecord);

        $this->assertSame('<section>From REST Walker</section>', $result);
    }

    /**
     * Sage mode is unchanged: with the `sekeditor/render_mode` filter returning 'sage'
     * (a Sage theme's opt-in; the plugin default is 'classic') and no
     * classic-mode override in play, the real
     * (unstubbed) callView() routes to the Sage branch — `view($templatePath,
     * $viewData)->render()` — byte-identical to before this task. The plugin's
     * PHPUnit suite runs without the Sage theme/Acorn active (see composer.json:
     * no roots/acorn dependency), so the global `view()` helper is genuinely
     * undefined here; PHP therefore throws `Error: Call to undefined function
     * view()`. That specific error is the empirical proof the sage branch (not
     * the classic branch, which would instead throw RuntimeException for an
     * unresolvable path, or succeed silently for a resolvable one) was taken.
     */
    public function test_callView_sage_mode_is_unchanged_and_still_routes_to_view(): void
    {
        $this->forceSageMode();

        $configLoader = new StubConfigLoader(null);
        // Real SectionRenderService — renderMode() is NOT overridden, so it
        // resolves to 'sage' via SectionRenderer::renderMode() reading the
        // filter registered above.
        $service = new SectionRenderService($configLoader, new SectionRenderer());

        // SectionRenderService.php declares `namespace SEKEditor;`, so PHP reports
        // the namespace-qualified lookup it attempted — "Call to undefined
        // function SEKEditor\view()" — not the bare global form. Assert via two
        // substring checks rather than a single regex anchored on
        // "function view()", which would never match with the SEKEditor\ prefix
        // sitting in between.
        try {
            $service->renderSection('blocks.hero', ['heading' => 'Hi']);
            $this->fail('Expected an Error to be thrown for the undefined view() helper.');
        } catch (\Error $e) {
            $this->assertStringContainsString('undefined function', $e->getMessage());
            $this->assertStringContainsString('view()', $e->getMessage());
        }
    }
}

// =============================================================================
// Test helpers / stubs
// =============================================================================

/**
 * A ConfigLoader stub that always returns a fixed resolved config, bypassing
 * any YAML file loading. This allows tests to inject arbitrary config trees
 * without needing a theme directory on disk.
 */
class StubConfigLoader extends ConfigLoader
{
    public function __construct(private ?array $resolvedConfig)
    {
        // Intentionally skip parent::__construct() — no theme dir needed.
    }

    public function getConfigForPostType(string $postType): ?array
    {
        return $this->resolvedConfig;
    }
}

/**
 * A SectionRenderService subclass that overrides renderSectionInstance() to
 * return stub HTML (avoiding real Blade/Sage view() calls in unit tests).
 *
 * The stub format is: <section data-template="$templatePath">...</section>
 * so tests can assert both that the section was rendered and that the
 * templatePath is present in the output.
 */
class TestableSectionRenderService extends SectionRenderService
{
    protected function renderSectionInstance(string $templatePath, array $values): string
    {
        if (empty($templatePath)) {
            return '';
        }
        return '<section data-template="' . htmlspecialchars($templatePath) . '">'
            . htmlspecialchars($templatePath)
            . '</section>';
    }
}

/**
 * A SectionRenderService subclass used for the disallowed-path test.
 * It delegates to the real renderSectionInstance() so the isAllowedPath()
 * gate runs, but overrides renderSection() (the view() call path) to prevent
 * a real Blade render from running if the path somehow passes the gate.
 *
 * For the disallowed-path test, the path 'admin.secret' is rejected before
 * view() is ever called, so no Blade stub is needed here.
 */
class RealRenderSectionRenderService extends SectionRenderService
{
    // No override — uses the real renderSectionInstance() from SectionRenderService,
    // which calls SectionRenderer::isAllowedPath() and returns an error div for
    // disallowed paths without ever reaching view()->render().
}

/**
 * A SectionRenderService subclass that forces classic mode via the renderMode()
 * protected seam only — callView(), renderSection(), and renderSectionInstance()
 * are all the real, unstubbed implementations, so tests using this double
 * exercise the actual includeClassicTemplate() include-and-buffer branch.
 * Mirrors RealRenderSectionRenderService's "override only the
 * environment-dependent seam" shape, applied to the render-mode discriminator
 * instead of the WordPress `sekeditor/render_mode` filter (equivalent effect, no
 * filter registration/teardown needed).
 */
class ClassicModeSectionRenderService extends SectionRenderService
{
    protected function renderMode(): string
    {
        return 'classic';
    }
}

/**
 * A SectionRenderService subclass that overrides the callView() seam to capture
 * every (templatePath, viewData) pair that would have been passed to the real
 * Blade view() call, without requiring a real Blade/Acorn environment. Used to
 * verify that renderSection() (point A) forwards a supplied $sekAttr and
 * defaults to '', and that renderSectionInstance() (point B) always threads ''
 * regardless of preview state — both real (unstubbed) production code paths
 * funnel through callView(), so this captures the actual production behaviour.
 */
class ViewDataCapturingSectionRenderService extends SectionRenderService
{
    /** @var array<int, array{templatePath: string, viewData: array}> */
    public array $calls = [];

    protected function callView(string $templatePath, array $viewData): string
    {
        $this->calls[] = ['templatePath' => $templatePath, 'viewData' => $viewData];
        return '<section data-template="' . htmlspecialchars($templatePath) . '"></section>';
    }
}
