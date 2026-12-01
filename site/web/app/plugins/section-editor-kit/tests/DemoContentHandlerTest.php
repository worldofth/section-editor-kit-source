<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\DemoContentHandler;
use SEKEditor\DemoDescriptor;
use SEKEditor\DemoImporter;
use SEKEditor\StarterInstaller;
use SEKEditor\Strings;

/**
 * Testable subclass that overrides terminate() to prevent exit killing the test runner.
 */
class TestableDemoContentHandler extends DemoContentHandler
{
    public bool $terminated = false;

    protected function terminate(): void
    {
        $this->terminated = true;
    }
}

/**
 * A real importer whose starter import fails AFTER it has created the demo
 * page and sideloaded the hero image, so the install handler's rollback has
 * real starter-marked entities and real theme files to undo.
 */
class FailingAfterImportDemoImporter extends DemoImporter
{
    public function import(?DemoDescriptor $descriptor = null): array
    {
        parent::import($descriptor);
        throw new \RuntimeException('simulated import failure');
    }
}

class DemoContentHandlerTest extends \WP_UnitTestCase
{
    private $demoImporter;
    private TestableDemoContentHandler $handler;
    private int $adminUserId;
    private int $subscriberUserId;

    /** @var list<string> Throwaway dirs created by the starter tests, removed in tearDown(). */
    private array $starterThemeDirs = [];

    private ?\stdClass $redirectCapture = null;

    public function setUp(): void
    {
        parent::setUp();

        $this->demoImporter = $this->createMock(DemoImporter::class);
        $this->handler = new TestableDemoContentHandler($this->demoImporter);

        $this->adminUserId = self::factory()->user->create(['role' => 'administrator']);
        $this->subscriberUserId = self::factory()->user->create(['role' => 'subscriber']);
    }

    public function tearDown(): void
    {
        unset(
            $_POST['sekeditor_import_demo_nonce'],
            $_POST['sekeditor_remove_demo_nonce'],
            $_POST['sekeditor_install_starter_nonce'],
            $_POST['sekeditor_remove_starter_nonce'],
            $_POST['sekeditor_starter_edit_page_php'],
            $_GET['page'],
            $_GET['notice']
        );
        delete_transient('sekeditor_demo_notice_' . get_current_user_id());

        // remove() unlinks the real sideloaded hero (independent of the DB rollback).
        foreach ($this->starterThemeDirs as $dir) {
            if (is_dir($dir)) {
                (new DemoImporter(new ConfigLoader($dir)))->remove(DemoDescriptor::starter());
                break;
            }
        }
        $starter = DemoDescriptor::starter();
        delete_option($starter->versionOption);
        delete_option($starter->pageIdOption);
        delete_option(StarterInstaller::OPTION);
        foreach ($this->starterThemeDirs as $dir) {
            $this->removeTree($dir);
        }
        $this->starterThemeDirs = [];
        $this->redirectCapture = null;

        parent::tearDown();
    }

    // -------------------------------------------------------------------------
    // handleImport() — security
    // -------------------------------------------------------------------------

    public function test_handleImport_rejects_missing_nonce(): void
    {
        wp_set_current_user($this->adminUserId);

        $this->expectException(\WPDieException::class);

        $this->handler->handleImport();
    }

    public function test_handleImport_rejects_invalid_nonce(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_import_demo_nonce'] = 'invalid';

        $this->expectException(\WPDieException::class);

        $this->handler->handleImport();
    }

    public function test_handleImport_rejects_unprivileged_user(): void
    {
        wp_set_current_user($this->subscriberUserId);
        $_POST['sekeditor_import_demo_nonce'] = wp_create_nonce('sekeditor_import_demo');

        $this->expectException(\WPDieException::class);

        $this->handler->handleImport();
    }

    public function test_handleImport_never_runs_without_valid_nonce_even_for_admin(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_import_demo_nonce'] = wp_create_nonce('some_other_action');

        $this->demoImporter->expects($this->never())->method('import');

        $this->expectException(\WPDieException::class);

        $this->handler->handleImport();
    }

    // -------------------------------------------------------------------------
    // handleImport() — delegation + redirect
    // -------------------------------------------------------------------------

