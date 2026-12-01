<?php

namespace SEKEditor\Tests;

use SEKEditor\AssetLoader;
use SEKEditor\PreviewController;
use SEKEditor\SectionRenderer;

class PreviewControllerTest extends \WP_UnitTestCase
{
    private int $postId;
    private int $capturedStatusCode = 200;

    public function setUp(): void
    {
        parent::setUp();

        $this->postId = self::factory()->post->create();
        $this->capturedStatusCode = 200;

        add_filter('status_header', function (string $header, int $code) {
            $this->capturedStatusCode = $code;
            return $header;
        }, 10, 2);
    }

    public function tearDown(): void
    {
        SectionRenderer::clearOverride();
        $this->tearDownClassicTemplateFileFixtures();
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
     * is 'classic'; tearDown() removes the filter.
     */
    private function forceSageMode(): void
    {
        $this->sageModeFilter = static fn(): string => 'sage';
        add_filter('sekeditor/render_mode', $this->sageModeFilter);
    }

    // =========================================================================
    // Helper: temp classic-template `.php` file fixture (skt-3-3).
    //
    // Per lesson fixture-isolation-for-round-trip-tests: every classic
    // full-page template used below lives under sys_get_temp_dir(), never a
    // committed theme directory. locate_template()/load_template() (the
    // WP-native primitives PreviewController::renderClassicTemplate() uses)
    // resolve against the REAL active theme, not the 'sekeditor/theme_directory'
    // filter (that filter is SectionRenderer::resolveTemplateFile()'s own,
    // unrelated resolver for the classic per-section include branch) — so
    // tests force a path via the locateClassicTemplateFile() protected seam
    // on ModeAwarePreviewController instead of registering a WP theme.
    // =========================================================================

    /** @var array<int, string> */
    private array $classicTemplateFiles = [];

    private function createTempClassicTemplateFile(string $phpContents): string
    {
        $file = sys_get_temp_dir() . '/sek-classic-full-page-test-' . uniqid() . '.php';
        file_put_contents($file, $phpContents);
        $this->classicTemplateFiles[] = $file;

        return $file;
    }

    private function tearDownClassicTemplateFileFixtures(): void
    {
        foreach ($this->classicTemplateFiles as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }
        $this->classicTemplateFiles = [];

        foreach ($this->pageTemplateThemeDirs as $dir) {
            if (is_dir($dir)) {
                rmdir($dir);
            }
        }
        $this->pageTemplateThemeDirs = [];
    }

    private function createController(?string $inputBody = null): TestablePreviewController
    {
        return new TestablePreviewController($inputBody);
    }

    private function runHandler(TestablePreviewController $controller): array
    {
        $this->capturedStatusCode = 200;

        ob_start();
        try {
            $controller->handleTemplateRedirect();
            $output = ob_get_clean();
            return ['output' => $output, 'statusCode' => $this->capturedStatusCode, 'exited' => false];
        } catch (ExitException $e) {
            $output = ob_get_clean();
            return ['output' => $output, 'statusCode' => $this->capturedStatusCode, 'exited' => true];
        }
    }

    public function test_register_query_vars_adds_expected_vars(): void
    {
        $controller = new PreviewController();
        $vars = $controller->registerQueryVars([]);

        $this->assertContains('sekeditor_preview_post_id', $vars);
        $this->assertContains('sekeditor_preview_mode', $vars);
    }

    public function test_register_query_vars_preserves_existing(): void
    {
        $controller = new PreviewController();
        $vars = $controller->registerQueryVars(['existing_var']);

        $this->assertContains('existing_var', $vars);
        $this->assertContains('sekeditor_preview_post_id', $vars);
        $this->assertContains('sekeditor_preview_mode', $vars);
    }

    public function test_unauthenticated_request_returns_401(): void
    {
        wp_set_current_user(0);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController();
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(401, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Authentication required', $decoded['error']);
    }

    public function test_unauthorised_user_returns_403(): void
    {
        $subscriberId = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($subscriberId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController();
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(403, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Insufficient permissions', $decoded['error']);
    }

    public function test_invalid_nonce_returns_403(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController();
        $controller->setNonce('invalid-nonce-value');
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(403, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Invalid nonce', $decoded['error']);
    }

    public function test_missing_nonce_returns_403(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController();
        $controller->setNonce('');
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(403, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Invalid nonce', $decoded['error']);
    }

    public function test_authorised_user_with_empty_body_returns_400(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController('');
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(400, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Invalid request body', $decoded['error']);
    }

    public function test_authorised_user_with_missing_values_returns_400(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController(json_encode(['data' => 'no values key']));
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(400, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertStringContainsString('values record required', $decoded['error']);
    }

    public function test_authorised_user_with_valid_body_renders_full_page(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $valuesRecord = [
            'content' => [
                ['id' => 'section-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello'], 'order' => 0],
            ],
        ];
        $body = json_encode(['values' => $valuesRecord]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        // The marker lands on the template's own root (<section>), not a plugin wrapper div.
        $this->assertStringContainsString('data-section-id="section-1"', $result['output']);
        $this->assertStringNotContainsString('<div data-section-id', $result['output']);
        $this->assertStringNotContainsString('console.warn', $result['output'], 'A marked template must not trigger a detection warning');
    }

    public function test_full_page_sets_override_and_clears_after_render(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Test'], 'order' => 0],
            ],
        ];

        $controller = $this->createController();
        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        ob_get_clean();

        // Override should be cleared after rendering
        $renderer = new SectionRenderer();
        $this->assertSame([], $renderer->getData($this->postId));
    }

    public function test_full_page_sets_up_post_context(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $pageId = self::factory()->post->create(['post_type' => 'page']);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $capturedQuery = null;
        $controller = new TestablePreviewControllerWithCapture(null, function () use (&$capturedQuery) {
            global $wp_query;
            $capturedQuery = clone $wp_query;
        });

        ob_start();
        $controller->callRenderFullPage($pageId, $valuesRecord);
        ob_get_clean();

        $this->assertNotNull($capturedQuery);
        $this->assertTrue($capturedQuery->is_singular);
        $this->assertTrue($capturedQuery->is_page);
        $this->assertFalse($capturedQuery->is_single);
        $this->assertFalse($capturedQuery->is_home);
        $this->assertFalse($capturedQuery->is_archive);
        $this->assertFalse($capturedQuery->is_search);
        $this->assertFalse($capturedQuery->is_404);
        $this->assertFalse($capturedQuery->in_the_loop);
        $this->assertSame($pageId, $capturedQuery->post->ID);
    }

    public function test_full_page_returns_404_for_nonexistent_post(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $controller = $this->createController();

        ob_start();
        $controller->callRenderFullPage(999999, []);
        $output = ob_get_clean();

        $this->assertSame(404, $this->capturedStatusCode);
        $decoded = json_decode($output, true);
        $this->assertSame('Post not found', $decoded['error']);
    }

    public function test_full_page_renders_multiple_sections_with_data_section_ids(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $valuesRecord = [
            'content' => [
                ['id' => 'section-a', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
                ['id' => 'section-b', 'handle' => 'features', 'templatePath' => 'blocks.features', 'values' => [], 'order' => 1],
            ],
        ];
        $body = json_encode(['values' => $valuesRecord]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        $this->assertStringContainsString('data-section-id="section-a"', $result['output']);
        $this->assertStringContainsString('data-section-id="section-b"', $result['output']);
        $this->assertStringNotContainsString('<div data-section-id', $result['output']);
    }

    /**
     * FR5 full-page detection: a section whose rendered root never carries the
     * marker gets a `console.warn(...)` script tag injected before `</body>`
     * naming the template — no wrapping on full pages, warnings only.
     */
    public function test_full_page_missing_marker_injects_console_warning_before_body_close(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'unmarked-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerUnmarkedFullPage();

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $this->assertStringContainsString('console.warn', $output);
        $this->assertStringContainsString('blocks.hero', $output);

        $warnPos = strpos($output, 'console.warn');
        $bodyClosePos = strpos($output, '</body>');
        $this->assertNotFalse($warnPos);
        $this->assertNotFalse($bodyClosePos);
        $this->assertLessThan($bodyClosePos, $warnPos, 'The warning script must be injected before </body>');
    }

    /**
     * A `__global_wrapper__` instance in the values record must NOT produce a
     * detection warning for its own id — resolved global children carry no
     * anchor of their own (spec A5), and the wrapper instance itself has no
     * template, so scanning for its marker would always false-positive.
     */
    public function test_full_page_excludes_global_wrapper_instances_from_detection_warnings(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                [
                    'id'     => 'global-1',
                    'handle' => '__global_wrapper__',
                    'values' => ['reference' => ['unique_id' => 'gs-1']],
                    'order'  => 0,
                ],
            ],
        ];

        $controller = $this->createController();

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $this->assertStringNotContainsString('console.warn', $output);
    }

    public function test_full_page_passes_raw_data_without_filtering(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $valuesRecord = [
            'bg_color' => '#ff0000',
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];
        $body = json_encode(['values' => $valuesRecord]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        $this->assertStringContainsString('data-section-id="sec-1"', $result['output']);
    }

    public function test_fragments_mode_renders_single_section(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello']],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertArrayHasKey('fragments', $decoded);
        $this->assertCount(1, $decoded['fragments']);
        $this->assertArrayHasKey('uuid-1', $decoded['fragments']);
        // The id arrives via threading on the template's own root — no plugin wrapper div.
        $this->assertStringContainsString('data-section-id="uuid-1"', $decoded['fragments']['uuid-1']);
        $this->assertStringContainsString('blocks.hero', $decoded['fragments']['uuid-1']);
        $this->assertStringNotContainsString('<div data-section-id', $decoded['fragments']['uuid-1']);
        // A marked (migrated) template never triggers the fallback/warning path.
        $this->assertArrayNotHasKey('warnings', $decoded);
    }

    public function test_fragments_mode_renders_multiple_sections(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello']],
            ['id' => 'uuid-2', 'templatePath' => 'sections.features', 'values' => ['title' => 'Features']],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertCount(2, $decoded['fragments']);
        $this->assertArrayHasKey('uuid-1', $decoded['fragments']);
        $this->assertArrayHasKey('uuid-2', $decoded['fragments']);
        $this->assertStringContainsString('data-section-id="uuid-1"', $decoded['fragments']['uuid-1']);
        $this->assertStringContainsString('data-section-id="uuid-2"', $decoded['fragments']['uuid-2']);
        $this->assertStringNotContainsString('<div data-section-id', $decoded['fragments']['uuid-1']);
        $this->assertStringNotContainsString('<div data-section-id', $decoded['fragments']['uuid-2']);
    }

    /**
     * FR5 detection-with-fallback: a template that ignores $sekAttr entirely
     * (unmigrated) must yield a legacy-wrapped fragment AND a `warnings` entry
     * naming the template and the marker fix.
     */
    public function test_fragments_mode_unmarked_template_falls_back_to_wrapper_and_warns(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-unmarked', 'templatePath' => 'blocks.hero', 'values' => []],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = new TestablePreviewControllerUnmarkedFragment($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertStringContainsString(
            '<div data-section-id="uuid-unmarked">',
            $decoded['fragments']['uuid-unmarked'],
            'Unmarked template must fall back to the legacy wrapper div'
        );

        $this->assertArrayHasKey('warnings', $decoded);
        $this->assertCount(1, $decoded['warnings']);
        $this->assertSame('uuid-unmarked', $decoded['warnings'][0]['sectionId']);
        $this->assertSame('blocks.hero', $decoded['warnings'][0]['templatePath']);
        $this->assertStringContainsString('blocks.hero', $decoded['warnings'][0]['message']);
        $this->assertStringContainsString('data-section-id', $decoded['warnings'][0]['message']);
    }

    public function test_fragments_mode_rejects_disallowed_template_path(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-bad', 'templatePath' => 'admin.secret', 'values' => []],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertArrayHasKey('uuid-bad', $decoded['fragments']);
        $this->assertStringContainsString('data-section-id="uuid-bad"', $decoded['fragments']['uuid-bad']);
        $this->assertStringContainsString('class="sek-preview-error"', $decoded['fragments']['uuid-bad']);
        $this->assertStringContainsString('Disallowed template path', $decoded['fragments']['uuid-bad']);
    }

    public function test_fragments_mode_handles_render_error_gracefully(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-err', 'templatePath' => 'blocks.nonexistent', 'values' => []],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = new TestablePreviewControllerWithFragmentError(
            $body,
            'blocks.nonexistent',
            'View [blocks.nonexistent] not found.'
        );
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertArrayHasKey('uuid-err', $decoded['fragments']);
        $this->assertStringContainsString('data-section-id="uuid-err"', $decoded['fragments']['uuid-err']);
        $this->assertStringContainsString('class="sek-preview-error"', $decoded['fragments']['uuid-err']);
        $this->assertStringContainsString('Template render failed', $decoded['fragments']['uuid-err']);
    }

    public function test_fragments_mode_mixes_valid_and_invalid_paths(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'good-1', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello']],
            ['id' => 'bad-1', 'templatePath' => 'admin.secret', 'values' => []],
            ['id' => 'good-2', 'templatePath' => 'sections.cta', 'values' => ['text' => 'Click']],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertCount(3, $decoded['fragments']);

        // Valid sections get rendered content
        $this->assertStringContainsString('blocks.hero', $decoded['fragments']['good-1']);
        $this->assertStringContainsString('sections.cta', $decoded['fragments']['good-2']);

        // Invalid section gets error fragment
        $this->assertStringContainsString('class="sek-preview-error"', $decoded['fragments']['bad-1']);
        $this->assertStringContainsString('Disallowed template path', $decoded['fragments']['bad-1']);
    }

    public function test_fragments_mode_skips_sections_without_id(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['templatePath' => 'blocks.hero', 'values' => []],
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => []],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $decoded = json_decode($result['output'], true);
        $this->assertCount(1, $decoded['fragments']);
        $this->assertArrayHasKey('uuid-1', $decoded['fragments']);
    }

    public function test_fragments_response_is_valid_json(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Test "quotes" & <tags>']],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $decoded = json_decode($result['output'], true);
        $this->assertNotNull($decoded, 'Response must be valid JSON');
        $this->assertArrayHasKey('fragments', $decoded);
    }

    public function test_fragments_mode_skips_sections_without_templatePath(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'has-id-no-path', 'values' => []],
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => []],
        ];
        $body = json_encode(['sections' => $sections]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $decoded = json_decode($result['output'], true);
        $this->assertCount(1, $decoded['fragments']);
        $this->assertArrayHasKey('uuid-1', $decoded['fragments']);
        $this->assertArrayNotHasKey('has-id-no-path', $decoded['fragments']);
    }

    public function test_malformed_json_body_returns_400(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $controller = $this->createController('{broken json');
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(400, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertSame('Invalid request body', $decoded['error']);
    }

    public function test_full_page_with_empty_values_record_renders(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'full');

        $body = json_encode(['values' => []]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
    }

    public function test_fragments_with_empty_sections_array_returns_empty_fragments(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $body = json_encode(['sections' => []]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertArrayHasKey('fragments', $decoded);
        $this->assertCount(0, $decoded['fragments']);
    }

    public function test_full_page_sets_up_post_context_for_non_page_post_type(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $regularPostId = self::factory()->post->create(['post_type' => 'post']);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $capturedQuery = null;
        $controller = new TestablePreviewControllerWithCapture(null, function () use (&$capturedQuery) {
            global $wp_query;
            $capturedQuery = clone $wp_query;
        });

        ob_start();
        $controller->callRenderFullPage($regularPostId, $valuesRecord);
        ob_get_clean();

        $this->assertNotNull($capturedQuery);
        $this->assertTrue($capturedQuery->is_singular);
        $this->assertFalse($capturedQuery->is_page);
        $this->assertTrue($capturedQuery->is_single);
        $this->assertFalse($capturedQuery->is_home);
        $this->assertSame($regularPostId, $capturedQuery->post->ID);
    }

    public function test_setup_post_context_enables_have_posts_loop(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $pageId = self::factory()->post->create(['post_type' => 'page']);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $capturedCurrentPost = null;
        $havePostsResult = null;
        $controller = new TestablePreviewControllerWithCapture(null, function () use (&$capturedCurrentPost, &$havePostsResult) {
            global $wp_query;
            $capturedCurrentPost = $wp_query->current_post;
            $havePostsResult = $wp_query->have_posts();
        });

        ob_start();
        $controller->callRenderFullPage($pageId, $valuesRecord);
        ob_get_clean();

        $this->assertSame(-1, $capturedCurrentPost, 'current_post should be -1 so have_posts() loop can iterate');
        $this->assertTrue($havePostsResult, 'have_posts() should return true after setupPostContext');
    }

    public function test_setup_post_context_sets_global_post_for_get_the_id(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $pageId = self::factory()->post->create(['post_type' => 'page']);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Test'], 'order' => 0],
            ],
        ];

        $capturedPostId = null;
        $capturedGlobalPostId = null;
        $controller = new TestablePreviewControllerWithCapture(null, function () use (&$capturedPostId, &$capturedGlobalPostId) {
            $capturedPostId = get_the_ID();
            $capturedGlobalPostId = $GLOBALS['post']->ID ?? null;
        });

        ob_start();
        $controller->callRenderFullPage($pageId, $valuesRecord);
        ob_get_clean();

        $this->assertSame($pageId, $capturedGlobalPostId, 'Global $post should be set to the preview post');
        $this->assertSame($pageId, $capturedPostId, 'get_the_ID() should return the preview post ID');
    }

    public function test_full_page_override_accessible_via_get_the_id(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $pageId = self::factory()->post->create(['post_type' => 'page']);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Test'], 'order' => 0],
            ],
        ];

        $capturedData = null;
        $controller = new TestablePreviewControllerWithCapture(null, function () use (&$capturedData) {
            // Simulate what the Blade template does: sekeditor()->getData(get_the_ID())
            $renderer = new SectionRenderer();
            $capturedData = $renderer->getData(get_the_ID());
        });

        ob_start();
        $controller->callRenderFullPage($pageId, $valuesRecord);
        ob_get_clean();

        $this->assertNotNull($capturedData);
        $this->assertArrayHasKey('content', $capturedData);
        $this->assertCount(1, $capturedData['content'], 'Override data should be found via get_the_ID()');
        $this->assertSame('sec-1', $capturedData['content'][0]['id']);
        $this->assertSame('blocks.hero', $capturedData['content'][0]['templatePath']);
    }

