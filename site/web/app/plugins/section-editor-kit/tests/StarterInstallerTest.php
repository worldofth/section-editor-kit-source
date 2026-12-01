<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\StarterInstaller;

/**
 * Tests for StarterInstaller (pds-2-3).
 *
 * Every test builds a throwaway theme dir under get_temp_dir() (unique per
 * test, removed in tearDown()) and a throwaway copy of the bundled starter
 * tree beside it, and passes both to the constructor (lesson
 * fixture-isolation-for-round-trip-tests). Nothing under
 * site/web/app/themes/** or the committed starter/ tree is written to or
 * passed to the service; the committed starter/ is only read, to make the copy.
 */
class StarterInstallerTest extends \WP_UnitTestCase
{
    private const BARE_PAGE_PHP = "<?php\nget_header();\n\nwhile (have_posts()) :\n    the_post();\n    the_content();\nendwhile;\n\nget_footer();\n";

    private string $root = '';

    private string $themeDir = '';

    private string $starterDir = '';

    /** @var list<array{0: string, 1: callable}> */
    private array $filters = [];

    public function setUp(): void
    {
        parent::setUp();
        delete_option(StarterInstaller::OPTION);

        $this->root = get_temp_dir() . 'sek-starter-installer-test-' . str_replace('.', '-', uniqid('', true));
        $this->themeDir = $this->root . '/theme';
        $this->starterDir = $this->root . '/starter';
        mkdir($this->themeDir, 0777, true);
        file_put_contents($this->themeDir . '/style.css', "/*\nTheme Name: Throwaway\n*/\n");
        $this->copyTree(dirname(__DIR__) . '/starter', $this->starterDir);
    }

    public function tearDown(): void
    {
        foreach ($this->filters as [$hook, $callback]) {
            remove_filter($hook, $callback);
        }
        $this->filters = [];
        delete_option(StarterInstaller::OPTION);
        $this->removeDir($this->root);

        parent::tearDown();
    }

    // =========================================================================
    // Helpers
    // =========================================================================

    private function installer(?string $themeDir = null): StarterInstaller
    {
        return new StarterInstaller($themeDir ?? $this->themeDir, $this->starterDir);
    }

    private function addFilter(string $hook, callable $callback): void
    {
        add_filter($hook, $callback);
        $this->filters[] = [$hook, $callback];
    }

    /**
     * The source -> target map the installer must produce, enumerated
     * independently from the throwaway starter copy.
     *
     * @return array<string, string> target => source (both relative)
     */
    private function expectedMap(): array
    {
        $map = ['.sek.yml' => 'sek.yml'];
        foreach (['sections', 'post-types'] as $dir) {
            foreach (scandir($this->starterDir . '/' . $dir) as $name) {
                if ($name !== '.' && $name !== '..') {
                    $map[$dir . '/' . $name] = $dir . '/' . $name;
                }
            }
        }
        $map['sek-starter-template.php'] = 'page-templates/sek-starter-template.php';
        return $map;
    }

    /**
     * @return list<string>
     */
    private function blockerCodes(array $plan): array
    {
        return array_column($plan['blockers'], 'code');
    }