    public function test_handleImport_delegates_to_service_and_redirects(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_import_demo_nonce'] = wp_create_nonce('sekeditor_import_demo');

        $this->demoImporter->expects($this->once())
            ->method('import')
            ->willReturn(['page_id' => 42, 'created' => [['type' => 'term', 'id' => 1]], 'already_imported' => false]);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleImport();

        $this->assertTrue($this->handler->terminated);
        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);
        $this->assertStringContainsString('notice=demo_imported', $redirectUrl);
    }

    public function test_handleImport_exception_redirects_with_error_notice(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_import_demo_nonce'] = wp_create_nonce('sekeditor_import_demo');

        $this->demoImporter->method('import')->willThrowException(new \RuntimeException('boom'));

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleImport();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=demo_import_error', $redirectUrl);
    }

    // -------------------------------------------------------------------------
    // handleRemove() — security
    // -------------------------------------------------------------------------

    public function test_handleRemove_rejects_missing_nonce(): void
    {
        wp_set_current_user($this->adminUserId);

        $this->expectException(\WPDieException::class);

        $this->handler->handleRemove();
    }

    public function test_handleRemove_rejects_invalid_nonce(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_remove_demo_nonce'] = 'invalid';

        $this->expectException(\WPDieException::class);

        $this->handler->handleRemove();
    }

    public function test_handleRemove_rejects_unprivileged_user(): void
    {
        wp_set_current_user($this->subscriberUserId);
        $_POST['sekeditor_remove_demo_nonce'] = wp_create_nonce('sekeditor_remove_demo');

        $this->expectException(\WPDieException::class);

        $this->handler->handleRemove();
    }

    public function test_handleRemove_never_runs_without_valid_nonce_even_for_admin(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_remove_demo_nonce'] = wp_create_nonce('sekeditor_import_demo'); // wrong action

        $this->demoImporter->expects($this->never())->method('remove');

        $this->expectException(\WPDieException::class);

        $this->handler->handleRemove();
    }

    // -------------------------------------------------------------------------
    // handleRemove() — delegation + redirect
    // -------------------------------------------------------------------------

    public function test_handleRemove_delegates_to_service_and_redirects(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_remove_demo_nonce'] = wp_create_nonce('sekeditor_remove_demo');

        $this->demoImporter->expects($this->once())
            ->method('remove')
            ->willReturn(['attachments' => [1, 2], 'posts' => [3], 'terms' => [], 'menus' => [], 'users' => []]);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleRemove();

        $this->assertTrue($this->handler->terminated);
        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=demo_removed', $redirectUrl);
    }

    public function test_handleRemove_exception_redirects_with_error_notice(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_remove_demo_nonce'] = wp_create_nonce('sekeditor_remove_demo');

        $this->demoImporter->method('remove')->willThrowException(new \RuntimeException('boom'));

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleRemove();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=demo_remove_error', $redirectUrl);
    }

    // -------------------------------------------------------------------------
    // renderAdminNotice() — screen gating
    // -------------------------------------------------------------------------

    public function test_renderAdminNotice_does_nothing_on_other_admin_pages(): void
    {
        wp_set_current_user($this->adminUserId);
        $_GET['page'] = 'some-other-page';
        $_GET['notice'] = 'demo_imported';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertSame('', $output);
    }

    public function test_renderAdminNotice_does_nothing_without_a_demo_notice(): void
    {
        wp_set_current_user($this->adminUserId);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'saved'; // a ConfigFormHandler notice, not ours

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertSame('', $output);
    }

    // -------------------------------------------------------------------------
    // renderAdminNotice() — content
    // -------------------------------------------------------------------------

    public function test_renderAdminNotice_reports_created_count_on_import(): void
    {
        wp_set_current_user($this->adminUserId);
        set_transient('sekeditor_demo_notice_' . get_current_user_id(), [
            'page_id' => 0,
            'created_count' => 5,
            'already_imported' => false,
        ], 60);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'demo_imported';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('notice-success', $output);
        $this->assertStringContainsString('5', $output);
    }

    public function test_renderAdminNotice_reports_already_imported_with_no_double_seed_language(): void
    {
        wp_set_current_user($this->adminUserId);
        set_transient('sekeditor_demo_notice_' . get_current_user_id(), [
            'page_id' => 0,
            'created_count' => 0,
            'already_imported' => true,
        ], 60);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'demo_imported';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('already imported', $output);
    }

    public function test_renderAdminNotice_reports_removed_count(): void
    {
        wp_set_current_user($this->adminUserId);
        set_transient('sekeditor_demo_notice_' . get_current_user_id(), ['removed_count' => 7], 60);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'demo_removed';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('notice-success', $output);
        $this->assertStringContainsString('7', $output);
    }

    public function test_renderAdminNotice_reports_error_message(): void
    {
        wp_set_current_user($this->adminUserId);
        set_transient('sekeditor_demo_notice_' . get_current_user_id(), ['message' => 'something broke'], 60);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'demo_import_error';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('notice-error', $output);
        $this->assertStringContainsString('something broke', $output);
    }

    public function test_renderAdminNotice_shows_page_link_when_page_exists(): void
    {
        wp_set_current_user($this->adminUserId);
        $pageId = self::factory()->post->create(['post_type' => 'page', 'post_status' => 'publish']);

        set_transient('sekeditor_demo_notice_' . get_current_user_id(), [
            'page_id' => $pageId,
            'created_count' => 1,
            'already_imported' => false,
        ], 60);
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = 'demo_imported';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('<a href=', $output);
        $this->assertStringContainsString(get_permalink($pageId), $output);
    }

    // =========================================================================
    // First-run demo sections install / remove handlers (pds-2-5)
    //
    // Every StarterInstaller writes into a throwaway theme dir under
    // get_temp_dir() (removed in tearDown()); the bundled starter/ tree is only
    // read as the install source (lesson fixture-isolation-for-round-trip-tests).
    // The importer is the real one, so the starter page and its hero image are
    // real rows and a real sideloaded file, removed in tearDown().
    // =========================================================================

    private const BARE_PAGE_PHP = "<?php\nget_header();\n\nwhile (have_posts()) :\n    the_post();\n    the_content();\nendwhile;\n\nget_footer();\n";

    private function makeTheme(?string $pagePhp = null): string
    {
        $dir = get_temp_dir() . 'sek-handler-starter-' . str_replace('.', '-', uniqid('', true));
        mkdir($dir, 0777, true);
        file_put_contents($dir . '/style.css', "/*\nTheme Name: Throwaway\n*/\n");
        if ($pagePhp !== null) {
            file_put_contents($dir . '/page.php', $pagePhp);
        }
        $this->starterThemeDirs[] = $dir;
        return $dir;
    }

    private function removeTree(string $dir): void
    {
        if (!is_dir($dir) || is_link($dir)) {
            return;
        }
        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($items as $item) {
            $item->isDir() && !$item->isLink() ? rmdir($item->getPathname()) : unlink($item->getPathname());
        }
        rmdir($dir);
    }

    private function installerFor(string $themeDir): StarterInstaller
    {
        return new StarterInstaller($themeDir, SEKEDITOR_PLUGIN_DIR . 'starter');
    }

    private function starterHandler(string $themeDir, ?DemoImporter $importer = null): TestableDemoContentHandler
    {
        return new TestableDemoContentHandler(
            $importer ?? new DemoImporter(new ConfigLoader($themeDir)),
            $this->installerFor($themeDir)
        );
    }

    /**
     * Captures the next redirect target. One filter per test, shared by every
     * call (a second filter would only ever see the first one's `false`); each
     * call resets the captured URL.
     *
     * @return \stdClass with a `url` property
     */
    private function captureRedirect(): \stdClass
    {
        if ($this->redirectCapture === null) {
            $capture = new \stdClass();
            add_filter('wp_redirect', function ($url) use ($capture) {
                $capture->url = $url;
                return false;
            });
            $this->redirectCapture = $capture;
        }
        $this->redirectCapture->url = null;
        return $this->redirectCapture;
    }

    private function postInstallStarter(TestableDemoContentHandler $handler, bool $editPagePhp = false): void
    {
        $_POST['sekeditor_install_starter_nonce'] = wp_create_nonce('sekeditor_install_starter');
        if ($editPagePhp) {
            $_POST['sekeditor_starter_edit_page_php'] = '1';
        }
        $handler->handleInstallStarter();
        unset($_POST['sekeditor_install_starter_nonce'], $_POST['sekeditor_starter_edit_page_php']);
    }

    private function postRemoveStarter(TestableDemoContentHandler $handler): void
    {
        $_POST['sekeditor_remove_starter_nonce'] = wp_create_nonce('sekeditor_remove_starter');
        $handler->handleRemoveStarter();
        unset($_POST['sekeditor_remove_starter_nonce']);
    }

    /** @return array<string,mixed> */
    private function noticePayload(): array
    {
        $payload = get_transient('sekeditor_demo_notice_' . get_current_user_id());
        return is_array($payload) ? $payload : [];
    }

    private function renderNotice(string $notice): string
    {
        $_GET['page'] = 'sekeditor-config';
        $_GET['notice'] = $notice;
        ob_start();
        $this->handler->renderAdminNotice();
        return (string) ob_get_clean();
    }

    /** @return int[] */
    private function starterMarkedIds(string $postType): array
    {
        return (new \WP_Query([
            'post_type' => $postType,
            'post_status' => 'any',
            'meta_key' => '_sekeditor_demo_content',
            'meta_value' => 'starter',
            'posts_per_page' => -1,
            'fields' => 'ids',
            'no_found_rows' => true,
        ]))->posts;
    }

    /** @return list<string> every path under $dir, relative, sorted */
    private function treeOf(string $dir): array
    {
        $out = [];
        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::SELF_FIRST
        );
        foreach ($items as $item) {
            $out[] = substr($item->getPathname(), strlen($dir) + 1);
        }
        sort($out);
        return $out;
    }

    public function test_starter_handlers_are_registered_on_their_admin_post_hooks(): void
    {
        $found = [];
        foreach (['admin_post_sekeditor_install_starter' => 'handleInstallStarter', 'admin_post_sekeditor_remove_starter' => 'handleRemoveStarter'] as $hook => $method) {
            $this->assertArrayHasKey($hook, $GLOBALS['wp_filter']);
            foreach ($GLOBALS['wp_filter'][$hook]->callbacks as $callbacks) {
                foreach ($callbacks as $callback) {
                    $fn = $callback['function'];
                    if (is_array($fn) && $fn[0] instanceof DemoContentHandler && $fn[1] === $method) {
                        $found[] = $hook;
                    }
                }
            }
        }
        $this->assertSame(['admin_post_sekeditor_install_starter', 'admin_post_sekeditor_remove_starter'], $found);
    }

    public function test_handleInstallStarter_rejects_a_missing_or_wrong_nonce_and_writes_nothing(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $handler = $this->starterHandler($themeDir);

        foreach ([null, 'invalid', wp_create_nonce('sekeditor_remove_starter')] as $nonce) {
            if ($nonce !== null) {
                $_POST['sekeditor_install_starter_nonce'] = $nonce;
            }
            try {
                $handler->handleInstallStarter();
                $this->fail('Expected wp_die() on a bad nonce');
            } catch (\WPDieException $e) {
                $this->assertSame(esc_html(Strings::get('securityCheckFailed')), $e->getMessage());
            }
        }

        $this->assertSame(['style.css'], $this->treeOf($themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
    }

    public function test_handleInstallStarter_rejects_a_user_without_manage_options_and_writes_nothing(): void
    {
        wp_set_current_user($this->subscriberUserId);
        $themeDir = $this->makeTheme();
        $_POST['sekeditor_install_starter_nonce'] = wp_create_nonce('sekeditor_install_starter');

        try {
            $this->starterHandler($themeDir)->handleInstallStarter();
            $this->fail('Expected wp_die() for a subscriber');
        } catch (\WPDieException $e) {
            $this->assertSame(esc_html(Strings::get('permissionDenied')), $e->getMessage());
        }

        $this->assertSame(['style.css'], $this->treeOf($themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
    }

    public function test_handleRemoveStarter_rejects_a_bad_nonce_or_capability_and_removes_nothing(): void
    {
        $themeDir = $this->makeTheme();
        $this->assertTrue($this->installerFor($themeDir)->install(false)['ok']);
        $before = $this->treeOf($themeDir);

        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_remove_starter_nonce'] = wp_create_nonce('sekeditor_install_starter'); // wrong action
        try {
            $this->starterHandler($themeDir)->handleRemoveStarter();
            $this->fail('Expected wp_die() on a wrong nonce');
        } catch (\WPDieException $e) {
            $this->assertSame(esc_html(Strings::get('securityCheckFailed')), $e->getMessage());
        }

        wp_set_current_user($this->subscriberUserId);
        $_POST['sekeditor_remove_starter_nonce'] = wp_create_nonce('sekeditor_remove_starter');
        try {
            $this->starterHandler($themeDir)->handleRemoveStarter();
            $this->fail('Expected wp_die() for a subscriber');
        } catch (\WPDieException $e) {
            $this->assertSame(esc_html(Strings::get('permissionDenied')), $e->getMessage());
        }

        $this->assertSame($before, $this->treeOf($themeDir));
        $this->assertTrue($this->installerFor($themeDir)->isInstalled());
    }

    public function test_handleInstallStarter_writes_the_theme_creates_the_page_records_it_and_redirects(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $handler = $this->starterHandler($themeDir);
        $redirect = $this->captureRedirect();

        $this->postInstallStarter($handler);

        $this->assertTrue($handler->terminated);
        $this->assertStringContainsString('page=sekeditor-config', (string) $redirect->url);
        $this->assertStringContainsString('notice=starter_installed', (string) $redirect->url);

        // Layer 2: the files are in the throwaway theme.
        foreach (['.sek.yml', 'sections/sek-hero.yaml', 'sections/sek-hero.php', 'sections/sek-feature-highlights.yaml', 'post-types/page.yaml', 'sek-starter-template.php'] as $relative) {
            $this->assertFileExists($themeDir . '/' . $relative);
        }

        // Layer 3: the starter page exists, is starter-marked, uses the template, and its id is recorded.
        $importer = new DemoImporter(new ConfigLoader($themeDir));
        $pageId = $importer->pageId(DemoDescriptor::starter());
        $this->assertGreaterThan(0, $pageId);
        $this->assertSame([$pageId], $this->starterMarkedIds('page'));
        $this->assertCount(1, $this->starterMarkedIds('attachment'));
        $this->assertSame('sek-starter-template.php', get_post_meta($pageId, '_wp_page_template', true));
        $this->assertSame($pageId, $this->installerFor($themeDir)->manifest()['pageId']);

        $payload = $this->noticePayload();
        $this->assertSame($pageId, $payload['page_id']);
        $this->assertFalse($payload['page_php_edited']);

        $output = $this->renderNotice('starter_installed');
        $this->assertStringContainsString('notice-success', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterInstalledNotice', get_the_title($pageId))), $output);
        $this->assertStringContainsString('href="' . esc_url(get_permalink($pageId)) . '"', $output);
    }

    public function test_handleInstallStarter_edits_page_php_only_when_the_box_is_ticked(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme(self::BARE_PAGE_PHP);
        $this->captureRedirect();

        $this->postInstallStarter($this->starterHandler($themeDir), true);

        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($themeDir . '/page.php.sek-backup'));
        $this->assertStringContainsString('sekeditor_render_sections()', (string) file_get_contents($themeDir . '/page.php'));
        $this->assertTrue($this->noticePayload()['page_php_edited']);
        $this->assertStringContainsString(esc_html(Strings::get('starterPagePhpEditedNotice')), $this->renderNotice('starter_installed'));
    }

    public function test_handleInstallStarter_on_a_blocked_theme_redirects_with_the_codes_and_writes_nothing(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        mkdir($themeDir . '/templates');
        file_put_contents($themeDir . '/templates/index.html', '<!-- wp:post-content /-->');
        $before = $this->treeOf($themeDir);
        $redirect = $this->captureRedirect();

        $this->postInstallStarter($this->starterHandler($themeDir));

        $this->assertStringContainsString('notice=starter_install_error', (string) $redirect->url);
        $this->assertContains('block-theme', $this->noticePayload()['errors']);
        $this->assertSame($before, $this->treeOf($themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
        $this->assertSame([], $this->starterMarkedIds('page'));

        $output = $this->renderNotice('starter_install_error');
        $this->assertStringContainsString('notice-error', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterInstallFailedNotice', 'block-theme')), $output);
    }

    public function test_handleInstallStarter_is_refused_while_an_install_exists_in_another_theme(): void
    {
        wp_set_current_user($this->adminUserId);
        $this->assertTrue($this->installerFor($this->makeTheme())->install(false)['ok']);
        $otherTheme = $this->makeTheme();
        $redirect = $this->captureRedirect();

        $this->postInstallStarter($this->starterHandler($otherTheme));

        $this->assertStringContainsString('notice=starter_install_error', (string) $redirect->url);
        $this->assertContains('already-installed', $this->noticePayload()['errors']);
        $this->assertSame(['style.css'], $this->treeOf($otherTheme));
        $this->assertSame([], $this->starterMarkedIds('page'));
    }

    public function test_handleInstallStarter_catches_an_unsafe_path_and_redirects_with_an_error(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $outside = $this->makeTheme();
        unlink($outside . '/style.css');
        symlink($outside, $themeDir . '/sections');
        $redirect = $this->captureRedirect();

        $this->postInstallStarter($this->starterHandler($themeDir));

        $this->assertStringContainsString('notice=starter_install_error', (string) $redirect->url);
        $this->assertNotSame('', (string) ($this->noticePayload()['message'] ?? ''));
        $this->assertSame([], $this->treeOf($outside));
        $this->assertFileDoesNotExist($themeDir . '/.sek.yml');
        $this->assertSame([], $this->starterMarkedIds('page'));
        unlink($themeDir . '/sections');
    }

    public function test_handleInstallStarter_rolls_back_both_halves_when_the_import_fails(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $importer = new FailingAfterImportDemoImporter(new ConfigLoader($themeDir));
        $redirect = $this->captureRedirect();

        $this->postInstallStarter($this->starterHandler($themeDir, $importer));

        $this->assertStringContainsString('notice=starter_install_error', (string) $redirect->url);
        $payload = $this->noticePayload();
        $this->assertTrue($payload['import_failed']);
        $this->assertSame([], $payload['failed'], 'The rollback must finish');

        // The theme is exactly as it was, with no install record.
        $this->assertSame(['style.css'], $this->treeOf($themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
        // No starter-marked page or attachment survives, and the importer's record is gone.
        $this->assertSame([], $this->starterMarkedIds('page'));
        $this->assertSame([], $this->starterMarkedIds('attachment'));
        $this->assertSame(0, $importer->pageId(DemoDescriptor::starter()));
        $this->assertFalse($importer->isImported(DemoDescriptor::starter()));

        $this->assertStringContainsString(
            esc_html(Strings::get('starterImportFailedNotice', 'simulated import failure')),
            $this->renderNotice('starter_install_error')
        );
    }

    public function test_handleRemoveStarter_removes_the_files_the_page_and_its_image(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $this->captureRedirect();
        $this->postInstallStarter($this->starterHandler($themeDir));
        $this->assertCount(1, $this->starterMarkedIds('page'));

        $redirect = $this->captureRedirect();
        $handler = $this->starterHandler($themeDir);
        $this->postRemoveStarter($handler);

        $this->assertTrue($handler->terminated);
        $this->assertStringContainsString('notice=starter_removed', (string) $redirect->url);
        $this->assertSame(['style.css'], $this->treeOf($themeDir));
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
        $this->assertSame([], $this->starterMarkedIds('page'));
        $this->assertSame([], $this->starterMarkedIds('attachment'));

        $output = $this->renderNotice('starter_removed');
        $this->assertStringContainsString('notice-success', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterRemovedNotice')), $output);
    }

    public function test_handleRemoveStarter_restores_page_php_and_reports_it(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme(self::BARE_PAGE_PHP);
        $this->captureRedirect();
        $this->postInstallStarter($this->starterHandler($themeDir), true);

        $this->postRemoveStarter($this->starterHandler($themeDir));

        $this->assertSame(['page.php', 'style.css'], $this->treeOf($themeDir));
        $this->assertSame(self::BARE_PAGE_PHP, file_get_contents($themeDir . '/page.php'));
        $this->assertStringContainsString(esc_html(Strings::get('starterPagePhpRestoredNotice')), $this->renderNotice('starter_removed'));
    }

    public function test_handleRemoveStarter_reports_a_kept_edited_file_with_the_reinstall_guidance(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $this->captureRedirect();
        $this->postInstallStarter($this->starterHandler($themeDir));
        file_put_contents($themeDir . '/sections/sek-hero.yaml', "\n# edited by the user\n", FILE_APPEND);

        $this->postRemoveStarter($this->starterHandler($themeDir));

        // The edited file stays, the untouched files and the demo page go.
        $this->assertFileExists($themeDir . '/sections/sek-hero.yaml');
        $this->assertFileDoesNotExist($themeDir . '/.sek.yml');
        $this->assertSame([], $this->starterMarkedIds('page'));
        $this->assertSame([], $this->starterMarkedIds('attachment'));
        $this->assertSame(['sections/sek-hero.yaml'], $this->noticePayload()['kept']);

        // The install record stays, so a reinstall is blocked until the file is dealt with.
        $installer = $this->installerFor($themeDir);
        $this->assertTrue($installer->isInstalled());
        $this->assertContains('already-installed', array_column($installer->plan()['blockers'], 'code'));

        $output = $this->renderNotice('starter_removed');
        $this->assertStringContainsString('notice-warning', $output);
        $kept = Strings::get('starterKeptFilesNotice', 'sections/sek-hero.yaml');
        $this->assertStringContainsString(esc_html($kept), $output);
        $this->assertStringContainsString('run Remove demo install again', $kept);
        $this->assertStringContainsString('cannot be reinstalled until then', $kept);
    }

    public function test_handleRemoveStarter_on_a_theme_mismatch_removes_nothing_and_names_the_recorded_theme(): void
    {
        wp_set_current_user($this->adminUserId);
        $installedTheme = $this->makeTheme();
        $this->captureRedirect();
        $this->postInstallStarter($this->starterHandler($installedTheme));
        $manifest = get_option(StarterInstaller::OPTION);
        $manifest['themeName'] = 'Recorded Theme';
        update_option(StarterInstaller::OPTION, $manifest, false);
        $before = $this->treeOf($installedTheme);
        $pages = $this->starterMarkedIds('page');

        $redirect = $this->captureRedirect();
        $this->postRemoveStarter($this->starterHandler($this->makeTheme()));

        $this->assertStringContainsString('notice=starter_remove_mismatch', (string) $redirect->url);
        $this->assertSame($before, $this->treeOf($installedTheme));
        $this->assertSame($pages, $this->starterMarkedIds('page'));
        $this->assertCount(1, $this->starterMarkedIds('attachment'));
        $this->assertTrue((new DemoImporter(new ConfigLoader($installedTheme)))->isImported(DemoDescriptor::starter()));
        $this->assertSame($manifest, get_option(StarterInstaller::OPTION));

        $output = $this->renderNotice('starter_remove_mismatch');
        $this->assertStringContainsString(esc_html(Strings::get('starterRemoveMismatchNotice', 'Recorded Theme')), $output);
    }

    public function test_handleRemoveStarter_with_nothing_installed_reports_nothing_to_remove(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        $this->assertFalse(get_option(StarterInstaller::OPTION, false));
        $redirect = $this->captureRedirect();

        $handler = $this->starterHandler($themeDir);
        $this->postRemoveStarter($handler);

        $this->assertTrue($handler->terminated);
        $this->assertStringContainsString('notice=starter_remove_nothing', (string) $redirect->url);
        $this->assertSame(['style.css'], $this->treeOf($themeDir));

        $output = $this->renderNotice('starter_remove_nothing');
        $this->assertStringContainsString('notice-info', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterNothingInstalled')), $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('starterRemovedNotice')), $output);
    }

    public function test_handleRemoveStarter_with_no_manifest_still_removes_an_orphaned_starter_page(): void
    {
        wp_set_current_user($this->adminUserId);
        $themeDir = $this->makeTheme();
        // An orphan from an interrupted run: a starter-marked page with no install record.
        $orphan = self::factory()->post->create(['post_type' => 'page', 'post_title' => 'Orphan']);
        update_post_meta($orphan, '_sekeditor_demo_content', 'starter');
        $redirect = $this->captureRedirect();

        $this->postRemoveStarter($this->starterHandler($themeDir));

        $this->assertStringContainsString('notice=starter_removed', (string) $redirect->url);
        $this->assertSame([], $this->starterMarkedIds('page'));
        $this->assertNull(get_post($orphan));
    }
}