    public function test_body_with_extra_keys_still_processes_sections(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'fragments');

        $sections = [
            ['id' => 'uuid-1', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello']],
        ];
        $body = json_encode(['sections' => $sections, 'extraKey' => 'ignored', 'another' => 123]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);

        $decoded = json_decode($result['output'], true);
        $this->assertCount(1, $decoded['fragments']);
        $this->assertArrayHasKey('uuid-1', $decoded['fragments']);
    }

    public function test_no_query_var_does_nothing(): void
    {
        global $wp_query;
        unset($wp_query->query_vars['sekeditor_preview_post_id']);

        $controller = $this->createController();
        $result = $this->runHandler($controller);

        $this->assertFalse($result['exited']);
    }

    public function test_rewrite_rule_is_registered(): void
    {
        $controller = new PreviewController();
        $controller->registerRewriteRule();

        global $wp_rewrite;

        $found = false;
        if (is_array($wp_rewrite->extra_rules_top)) {
            foreach ($wp_rewrite->extra_rules_top as $pattern => $redirect) {
                if (strpos($pattern, 'sekeditor-preview') !== false) {
                    $found = true;
                    $this->assertStringContainsString('sekeditor_preview_post_id', $redirect);
                    $this->assertStringContainsString('sekeditor_preview_mode', $redirect);
                    break;
                }
            }
        }

        $this->assertTrue($found, 'Rewrite rule for sekeditor-preview should be registered');
    }