    /**
     * Relative path => sha1 (or 'dir' / 'link') for everything under $dir.
     *
     * @return array<string, string>
     */
    private function snapshot(string $dir): array
    {
        $out = [];
        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::SELF_FIRST
        );
        foreach ($items as $item) {
            $relative = substr($item->getPathname(), strlen($dir) + 1);
            $out[$relative] = $item->isLink() ? 'link' : ($item->isDir() ? 'dir' : sha1_file($item->getPathname()));
        }
        ksort($out);
        return $out;
    }

    private function copyTree(string $from, string $to): void
    {
        mkdir($to, 0777, true);
        foreach (scandir($from) as $name) {
            if ($name === '.' || $name === '..') {
                continue;
            }
            if (is_dir($from . '/' . $name)) {
                $this->copyTree($from . '/' . $name, $to . '/' . $name);
            } else {
                copy($from . '/' . $name, $to . '/' . $name);
            }
        }
    }

    private function removeDir(string $dir): void
    {
        if ($dir === '' || ! is_dir($dir) || is_link($dir)) {
            return;
        }
        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($items as $item) {
            if ($item->isDir() && ! $item->isLink()) {
                rmdir($item->getPathname());
            } else {
                unlink($item->getPathname());
            }
        }
        rmdir($dir);
    }

    // =========================================================================
    // install()
    // =========================================================================

    public function test_install_writes_every_mapped_file_and_records_sha1s(): void
    {
        $installer = $this->installer();
        $result = $installer->install();

        $this->assertTrue($result['ok'], print_r($result, true));
        $this->assertFalse($result['pagePhpEdited']);

        $expected = $this->expectedMap();
        $this->assertContains('sections/sek-hero.yaml', array_keys($expected), 'the starter copy carries the bundled sections');
        $this->assertEqualsCanonicalizing(array_keys($expected), $result['written']);

        foreach ($expected as $target => $source) {
            $this->assertFileExists($this->themeDir . '/' . $target);
            $this->assertSame(
                file_get_contents($this->starterDir . '/' . $source),
                file_get_contents($this->themeDir . '/' . $target),
                $target
            );
        }
        $this->assertFileDoesNotExist($this->themeDir . '/sek.yml');
        $this->assertFileExists($this->themeDir . '/sek-starter-template.php');
        $this->assertStringContainsString('Template Name: SEK Starter', file_get_contents($this->themeDir . '/sek-starter-template.php'));

        $manifest = $installer->manifest();
        $this->assertNotNull($manifest);
        $this->assertSame(1, $manifest['version']);
        $expectedHashes = [];
        foreach ($expected as $target => $source) {
            $expectedHashes[$target] = sha1_file($this->starterDir . '/' . $source);
        }
        ksort($expectedHashes);
        $recorded = $manifest['files'];
        ksort($recorded);
        $this->assertSame($expectedHashes, $recorded);
        $this->assertEqualsCanonicalizing(['sections', 'post-types'], $manifest['createdDirs']);
        $this->assertNull($manifest['pagePhp']);
        $this->assertNull($manifest['pageId']);
        $this->assertIsInt($manifest['installedAt']);
        $this->assertTrue($installer->isInstalled());

        // Autoload off.
        global $wpdb;
        $autoload = $wpdb->get_var($wpdb->prepare("SELECT autoload FROM {$wpdb->options} WHERE option_name = %s", StarterInstaller::OPTION));
        $this->assertContains($autoload, ['off', 'no']);
    }

    public function test_plan_lists_items_with_data_only_shape(): void
    {
        $plan = $this->installer()->plan();

        $this->assertSame([], $plan['blockers']);
        $this->assertFalse($plan['pagePhpEditOffered']);
        $this->assertSame(['type' => 'config', 'path' => '.sek.yml'], $plan['items'][0]);
        $this->assertContains(['type' => 'section', 'path' => 'sections/sek-hero.php'], $plan['items']);
        $this->assertContains(['type' => 'post-type', 'path' => 'post-types/page.yaml'], $plan['items']);
        $this->assertContains(['type' => 'page-template', 'path' => 'sek-starter-template.php'], $plan['items']);
        $this->assertSame(['type' => 'demo-content'], end($plan['items']));
        $this->assertNotContains('page-php-edit', array_column($plan['items'], 'type'));
    }

    public function test_target_exists_blocker_and_install_refuses(): void
    {
        file_put_contents($this->themeDir . '/.sek.yml', "sections: mine\n");
        file_put_contents($this->themeDir . '/sek-starter-template.php', "<?php\n");
        $before = $this->snapshot($this->themeDir);

        $installer = $this->installer();
        $plan = $installer->plan();
        $this->assertContains(['code' => 'target-exists', 'path' => '.sek.yml'], $plan['blockers']);
        $this->assertContains(['code' => 'target-exists', 'path' => 'sek-starter-template.php'], $plan['blockers']);

        $result = $installer->install();
        $this->assertFalse($result['ok']);
        $this->assertContains('target-exists', $result['errors']);
        $this->assertSame($before, $this->snapshot($this->themeDir));
        $this->assertNull($installer->manifest());
    }

    public function test_config_dir_occupied_blocker(): void
    {
        mkdir($this->themeDir . '/post-types');
        file_put_contents($this->themeDir . '/post-types/other.yml', "fields: []\n");
        mkdir($this->themeDir . '/sections');
        file_put_contents($this->themeDir . '/sections/readme.txt', "not yaml\n");

        $plan = $this->installer()->plan();

        $this->assertContains(['code' => 'config-dir-occupied', 'path' => 'post-types'], $plan['blockers']);
        $this->assertNotContains(['code' => 'config-dir-occupied', 'path' => 'sections'], $plan['blockers']);
        $this->assertFalse($this->installer()->install()['ok']);
    }

    public function test_block_theme_blocker(): void
    {
        mkdir($this->themeDir . '/templates');
        file_put_contents($this->themeDir . '/templates/index.html', '<!-- wp:post-content /-->');

        $plan = $this->installer()->plan();

        $this->assertContains(['code' => 'block-theme', 'path' => 'templates/index.html'], $plan['blockers']);
        $this->assertContains('block-theme', $this->installer()->install()['errors']);
    }

    public function test_filesystem_method_blocker(): void
    {
        $this->assertNotContains('filesystem-method', $this->blockerCodes($this->installer()->plan()));

        $this->addFilter('filesystem_method', static fn(): string => 'ftpext');
        $plan = $this->installer()->plan();

        $this->assertContains(['code' => 'filesystem-method', 'path' => null], $plan['blockers']);
        $result = $this->installer()->install();
        $this->assertFalse($result['ok']);
        $this->assertContains('filesystem-method', $result['errors']);
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml');
    }

    public function test_file_mods_disallowed_blocker(): void
    {
        $this->addFilter('file_mod_allowed', '__return_false');
        $plan = $this->installer()->plan();

        $this->assertContains(['code' => 'file-mods-disallowed', 'path' => null], $plan['blockers']);
        $this->assertContains('file-mods-disallowed', $this->installer()->install()['errors']);
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml');
    }

    public function test_no_theme_dir_blocker(): void
    {
        foreach (['', $this->root . '/does-not-exist', $this->themeDir . '/style.css'] as $dir) {
            $installer = $this->installer($dir);
            $plan = $installer->plan();
            $this->assertContains(['code' => 'no-theme-dir', 'path' => null], $plan['blockers'], $dir);
            $this->assertFalse($plan['pagePhpEditOffered']);
            $this->assertContains('no-theme-dir', $installer->install()['errors']);
        }
    }

    public function test_already_installed_blocker_including_a_manifest_for_another_theme(): void
    {
        $this->assertTrue($this->installer()->install()['ok']);
        $this->assertContains(['code' => 'already-installed', 'path' => null], $this->installer()->plan()['blockers']);

        // A manifest recording a different theme still blocks a fresh theme.
        $otherTheme = $this->root . '/other-theme';
        mkdir($otherTheme);
        $other = $this->installer($otherTheme);
        $plan = $other->plan();
        $this->assertSame([['code' => 'already-installed', 'path' => null]], $plan['blockers']);
        $before = get_option(StarterInstaller::OPTION);

        $result = $other->install();
        $this->assertFalse($result['ok']);
        $this->assertSame(['already-installed'], $result['errors']);
        $this->assertSame($before, get_option(StarterInstaller::OPTION));
        $this->assertSame(['.', '..'], scandir($otherTheme));
    }

    // =========================================================================
    // page.php detection
    // =========================================================================

    public function test_page_php_edit_offered_for_one_bare_the_content_call(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);

        $plan = $this->installer()->plan();

        $this->assertTrue($plan['pagePhpEditOffered']);
        $this->assertContains(['type' => 'page-php-edit', 'path' => 'page.php'], $plan['items']);
    }

    /**
     * @return array<string, array{0: string}>
     */
    public function notOfferedPagePhpProvider(): array
    {
        return [
            'zero calls' => ["<?php\nget_header();\nwhile (have_posts()) : the_post(); get_template_part('content'); endwhile;\nget_footer();\n"],
            'two calls' => ["<?php\nthe_content();\nif (true) {\n    the_content();\n}\n"],
            'call with arguments' => ["<?php\nwhile (have_posts()) : the_post();\n    the_content('More');\nendwhile;\n"],
            'method call' => ["<?php\n\$x = new stdClass();\n\$x->the_content();\n"],
            'callback string' => ["<?php\nthe_content();\nadd_filter('the_content', 'wpautop');\n"],
            'fully qualified call' => ["<?php\n\\the_content();\n"],
            'echoed call' => ["<?php\necho the_content();\n"],
            'static call' => ["<?php\nFoo::the_content();\n"],
            'syntax error' => ["<?php\nthe_content();\nif (\n"],
            'wrong-case call' => ["<?php\nwhile (have_posts()) : the_post();\n    The_Content();\nendwhile;\n"],
            'qualified call' => ["<?php\nFoo\\the_content();\n"],
            'relative call' => ["<?php\nnamespace\\the_content();\n"],
            'function declaration' => ["<?php\nfunction the_content() {\n}\n"],
        ];
    }

    /**
     * @dataProvider notOfferedPagePhpProvider
     */
    public function test_page_php_edit_not_offered(string $source): void
    {
        file_put_contents($this->themeDir . '/page.php', $source);

        $plan = $this->installer()->plan();

        $this->assertFalse($plan['pagePhpEditOffered']);
        $this->assertNotContains('page-php-edit', array_column($plan['items'], 'type'));
    }

    public function test_page_php_edit_not_offered_when_the_backup_path_exists(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        file_put_contents($this->themeDir . '/page.php.sek-backup', 'old');

        $this->assertFalse($this->installer()->plan()['pagePhpEditOffered']);
    }

    public function test_page_php_edit_not_offered_when_page_php_is_a_symlink(): void
    {
        $real = $this->root . '/real-page.php';
        file_put_contents($real, self::BARE_PAGE_PHP);
        if (! function_exists('symlink') || ! @symlink($real, $this->themeDir . '/page.php')) {
            $this->markTestSkipped('symlink() is unavailable here');
        }
        // Positive control: the same bytes as a regular file are offered.
        $control = $this->root . '/control-theme';
        mkdir($control);
        copy($real, $control . '/page.php');
        $this->assertTrue($this->installer($control)->plan()['pagePhpEditOffered']);

        $plan = $this->installer()->plan();

        $this->assertFalse($plan['pagePhpEditOffered']);
        $this->assertNotContains('page-php-edit', array_column($plan['items'], 'type'));
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($real), 'the symlink target is untouched');
    }

    public function test_page_php_edit_not_offered_when_a_child_theme_has_its_own_page_php(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $child = $this->root . '/child-theme';
        mkdir($child);
        file_put_contents($child . '/style.css', "/*\nTheme Name: Throwaway Child\nTemplate: theme\n*/\n");
        file_put_contents($child . '/page.php', "<?php\nget_header();\nget_footer();\n");

        $plan = (new StarterInstaller($this->themeDir, $this->starterDir, $child))->plan();

        $this->assertFalse($plan['pagePhpEditOffered']);
        $this->assertNotContains('page-php-edit', array_column($plan['items'], 'type'));
        $this->assertSame([], $plan['blockers'], 'the rest of the install is still offered');

        $result = (new StarterInstaller($this->themeDir, $this->starterDir, $child))->install(true);
        $this->assertSame(['ok' => false, 'errors' => ['page-php-edit-not-offered']], $result);
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($this->themeDir . '/page.php'));
    }

    public function test_page_php_edit_still_offered_for_a_child_theme_without_page_php_or_the_target_itself(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $child = $this->root . '/child-theme';
        mkdir($child);
        file_put_contents($child . '/style.css', "/*\nTheme Name: Throwaway Child\nTemplate: theme\n*/\n");

        $this->assertTrue((new StarterInstaller($this->themeDir, $this->starterDir, $child))->plan()['pagePhpEditOffered'], 'child without page.php');
        $this->assertTrue((new StarterInstaller($this->themeDir, $this->starterDir, $this->themeDir . '/'))->plan()['pagePhpEditOffered'], 'active theme is the target');
    }

    // =========================================================================
    // Manifest
    // =========================================================================

    public function test_manifest_records_theme_dir_and_the_target_theme_name(): void
    {
        $installer = $this->installer();
        $this->assertSame('', $installer->installedThemeName(), 'nothing installed');
        $this->assertTrue($installer->install()['ok']);

        $manifest = $installer->manifest();
        $this->assertSame(realpath($this->themeDir), $manifest['themeDir']);
        $this->assertSame('Throwaway', $manifest['themeName']);
        $this->assertArrayNotHasKey('stylesheet', $manifest);
        $this->assertSame('Throwaway', $installer->installedThemeName());
    }

    public function test_targetThemeName_names_the_target_dir_not_the_active_theme(): void
    {
        $this->assertSame('Throwaway', $this->installer()->targetThemeName());
        $this->assertNotSame(wp_get_theme()->get('Name'), $this->installer()->targetThemeName());

        // A target that is not a theme (no style.css header) falls back to the dir name.
        $plain = $this->root . '/plain-dir';
        mkdir($plain);
        $this->assertSame('plain-dir', $this->installer($plain)->targetThemeName());

        $this->assertSame('', $this->installer('')->targetThemeName());
        $this->assertSame('', $this->installer($this->root . '/does-not-exist')->targetThemeName());
    }

    public function test_manifestMatchesTheme(): void
    {
        $installer = $this->installer();
        $otherTheme = $this->root . '/other-theme';
        mkdir($otherTheme);
        $other = $this->installer($otherTheme);

        $this->assertFalse($installer->manifestMatchesTheme(), 'no manifest');
        $this->assertTrue($installer->install()['ok']);
        $this->assertTrue($installer->manifestMatchesTheme());
        $this->assertTrue($this->installer($this->themeDir . '/')->manifestMatchesTheme(), 'compared by realpath');
        $this->assertFalse($other->manifestMatchesTheme());
    }

    public function test_recordPageId_stores_the_display_page_id(): void
    {
        $installer = $this->installer();
        $installer->recordPageId(42);
        $this->assertNull($installer->manifest(), 'no manifest, no-op');

        $this->assertTrue($installer->install()['ok']);
        $installer->recordPageId(42);
        $this->assertSame(42, $installer->manifest()['pageId']);
    }

    // =========================================================================
    // page.php edit
    // =========================================================================

    public function test_install_with_page_php_edit_writes_verified_backup_first_and_changes_only_the_call(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $installer = new RecordingStarterInstaller($this->themeDir, $this->starterDir);

        $result = $installer->install(true);

        $this->assertTrue($result['ok'], print_r($result, true));
        $this->assertTrue($result['pagePhpEdited']);
        $this->assertSame(['page.php.sek-backup', 'page.php'], array_slice($result['written'], -2));

        $calls = array_map('basename', $installer->calls);
        $this->assertSame(['page.php.sek-backup', 'page.php'], array_slice($calls, -2), 'backup is written before page.php');

        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($this->themeDir . '/page.php.sek-backup'));
        $expected = str_replace('    the_content();', '    ' . StarterInstaller::PAGE_PHP_REPLACEMENT, self::BARE_PAGE_PHP);
        $edited = file_get_contents($this->themeDir . '/page.php');
        $this->assertSame($expected, $edited);
        $this->assertStringContainsString(
            "if (function_exists('sekeditor_render_sections') && (\$sekeditor_out = sekeditor_render_sections()) !== '') { echo \$sekeditor_out; } else { the_content(); }",
            $edited
        );
        token_get_all($edited, TOKEN_PARSE);

        $manifest = $installer->manifest();
        $this->assertSame(
            ['backup' => 'page.php.sek-backup', 'originalSha1' => sha1(self::BARE_PAGE_PHP), 'editedSha1' => sha1($expected)],
            $manifest['pagePhp']
        );
        $this->assertArrayNotHasKey('page.php', $manifest['files']);
    }

    public function test_install_page_php_edit_refused_when_not_offered(): void
    {
        file_put_contents($this->themeDir . '/page.php', "<?php\nthe_content('More');\n");
        $before = $this->snapshot($this->themeDir);

        $result = $this->installer()->install(true);

        $this->assertFalse($result['ok']);
        $this->assertSame(['page-php-edit-not-offered'], $result['errors']);
        $this->assertSame($before, $this->snapshot($this->themeDir));
        $this->assertNull($this->installer()->manifest());
    }

    // =========================================================================
    // Rollback
    // =========================================================================

    public function test_install_rolls_back_on_a_mid_install_write_failure(): void
    {
        $before = $this->snapshot($this->themeDir);
        $installer = new FailingStarterInstaller($this->themeDir, $this->starterDir, 3);

        $result = $installer->install();

        $this->assertFalse($result['ok']);
        $this->assertSame(['write-failed'], $result['errors']);
        $this->assertCount(1, $result['failed']);
        $this->assertSame($before, $this->snapshot($this->themeDir), 'theme left exactly as it was');
        $this->assertNull($installer->manifest());
    }

    public function test_install_rollback_restores_page_php_when_its_edit_write_fails(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $before = $this->snapshot($this->themeDir);
        $writes = count($this->expectedMap()) + 2; // starter files, backup, page.php
        $installer = new FailingStarterInstaller($this->themeDir, $this->starterDir, $writes);

        $result = $installer->install(true);

        $this->assertFalse($result['ok']);
        $this->assertSame(['write-failed'], $result['errors']);
        $this->assertSame(['page.php'], $result['failed']);
        $this->assertSame($before, $this->snapshot($this->themeDir), 'page.php restored, backup and starter files removed');
        $this->assertNull($installer->manifest());
    }

    // =========================================================================
    // uninstall()
    // =========================================================================

    public function test_uninstall_deletes_untouched_files_and_empty_created_dirs_and_the_option(): void
    {
        $before = $this->snapshot($this->themeDir);
        $installer = $this->installer();
        $this->assertTrue($installer->install()['ok']);

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertEqualsCanonicalizing(
            array_merge(array_keys($this->expectedMap()), ['sections', 'post-types']),
            $result['deleted']
        );
        $this->assertSame([], $result['kept']);
        $this->assertSame([], $result['missing']);
        $this->assertFalse($result['pagePhpRestored']);
        $this->assertSame($before, $this->snapshot($this->themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION));
        $this->assertSame(['ok' => false, 'errors' => ['not-installed']], $installer->uninstall());
    }

    public function test_uninstall_reports_a_missing_file_without_error(): void
    {
        $installer = $this->installer();
        $this->assertTrue($installer->install()['ok']);
        unlink($this->themeDir . '/sections/sek-hero.php');

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertSame(['sections/sek-hero.php'], $result['missing']);
        $this->assertSame([], $result['kept']);
        $this->assertNull($installer->manifest());
    }

    public function test_uninstall_keeps_an_edited_file_narrows_the_manifest_and_a_second_uninstall_completes(): void
    {
        $installer = $this->installer();
        $this->assertTrue($installer->install()['ok']);
        $installer->recordPageId(7);
        $original = $installer->manifest();
        file_put_contents($this->themeDir . '/sections/sek-hero.php', "<?php // edited by the user\n");

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertSame(['sections/sek-hero.php'], $result['kept']);
        $this->assertFileExists($this->themeDir . '/sections/sek-hero.php');
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml');
        $this->assertDirectoryExists($this->themeDir . '/sections');
        $this->assertDirectoryDoesNotExist($this->themeDir . '/post-types');

        $narrowed = $installer->manifest();
        $this->assertNotNull($narrowed);
        $this->assertSame(['sections/sek-hero.php' => $original['files']['sections/sek-hero.php']], $narrowed['files']);
        $this->assertSame(['sections'], $narrowed['createdDirs']);
        $this->assertNull($narrowed['pagePhp']);
        $this->assertNull($narrowed['pageId']);
        foreach (['version', 'themeDir', 'themeName', 'installedAt'] as $key) {
            $this->assertSame($original[$key], $narrowed[$key], $key);
        }
        $this->assertTrue($installer->manifestMatchesTheme());

        // The user deletes the edited file; the second removal finishes.
        unlink($this->themeDir . '/sections/sek-hero.php');
        $second = $installer->uninstall();

        $this->assertTrue($second['ok']);
        $this->assertSame(['sections/sek-hero.php'], $second['missing']);
        $this->assertSame(['sections'], $second['deleted']);
        $this->assertSame([], $second['kept']);
        $this->assertFalse(get_option(StarterInstaller::OPTION));
        $this->assertSame(['.', '..', 'style.css'], scandir($this->themeDir));
    }

    public function test_uninstall_deletes_a_kept_file_once_the_user_restores_it(): void
    {
        $installer = $this->installer();
        $this->assertTrue($installer->install()['ok']);
        $path = $this->themeDir . '/.sek.yml';
        $bytes = file_get_contents($path);
        file_put_contents($path, "sections: changed\n");
        $this->assertSame(['.sek.yml'], $installer->uninstall()['kept']);

        file_put_contents($path, $bytes);
        $second = $installer->uninstall();

        $this->assertSame(['.sek.yml'], $second['deleted']);
        $this->assertFalse(get_option(StarterInstaller::OPTION));
    }

    public function test_uninstall_restores_page_php_on_hash_match_and_deletes_the_backup(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $before = $this->snapshot($this->themeDir);
        $installer = $this->installer();
        $this->assertTrue($installer->install(true)['ok']);

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertTrue($result['pagePhpRestored']);
        $this->assertContains('page.php.sek-backup', $result['deleted']);
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($this->themeDir . '/page.php'));
        $this->assertFileDoesNotExist($this->themeDir . '/page.php.sek-backup');
        $this->assertSame($before, $this->snapshot($this->themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION));
    }

    public function test_uninstall_leaves_page_php_and_the_backup_when_page_php_changed_after_the_edit(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $installer = $this->installer();
        $this->assertTrue($installer->install(true)['ok']);
        $userEdit = file_get_contents($this->themeDir . '/page.php') . "// a later user edit\n";
        file_put_contents($this->themeDir . '/page.php', $userEdit);

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertFalse($result['pagePhpRestored']);
        $this->assertEqualsCanonicalizing(['page.php', 'page.php.sek-backup'], $result['kept']);
        $this->assertSame($userEdit, file_get_contents($this->themeDir . '/page.php'));
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($this->themeDir . '/page.php.sek-backup'));
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml');

        $narrowed = $installer->manifest();
        $this->assertSame([], $narrowed['files']);
        $this->assertSame('page.php.sek-backup', $narrowed['pagePhp']['backup']);
        $this->assertTrue($installer->manifestMatchesTheme());
    }

    public function test_uninstall_leaves_page_php_and_the_backup_when_the_backup_no_longer_matches_the_original(): void
    {
        file_put_contents($this->themeDir . '/page.php', self::BARE_PAGE_PHP);
        $installer = $this->installer();
        $this->assertTrue($installer->install(true)['ok']);
        $edited = file_get_contents($this->themeDir . '/page.php');
        // An editor autosave or a partial deploy truncates the backup after install.
        $damaged = substr(self::BARE_PAGE_PHP, 0, 20);
        file_put_contents($this->themeDir . '/page.php.sek-backup', $damaged);

        $result = $installer->uninstall();

        $this->assertTrue($result['ok']);
        $this->assertFalse($result['pagePhpRestored']);
        $this->assertEqualsCanonicalizing(['page.php', 'page.php.sek-backup'], $result['kept']);
        $this->assertSame($edited, file_get_contents($this->themeDir . '/page.php'), 'the damaged backup is never restored');
        $this->assertSame($damaged, file_get_contents($this->themeDir . '/page.php.sek-backup'));
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml', 'the untouched starter files still go');

        $narrowed = $installer->manifest();
        $this->assertSame(sha1(self::BARE_PAGE_PHP), $narrowed['pagePhp']['originalSha1']);

        // Once the user puts the original bytes back, a second removal restores page.php.
        file_put_contents($this->themeDir . '/page.php.sek-backup', self::BARE_PAGE_PHP);
        $second = $installer->uninstall();
        $this->assertTrue($second['pagePhpRestored']);
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($this->themeDir . '/page.php'));
        $this->assertFalse(get_option(StarterInstaller::OPTION));
    }

    public function test_uninstall_on_a_different_theme_dir_returns_theme_mismatch_and_deletes_nothing(): void
    {
        $this->assertTrue($this->installer()->install()['ok']);
        $manifest = get_option(StarterInstaller::OPTION);
        $installedTheme = $this->snapshot($this->themeDir);

        $otherTheme = $this->root . '/other-theme';
        mkdir($otherTheme);
        $this->copyTree($this->themeDir, $otherTheme . '/copy');
        $otherBefore = $this->snapshot($otherTheme);

        $result = $this->installer($otherTheme)->uninstall();

        $this->assertSame(['ok' => false, 'errors' => ['theme-mismatch'], 'themeName' => 'Throwaway'], $result);
        $this->assertSame($otherBefore, $this->snapshot($otherTheme));
        $this->assertSame($installedTheme, $this->snapshot($this->themeDir));
        $this->assertSame($manifest, get_option(StarterInstaller::OPTION));
    }

    // =========================================================================
    // Path safety
    // =========================================================================

    public function test_a_symlinked_sections_dir_escaping_the_theme_is_refused(): void
    {
        $outside = $this->root . '/outside';
        mkdir($outside);
        symlink($outside, $this->themeDir . '/sections');
        $installer = $this->installer();

        try {
            $installer->install();
            $this->fail('install() followed a symlinked sections dir');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('symlink', $e->getMessage());
        }

        $this->assertSame(['.', '..'], scandir($outside), 'nothing written outside the theme');
        $this->assertFileDoesNotExist($this->themeDir . '/.sek.yml', 'nothing written before the check');
        $this->assertNull($installer->manifest());
    }

    public function test_uninstall_refuses_a_recorded_path_that_escapes_the_theme(): void
    {
        $outside = $this->root . '/outside.txt';
        file_put_contents($outside, 'keep me');
        add_option(StarterInstaller::OPTION, [
            'version' => 1,
            'themeDir' => realpath($this->themeDir),
            'themeName' => 'Throwaway',
            'files' => ['../outside.txt' => sha1('keep me')],
            'createdDirs' => [],
            'pagePhp' => null,
            'pageId' => null,
            'installedAt' => time(),
        ], '', false);

        try {
            $this->installer()->uninstall();
            $this->fail('uninstall() accepted a path outside the theme');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('Unsafe', $e->getMessage());
        }
        $this->assertFileExists($outside);
    }
}

/**
 * Records the target of every writeFile() call, in order.
 */
class RecordingStarterInstaller extends StarterInstaller
{
    /** @var list<string> */
    public array $calls = [];

    protected function writeFile(string $path, string $contents): bool
    {
        $this->calls[] = $path;
        return parent::writeFile($path, $contents);
    }
}

/**
 * Fails the Nth writeFile() call (1-based) and only that call.
 */
class FailingStarterInstaller extends StarterInstaller
{
    private int $calls = 0;

    public function __construct(string $themeDir, string $starterDir, private int $failOn)
    {
        parent::__construct($themeDir, $starterDir);
    }

    protected function writeFile(string $path, string $contents): bool
    {
        ++$this->calls;
        if ($this->calls === $this->failOn) {
            return false;
        }
        return parent::writeFile($path, $contents);
    }
}
