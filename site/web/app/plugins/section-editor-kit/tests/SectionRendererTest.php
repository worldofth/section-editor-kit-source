<?php

namespace SEKEditor\Tests;

use SEKEditor\SectionRenderer;

class SectionRendererTest extends \WP_UnitTestCase
{
    private SectionRenderer $renderer;
    private int $postId;

    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();
        $helpersPath = dirname(__DIR__, 3) . '/themes/sage/app/helpers.php';
        if (file_exists($helpersPath) && !function_exists('\sage_resolve_attachment_id')) {
            require_once $helpersPath;
        }
    }

    public function setUp(): void
    {
        parent::setUp();

        $this->renderer = new SectionRenderer();
        $this->postId = self::factory()->post->create();
    }

    public function tearDown(): void
    {
        SectionRenderer::clearOverride();
        $this->tearDownResolveTemplateFileFixture();
        parent::tearDown();
    }

    // --- getData() tests ---

    public function test_getData_returns_empty_array_for_no_meta(): void
    {
        $this->assertSame([], $this->renderer->getData($this->postId));
    }

    public function test_getData_returns_decoded_json(): void
    {
        $data = [
            'bg_color' => '#ff0000',
            'content' => [
                ['handle' => 'hero', 'templatePath' => 'blocks.hero', 'values' => ['heading' => 'Hello'], 'order' => 0],
            ],
        ];
        update_post_meta($this->postId, '_sekeditor_data', json_encode($data));

        $result = $this->renderer->getData($this->postId);

        $this->assertSame($data, $result);
    }

    public function test_getData_returns_empty_array_for_empty_string(): void
    {
        update_post_meta($this->postId, '_sekeditor_data', '');

        $this->assertSame([], $this->renderer->getData($this->postId));
    }

    public function test_getData_returns_empty_array_for_invalid_json(): void
    {
        update_post_meta($this->postId, '_sekeditor_data', '{broken');

        $this->assertSame([], $this->renderer->getData($this->postId));
    }

    public function test_getData_returns_empty_array_for_empty_json_object(): void
    {
        update_post_meta($this->postId, '_sekeditor_data', '{}');

        $this->assertSame([], $this->renderer->getData($this->postId));
    }

    public function test_getData_returns_override_data_when_set(): void
    {
        $dbData = ['bg_color' => '#ff0000'];
        update_post_meta($this->postId, '_sekeditor_data', json_encode($dbData));

        $override = ['bg_color' => '#00ff00', 'page_title' => 'Override'];
        SectionRenderer::setOverride($this->postId, $override);

        $result = (new SectionRenderer())->getData($this->postId);

        $this->assertSame($override, $result);
    }

    public function test_getData_override_scoped_to_post_id(): void
    {
        $otherPostId = self::factory()->post->create();

        $dbData = ['bg_color' => '#0000ff'];
        update_post_meta($otherPostId, '_sekeditor_data', json_encode($dbData));

        $override = ['bg_color' => '#00ff00'];
        SectionRenderer::setOverride($this->postId, $override);

        $renderer = new SectionRenderer();

        $this->assertSame($override, $renderer->getData($this->postId));
        $this->assertSame($dbData, $renderer->getData($otherPostId));
    }

    // --- isAllowedPath() tests ---

    public function test_isAllowedPath_allows_blocks_prefix(): void
    {
        $this->assertTrue(SectionRenderer::isAllowedPath('blocks.hero'));
    }

    public function test_isAllowedPath_allows_sections_prefix(): void
    {
        $this->assertTrue(SectionRenderer::isAllowedPath('sections.feature-grid'));
    }

    public function test_isAllowedPath_rejects_disallowed_prefix(): void
    {
        $this->assertFalse(SectionRenderer::isAllowedPath('admin.secret'));
    }

    public function test_isAllowedPath_rejects_empty_string(): void
    {
        $this->assertFalse(SectionRenderer::isAllowedPath(''));
    }

    // --- isAllowedPath() traversal-token rejection (rsh-4-1: Sage-branch parity) ---

    public function test_isAllowedPath_rejects_traversal_token_within_allowed_prefix(): void
    {
        // The exact gap this task closes: a dangerous token that begins with
        // an allowed prefix must NOT pass the gate that guards the Sage
        // view() call, even though the prefix loop alone would match it.
        $this->assertFalse(SectionRenderer::isAllowedPath('blocks.../../../wp-config'));
    }

    public function test_isAllowedPath_rejects_leading_slash_absolute(): void
    {
        $this->assertFalse(SectionRenderer::isAllowedPath('/etc/passwd'));
    }

    public function test_isAllowedPath_rejects_null_byte_injection(): void
    {
        $this->assertFalse(SectionRenderer::isAllowedPath("blocks.hero\0.txt"));
    }

    public function test_isAllowedPath_still_allows_clean_blocks_path(): void
    {
        // Non-regression: the happy path must survive the hardening.
        $this->assertTrue(SectionRenderer::isAllowedPath('blocks.hero'));
    }

    public function test_isAllowedPath_still_allows_clean_sections_path(): void
    {
        $this->assertTrue(SectionRenderer::isAllowedPath('sections.faq'));
    }

    public function test_isAllowedPath_still_rejects_disallowed_prefix_without_dangerous_token(): void
    {
        // Non-regression: a clean but disallowed-prefix path is still rejected.
        $this->assertFalse(SectionRenderer::isAllowedPath('partials.secret'));
    }

    // --- imageTag() tests ---

    public function test_imageTag_returns_empty_string_for_empty_input(): void
    {
        $this->assertSame('', $this->renderer->imageTag(''));
        $this->assertSame('', $this->renderer->imageTag(null));
        $this->assertSame('', $this->renderer->imageTag(0));
    }

    public function test_imageTag_returns_empty_for_nonexistent_attachment(): void
    {
        $this->assertSame('', $this->renderer->imageTag(99999));
    }

    // --- imageUrl() tests ---

    public function test_imageUrl_returns_empty_string_for_empty_input(): void
    {
        $this->assertSame('', $this->renderer->imageUrl(''));
        $this->assertSame('', $this->renderer->imageUrl(null));
        $this->assertSame('', $this->renderer->imageUrl(0));
    }

    public function test_imageUrl_returns_empty_for_nonexistent_attachment_id(): void
    {
        $this->assertSame('', $this->renderer->imageUrl(99999));
    }

    // --- setOverride() / clearOverride() tests ---

    public function test_setOverride_returns_override_data_instead_of_database(): void
    {
        $dbData = ['bg_color' => '#ff0000'];
        update_post_meta($this->postId, '_sekeditor_data', json_encode($dbData));

        $override = ['bg_color' => '#00ff00'];
        SectionRenderer::setOverride($this->postId, $override);

        $result = (new SectionRenderer())->getData($this->postId);

        $this->assertSame($override, $result);
    }

    public function test_setOverride_is_scoped_to_specific_post_id(): void
    {
        $otherPostId = self::factory()->post->create();

        $dbData = ['bg_color' => '#0000ff'];
        update_post_meta($otherPostId, '_sekeditor_data', json_encode($dbData));

        $override = ['bg_color' => '#00ff00'];
        SectionRenderer::setOverride($this->postId, $override);

        $renderer = new SectionRenderer();

        $this->assertSame($override, $renderer->getData($this->postId));
        $this->assertSame($dbData, $renderer->getData($otherPostId));
    }

    public function test_clearOverride_removes_override_for_specific_post(): void
    {
        $override = ['bg_color' => '#00ff00'];
        SectionRenderer::setOverride($this->postId, $override);

        SectionRenderer::clearOverride($this->postId);

        $result = (new SectionRenderer())->getData($this->postId);
        $this->assertSame([], $result);
    }

    public function test_clearOverride_with_no_args_removes_all_overrides(): void
    {
        $otherPostId = self::factory()->post->create();

        SectionRenderer::setOverride($this->postId, ['bg_color' => '#ff0000']);
        SectionRenderer::setOverride($otherPostId, ['bg_color' => '#0000ff']);

        SectionRenderer::clearOverride();

        $renderer = new SectionRenderer();
        $this->assertSame([], $renderer->getData($this->postId));
        $this->assertSame([], $renderer->getData($otherPostId));
    }

    // --- isPreviewContext() truth table ---
    //
    // Exactly true during full-page and popup preview renders (both call
    // setOverride() around renderTemplate()), false for fragments (which never
    // call setOverride() — they thread $sekAttr explicitly instead) and live
    // pages. tearDown() clears all overrides after every test.

    public function test_isPreviewContext_false_with_no_overrides(): void
    {
        $this->assertFalse(SectionRenderer::isPreviewContext());
    }

    public function test_isPreviewContext_true_after_setOverride(): void
    {
        SectionRenderer::setOverride($this->postId, ['bg_color' => '#ffffff']);

        $this->assertTrue(SectionRenderer::isPreviewContext());
    }

    public function test_isPreviewContext_false_after_clearOverride(): void
    {
        SectionRenderer::setOverride($this->postId, ['bg_color' => '#ffffff']);
        SectionRenderer::clearOverride();

        $this->assertFalse(SectionRenderer::isPreviewContext());
    }

    public function test_isPreviewContext_false_after_clearOverride_for_specific_post(): void
    {
        SectionRenderer::setOverride($this->postId, ['bg_color' => '#ffffff']);
        SectionRenderer::clearOverride($this->postId);

        $this->assertFalse(SectionRenderer::isPreviewContext());
    }

    public function test_isPreviewContext_true_while_any_override_remains(): void
    {
        $otherPostId = self::factory()->post->create();

        SectionRenderer::setOverride($this->postId, ['bg_color' => '#ffffff']);
        SectionRenderer::setOverride($otherPostId, ['bg_color' => '#000000']);

        // Clearing only one post's override leaves the predicate true.
        SectionRenderer::clearOverride($this->postId);

        $this->assertTrue(SectionRenderer::isPreviewContext());

        SectionRenderer::clearOverride($otherPostId);
    }

    // --- renderMode() tests ---
    //
    // Default is 'classic' with no filter registered; a filter returning
    // 'sage' selects the Blade branch; 'classic' and any other filter return
    // (garbage, empty string, null) land on 'classic'. Each test that
    // registers a filter removes it inline (a named closure in a finally
    // block) so it never leaks into sibling tests.

    public function test_renderMode_defaults_to_classic_with_no_filter_registered(): void
    {
        $this->assertSame('classic', SectionRenderer::renderMode());
    }

    public function test_renderMode_returns_sage_when_filter_selects_sage(): void
    {
        $filter = static fn(): string => 'sage';
        add_filter('sekeditor/render_mode', $filter);

        try {
            $this->assertSame('sage', SectionRenderer::renderMode());
        } finally {
            remove_filter('sekeditor/render_mode', $filter);
        }
    }

    public function test_renderMode_returns_classic_when_filter_selects_classic(): void
    {
        $filter = static fn(): string => 'classic';
        add_filter('sekeditor/render_mode', $filter);

        try {
            $this->assertSame('classic', SectionRenderer::renderMode());
        } finally {
            remove_filter('sekeditor/render_mode', $filter);
        }
    }

    public function test_renderMode_collapses_garbage_filter_return_to_classic(): void
    {
        $filter = static fn(): string => 'blade';
        add_filter('sekeditor/render_mode', $filter);

        try {
            $this->assertSame('classic', SectionRenderer::renderMode());
        } finally {
            remove_filter('sekeditor/render_mode', $filter);
        }
    }

    public function test_renderMode_collapses_empty_string_filter_return_to_classic(): void
    {
        $filter = static fn(): string => '';
        add_filter('sekeditor/render_mode', $filter);

        try {
            $this->assertSame('classic', SectionRenderer::renderMode());
        } finally {
            remove_filter('sekeditor/render_mode', $filter);
        }
    }

    public function test_renderMode_collapses_null_filter_return_to_classic(): void
    {
        $filter = static fn(): mixed => null;
        add_filter('sekeditor/render_mode', $filter);

        try {
            $this->assertSame('classic', SectionRenderer::renderMode());
        } finally {
            remove_filter('sekeditor/render_mode', $filter);
        }
    }

    // --- resolveTemplateFile() tests ---
    //
    // A temporary theme dir is registered via the 'sekeditor/theme_directory' filter
    // for the duration of each test that needs one, and removed in tearDown()
    // alongside the temp files themselves. Per lesson
    // fixture-isolation-for-round-trip-tests: never reach a render target by
    // mutating a committed shipped fixture (e.g. the real Sage theme dir) —
    // every fixture here lives under sys_get_temp_dir().

    private ?string $resolveTemplateFileThemeDir = null;

    /**
     * A second temp dir OUTSIDE the registered theme base (a sibling), used by
     * the symlink-escape rejection test. Tracked here so tearDown() removes it
     * unconditionally even if an assertion fails mid-test.
     */
    private ?string $resolveTemplateFileSiblingDir = null;

    /** @var callable|null */
    private $resolveTemplateFileFilter = null;

    public function tearDownResolveTemplateFileFixture(): void
    {
        if ($this->resolveTemplateFileFilter !== null) {
            remove_filter('sekeditor/theme_directory', $this->resolveTemplateFileFilter);
            $this->resolveTemplateFileFilter = null;
        }

        if ($this->resolveTemplateFileThemeDir !== null) {
            $this->removeTempThemeDir($this->resolveTemplateFileThemeDir);
            $this->resolveTemplateFileThemeDir = null;
        }

        if ($this->resolveTemplateFileSiblingDir !== null) {
            $this->removeTempThemeDir($this->resolveTemplateFileSiblingDir);
            $this->resolveTemplateFileSiblingDir = null;
        }
    }

    private function removeTempThemeDir(string $dir): void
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

    /**
     * Create a temp theme dir and register it via the 'sekeditor/theme_directory'
     * filter for the duration of the test. Both are torn down by
     * tearDownResolveTemplateFileFixture(), called from tearDown().
     */
    private function useTempThemeDir(): string
    {
        $themeDir = sys_get_temp_dir() . '/sek-resolve-template-test-' . uniqid();
        mkdir($themeDir, 0755, true);

        $this->resolveTemplateFileThemeDir = $themeDir;
        $this->resolveTemplateFileFilter = static fn(): string => $themeDir;
        add_filter('sekeditor/theme_directory', $this->resolveTemplateFileFilter);

        return $themeDir;
    }

    public function test_resolveTemplateFile_resolves_happy_path_blocks_file(): void
    {
        $themeDir = $this->useTempThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);
        $heroFile = $themeDir . '/blocks/hero.php';
        file_put_contents($heroFile, '<?php // hero');

        $result = SectionRenderer::resolveTemplateFile('blocks.hero');

        $this->assertSame(realpath($heroFile), $result);
    }

    public function test_resolveTemplateFile_resolves_happy_path_sections_file(): void
    {
        $themeDir = $this->useTempThemeDir();
        mkdir($themeDir . '/sections', 0755, true);
        $faqFile = $themeDir . '/sections/faq.php';
        file_put_contents($faqFile, '<?php // faq');

        $result = SectionRenderer::resolveTemplateFile('sections.faq');

        $this->assertSame(realpath($faqFile), $result);
    }

    public function test_resolveTemplateFile_rejects_disallowed_prefix(): void
    {
        $this->useTempThemeDir();

        $this->assertNull(SectionRenderer::resolveTemplateFile('partials.secret'));
    }

    public function test_resolveTemplateFile_rejects_parent_traversal(): void
    {
        $this->useTempThemeDir();

        $this->assertNull(SectionRenderer::resolveTemplateFile('blocks.../../../wp-config'));
    }

    public function test_resolveTemplateFile_rejects_leading_slash_absolute(): void
    {
        $this->useTempThemeDir();

        $this->assertNull(SectionRenderer::resolveTemplateFile('/etc/passwd'));
    }

    public function test_resolveTemplateFile_rejects_null_byte_injection(): void
    {
        $this->useTempThemeDir();

        $this->assertNull(SectionRenderer::resolveTemplateFile("blocks.hero\0.txt"));
    }

    public function test_resolveTemplateFile_rejects_non_php_resolved_target(): void
    {
        $themeDir = $this->useTempThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);

        // A real, non-.php file that resolveTemplateFile's own path-building
        // would never point at directly (it always appends '.php'). Simulate
        // a resolved-target-is-not-.php scenario via a symlink named
        // 'hero.php' whose realpath()-resolved target is a '.txt' file — this
        // is exactly the case step 5 (extension whitelist) exists to catch,
        // since realpath() already resolved the symlink by step 3.
        $txtFile = $themeDir . '/blocks/hero.txt';
        file_put_contents($txtFile, 'not php');
        $phpSymlink = $themeDir . '/blocks/hero.php';
        symlink($txtFile, $phpSymlink);

        $this->assertNull(SectionRenderer::resolveTemplateFile('blocks.hero'));
    }

    public function test_resolveTemplateFile_rejects_nonexistent_file_under_allowed_prefix(): void
    {
        $themeDir = $this->useTempThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);
        // Deliberately do NOT create blocks/missing.php.

        $this->assertNull(SectionRenderer::resolveTemplateFile('blocks.missing'));
    }

    public function test_resolveTemplateFile_rejects_directory_under_allowed_prefix(): void
    {
        $themeDir = $this->useTempThemeDir();
        // 'blocks/hero.php' exists as a DIRECTORY, not a file.
        mkdir($themeDir . '/blocks/hero.php', 0755, true);

        $this->assertNull(SectionRenderer::resolveTemplateFile('blocks.hero'));
    }

    public function test_resolveTemplateFile_rejects_symlink_escaping_theme_base(): void
    {
        // This is the ONLY test that exercises step 3's realpath-under-base
        // *escape* branch — the `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)`
        // boundary that makes "/theme-evil" unable to pass a "/theme" base.
        //
        // The `..` traversal test short-circuits at step 2
        // (containsDangerousToken) and never reaches step 3; the non-existent
        // and directory tests hit step 3's `realpath() === false` / is_file
        // branches, not the escape branch. Here the candidate resolves to a
        // real, existing `.php` file that sits OUTSIDE the registered base, so
        // only the separator refinement can reject it:
        //
        //   - The sibling dir is named `{themeDir}-evil` — it shares the base's
        //     textual prefix, so a bare `str_starts_with($resolved, $base)`
        //     (WITHOUT `. DIRECTORY_SEPARATOR`) would MATCH and let the escape
        //     through. Only the `. DIRECTORY_SEPARATOR` refinement rejects it.
        //   - The symlink target is a `.php` file, so steps 4 (is_file) and 5
        //     (.php-only) would both PASS on the resolved target — proving it is
        //     step 3, not a later check, that does the rejecting.
        //
        // A future refactor dropping `. DIRECTORY_SEPARATOR` reintroduces the
        // `/theme-evil` bypass and turns this test red.
        $themeDir = $this->useTempThemeDir();
        mkdir($themeDir . '/blocks', 0755, true);

        // A sibling dir OUTSIDE the base that shares its prefix ("{base}-evil").
        $siblingDir = $themeDir . '-evil';
        mkdir($siblingDir, 0755, true);
        $this->resolveTemplateFileSiblingDir = $siblingDir;

        $escapeTarget = $siblingDir . '/hero.php';
        file_put_contents($escapeTarget, '<?php // evil hero outside the theme base');

        // An in-theme symlink at the expected resolve location whose realpath()
        // escapes the base into the sibling dir.
        $symlink = $themeDir . '/blocks/hero.php';
        symlink($escapeTarget, $symlink);

        // Guard: the target really does resolve outside the base and is a valid
        // .php file, so only step 3's separator boundary can produce the null.
        $this->assertStringStartsWith(
            realpath($siblingDir),
            realpath($symlink),
            'Fixture invalid: the symlink must resolve into the sibling dir outside the base.'
        );

        $this->assertNull(SectionRenderer::resolveTemplateFile('blocks.hero'));
    }

    // --- sage_resolve_attachment_id() tests ---

    public function test_resolve_attachment_id_extracts_id_from_array(): void
    {
        $result = \sage_resolve_attachment_id(['id' => 42, 'url' => 'https://example.com/img.jpg']);
        $this->assertSame(42, $result);
    }

    public function test_resolve_attachment_id_passes_through_plain_string(): void
    {
        $result = \sage_resolve_attachment_id('42');
        $this->assertSame('42', $result);
    }

    public function test_resolve_attachment_id_passes_through_integer(): void
    {
        $result = \sage_resolve_attachment_id(42);
        $this->assertSame(42, $result);
    }

    public function test_resolve_attachment_id_passes_through_null(): void
    {
        $result = \sage_resolve_attachment_id(null);
        $this->assertNull($result);
    }

    public function test_resolve_attachment_id_handles_empty_array(): void
    {
        $result = \sage_resolve_attachment_id([]);
        $this->assertSame([], $result);
    }

    public function test_resolve_attachment_id_handles_empty_string(): void
    {
        $result = \sage_resolve_attachment_id('');
        $this->assertSame('', $result);
    }
}