    /**
     * Regression test: /sekeditor-preview/<id>/full URL pattern resolves to
     * sekeditor_preview_post_id and sekeditor_preview_mode query vars under a fresh-install
     * rewrite state (i.e., after registerRewriteRule() but before any flush).
     *
     * This is the pattern that the PreviewPanel fetches via POST. If the rule
     * is absent, WordPress resolves the URL as a 404 (no pretty-permalink match).
     * The regression entered when permalink_structure was cleared on the live site,
     * removing all rewrite rules including this one — wp rewrite flush / wp rewrite
     * structure is the operational fix, but this test guards the rule shape itself.
     */
    public function test_preview_url_pattern_matches_query_vars(): void
    {
        global $wp_rewrite;

        $controller = new PreviewController();
        $controller->registerRewriteRule();

        // Collect all extra_rules_top entries that contain 'sekeditor-preview'.
        $matchingRules = [];
        if (is_array($wp_rewrite->extra_rules_top)) {
            foreach ($wp_rewrite->extra_rules_top as $pattern => $redirect) {
                if (strpos($pattern, 'sekeditor-preview') !== false) {
                    $matchingRules[$pattern] = $redirect;
                }
            }
        }

        $this->assertNotEmpty($matchingRules, 'At least one sekeditor-preview rewrite rule must be registered');

        // Assert the rule maps the /sekeditor-preview/<id>/(full|fragments) URL pattern.
        $found = false;
        foreach ($matchingRules as $pattern => $redirect) {
            // Pattern must capture a numeric post ID and a mode (full|fragments).
            if (preg_match('/\\(\\\\d\\+\\)/', $pattern) && preg_match('/full\|fragments/', $pattern)) {
                $found = true;
                // The redirect must route to sekeditor_preview_post_id and sekeditor_preview_mode.
                $this->assertStringContainsString('sekeditor_preview_post_id=$matches[1]', $redirect);
                $this->assertStringContainsString('sekeditor_preview_mode=$matches[2]', $redirect);
                break;
            }
        }

        $this->assertTrue(
            $found,
            'The sekeditor-preview rewrite rule must capture a numeric post ID in group 1 ' .
            'and mode (full|fragments) in group 2, mapping them to sekeditor_preview_post_id and sekeditor_preview_mode query vars.'
        );
    }

    public function test_full_page_includes_preview_config_script(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerWithManifest(null);

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $this->assertStringContainsString('data-sek-preview', $output);
        $this->assertStringContainsString('type="application/json"', $output);
        $this->assertStringContainsString('"fragmentUrl"', $output);
        $this->assertStringContainsString('"postId":' . $this->postId, $output);
        $this->assertStringContainsString('"nonce"', $output);
        $this->assertStringContainsString('"adminOrigin"', $output);
    }

    public function test_full_page_includes_preview_module_script_tag(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerWithManifest(null);

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $this->assertStringContainsString('<script type="module" src=', $output);
        $this->assertStringContainsString('assets/preview-test.js', $output);
    }

    public function test_full_page_config_contains_fragment_url(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerWithManifest(null);

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        preg_match('/data-sek-preview>(.+?)<\/script>/', $output, $matches);
        $this->assertNotEmpty($matches, 'Preview config script tag should be present');
        $config = json_decode($matches[1], true);
        $this->assertNotNull($config, 'Preview config should be valid JSON');
        $this->assertStringContainsString('sekeditor-preview/' . $this->postId . '/fragments', $config['fragmentUrl']);
    }

    public function test_full_page_no_preview_scripts_when_manifest_missing(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerNoManifest(null);

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $this->assertStringNotContainsString('data-sek-preview', $output);
        $this->assertStringNotContainsString('type="module"', $output);
    }

    public function test_full_page_preview_scripts_injected_before_body_close(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        $controller = new TestablePreviewControllerWithManifest(null);

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        $configPos = strpos($output, 'data-sek-preview');
        $bodyClosePos = strpos($output, '</body>');

        $this->assertNotFalse($configPos);
        $this->assertNotFalse($bodyClosePos);
        $this->assertLessThan($bodyClosePos, $configPos);
    }

    // ── Popup mode tests (ifm-7.6-6) ─────────────────────────────────────────

    /**
     * ifm-7.6-6: popup mode requires sectionId and templatePath in the request body.
     */
    public function test_popup_mode_missing_section_id_returns_400(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'popup');

        $body = json_encode(['templatePath' => 'blocks.hero', 'values' => []]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(400, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertStringContainsString('sectionId', $decoded['error']);
    }

    /**
     * ifm-7.6-6: popup mode requires sectionId and templatePath in the request body.
     */
    public function test_popup_mode_missing_template_path_returns_400(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'popup');

        $body = json_encode(['sectionId' => 'my-section-id', 'values' => []]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(400, $result['statusCode']);
        $decoded = json_decode($result['output'], true);
        $this->assertStringContainsString('templatePath', $decoded['error']);
    }

    /**
     * ifm-7.6-6: popup mode returns text/html (a complete HTML document), not JSON.
     */
    public function test_popup_mode_returns_html_document(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'popup');

        $body = json_encode([
            'sectionId'    => 'sec-popup-1',
            'templatePath' => 'blocks.hero',
            'values'       => ['heading' => 'Popup Title'],
        ]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        // Output must be an HTML document, not JSON.
        $this->assertStringNotContainsString('"fragments"', $result['output']);
        // Output must contain the section id.
        $this->assertStringContainsString('data-section-id="sec-popup-1"', $result['output']);
    }

    /**
     * ifm-7.6-6: popup mode does NOT inject preview-reload scripts (no data-sek-preview tag).
     * The popup is a static preview — it must not auto-reload on edits.
     */
    public function test_popup_mode_does_not_inject_preview_scripts(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'popup');

        $body = json_encode([
            'sectionId'    => 'sec-popup-2',
            'templatePath' => 'blocks.hero',
            'values'       => [],
        ]);
        // Use the WithManifest subclass to ensure that if injectPreviewScripts() were
        // called it would produce a script tag — confirming its absence is a real check.
        $controller = new TestablePreviewControllerWithManifestForPopup($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        // The preview config JSON tag must NOT appear (no reload script).
        $this->assertStringNotContainsString('data-sek-preview', $result['output']);
        $this->assertStringNotContainsString('type="module"', $result['output']);
    }

    /**
     * ifm-7.6-6: popup mode returns 404 when the post does not exist.
     * Calls renderPopupPage() directly (same pattern as test_full_page_returns_404_for_nonexistent_post)
     * to bypass current_user_can() which returns 403 for a nonexistent post id.
     */
    public function test_popup_mode_returns_404_for_nonexistent_post(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $controller = $this->createController();

        ob_start();
        $controller->callRenderPopupPage(999999, 'sec-1', 'blocks.hero', []);
        $output = ob_get_clean();

        $this->assertSame(404, $this->capturedStatusCode);
        $decoded = json_decode($output, true);
        $this->assertSame('Post not found', $decoded['error']);
    }

    /**
     * ifm-7.6-6: popup mode builds a single-section valuesRecord and renders only
     * that section — it does not expose adjacent sections or the full post data.
     */
    public function test_popup_mode_renders_only_the_target_section(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        set_query_var('sekeditor_preview_post_id', (string) $this->postId);
        set_query_var('sekeditor_preview_mode', 'popup');

        $body = json_encode([
            'sectionId'    => 'only-this-section',
            'templatePath' => 'blocks.hero',
            'values'       => ['heading' => 'Hello'],
        ]);
        $controller = $this->createController($body);
        $result = $this->runHandler($controller);

        $this->assertTrue($result['exited']);
        $this->assertSame(200, $result['statusCode']);
        // Only the target section must appear.
        $this->assertStringContainsString('data-section-id="only-this-section"', $result['output']);
        // No other section ids should appear (single-section valuesRecord).
        $this->assertStringNotContainsString('data-section-id="some-other-section"', $result['output']);
        // Popup counts as preview context (calls setOverride) — the marker lands
        // on the template root via threading, never a plugin wrapper div.
        $this->assertStringNotContainsString('<div data-section-id', $result['output']);
    }

    /**
     * ifm-7.6-6: the popup route is registered in the rewrite pattern (popup added to
     * the existing full|fragments alternation).
     */
    public function test_popup_url_pattern_is_registered_in_rewrite_rule(): void
    {
        global $wp_rewrite;

        $controller = new PreviewController();
        $controller->registerRewriteRule();

        $found = false;
        if (is_array($wp_rewrite->extra_rules_top)) {
            foreach ($wp_rewrite->extra_rules_top as $pattern => $redirect) {
                if (strpos($pattern, 'sekeditor-preview') !== false && strpos($pattern, 'popup') !== false) {
                    $found = true;
                    break;
                }
            }
        }

        $this->assertTrue($found, 'The sekeditor-preview rewrite rule must include "popup" as an allowed mode');
    }

    // ── Classic full-page render branch (skt-3-3) ───────────────────────────

    /**
     * Classic mode routes full-page render through the classic path: mode
     * selection is honoured (renderMode() === 'classic' selects
     * renderClassicTemplate()) and the Sage view() call is never reached —
     * proved by the returned HTML being the classic template's own buffered
     * output rather than an \Error from the undefined view() helper (see the
     * sibling Sage-mode test below for that oracle).
     */
    public function test_renderTemplate_classic_mode_routes_through_classic_path(): void
    {
        $tempFile = $this->createTempClassicTemplateFile(
            '<?php echo "<!doctype html><html><body><p>Classic Page Body</p></body></html>";'
        );

        $controller = new ModeAwarePreviewController(null, 'classic');
        $controller->setLocateTemplateReturn($tempFile);

        $post = get_post($this->postId);
        $html = $controller->callRenderTemplate($post);

        $this->assertStringContainsString('Classic Page Body', $html);
        $this->assertStringContainsString('</body>', $html);
    }

    /**
     * Sage mode is unchanged: with the `sekeditor/render_mode` filter returning
     * 'sage' (a Sage theme's opt-in; SectionRenderer::renderMode()'s own
     * default is 'classic') and no forced mode on the double, renderMode()
     * resolves to 'sage', and renderTemplate() still routes to Acorn's view()
     * helper (its first call is now locateSageView()'s view()->exists()
     * probe, followed by view()->share(...) + view($template)->render()). This plugin's PHPUnit
     * suite runs with no Sage/Acorn loaded, so a genuine attempt to call the
     * global view() helper reliably throws \Error — the same oracle skt-3-2
     * used to prove its own Sage branch was reached unchanged
     * (SectionRenderServiceTest.php).
     *
     * PreviewController.php declares `namespace SEKEditor;`, so PHP reports the
     * namespace-qualified lookup it attempted — "Call to undefined function
     * SEKEditor\view()" — not the bare global form. Assert via two substring
     * checks (mirroring SectionRenderServiceTest's identical oracle) rather
     * than a single regex anchored on "function view()", which would never
     * match with the SEKEditor\ prefix sitting in between.
     */
    public function test_renderTemplate_sage_mode_is_unchanged_and_still_routes_to_view(): void
    {
        $this->forceSageMode();

        $controller = new ModeAwarePreviewController();
        $post = get_post($this->postId);

        try {
            $controller->callRenderTemplate($post);
            $this->fail('Expected an Error to be thrown for the undefined view() helper.');
        } catch (\Error $e) {
            $this->assertStringContainsString('undefined function', $e->getMessage());
            $this->assertStringContainsString('view()', $e->getMessage());
        }
    }

    /**
     * Sage branch follows the template hierarchy (pds-2-2 iteration 2): a
     * non-page post probes single → singular → index and renders the first
     * view the theme has. With only index present (the `starterkit` theme's
     * shape: no single.blade.php), the probe walks all three candidates and
     * then proceeds to view()->share()/view('index') — which, with no Acorn
     * under PHPUnit, throws the undefined-view() \Error that proves the render
     * was reached instead of the old hardcoded view('single') fatal.
     */
    public function test_renderTemplate_sage_non_page_falls_back_through_the_hierarchy_to_index(): void
    {
        $controller = new SageViewsPreviewController(['index']);
        $post = get_post($this->postId);

        try {
            $controller->callRenderTemplate($post);
            $this->fail('Expected an Error from the undefined view() helper once a view was located.');
        } catch (\Error $e) {
            $this->assertStringContainsString('undefined function', $e->getMessage());
            $this->assertStringContainsString('view()', $e->getMessage());
        }

        $this->assertSame(['single', 'singular', 'index'], $controller->probedViews);
    }

    /**
     * A page probes page first and stops at the first view that exists.
     */
    public function test_renderTemplate_sage_page_probes_page_first_and_stops_at_the_first_existing_view(): void
    {
        $pageId = self::factory()->post->create(['post_type' => 'page']);
        $controller = new SageViewsPreviewController(['page', 'index']);

        try {
            $controller->callRenderTemplate(get_post($pageId));
            $this->fail('Expected an Error from the undefined view() helper once a view was located.');
        } catch (\Error $e) {
            $this->assertStringContainsString('view()', $e->getMessage());
        }

        $this->assertSame(['page'], $controller->probedViews);
    }

    /**
     * A Sage theme with none of the candidate views renders '' rather than
     * fatalling, and never reaches view()->share()/view()->render() (no
     * \Error is thrown under PHPUnit, where view() is undefined).
     */
    public function test_renderTemplate_sage_returns_empty_string_when_no_candidate_view_exists(): void
    {
        $controller = new SageViewsPreviewController([]);
        $post = get_post($this->postId);

        $this->assertSame('', $controller->callRenderTemplate($post));
        $this->assertSame(['single', 'singular', 'index'], $controller->probedViews);
    }

    /**
     * Blast radius: renderFullPage() in classic mode still runs BOTH
     * injectors (injectDetectionWarnings + injectPreviewScripts) on the
     * classic template's returned HTML, unchanged — the classic branch is
     * just a different renderTemplate() source; the callers' post-processing
     * is untouched. Uses an unmarked classic template (no data-section-id
     * anchor) so injectDetectionWarnings' console.warn fires, and a manifest
     * asset loader so injectPreviewScripts' script tag fires — both require
     * the classic output to contain a literal `</body>` to anchor on, which
     * the classic starter-kit theme's page.php will be responsible for
     * emitting (see this task's Contract for Phase 6).
     */
    public function test_renderFullPage_classic_mode_still_runs_both_injectors(): void
    {
        $tempFile = $this->createTempClassicTemplateFile(
            '<?php echo "<!doctype html><html><body><section>No marker here</section></body></html>";'
        );

        $controller = new ModeAwarePreviewControllerWithManifest(null, 'classic');
        $controller->setLocateTemplateReturn($tempFile);

        $valuesRecord = [
            'content' => [
                ['id' => 'sec-classic-1', 'handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => [], 'order' => 0],
            ],
        ];

        ob_start();
        $controller->callRenderFullPage($this->postId, $valuesRecord);
        $output = ob_get_clean();

        // injectDetectionWarnings: the unmarked section triggers a console.warn.
        $this->assertStringContainsString('console.warn', $output);
        $this->assertStringContainsString('blocks.hero', $output);

        // injectPreviewScripts: the manifest asset loader yields a config tag + module script.
        $this->assertStringContainsString('data-sek-preview', $output);
        $this->assertStringContainsString('<script type="module"', $output);
    }

    /**
     * Blast radius: renderPopupPage() in classic mode does NOT inject
     * preview-reload scripts, parity with the Sage popup behaviour
     * (test_popup_mode_does_not_inject_preview_scripts). Uses the manifest
     * asset loader so that if injectPreviewScripts() WERE called it would
     * produce a script tag — confirming its absence is a real check, not an
     * accident of a missing manifest.
     */
    public function test_renderPopupPage_classic_mode_does_not_inject_preview_scripts(): void
    {
        $tempFile = $this->createTempClassicTemplateFile(
            '<?php echo "<!doctype html><html><body><section data-section-id=\"sec-popup-classic\">Popup</section></body></html>";'
        );

        $controller = new ModeAwarePreviewControllerWithManifest(null, 'classic');
        $controller->setLocateTemplateReturn($tempFile);

        ob_start();
        $controller->callRenderPopupPage($this->postId, 'sec-popup-classic', 'blocks.hero', ['heading' => 'Hi']);
        $output = ob_get_clean();

        $this->assertStringContainsString('data-section-id="sec-popup-classic"', $output);
        $this->assertStringNotContainsString('data-sek-preview', $output);
        $this->assertStringNotContainsString('type="module"', $output);
    }

    /**
     * Missing-template classic path returns '' (no fatal): when
     * locate_template() cannot resolve any of page.php/singular.php/
     * index.php in the active theme, renderClassicTemplate() degrades
     * gracefully to an empty string rather than a raw PHP fatal.
     */
    public function test_renderTemplate_classic_mode_missing_template_returns_empty_string(): void
    {
        $controller = new ModeAwarePreviewController(null, 'classic');
        $controller->setLocateTemplateReturn('');

        $post = get_post($this->postId);
        $html = $controller->callRenderTemplate($post);

        $this->assertSame('', $html);
    }

    // ── Classic full-page preview honours an assigned page template (pds-2-2) ──
    //
    // Each test builds a throwaway theme dir under get_temp_dir() and resolves
    // candidates against it through ThemeDirPreviewController's
    // locateClassicTemplateFile() seam (first candidate that exists, the
    // locate_template() rule). No committed theme is touched.

    /** @var array<int, string> */
    private array $pageTemplateThemeDirs = [];

    /**
     * @param array<string, string> $files File name => PHP contents.
     */
    private function createTempPageTemplateThemeDir(array $files): string
    {
        $dir = get_temp_dir() . 'sek-page-template-test-' . uniqid();
        mkdir($dir, 0755, true);
        foreach ($files as $name => $contents) {
            file_put_contents($dir . '/' . $name, $contents);
            $this->classicTemplateFiles[] = $dir . '/' . $name;
        }
        $this->pageTemplateThemeDirs[] = $dir;

        return $dir;
    }

    private function createPageWithTemplate(string $slug): \WP_Post
    {
        $pageId = self::factory()->post->create(['post_type' => 'page']);
        update_post_meta($pageId, '_wp_page_template', $slug);

        return get_post($pageId);
    }

    public function test_renderTemplate_classic_page_resolves_an_assigned_page_template_that_exists(): void
    {
        $dir = $this->createTempPageTemplateThemeDir([
            'template-sek.php' => '<?php echo "Assigned Template Body";',
            'page.php'         => '<?php echo "Page Fallback Body";',
        ]);
        $controller = new ThemeDirPreviewController($dir);

        $html = $controller->callRenderTemplate($this->createPageWithTemplate('template-sek.php'));

        $this->assertSame(['template-sek.php', 'page.php', 'singular.php', 'index.php'], $controller->lastTemplates);
        $this->assertSame('Assigned Template Body', $html);
    }

    public function test_renderTemplate_classic_page_with_a_missing_assigned_template_falls_through_to_page_php(): void
    {
        $dir = $this->createTempPageTemplateThemeDir([
            'page.php' => '<?php echo "Page Fallback Body";',
        ]);
        $controller = new ThemeDirPreviewController($dir);

        $html = $controller->callRenderTemplate($this->createPageWithTemplate('template-gone.php'));

        $this->assertSame(['template-gone.php', 'page.php', 'singular.php', 'index.php'], $controller->lastTemplates);
        $this->assertSame('Page Fallback Body', $html);
    }

    public function test_renderTemplate_classic_page_ignores_an_unsafe_assigned_template_slug(): void
    {
        $dir = $this->createTempPageTemplateThemeDir([
            'page.php' => '<?php echo "Page Fallback Body";',
        ]);

        foreach (['../evil.php', '/etc/evil.php', 'sub/../../evil.php', 'template-sek.txt'] as $slug) {
            $controller = new ThemeDirPreviewController($dir);

            $html = $controller->callRenderTemplate($this->createPageWithTemplate($slug));

            $this->assertSame(['page.php', 'singular.php', 'index.php'], $controller->lastTemplates, $slug);
            $this->assertSame('Page Fallback Body', $html, $slug);
        }
    }

    public function test_renderTemplate_classic_non_page_candidates_are_unchanged(): void
    {
        $dir = $this->createTempPageTemplateThemeDir([
            'single.php' => '<?php echo "Single Body";',
        ]);
        $controller = new ThemeDirPreviewController($dir);
        update_post_meta($this->postId, '_wp_page_template', 'template-sek.php');

        $html = $controller->callRenderTemplate(get_post($this->postId));

        $this->assertSame(['single.php', 'singular.php', 'index.php'], $controller->lastTemplates);
        $this->assertSame('Single Body', $html);
    }
}

class ExitException extends \RuntimeException
{
}

class TestablePreviewController extends PreviewController
{
    private string $inputBody;
    private ?string $nonceOverride = null;

    public function __construct(?string $inputBody = null)
    {
        $this->inputBody = $inputBody ?? '';
    }

    public function setNonce(?string $nonce): void
    {
        $this->nonceOverride = $nonce;
    }

    protected function sendHeader(string $header): void
    {
        // No-op in tests to avoid "headers already sent" errors
    }

    protected function readInput(): string
    {
        return $this->inputBody;
    }

    protected function terminate(): void
    {
        throw new ExitException('exit');
    }

    protected function getNonceHeader(): string
    {
        if ($this->nonceOverride !== null) {
            return $this->nonceOverride;
        }
        return wp_create_nonce('wp_rest');
    }

    protected function renderTemplate(\WP_Post $post): string
    {
        // Simulate a MIGRATED template root that self-emits the marker — mirrors
        // production shape (`<section$attr>…</section>`), never the old wrapper
        // div. renderFullPage()/renderPopupPage() both call setOverride() before
        // renderTemplate() runs, so SectionRenderer::isPreviewContext() is true
        // for the whole lifetime of this stub call.
        $renderer = new SectionRenderer();
        $data = $renderer->getData($post->ID);

        $html = '<!doctype html><html><body>';
        foreach ($data as $value) {
            if (!is_array($value)) {
                continue;
            }
            foreach ($value as $item) {
                if (!is_array($item) || empty($item['templatePath'])) {
                    continue;
                }
                $id = $item['id'] ?? '';
                $attr = ' data-section-id="' . esc_attr($id) . '"';
                $html .= '<section' . $attr . '>';
                $html .= '<!-- ' . htmlspecialchars($item['templatePath']) . ' -->';
                $html .= '</section>';
            }
        }
        $html .= '</body></html>';

        return $html;
    }

    public function callRenderFullPage(int $postId, array $valuesRecord): void
    {
        $this->renderFullPage($postId, $valuesRecord);
    }

    public function callRenderFragments(int $postId, array $sections): void
    {
        $this->renderFragments($postId, $sections);
    }

    public function callRenderPopupPage(int $postId, string $sectionId, string $templatePath, array $values): void
    {
        $this->renderPopupPage($postId, $sectionId, $templatePath, $values);
    }

    /**
     * Default fragment stub behaves like a MIGRATED template: it embeds the
     * threaded $sekAttr directly in its markup root, so the happy-path fragment
     * tests assert the id arrives via threading with no wrapper div.
     */
    protected function renderFragmentView(string $templatePath, array $values, string $sekAttr = ''): string
    {
        return '<section' . $sekAttr . '><!-- ' . htmlspecialchars($templatePath) . ' --></section>';
    }
}

class TestablePreviewControllerWithCapture extends PreviewController
{
    private string $inputBody;
    private \Closure $onRender;

    public function __construct(?string $inputBody = null, ?\Closure $onRender = null)
    {
        $this->inputBody = $inputBody ?? '';
        $this->onRender = $onRender ?? fn () => null;
    }

    protected function sendHeader(string $header): void
    {
    }

    protected function readInput(): string
    {
        return $this->inputBody;
    }

    protected function terminate(): void
    {
        throw new ExitException('exit');
    }

    protected function getNonceHeader(): string
    {
        return wp_create_nonce('wp_rest');
    }

    public function callRenderFullPage(int $postId, array $valuesRecord): void
    {
        $this->renderFullPage($postId, $valuesRecord);
    }

    protected function renderTemplate(\WP_Post $post): string
    {
        ($this->onRender)();
        return '<html><body>captured</body></html>';
    }
}

class TestablePreviewControllerWithFragmentError extends TestablePreviewController
{
    private string $errorTemplatePath;
    private string $errorMessage;

    public function __construct(string $inputBody, string $errorTemplatePath, string $errorMessage)
    {
        parent::__construct($inputBody);
        $this->errorTemplatePath = $errorTemplatePath;
        $this->errorMessage = $errorMessage;
    }

    protected function renderFragmentView(string $templatePath, array $values, string $sekAttr = ''): string
    {
        if ($templatePath === $this->errorTemplatePath) {
            throw new \RuntimeException($this->errorMessage);
        }
        return '<section' . $sekAttr . '><!-- ' . htmlspecialchars($templatePath) . ' --></section>';
    }
}

/**
 * Simulates an UNMARKED (unmigrated) fragment template — ignores $sekAttr
 * entirely, so the response must fall back to the legacy wrapper div and
 * record a `warnings` entry (FR5 detection-with-fallback).
 */
class TestablePreviewControllerUnmarkedFragment extends TestablePreviewController
{
    protected function renderFragmentView(string $templatePath, array $values, string $sekAttr = ''): string
    {
        return '<!-- ' . htmlspecialchars($templatePath) . ' -->';
    }
}

/**
 * Simulates an UNMARKED (unmigrated) full-page template — its root never
 * carries any `data-section-id` marker, driving the full-page detection
 * `console.warn` injection test.
 */
class TestablePreviewControllerUnmarkedFullPage extends TestablePreviewController
{
    protected function renderTemplate(\WP_Post $post): string
    {
        return '<!doctype html><html><body><section><!-- unmarked --></section></body></html>';
    }
}

class FakeAssetLoader extends AssetLoader
{
    private ?string $previewUrl;

    public function __construct(?string $previewUrl)
    {
        // Skip parent constructor (no manifest file needed)
        $this->previewUrl = $previewUrl;
    }

    public function getPreviewScriptUrl(): ?string
    {
        return $this->previewUrl;
    }
}

class TestablePreviewControllerWithManifest extends TestablePreviewController
{
    protected function createAssetLoader(): AssetLoader
    {
        return new FakeAssetLoader('https://example.com/dist/assets/preview-test.js');
    }
}

class TestablePreviewControllerNoManifest extends TestablePreviewController
{
    protected function createAssetLoader(): AssetLoader
    {
        return new FakeAssetLoader(null);
    }
}

/**
 * Testable subclass used by popup-mode tests to verify that injectPreviewScripts()
 * is NOT called. Inherits the WithManifest asset loader so that if injectPreviewScripts()
 * WERE called it would produce a script tag — making the assertion non-trivial.
 */
class TestablePreviewControllerWithManifestForPopup extends TestablePreviewController
{
    public function __construct(?string $inputBody = null)
    {
        parent::__construct($inputBody);
    }

    protected function createAssetLoader(): AssetLoader
    {
        return new FakeAssetLoader('https://example.com/dist/assets/preview-test.js');
    }
}

/**
 * Classic full-page render branch test double (skt-3-3).
 *
 * Unlike TestablePreviewController (which stubs renderTemplate() itself to
 * avoid needing a real Blade/Sage environment), this subclass leaves
 * renderTemplate() REAL so the classic/Sage branch decision inside it is
 * actually exercised. Two seams make that safe under PHPUnit:
 *
 *   - renderMode(): forced via the constructor's $forcedMode ('classic' or
 *     'sage'); null falls through to the real SectionRenderer::renderMode(),
 *     which is 'classic' unless the test registers the `sekeditor/render_mode`
 *     filter (the Sage-mode test registers it to return 'sage')
 *     — mirrors SectionRenderService's ClassicModeSectionRenderService (skt-3-2).
 *   - locateClassicTemplateFile(): forced via setLocateTemplateReturn() so
 *     tests control exactly which (throwaway, sys_get_temp_dir()-backed)
 *     `.php` file — or '' for the not-found branch — the classic branch
 *     resolves to, without registering a real WordPress theme on disk.
 */
class ModeAwarePreviewController extends PreviewController
{
    private string $inputBody;
    private ?string $forcedMode;
    private ?string $locateTemplateReturn = null;

    public function __construct(?string $inputBody = null, ?string $forcedMode = null)
    {
        $this->inputBody = $inputBody ?? '';
        $this->forcedMode = $forcedMode;
    }

    public function setLocateTemplateReturn(string $path): void
    {
        $this->locateTemplateReturn = $path;
    }

    protected function sendHeader(string $header): void
    {
    }

    protected function readInput(): string
    {
        return $this->inputBody;
    }

    protected function terminate(): void
    {
        throw new ExitException('exit');
    }

    protected function getNonceHeader(): string
    {
        return wp_create_nonce('wp_rest');
    }

    protected function renderMode(): string
    {
        return $this->forcedMode ?? parent::renderMode();
    }

    protected function locateClassicTemplateFile(array $templates): string
    {
        return $this->locateTemplateReturn ?? '';
    }

    public function callRenderTemplate(\WP_Post $post): string
    {
        return $this->renderTemplate($post);
    }

    public function callRenderFullPage(int $postId, array $valuesRecord): void
    {
        $this->renderFullPage($postId, $valuesRecord);
    }

    public function callRenderPopupPage(int $postId, string $sectionId, string $templatePath, array $values): void
    {
        $this->renderPopupPage($postId, $sectionId, $templatePath, $values);
    }
}

/**
 * ModeAwarePreviewController + a manifest-backed asset loader, so
 * injectPreviewScripts() has a script URL to inject when it runs — used by
 * the classic-mode injector blast-radius tests (renderFullPage's "runs both
 * injectors" test and renderPopupPage's "does not inject" test, where the
 * asset loader must be capable of injecting for its absence to be a real
 * check). Mirrors TestablePreviewControllerWithManifest's naming/shape.
 */
class ModeAwarePreviewControllerWithManifest extends ModeAwarePreviewController
{
    protected function createAssetLoader(): AssetLoader
    {
        return new FakeAssetLoader('https://example.com/dist/assets/preview-test.js');
    }
}

/**
 * Classic-mode double whose locateClassicTemplateFile() seam resolves the
 * candidate list against a throwaway theme dir: it records the candidates it
 * was given and returns the first one that exists there, the same
 * first-match rule locate_template() applies to the real theme. Used by the
 * assigned-page-template tests (pds-2-2).
 */
class ThemeDirPreviewController extends ModeAwarePreviewController
{
    /** @var array<int, string> */
    public array $lastTemplates = [];

    public function __construct(private string $themeDir)
    {
        parent::__construct(null, 'classic');
    }

    protected function locateClassicTemplateFile(array $templates): string
    {
        $this->lastTemplates = $templates;
        foreach ($templates as $template) {
            if (is_file($this->themeDir . '/' . $template)) {
                return $this->themeDir . '/' . $template;
            }
        }

        return '';
    }
}

/**
 * Sage-mode double whose sageViewExists() seam answers from a fixed list of
 * view names instead of Acorn's view finder (absent under PHPUnit), and
 * records every probe in order. Used by the Sage template-hierarchy tests
 * (pds-2-2 iteration 2).
 */
class SageViewsPreviewController extends ModeAwarePreviewController
{
    /** @var array<int, string> */
    public array $probedViews = [];

    /**
     * @param array<int, string> $existingViews View names the fake theme has.
     */
    public function __construct(private array $existingViews)
    {
        parent::__construct(null, 'sage');
    }

    protected function sageViewExists(string $view): bool
    {
        $this->probedViews[] = $view;

        return in_array($view, $this->existingViews, true);
    }
}
