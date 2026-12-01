<?php

namespace SEKEditor\Tests;

use SEKEditor\AdminPages;
use SEKEditor\ConfigFileManager;
use SEKEditor\DemoImporter;
use SEKEditor\DocsHelpTabs;
use SEKEditor\DocsLinks;
use SEKEditor\StarterInstaller;
use SEKEditor\Strings;

/**
 * Testable subclass that overrides terminate() to prevent exit killing the test runner.
 */
class TestableAdminPages extends AdminPages
{
    public bool $terminated = false;
    private ?string $fieldTypesDirectoryOverride = null;

    protected function terminate(): void
    {
        $this->terminated = true;
    }

    public function setFieldTypesDirectory(string $dir): void
    {
        $this->fieldTypesDirectoryOverride = $dir;
    }

    protected function getFieldTypesDirectory(): string
    {
        return $this->fieldTypesDirectoryOverride ?? parent::getFieldTypesDirectory();
    }
}

/**
 * Subclass used for extension field-type discovery tests.
 * Overrides getExtensionFieldTypesDirectories() (the loader's one seam onto the
 * extension registry) and emitCollisionWarning() so tests can inject extension
 * directories and spy on collision warnings without a registered extension.
 */
class CrossPluginTestableAdminPages extends AdminPages
{
    /** @var list<string> */
    private array $extensionDirs = [];
    /** @var list<string> */
    public array $collisionWarnings = [];

    protected function terminate(): void
    {
        // no-op: prevent exit() from killing the test runner
    }

    /**
     * @param list<string> $dirs Extension field-type directories, in registration order.
     */
    public function setExtensionFieldTypesDirectories(array $dirs): void
    {
        $this->extensionDirs = $dirs;
    }

    protected function getExtensionFieldTypesDirectories(): array
    {
        return $this->extensionDirs;
    }

    protected function emitCollisionWarning(string $handle): void
    {
        $this->collisionWarnings[] = $handle;
    }
}

class AdminPagesTest extends \WP_UnitTestCase
{
    private $configFileManager;
    private TestableAdminPages $adminPages;

    /** @var list<string> Throwaway theme dirs created by makeStarterTheme(), removed in tearDown(). */
    private array $starterThemeDirs = [];

    public function setUp(): void
    {
        parent::setUp();

        $this->configFileManager = $this->createMock(ConfigFileManager::class);
        $this->adminPages = new TestableAdminPages($this->configFileManager);
    }

    public function tearDown(): void
    {
        unset($_GET['action'], $_GET['file'], $_GET['_wpnonce'], $_GET['type'], $_GET['path'], $_GET['mode']);
        delete_option(StarterInstaller::OPTION);
        foreach ($this->starterThemeDirs as $dir) {
            $this->removeStarterThemeDir($dir);
        }
        $this->starterThemeDirs = [];
        parent::tearDown();
    }

    // -------------------------------------------------------------------------
    // Menu registration
    // -------------------------------------------------------------------------

    public function test_register_menu_adds_top_level_menu_page(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->adminPages->registerMenu();

        global $menu;
        $found = false;
        foreach ($menu as $item) {
            if (isset($item[2]) && $item[2] === 'sekeditor-config') {
                $found = true;
                break;
            }
        }

        $this->assertTrue($found, 'Expected top-level menu page with slug sekeditor-config to be registered');
    }

    public function test_register_menu_adds_submenu_pages(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->adminPages->registerMenu();

        global $submenu;

        $this->assertArrayHasKey('sekeditor-config', $submenu, 'Expected submenus under sekeditor-config');

        $slugs = array_column($submenu['sekeditor-config'], 2);
        $this->assertContains('sekeditor-config', $slugs, 'Expected Sections submenu with slug sekeditor-config');
        $this->assertContains('sekeditor-config-content-types', $slugs, 'Expected Content Types submenu with slug sekeditor-config-content-types');
    }

    public function test_register_menu_adds_help_resources_submenu_under_sekeditor_config_with_manage_options(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->adminPages->registerMenu();

        global $submenu;

        $this->assertArrayHasKey('sekeditor-config', $submenu, 'Expected submenus under sekeditor-config');

        $slugs = array_column($submenu['sekeditor-config'], 2);
        $this->assertContains('sekeditor-help-resources', $slugs, 'Expected Help & Resources submenu with slug sekeditor-help-resources');

        $row = null;
        foreach ($submenu['sekeditor-config'] as $item) {
            if (($item[2] ?? null) === 'sekeditor-help-resources') {
                $row = $item;
                break;
            }
        }
        $this->assertNotNull($row, 'Expected to find the sekeditor-help-resources submenu row');
        $this->assertSame('manage_options', $row[1], 'Expected sekeditor-help-resources to require manage_options');

        // Negative: sekeditor-help-resources is a submenu of sekeditor-config, not a parent page in its own right.
        $this->assertArrayNotHasKey('sekeditor-help-resources', $submenu, 'sekeditor-help-resources must not itself be a parent slug with its own children');
    }

    public function test_register_menu_registers_hidden_edit_page_without_deprecations(): void
    {
        // pds-1-review M1: the hidden edit page's parent slug is 'options.php'
        // (not null). Core runs the parent through plugin_basename(); null raised
        // PHP 8.1+ "Passing null to parameter" deprecations on every admin request.
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $deprecations = [];
        set_error_handler(
            static function (int $errno, string $errstr) use (&$deprecations): bool {
                $deprecations[] = $errstr;
                return true;
            },
            E_DEPRECATED
        );
        try {
            $this->adminPages->registerMenu();
        } finally {
            restore_error_handler();
        }

        $this->assertSame([], $deprecations, 'registerMenu() must not raise PHP deprecations');

        // The hook name the DocsHelpTabs load- hook and the $screen->id checks
        // depend on is unchanged by the options.php parent.
        global $_registered_pages;
        $this->assertSame('admin_page_sekeditor-config-edit', get_plugin_page_hookname('sekeditor-config-edit', 'options.php'));
        $this->assertArrayHasKey('admin_page_sekeditor-config-edit', $_registered_pages);
    }

    public function test_hidden_edit_page_resolves_an_admin_page_title(): void
    {
        // pds-1-review review-fix (M1 browser verification): with a null or ''
        // parent, get_admin_page_title() found no title for the hidden page, and
        // wp-admin/admin-header.php then ran strip_tags(null), a PHP 8.1+
        // deprecation rendered on the page under WP_DEBUG. The options.php
        // parent lets core resolve the registered page title.
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->adminPages->registerMenu();

        global $title, $pagenow, $plugin_page, $parent_file;
        $saved = [$title, $pagenow, $plugin_page, $parent_file];
        $title       = null;
        $parent_file = null;
        $pagenow     = 'admin.php';
        $plugin_page = 'sekeditor-config-edit';
        try {
            $resolved = get_admin_page_title();
        } finally {
            [$title, $pagenow, $plugin_page, $parent_file] = $saved;
        }

        $this->assertSame(Strings::get('editConfigFileTitle'), $resolved);
    }

    // -------------------------------------------------------------------------
    // Capability checks
    // -------------------------------------------------------------------------

    public function test_render_sections_page_dies_without_manage_options_capability(): void
    {
        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $died = false;
        $dieMessage = null;
        add_filter('wp_die_handler', function () use (&$died, &$dieMessage) {
            return function ($message) use (&$died, &$dieMessage) {
                $died = true;
                $dieMessage = $message;
            };
        });

        ob_start();
        $this->adminPages->renderSectionsPage();
        ob_get_clean();

        $this->assertTrue($died, 'Expected wp_die() to be called for user without manage_options capability');
        // Folded capability/security message-family coverage (Strings::get('permissionDeniedForPageAccess')):
        // proves the wrong-key-wiring failure mode (valid key, wrong string) is caught, not just that wp_die() fired.
        $this->assertSame(
            esc_html(Strings::get('permissionDeniedForPageAccess')),
            $dieMessage,
            'Expected the permissionDeniedForPageAccess message to reach wp_die()'
        );
    }

    public function test_render_content_types_page_dies_without_manage_options_capability(): void
    {
        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $died = false;
        add_filter('wp_die_handler', function () use (&$died) {
            return function () use (&$died) {
                $died = true;
            };
        });

        ob_start();
        $this->adminPages->renderContentTypesPage();
        ob_get_clean();

        $this->assertTrue($died, 'Expected wp_die() to be called for user without manage_options capability');
    }

    /**
     * Folded capability/security message-family coverage (A5, srf-4-1): handleAction()'s
     * own capability check (Strings::get('permissionDeniedForAction')) is defensive —
     * both public entry points (renderSectionsPage()/renderContentTypesPage()) already
     * gate on manage_options before calling handleAction(), so this branch can never fire
     * through those entry points for the same request/user. Invoke the private method
     * directly via reflection to exercise it in isolation, the same technique this file
     * already uses to reach loadFieldTypes()/buildSchemaValidator()/scanFieldTypesDirectory().
     */
    public function test_handle_action_dies_with_permission_denied_for_action_message_for_unprivileged_user(): void
    {
        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $nonce = wp_create_nonce('sekeditor_config_action');
        $_GET['action'] = 'delete';
        $_GET['file'] = urlencode('hero.yaml');
        $_GET['_wpnonce'] = $nonce;

        // handleAction()'s wp_die() is non-exiting under the custom wp_die_handler below,
        // so execution continues past the capability check into the delete branch's
        // wp_safe_redirect() — intercept it so no real header() call fires during the test.
        add_filter('wp_redirect', function () {
            return false;
        });

        $dieMessage = null;
        add_filter('wp_die_handler', function () use (&$dieMessage) {
            return function ($message) use (&$dieMessage) {
                $dieMessage = $message;
            };
        });

        $method = new \ReflectionMethod(AdminPages::class, 'handleAction');
        $method->setAccessible(true);
        $method->invoke($this->adminPages, 'sections');

        $this->assertSame(
            esc_html(Strings::get('permissionDeniedForAction')),
            $dieMessage,
            'Expected the permissionDeniedForAction message to reach wp_die()'
        );
    }

    /**
     * Folded capability/security message-family coverage (A5, srf-4-1): handleAction()'s
     * nonce check (Strings::get('securityCheckFailed')) fires on a bad/missing _wpnonce
     * before the capability check runs.
     */
    public function test_handle_action_dies_with_security_check_failed_message_for_bad_nonce(): void
    {
        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $_GET['action'] = 'delete';
        $_GET['file'] = urlencode('hero.yaml');
        $_GET['_wpnonce'] = 'invalid_nonce_value';

        // handleAction()'s wp_die() is non-exiting under the custom wp_die_handler below,
        // so execution continues past the nonce check into the delete branch's
        // wp_safe_redirect() — intercept it so no real header() call fires during the test.
        add_filter('wp_redirect', function () {
            return false;
        });

        $dieMessage = null;
        add_filter('wp_die_handler', function () use (&$dieMessage) {
            return function ($message) use (&$dieMessage) {
                $dieMessage = $message;
            };
        });

        ob_start();
        $this->adminPages->renderSectionsPage();
        ob_get_clean();

        $this->assertSame(
            esc_html(Strings::get('securityCheckFailed')),
            $dieMessage,
            'Expected the securityCheckFailed message to reach wp_die()'
        );
    }

    /**
     * Folded capability/security message-family coverage (A5, srf-4-1): handleAction()'s
     * empty-file check (Strings::get('noFileSpecified')) fires after the nonce and
     * capability checks pass but the file query param resolves to an empty string.
     */
    public function test_handle_action_dies_with_no_file_specified_message_when_file_missing(): void
    {
        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $nonce = wp_create_nonce('sekeditor_config_action');
        $_GET['action'] = 'delete';
        $_GET['file'] = '';
        $_GET['_wpnonce'] = $nonce;

        // handleAction()'s wp_die() is non-exiting under the custom wp_die_handler below,
        // so execution continues past the empty-file check into the delete branch's
        // wp_safe_redirect() — intercept it so no real header() call fires during the test.
        add_filter('wp_redirect', function () {
            return false;
        });

        $dieMessage = null;
        add_filter('wp_die_handler', function () use (&$dieMessage) {
            return function ($message) use (&$dieMessage) {
                $dieMessage = $message;
            };
        });

        ob_start();
        $this->adminPages->renderSectionsPage();
        ob_get_clean();

        $this->assertSame(
            esc_html(Strings::get('noFileSpecified')),
            $dieMessage,
            'Expected the noFileSpecified message to reach wp_die()'
        );
    }


    // -------------------------------------------------------------------------
    // Empty state
    // -------------------------------------------------------------------------

    public function test_render_sections_page_shows_empty_state_when_not_configured(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(false);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        // The empty state now renders a creation form instead of a static notice.
        $this->assertStringContainsString('sekeditor_create_config', $output);
        $this->assertStringContainsString('sekeditor_create_config_nonce_field', $output);
        $this->assertStringContainsString('sekeditor_sections_dir', $output);
        $this->assertStringContainsString('sekeditor_post_types_dir', $output);
        $this->assertStringContainsString('button-primary', $output);
    }

    public function test_render_content_types_page_shows_empty_state_when_not_configured(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(false);

        ob_start();
        $this->adminPages->renderContentTypesPage();
        $output = ob_get_clean();

        // The empty state now renders a creation form instead of a static notice.
        $this->assertStringContainsString('sekeditor_create_config', $output);
        $this->assertStringContainsString('sekeditor_create_config_nonce_field', $output);
    }

    // -------------------------------------------------------------------------
    // Sections table rendering
    // -------------------------------------------------------------------------

    public function test_render_sections_page_shows_table_with_data(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([
                [
                    'path'     => 'hero.yaml',
                    'handle'   => 'hero',
                    'label'    => 'Hero Section',
                    'category' => 'layout',
                ],
                [
                    'path'     => 'cta.yaml',
                    'handle'   => 'cta',
                    'label'    => 'Call to Action',
                    'category' => 'marketing',
                ],
            ]);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        // Column headers
        $this->assertStringContainsString('Handle', $output);
        $this->assertStringContainsString('Label', $output);
        $this->assertStringContainsString('Category', $output);
        $this->assertStringContainsString('File Path', $output);

        // Row data
        $this->assertStringContainsString('hero', $output);
        $this->assertStringContainsString('Hero Section', $output);
        $this->assertStringContainsString('layout', $output);
        $this->assertStringContainsString('hero.yaml', $output);

        $this->assertStringContainsString('cta', $output);
        $this->assertStringContainsString('Call to Action', $output);
        $this->assertStringContainsString('marketing', $output);
    }

    public function test_render_sections_page_shows_action_links(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([
                [
                    'path'     => 'hero.yaml',
                    'handle'   => 'hero',
                    'label'    => 'Hero',
                    'category' => 'layout',
                ],
            ]);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        // Edit link uses the new config edit page (path= parameter)
        $this->assertStringContainsString('page=sekeditor-config-edit', $output);
        $this->assertStringContainsString('path=', $output);
        // Duplicate and delete still use the list page with action= parameter
        $this->assertStringContainsString('action=duplicate', $output);
        $this->assertStringContainsString('action=delete', $output);
        $this->assertStringContainsString('_wpnonce=', $output);
        $this->assertStringContainsString('file=', $output);
    }

    public function test_render_sections_page_shows_add_new_button(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('action=create', $output);
        $this->assertStringContainsString('Add New', $output);
    }

    // -------------------------------------------------------------------------
    // Content types table rendering
    // -------------------------------------------------------------------------

    public function test_render_content_types_page_shows_table_with_data(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listPostTypes')
            ->willReturn([
                [
                    'path'     => 'page.yaml',
                    'handle'   => null,
                    'label'    => null,
                    'category' => null,
                ],
                [
                    'path'     => 'post.yaml',
                    'handle'   => null,
                    'label'    => null,
                    'category' => null,
                ],
            ]);

        ob_start();
        $this->adminPages->renderContentTypesPage();
        $output = ob_get_clean();

        // Column headers
        $this->assertStringContainsString('Filename', $output);
        $this->assertStringContainsString('File Path', $output);

        // Row data
        $this->assertStringContainsString('page.yaml', $output);
        $this->assertStringContainsString('post.yaml', $output);
    }

    public function test_render_content_types_page_shows_action_links(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listPostTypes')
            ->willReturn([
                [
                    'path'     => 'page.yaml',
                    'handle'   => null,
                    'label'    => null,
                    'category' => null,
                ],
            ]);

        ob_start();
        $this->adminPages->renderContentTypesPage();
        $output = ob_get_clean();

        // Edit link uses the new config edit page (path= parameter)
        $this->assertStringContainsString('page=sekeditor-config-edit', $output);
        $this->assertStringContainsString('path=', $output);
        // Duplicate and delete still use the list page with action= parameter
        $this->assertStringContainsString('action=duplicate', $output);
        $this->assertStringContainsString('action=delete', $output);
        $this->assertStringContainsString('_wpnonce=', $output);
    }

    // -------------------------------------------------------------------------
    // Delete action
    // -------------------------------------------------------------------------

    public function test_handle_delete_action_calls_delete_file_and_redirects(): void
    {
        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $nonce = wp_create_nonce('sekeditor_config_action');
        $_GET['action'] = 'delete';
        $_GET['file'] = urlencode('hero.yaml');
        $_GET['_wpnonce'] = $nonce;

        $this->configFileManager
            ->expects($this->once())
            ->method('deleteFile')
            ->with('hero.yaml', 'sections');

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        $redirectUrl = null;
        add_filter('wp_redirect', function ($location) use (&$redirectUrl) {
            $redirectUrl = $location;
            return false;
        });

        ob_start();
        $this->adminPages->renderSectionsPage();
        ob_get_clean();

        $this->assertNotNull($redirectUrl, 'Expected redirect after delete action');
        $this->assertTrue($this->adminPages->terminated, 'Expected terminate() to be called after redirect');
    }

    // -------------------------------------------------------------------------
    // renderEditPage (create and edit modes)
    // -------------------------------------------------------------------------

    public function test_render_edit_page_dies_without_manage_options_capability(): void
    {
        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $died = false;
        add_filter('wp_die_handler', function () use (&$died) {
            return function () use (&$died) {
                $died = true;
            };
        });

        ob_start();
        $this->adminPages->renderEditPage();
        ob_get_clean();

        $this->assertTrue($died, 'Expected wp_die() to be called for user without manage_options capability');
    }

    public function test_render_edit_page_produces_editor_container(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['path']   = '';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-editor', $output);
        $this->assertStringContainsString('data-config', $output);
        $this->assertStringContainsString('sekeditor_config_data', $output);
        $this->assertStringContainsString('sek-editor__root', $output);

        unset($_GET['type'], $_GET['path'], $_GET['action']);
    }

    public function test_render_edit_page_with_file_path_includes_file_data(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-editor', $output);
        $this->assertStringContainsString('data-config', $output);
        $this->assertStringContainsString('sek-editor__root', $output);
        // The loaded file data should appear in the hidden input value
        $this->assertStringContainsString('Hero Section', $output);

        unset($_GET['type'], $_GET['path']);
    }

    public function test_render_edit_page_falls_back_to_empty_object_when_json_encoding_fails(): void
    {
        // pds-1-review L3: a YAML `.inf` scalar decodes to the float INF, which
        // wp_json_encode() cannot encode (returns false). The hidden input must
        // carry the '{}' "no initial values" state, not an unparseable ''.
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => INF, 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertMatchesRegularExpression('/name="sekeditor_config_data"[^>]*value="\{\}"/', $output);
        $this->assertDoesNotMatchRegularExpression('/name="sekeditor_config_data"[^>]*value=""/', $output);

        unset($_GET['type'], $_GET['path']);
    }

    public function test_render_create_page_produces_empty_hidden_input(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-editor', $output);
        $this->assertStringContainsString('data-config', $output);
        $this->assertStringContainsString('sek-editor__root', $output);
        // Empty initial values — assert structurally so the test is not brittle
        // to esc_attr() quoting variations across WordPress versions.
        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_data"[^>]*value="\{\}"/',
            $output
        );

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_contains_form_with_nonce_and_hidden_inputs(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('sekeditor_config_nonce_field', $output);
        $this->assertStringContainsString('sekeditor_save_config', $output);
        $this->assertStringContainsString('sekeditor_config_type', $output);
        $this->assertStringContainsString('sekeditor_config_path', $output);
        $this->assertStringContainsString('button-primary', $output);
        $this->assertStringContainsString('Save Config', $output);
        // H2: assert sekeditor_config_action is emitted with value=create in create mode
        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_action"[^>]*value="create"/',
            $output
        );

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_emits_sekeditor_config_action_update_in_edit_mode(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // H2: in edit mode (non-empty path, no action=create), sekeditor_config_action must be update
        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_action"[^>]*value="update"/',
            $output
        );

        unset($_GET['type'], $_GET['path']);
    }

    /**
     * The edit page must emit a sekeditor_config_original_path hidden input so the
     * form handler can detect renames (old path != new path).
     * Verified for both section and content-type edit modes.
     */
    public function test_render_edit_page_emits_sekeditor_config_original_path_for_section(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // sekeditor_config_original_path must be emitted with the path value so the
        // form handler can detect a rename (comparing it to the user-editable sekeditor_config_path).
        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_original_path"[^>]*value="hero\.yaml"/',
            $output,
            'sekeditor_config_original_path must be emitted with the original file path'
        );

        unset($_GET['type'], $_GET['path']);
    }

    public function test_render_edit_page_emits_sekeditor_config_original_path_for_content_type(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'content-type';
        $_GET['path'] = 'page.yaml';

        $this->configFileManager
            ->method('readFile')
            ->willReturn(['preview' => true, 'previewDebounce' => 500, 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_original_path"[^>]*value="page\.yaml"/',
            $output,
            'sekeditor_config_original_path must be emitted for content-type edit pages too'
        );

        unset($_GET['type'], $_GET['path']);
    }

    public function test_render_edit_page_original_path_is_empty_for_create_mode(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // In create mode, original path is empty — no rename can occur.
        $this->assertMatchesRegularExpression(
            '/name="sekeditor_config_original_path"[^>]*value=""/',
            $output,
            'sekeditor_config_original_path must be empty in create mode'
        );

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_sekeditor_config_path_has_id_attribute(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // The sekeditor_config_path input must have id="sekeditor_config_path" so React can
        // find it via document.getElementById() and update it when the user edits
        // the filename in the editor.
        $this->assertMatchesRegularExpression(
            '/id="sekeditor_config_path"/',
            $output,
            'sekeditor_config_path input must have an id attribute for React DOM access'
        );

        unset($_GET['type'], $_GET['path']);
    }

    // -------------------------------------------------------------------------
    // Edit page URL wiring in list tables
    // -------------------------------------------------------------------------

    public function test_sections_list_edit_link_points_to_config_edit_page(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([
                [
                    'path'     => 'hero.yaml',
                    'handle'   => 'hero',
                    'label'    => 'Hero',
                    'category' => 'layout',
                ],
            ]);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('page=sekeditor-config-edit', $output);
        $this->assertStringContainsString('type=section', $output);
        $this->assertStringContainsString('path=', $output);
    }

    public function test_content_types_list_edit_link_points_to_config_edit_page(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listPostTypes')
            ->willReturn([
                [
                    'path'     => 'page.yaml',
                    'handle'   => null,
                    'label'    => null,
                    'category' => null,
                ],
            ]);

        ob_start();
        $this->adminPages->renderContentTypesPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('page=sekeditor-config-edit', $output);
        $this->assertStringContainsString('type=content-type', $output);
        $this->assertStringContainsString('path=', $output);
    }

    // -------------------------------------------------------------------------
    // Content-type editor: data-config output (same pipeline as sections)
    // -------------------------------------------------------------------------

    public function test_render_edit_page_content_type_emits_data_config(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'content-type';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // Content-type editor now uses data-config (same as sections).
        $this->assertStringContainsString('data-config', $output, 'Content-type editor must emit data-config script tag');
        $this->assertStringNotContainsString('data-available-sections', $output, 'Content-type editor must not emit data-available-sections');

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_content_type_config_has_preview_fields(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'content-type';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $decoded = $this->decodeDataConfig($output);
        $this->assertIsArray($decoded);
        $this->assertArrayHasKey('fields', $decoded);

        $topHandles = array_map(fn($f) => $f['handle'] ?? null, $decoded['fields']);

        // Content-type config must include preview and previewDebounce fields.
        $this->assertContains('preview',         $topHandles, 'Content-type page must expose the preview switch field');
        $this->assertContains('previewDebounce', $topHandles, 'Content-type page must expose the previewDebounce number field');
        $this->assertContains('_filePath',       $topHandles, 'Content-type page must expose the _filePath field');
        $this->assertContains('content',         $topHandles, 'Content-type page must expose the content (sections-type) wrapper field');

        // Must NOT include section-specific metadata fields.
        $this->assertNotContains('label',        $topHandles, 'Content-type page must not expose the section label field');
        $this->assertNotContains('handle',       $topHandles, 'Content-type page must not expose the section handle field');
        $this->assertNotContains('templatePath', $topHandles, 'Content-type page must not expose the templatePath field');

        // Verify types.
        $fieldsByHandle = [];
        foreach ($decoded['fields'] as $f) {
            $fieldsByHandle[$f['handle'] ?? ''] = $f;
        }
        $this->assertSame('switch', $fieldsByHandle['preview']['type'],         'preview must be type=switch');
        $this->assertSame('number', $fieldsByHandle['previewDebounce']['type'], 'previewDebounce must be type=number');
        $this->assertSame('text',   $fieldsByHandle['_filePath']['type'],       '_filePath must be type=text');
        $this->assertSame('sections', $fieldsByHandle['content']['type'],       'content must be type=sections');

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_content_type_does_not_emit_available_sections(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'content-type';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // Content-type editor uses data-config, not the old data-available-sections script tag.
        $this->assertStringNotContainsString('data-available-sections', $output, 'Content-type editor must not emit data-available-sections script tag');
        $this->assertStringContainsString('data-config', $output, 'Content-type editor must emit data-config script tag');

        unset($_GET['type'], $_GET['action']);
    }

    public function test_render_edit_page_section_type_uses_field_type_configs(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // Section editing now uses the field-type configs wrapper (PageTypeConfig
        // shape with a single sections-type field) rather than the old meta-config.
        $decoded = $this->decodeDataConfig($output);
        $this->assertIsArray($decoded);
        $this->assertArrayHasKey('fields', $decoded);

        $topHandles = array_map(
            fn($f) => $f['handle'] ?? null,
            $decoded['fields']
        );

        // Metadata fields appear before the content (sections) field.
        $this->assertContains('label',        $topHandles, 'Section page must expose the label metadata field');
        $this->assertContains('handle',       $topHandles, 'Section page must expose the handle metadata field');
        $this->assertContains('templatePath', $topHandles, 'Section page must expose the templatePath metadata field');
        $this->assertContains('category',     $topHandles, 'Section page must expose the category metadata field');
        $this->assertContains('icon',         $topHandles, 'Section page must expose the icon metadata field');
        // The wrapper field has handle=content and type=sections.
        $this->assertContains('content', $topHandles, 'Expected section page to expose the content (sections-type) wrapper field');
        // Must NOT expose the content-type-specific `preview` switch.
        $this->assertNotContains('preview', $topHandles, 'Section page must not expose the content-type preview field');

        // The wrapper field must be a sections type.
        $contentField = null;
        foreach ($decoded['fields'] as $f) {
            if (($f['handle'] ?? null) === 'content') {
                $contentField = $f;
                break;
            }
        }
        $this->assertNotNull($contentField, 'Expected to find the content field in the section data-config');
        $this->assertSame('sections', $contentField['type'], 'The content field must have type=sections');

        // Metadata fields must appear BEFORE the content field (natural hierarchy: identity first).
        $contentIndex  = array_search('content', $topHandles, true);
        $metaHandles   = ['label', 'handle', 'templatePath', 'category', 'icon'];
        foreach ($metaHandles as $metaHandle) {
            $metaIndex = array_search($metaHandle, $topHandles, true);
            $this->assertLessThan(
                $contentIndex,
                $metaIndex,
                "Metadata field '{$metaHandle}' must appear before the content (sections) field"
            );
        }

        // Metadata fields must have type=text.
        foreach ($decoded['fields'] as $f) {
            if (in_array($f['handle'] ?? null, $metaHandles, true)) {
                $this->assertSame('text', $f['type'], "Metadata field '{$f['handle']}' must have type=text");
            }
        }

        unset($_GET['type'], $_GET['action']);
    }

    /**
     * pds-4-review M2d: a section config's top-level `description:` (schema
     * SectionConfig.description) is editable in the section config editor, as a
     * textarea placed with the other metadata fields before the Fields list.
     */
    public function test_section_editor_exposes_a_description_textarea_before_the_fields_list(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $fields     = $this->decodeDataConfig($output)['fields'];
        $topHandles = array_column($fields, 'handle');

        $descriptionIndex = array_search('description', $topHandles, true);
        $this->assertNotFalse($descriptionIndex, 'The section editor must expose a description field');
        $this->assertSame('Description', $fields[$descriptionIndex]['label']);
        $this->assertSame('textarea', $fields[$descriptionIndex]['type']);
        $this->assertLessThan(
            array_search('content', $topHandles, true),
            $descriptionIndex,
            'The description field must appear before the content (Fields) list'
        );
    }

    /**
     * pds-4.5-1: a section config's top-level `image:` (schema
     * SectionConfig.image, the section picker's thumbnail) is editable in the
     * section config editor, so a valid key no longer shows as an Inactive
     * Fields entry. The save keeps a key with no field either way.
     */
    public function test_section_editor_exposes_an_image_field_before_the_fields_list(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $fields     = $this->decodeDataConfig($output)['fields'];
        $topHandles = array_column($fields, 'handle');

        $imageIndex = array_search('image', $topHandles, true);
        $this->assertNotFalse($imageIndex, 'The section editor must expose an image field');
        $this->assertSame('Image', $fields[$imageIndex]['label']);
        $this->assertSame('text', $fields[$imageIndex]['type']);
        $this->assertLessThan(
            array_search('content', $topHandles, true),
            $imageIndex,
            'The image field must appear before the content (Fields) list'
        );
    }

    /**
     * pds-4-review M2d: loading either starter section in the section config
     * editor leaves no orphaned top-level key. Every top-level key of the
     * editor's initial values (ConfigTransformer::configToEditor() of the real
     * starter YAML, plus `_filePath`) has a field of the same handle in the
     * data-config, so React's reconcile keeps it in values and the editor shows
     * no "Inactive Fields" entry. The starter's `description:` is in the
     * initial values and loads into the Description field.
     *
     * @dataProvider starterSectionFileProvider
     */
    public function test_starter_section_loads_into_the_section_editor_with_no_orphaned_top_level_key(string $file): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $yaml = \Symfony\Component\Yaml\Yaml::parseFile(dirname(__DIR__) . '/starter/sections/' . $file);
        $this->assertIsString($yaml['description'] ?? null, "{$file} must carry a top-level description for this test to mean anything");

        $_GET['type'] = 'section';
        $_GET['path'] = $file;

        $this->configFileManager
            ->method('readFile')
            ->with($file, 'sections')
            ->willReturn($yaml);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $fieldHandles = array_column($this->decodeDataConfig($output)['fields'], 'handle');

        $matched = preg_match('/<input name="sekeditor_config_data" type="hidden" value="([^"]*)">/', $output, $matches);
        $this->assertSame(1, $matched, 'Expected the sekeditor_config_data hidden input');
        $initialValues = json_decode(html_entity_decode($matches[1], ENT_QUOTES), true);
        $this->assertIsArray($initialValues);

        $this->assertSame($yaml['description'], $initialValues['description'] ?? null, 'The starter description must load into the editor values');

        $orphans = array_values(array_diff(array_keys($initialValues), $fieldHandles));
        $this->assertSame([], $orphans, "Top-level keys of {$file} with no section-editor field (they would show as Inactive Fields)");
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function starterSectionFileProvider(): array
    {
        return [
            'sek-hero'              => ['sek-hero.yaml'],
            'sek-feature-highlights' => ['sek-feature-highlights.yaml'],
        ];
    }

    // -------------------------------------------------------------------------
    // Structural helpers for data-config walks
    // -------------------------------------------------------------------------

    /**
     * Extracts and decodes the data-config JSON from the rendered edit page.
     */
    private function decodeDataConfig(string $output): array
    {
        $matched = preg_match(
            '/<script type="application\/json" data-config>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected exactly one data-config script tag in the output');

        $decoded = json_decode(html_entity_decode($matches[1]), true);
        $this->assertIsArray($decoded, 'Expected data-config JSON to be a valid array');

        return $decoded;
    }

    // -------------------------------------------------------------------------
    // H1 acceptance test — round-trip a main.yaml-shaped fixture through
    // ConfigFileManager::writeFile() + Yaml::parseFile().
    // -------------------------------------------------------------------------

    /**
     * Mirrors the Wave 1 fixture (`.claude/specs/config-editor/tests/fixtures/post-types/main.yaml`)
     * as a PHP array literal, writes it through ConfigFileManager::writeFile()
     * into a temporary postTypes scope, then re-parses the written output and
     * asserts every meaningful field from H1's scope is preserved:
     *
     *   - `triggersPreviewRefresh: true` on `bg_color`
     *   - The six `bg_color` option values (bg-white, bg-slate-50, …)
     *   - The nested `sections: [hero, tabs_container, cta, …]` array
     *
     * Note: the Wave 1 fixture file lives under `.claude/` which is not
     * mounted into the Docker test container. The shape is reproduced inline
     * here so the test exercises the exact same ConfigFileManager code path
     * the save handler uses. A full browser-driven round-trip is out of
     * scope for Wave 2 — this PHPUnit-level round-trip catches serialization
     * regressions (flow-style collapse, sequence-layout drift, inline-depth
     * limits) without needing a live WordPress admin page. When the fixture
     * directory becomes reachable from the container (via a future test
     * harness), this test can be updated to parse the fixture directly.
     */
    public function test_main_yaml_fixture_round_trips_through_write_file(): void
    {
        // Inline equivalent of tests/fixtures/post-types/main.yaml (Wave 1).
        $originalData = [
            'preview' => true,
            'previewDebounce' => 500,
            'fields' => [
                [
                    'label' => 'Page Layout',
                    'handle' => 'page_tabs',
                    'type' => 'tabs',
                    'fields' => [
                        [
                            'label' => 'Content',
                            'handle' => 'content_tab',
                            'type' => 'tab',
                            'fields' => [
                                [
                                    'label' => 'Page Sections',
                                    'handle' => 'content',
                                    'type' => 'sections',
                                    'sections' => [
                                        'hero',
                                        'tabs_container',
                                        'cta',
                                        'showcase',
                                        'header-5',
                                        'cta-1',
                                        'content-22',
                                        'feature-layout-3',
                                    ],
                                ],
                            ],
                        ],
                        [
                            'label' => 'Settings',
                            'handle' => 'settings_tab',
                            'type' => 'tab',
                            'fields' => [
                                [
                                    'label' => 'Background Color',
                                    'handle' => 'bg_color',
                                    'type' => 'select',
                                    'triggersPreviewRefresh' => true,
                                    'options' => [
                                        'options' => [
                                            ['label' => 'White', 'value' => 'bg-white'],
                                            ['label' => 'Slate 50', 'value' => 'bg-slate-50'],
                                            ['label' => 'Slate 100', 'value' => 'bg-slate-100'],
                                            ['label' => 'Zinc 50', 'value' => 'bg-zinc-50'],
                                            ['label' => 'Stone 50', 'value' => 'bg-stone-50'],
                                            ['label' => 'Blue 50', 'value' => 'bg-blue-50'],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ];

        // Build a temporary theme dir to run writeFile() against. We can't
        // easily mock ConfigFileManager for this test because we want the
        // real writeFile() path exercised end-to-end.
        $themeDir = sys_get_temp_dir() . '/sek-h1-round-trip-' . uniqid();
        mkdir($themeDir . '/post-types', 0755, true);
        mkdir($themeDir . '/sections', 0755, true);
        file_put_contents($themeDir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");

        try {
            $cfm = new ConfigFileManager($themeDir);
            $this->assertTrue($cfm->isConfigured());

            $cfm->writeFile('main.yaml', $originalData, 'postTypes');

            // Re-parse the written file
            $roundTrippedPath = $themeDir . '/post-types/main.yaml';
            $this->assertFileExists($roundTrippedPath);

            $roundTripped = \Symfony\Component\Yaml\Yaml::parseFile($roundTrippedPath);

            // Full data equality — every field must survive.
            $this->assertSame($originalData, $roundTripped, 'Round-tripped main.yaml must equal the original');

            // Explicit checks for the three load-bearing H1 artefacts.
            // 1) triggersPreviewRefresh: true on bg_color
            $bgColor = $roundTripped['fields'][0]['fields'][1]['fields'][0];
            $this->assertSame('bg_color', $bgColor['handle']);
            $this->assertSame('select', $bgColor['type']);
            $this->assertTrue($bgColor['triggersPreviewRefresh'], 'triggersPreviewRefresh must remain bool(true)');

            // 2) Six bg_color option values
            $bgColorValues = array_column($bgColor['options']['options'], 'value');
            $this->assertSame(
                ['bg-white', 'bg-slate-50', 'bg-slate-100', 'bg-zinc-50', 'bg-stone-50', 'bg-blue-50'],
                $bgColorValues
            );

            // 3) Nested sections list
            $nestedSections = $roundTripped['fields'][0]['fields'][0]['fields'][0]['sections'];
            $this->assertSame(
                ['hero', 'tabs_container', 'cta', 'showcase', 'header-5', 'cta-1', 'content-22', 'feature-layout-3'],
                $nestedSections
            );
        } finally {
            $this->removeDir($themeDir);
        }
    }

    /**
     * Recursively removes a directory (for the round-trip test teardown).
     */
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

    // -------------------------------------------------------------------------
    // loadFieldTypes() — field-type YAML discovery
    // -------------------------------------------------------------------------

    /**
     * The loader discovers and parses the real field-type YAML files from the
     * plugin's bundled configs/field-types/ directory. Verifies the returned
     * array contains entries with the expected top-level keys and at least the
     * well-known `text` field-type.
     */
    public function test_load_field_types_returns_parsed_yaml_entries(): void
    {
        $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
        $method->setAccessible(true);

        $results = $method->invoke($this->adminPages);

        // Should have discovered all field-type YAMLs.
        $this->assertIsArray($results);
        $this->assertGreaterThan(0, count($results), 'Expected at least one field-type config to be loaded');

        // Every entry must be an array with the expected top-level keys.
        foreach ($results as $entry) {
            $this->assertIsArray($entry);
            $this->assertArrayHasKey('label', $entry, 'Each field-type config must have a label');
            $this->assertArrayHasKey('handle', $entry, 'Each field-type config must have a handle');
            $this->assertArrayHasKey('icon', $entry, 'Each field-type config must have an icon');
            $this->assertArrayHasKey('description', $entry, 'Each field-type config must have a description');
            $this->assertArrayHasKey('category', $entry, 'Each field-type config must have a category');
            $this->assertArrayHasKey('fields', $entry, 'Each field-type config must have a fields array');
            $this->assertIsArray($entry['fields']);
        }

        // Verify the well-known `text` entry is present.
        $handles = array_column($results, 'handle');
        $this->assertContains('text', $handles, 'Expected the text field-type to be loaded');
    }

    /**
     * The loader returns an empty array when the field-types directory does
     * not exist (resilience path — is_dir() guard, no exceptions thrown).
     */
    public function test_load_field_types_returns_empty_array_for_missing_directory(): void
    {
        // Point the loader at a non-existent directory to exercise the
        // is_dir() guard in loadFieldTypes().
        $nonExistentDir = sys_get_temp_dir() . '/sek-ft-missing-' . uniqid() . '/';
        $this->assertFalse(is_dir($nonExistentDir), 'Directory must not exist for this test');

        $this->adminPages->setFieldTypesDirectory($nonExistentDir);

        $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
        $method->setAccessible(true);

        $results = $method->invoke($this->adminPages);

        $this->assertIsArray($results);
        $this->assertCount(0, $results, 'Missing directory should return an empty array');
    }

    /**
     * The loader skips individual files that fail YAML parsing or return
     * non-array values, and does not throw. Exercises the actual loadFieldTypes()
     * method via a subclass that overrides the directory path.
     */
    public function test_load_field_types_skips_unparseable_files_gracefully(): void
    {
        $tmpDir = sys_get_temp_dir() . '/sek-ft-parse-' . uniqid();
        $ftDir = $tmpDir . '/configs/field-types/';
        mkdir($ftDir, 0755, true);

        // Write a valid YAML file.
        $validYaml = "label: Test\nhandle: test\nicon: type\ndescription: A test\ncategory: Text\nfields: []\n";
        file_put_contents($ftDir . 'valid.yaml', $validYaml);

        // Write an invalid YAML file (bad indentation that causes parse error).
        $invalidYaml = "label: Bad\n  badly: [indented: broken\n";
        file_put_contents($ftDir . 'invalid.yaml', $invalidYaml);

        try {
            $this->adminPages->setFieldTypesDirectory($ftDir);

            $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
            $method->setAccessible(true);

            $results = $method->invoke($this->adminPages);

            // Only the valid entry should survive.
            $this->assertCount(1, $results, 'Expected only the valid YAML to be loaded; invalid file should be skipped');
            $this->assertSame('test', $results[0]['handle']);
        } finally {
            foreach (glob($ftDir . '*') ?: [] as $f) {
                unlink($f);
            }
            rmdir($ftDir);
            rmdir($tmpDir . '/configs');
            rmdir($tmpDir);
        }
    }

    // -------------------------------------------------------------------------
    // loadFieldTypes() — cross-plugin discovery (wpi-6-3)
    // -------------------------------------------------------------------------

    /**
     * When no extension directory is registered (or the registered one does not
     * exist), loadFieldTypes() returns only free plugin results — byte-identical to
     * pre-wpi-6-3 behaviour. This is the regression-prevention check for the
     * free→premium dependency introduced by the loader extension.
     */
    public function test_loadFieldTypes_returns_only_free_when_premium_directory_absent(): void
    {
        $cfm = $this->createMock(\SEKEditor\ConfigFileManager::class);
        $ap  = new CrossPluginTestableAdminPages($cfm);

        // Premium inactive; premium dir points at a guaranteed non-existent path.
        $ap->setExtensionFieldTypesDirectories([sys_get_temp_dir() . '/nonexistent-wpi6-3-' . uniqid() . '/']);

        $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
        $method->setAccessible(true);

        $results = $method->invoke($ap);

        $this->assertIsArray($results);
        $this->assertGreaterThan(0, count($results), 'Expected at least one free field-type config to be loaded');

        // Verify the well-known free `text` entry is present.
        $handles = array_column($results, 'handle');
        $this->assertContains('text', $handles, 'Expected the free text field-type to be present');

        // No collision warnings should have been emitted.
        $this->assertEmpty($ap->collisionWarnings, 'No collision warnings expected when premium is inactive');
    }

    /**
     * When the premium plugin is active and its field-types directory contains
     * YAMLs, loadFieldTypes() merges them with the free results. Both free and
     * synthetic premium entries appear in the result.
     */
    public function test_loadFieldTypes_merges_premium_yamls_when_premium_directory_present(): void
    {
        $tmpDir = sys_get_temp_dir() . '/wpi6-3-test-' . uniqid();
        mkdir($tmpDir, 0755, true);

        $premiumYaml = "label: Synthetic Premium\nhandle: synthetic_premium\nicon: zap\ndescription: A synthetic premium field\ncategory: Premium\nfields: []\n";
        file_put_contents($tmpDir . '/synthetic.yaml', $premiumYaml);

        try {
            $cfm = $this->createMock(\SEKEditor\ConfigFileManager::class);
            $ap  = new CrossPluginTestableAdminPages($cfm);
            $ap->setExtensionFieldTypesDirectories([$tmpDir . '/']);

            $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
            $method->setAccessible(true);

            $results = $method->invoke($ap);

            $this->assertIsArray($results);
            $handles = array_column($results, 'handle');

            // Free field types must still be present.
            $this->assertContains('text', $handles, 'Expected free text field-type to survive merge');

            // Premium synthetic entry must also be present.
            $this->assertContains('synthetic_premium', $handles, 'Expected synthetic premium field-type to appear after merge');
        } finally {
            foreach (glob($tmpDir . '/*') ?: [] as $f) {
                unlink($f);
            }
            rmdir($tmpDir);
        }
    }

    /**
     * When a premium YAML's handle collides with a free YAML's handle,
     * the premium variant wins in the merged result and emitCollisionWarning()
     * is called with the colliding handle.
     */
    public function test_loadFieldTypes_premium_overrides_free_on_handle_collision(): void
    {
        $tmpDir = sys_get_temp_dir() . '/wpi6-3-collision-' . uniqid();
        mkdir($tmpDir, 0755, true);

        // Colliding handle `text` — premium variant carries a synthetic-only marker field.
        $premiumYaml = "label: Premium Text Override\nhandle: text\nicon: zap\ndescription: Premium override of free text\ncategory: Premium\nfields:\n  - handle: synthetic_marker\n    type: text\n    label: Synthetic Marker\n";
        file_put_contents($tmpDir . '/text.yaml', $premiumYaml);

        try {
            $cfm = $this->createMock(\SEKEditor\ConfigFileManager::class);
            $ap  = new CrossPluginTestableAdminPages($cfm);
            $ap->setExtensionFieldTypesDirectories([$tmpDir . '/']);

            $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
            $method->setAccessible(true);

            $results = $method->invoke($ap);

            $this->assertIsArray($results);

            // Find the `text` entry in the merged result.
            $textEntry = null;
            foreach ($results as $entry) {
                if (($entry['handle'] ?? null) === 'text') {
                    $textEntry = $entry;
                    break;
                }
            }

            $this->assertNotNull($textEntry, 'Expected a text handle in merged results');
            // Premium variant must win — its label is distinct from the free one.
            $this->assertSame('Premium Text Override', $textEntry['label'], 'Premium variant must override free on handle collision');

            // Verify the synthetic marker field is present (proves it's the premium variant).
            $markerHandles = array_column($textEntry['fields'] ?? [], 'handle');
            $this->assertContains('synthetic_marker', $markerHandles, 'Premium variant must carry the synthetic_marker field');

            // emitCollisionWarning must have been called for the `text` handle.
            $this->assertContains('text', $ap->collisionWarnings, 'Expected collision warning to be emitted for the text handle');
        } finally {
            foreach (glob($tmpDir . '/*') ?: [] as $f) {
                unlink($f);
            }
            rmdir($tmpDir);
        }
    }

    /**
     * When the premium field-types directory contains a malformed YAML file,
     * the underlying scanFieldTypesDirectory() catches the ParseException and
     * skips the offending file, leaving the merged result composed of the free
     * entries plus any well-formed premium entries.
     *
     * Regression sentinel for wpi-6-review M4: a refactor that removes the
     * try/catch around YAML parsing would surface here as a thrown exception
     * propagating out of loadFieldTypes(). The malformed-YAML branch is exercised
     * production code; this test pins it.
     */
    public function test_loadFieldTypes_skips_malformed_premium_yaml(): void
    {
        $tmpDir = sys_get_temp_dir() . '/wpi6-3-malformed-' . uniqid();
        mkdir($tmpDir, 0755, true);

        // One well-formed premium YAML so we can prove the loader continues past the bad one.
        $validYaml = "label: Synthetic Valid\nhandle: synthetic_valid\nicon: zap\ndescription: A valid premium field\ncategory: Premium\nfields: []\n";
        file_put_contents($tmpDir . '/valid.yaml', $validYaml);

        // Deliberately invalid YAML (bad indentation that triggers ParseException).
        $invalidYaml = "label: Bad\n  badly: [indented: broken\n";
        file_put_contents($tmpDir . '/invalid.yaml', $invalidYaml);

        try {
            $cfm = $this->createMock(\SEKEditor\ConfigFileManager::class);
            $ap  = new CrossPluginTestableAdminPages($cfm);
            $ap->setExtensionFieldTypesDirectories([$tmpDir . '/']);

            $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
            $method->setAccessible(true);

            // Must not throw — the ParseException is caught and the bad file is skipped.
            $results = $method->invoke($ap);

            $this->assertIsArray($results);

            $handles = array_column($results, 'handle');

            // Free field types must still be present (loader did not abort).
            $this->assertContains('text', $handles, 'Expected free text field-type to survive malformed-premium-yaml branch');

            // The well-formed premium entry must also be present (loader continued past the bad file).
            $this->assertContains('synthetic_valid', $handles, 'Expected the well-formed premium entry to appear despite the malformed sibling');
        } finally {
            foreach (glob($tmpDir . '/*') ?: [] as $f) {
                unlink($f);
            }
            rmdir($tmpDir);
        }
    }

    // -------------------------------------------------------------------------
    // renderEditorPage section branch — PageTypeConfig wrapper
    // -------------------------------------------------------------------------

    /**
     * When the edit page renders a section (type=section), the data-config
     * script tag must use `"sections": "fieldTypes"` (a string reference) on the
     * content wrapper field. The actual field-type configs are emitted separately
     * via a `data-field-types` script tag as a keyed object.
     */
    public function test_render_edit_page_section_emits_field_type_configs_in_data_config(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $decoded = $this->decodeDataConfig($output);

        // Top-level must be a PageTypeConfig shape with a `fields` array.
        $this->assertArrayHasKey('fields', $decoded, 'data-config must have a top-level fields array');
        $this->assertIsArray($decoded['fields']);
        // Fields include the _filePath text field and the content sections wrapper.
        $this->assertGreaterThanOrEqual(2, count($decoded['fields']), 'Expected at least the _filePath and content fields');

        // Find the sections wrapper field by handle.
        $sectionsField = null;
        foreach ($decoded['fields'] as $f) {
            if (($f['handle'] ?? null) === 'content') {
                $sectionsField = $f;
                break;
            }
        }
        $this->assertNotNull($sectionsField, 'Expected a field with handle=content in the fields array');
        $this->assertSame('sections', $sectionsField['type'], 'The wrapper field must have type=sections');
        $this->assertArrayHasKey('sections', $sectionsField, 'The wrapper field must have a sections key');

        $this->assertSame('fieldTypes', $sectionsField['sections'], 'The content sections field must use the "fieldTypes" string reference');

        unset($_GET['type'], $_GET['action']);
    }

    /**
     * The `data-field-types` script tag must be emitted as a keyed object
     * `{"fieldTypes": [...]}` containing at least the `text` entry.
     */
    public function test_render_edit_page_section_data_config_contains_text_field_type(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // data-field-types must be present and contain a keyed object
        $matched = preg_match(
            '/<script type="application\/json" data-field-types>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected a data-field-types script tag in the output');

        $fieldTypes = json_decode(html_entity_decode($matches[1]), true);
        $this->assertIsArray($fieldTypes, 'data-field-types must decode to an array');
        $this->assertArrayHasKey('fieldTypes', $fieldTypes, 'data-field-types must have a "fieldTypes" key');
        $this->assertIsArray($fieldTypes['fieldTypes'], '"fieldTypes" value must be an array');
        $this->assertGreaterThan(0, count($fieldTypes['fieldTypes']), 'Expected at least one field-type in the catalog');

        $handles = array_column($fieldTypes['fieldTypes'], 'handle');
        $this->assertContains('text', $handles, 'Expected the text field-type to appear in the fieldTypes catalog');

        unset($_GET['type'], $_GET['action']);
    }

    // -------------------------------------------------------------------------
    // Named section references — data-field-types keyed object emission
    // -------------------------------------------------------------------------

    /**
     * The edit page must emit a `data-field-types` script tag containing a keyed
     * object with `"fieldTypes"` (all field-types, used for picker and resolution)
     * and `"sections"` (theme sections). The React app resolves the `"fieldTypes"`
     * string reference in the root Fields control at consumption time.
     *
     * This replaces the old `injectChildrenSections()` approach which caused
     * infinite recursion when field-type configs referenced each other.
     */
    public function test_render_edit_page_emits_data_field_types_as_keyed_object(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // Must contain a data-field-types script tag
        $this->assertStringContainsString('data-field-types', $output, 'Edit page must emit a data-field-types script tag');

        $matched = preg_match(
            '/<script type="application\/json" data-field-types>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected exactly one data-field-types script tag');

        $fieldTypes = json_decode(html_entity_decode($matches[1]), true);
        $this->assertIsArray($fieldTypes, 'data-field-types must decode to an array');

        $this->assertArrayHasKey('fieldTypes', $fieldTypes, 'data-field-types must have a top-level "fieldTypes" key');
        $this->assertIsArray($fieldTypes['fieldTypes'], '"fieldTypes" value must be an array');
        $this->assertGreaterThan(0, count($fieldTypes['fieldTypes']), 'Expected at least one field-type in the catalog');
        $this->assertArrayNotHasKey('pickerFieldTypes', $fieldTypes, '"pickerFieldTypes" must no longer be emitted — child-section and tab are defined inline inside children.yaml / tabs.yaml');
        // child-section must NOT appear in fieldTypes — it is now defined inline
        // inside children.yaml's childrenSections.sections, not as a standalone
        // field-type YAML.
        $allHandles = array_column($fieldTypes['fieldTypes'], 'handle');
        $this->assertNotContains('child-section', $allHandles, 'child-section must no longer appear in fieldTypes — it is now inline inside children.yaml');
        // tab must NOT appear in fieldTypes either — same rationale as child-section.
        $this->assertNotContains('tab', $allHandles, 'tab must no longer appear in fieldTypes — it is now inline inside tabs.yaml');

        unset($_GET['type'], $_GET['action']);
    }

    /**
     * The `tabs` field-type config must declare its nested `fields` children
     * control with an inline `sections` array containing a single tab section
     * config (handle "tab"). Tabs only accept tab entries; the tab schema
     * lives inline inside tabs.yaml rather than as a standalone field-type YAML.
     */
    public function test_render_edit_page_tabs_children_field_uses_inline_tab_section(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'section';
        $_GET['action'] = 'create';

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $matched = preg_match(
            '/<script type="application\/json" data-field-types>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected a data-field-types script tag');

        $fieldTypes = json_decode(html_entity_decode($matches[1]), true);
        $catalog = $fieldTypes['fieldTypes'] ?? [];

        // Find the tabs field-type config
        $tabsConfig = null;
        foreach ($catalog as $entry) {
            if (($entry['handle'] ?? '') === 'tabs') {
                $tabsConfig = $entry;
                break;
            }
        }

        $this->assertNotNull($tabsConfig, 'Expected to find the tabs field-type in the catalog');

        // Find the `fields` children field inside tabs
        $fieldsChild = null;
        foreach ($tabsConfig['fields'] as $field) {
            if (($field['handle'] ?? '') === 'fields') {
                $fieldsChild = $field;
                break;
            }
        }

        $this->assertNotNull($fieldsChild, 'Expected tabs field-type to have a `fields` child field');
        $this->assertSame('children', $fieldsChild['type'], 'The tabs `fields` field must have type=children');
        $this->assertIsArray($fieldsChild['sections'], 'tabs.fields.sections must be an inline array with the tab section config');
        $this->assertCount(1, $fieldsChild['sections'], 'tabs.fields.sections must contain exactly one inline tab section config');
        $this->assertSame('tab', $fieldsChild['sections'][0]['handle'] ?? null, 'The inline section config must have handle="tab"');

        unset($_GET['type'], $_GET['action']);
    }

    // -------------------------------------------------------------------------
    // Nav active state — parent_file / submenu_file filters
    // -------------------------------------------------------------------------

    /**
     * filterParentFile() must return 'sekeditor-config' when the current screen is
     * the hidden edit page (admin_page_sekeditor-config-edit), regardless of type.
     */
    public function test_filter_parent_file_returns_sekeditor_config_on_edit_page_for_section(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        set_current_screen('admin_page_sekeditor-config-edit');
        $_GET['type'] = 'section';

        $result = $this->adminPages->filterParentFile('some-other-parent');

        $this->assertSame('sekeditor-config', $result, 'filterParentFile must return sekeditor-config when on section edit page');

        unset($_GET['type']);
    }

    /**
     * filterParentFile() must return 'sekeditor-config' for content-type edit pages too,
     * since both submenu items belong to the same top-level menu.
     */
    public function test_filter_parent_file_returns_sekeditor_config_on_edit_page_for_content_type(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        set_current_screen('admin_page_sekeditor-config-edit');
        $_GET['type'] = 'content-type';

        $result = $this->adminPages->filterParentFile('some-other-parent');

        $this->assertSame('sekeditor-config', $result, 'filterParentFile must return sekeditor-config when on content-type edit page');

        unset($_GET['type']);
    }

    /**
     * filterParentFile() must return the original value unchanged when NOT on
     * the edit page (any other screen must be unaffected).
     */
    public function test_filter_parent_file_returns_original_value_on_other_screens(): void
    {
        set_current_screen('dashboard');

        $result = $this->adminPages->filterParentFile('index.php');

        $this->assertSame('index.php', $result, 'filterParentFile must return original value on non-edit-page screens');
    }

    /**
     * filterSubmenuFile() must return 'sekeditor-config' when editing a section
     * so the Sections submenu item is highlighted.
     */
    public function test_filter_submenu_file_returns_sekeditor_config_for_section_edit(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        set_current_screen('admin_page_sekeditor-config-edit');
        $_GET['type'] = 'section';

        $result = $this->adminPages->filterSubmenuFile(null);

        $this->assertSame('sekeditor-config', $result, 'filterSubmenuFile must return sekeditor-config for section edit page');

        unset($_GET['type']);
    }

    /**
     * filterSubmenuFile() must return 'sekeditor-config-content-types' when editing
     * a content type so the Content Types submenu item is highlighted.
     */
    public function test_filter_submenu_file_returns_content_types_for_content_type_edit(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        set_current_screen('admin_page_sekeditor-config-edit');
        $_GET['type'] = 'content-type';

        $result = $this->adminPages->filterSubmenuFile(null);

        $this->assertSame('sekeditor-config-content-types', $result, 'filterSubmenuFile must return sekeditor-config-content-types for content-type edit page');

        unset($_GET['type']);
    }

    /**
     * filterSubmenuFile() defaults to the Sections submenu when no type parameter
     * is present (treats missing type as 'section').
     */
    public function test_filter_submenu_file_defaults_to_sections_when_no_type_param(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        set_current_screen('admin_page_sekeditor-config-edit');
        unset($_GET['type']);

        $result = $this->adminPages->filterSubmenuFile('original-value');

        $this->assertSame('sekeditor-config', $result, 'filterSubmenuFile must default to sekeditor-config when type param is absent');
    }

    /**
     * filterSubmenuFile() must return the original value unchanged when NOT on
     * the edit page (any other screen must be unaffected).
     */
    public function test_filter_submenu_file_returns_original_value_on_other_screens(): void
    {
        set_current_screen('dashboard');

        $result = $this->adminPages->filterSubmenuFile('sekeditor-config');

        $this->assertSame('sekeditor-config', $result, 'filterSubmenuFile must return original value on non-edit-page screens');
    }

    /**
     * registerMenu() must hook both filterParentFile and filterSubmenuFile into
     * the 'parent_file' and 'submenu_file' WordPress filter hooks respectively.
     */
    public function test_register_menu_hooks_nav_active_state_filters(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->adminPages->registerMenu();

        $this->assertNotFalse(
            has_filter('parent_file', [$this->adminPages, 'filterParentFile']),
            'Expected parent_file filter to be registered'
        );
        $this->assertNotFalse(
            has_filter('submenu_file', [$this->adminPages, 'filterSubmenuFile']),
            'Expected submenu_file filter to be registered'
        );
    }

    // -------------------------------------------------------------------------
    // Duplicate action
    // -------------------------------------------------------------------------

    public function test_handle_duplicate_action_calls_duplicate_file_and_redirects(): void
    {
        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $nonce = wp_create_nonce('sekeditor_config_action');
        $_GET['action'] = 'duplicate';
        $_GET['file'] = urlencode('hero.yaml');
        $_GET['_wpnonce'] = $nonce;

        $this->configFileManager
            ->expects($this->once())
            ->method('duplicateFile')
            ->with('hero.yaml', 'hero-copy', 'sections')
            ->willReturn('hero-copy.yaml');

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(true);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        $redirectUrl = null;
        add_filter('wp_redirect', function ($location) use (&$redirectUrl) {
            $redirectUrl = $location;
            return false;
        });

        ob_start();
        $this->adminPages->renderSectionsPage();
        ob_get_clean();

        $this->assertNotNull($redirectUrl, 'Expected redirect after duplicate action');
        $this->assertTrue($this->adminPages->terminated, 'Expected terminate() to be called after redirect');
    }

    // -------------------------------------------------------------------------
    // handleCreateConfig() — .sek.yml creation form handler
    // -------------------------------------------------------------------------

    /**
     * Successful submission with valid paths writes .sek.yml with correct YAML
     * content, creates the directories, and redirects to the success notice URL.
     */
    public function test_handle_create_config_success_path_writes_yaml_and_redirects(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        // Use a temporary theme directory so we can assert real file writes.
        $themeDir = sys_get_temp_dir() . '/sek-theme-' . uniqid();
        mkdir($themeDir, 0755, true);

        // Override get_template_directory() via filter.
        add_filter('template_directory', function () use ($themeDir) {
            return $themeDir;
        });

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']  = 'resources/views/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            // .sek.yml must exist and contain the expected YAML
            $configFile = $themeDir . '/.sek.yml';
            $this->assertFileExists($configFile, '.sek.yml must be written to the theme root');

            $parsed = \Symfony\Component\Yaml\Yaml::parseFile($configFile);
            $this->assertIsArray($parsed);
            $this->assertSame('resources/views/blocks', $parsed['sections']);
            $this->assertSame('config/post-types', $parsed['postTypes']);

            // Directories must be created
            $this->assertDirectoryExists($themeDir . '/resources/views/blocks');
            $this->assertDirectoryExists($themeDir . '/config/post-types');

            // Must redirect to success URL
            $this->assertNotNull($redirectUrl, 'Expected a redirect to occur');
            $this->assertStringContainsString('notice=config_created', $redirectUrl);
            $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);

            // terminate() must have been called
            $this->assertTrue($this->adminPages->terminated, 'Expected terminate() to be called after redirect');
        } finally {
            remove_all_filters('template_directory');
            $this->removeDir($themeDir);
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * Missing nonce → wp_die() called.
     */
    public function test_handle_create_config_rejects_missing_nonce(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        // No nonce in $_POST

        $this->expectException(\WPDieException::class);
        // Folded capability/security message-family coverage (A5, srf-4-1):
        // proves the actual securityCheckFailed text reaches wp_die(), not just that it fires.
        $this->expectExceptionMessage(esc_html(Strings::get('securityCheckFailed')));

        $this->adminPages->handleCreateConfig();
    }

    /**
     * Invalid nonce → wp_die() called.
     */
    public function test_handle_create_config_rejects_invalid_nonce(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $_POST['sekeditor_create_config_nonce_field'] = 'invalid_nonce_value';

        try {
            $this->expectException(\WPDieException::class);
            $this->adminPages->handleCreateConfig();
        } finally {
            unset($_POST['sekeditor_create_config_nonce_field']);
        }
    }

    /**
     * User without manage_options → wp_die() called.
     */
    public function test_handle_create_config_rejects_unprivileged_user(): void
    {
        $subscriberUserId = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($subscriberUserId);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');

        try {
            $this->expectException(\WPDieException::class);
            // Folded capability/security message-family coverage (A5, srf-4-1):
            // proves the actual permissionDenied text reaches wp_die(), not just that it fires.
            $this->expectExceptionMessage(esc_html(Strings::get('permissionDenied')));
            $this->adminPages->handleCreateConfig();
        } finally {
            unset($_POST['sekeditor_create_config_nonce_field']);
        }
    }

    /**
     * Absolute sections path → redirect with error notice.
     */
    public function test_handle_create_config_rejects_absolute_sections_path(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = '/etc/passwd';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect on absolute path');
            $this->assertStringContainsString('notice=error', $redirectUrl);
        } finally {
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * Path containing ".." segments → redirect with error notice.
     */
    public function test_handle_create_config_rejects_path_with_dot_dot_segments(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = '../../../etc';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect on ".." path');
            $this->assertStringContainsString('notice=error', $redirectUrl);
        } finally {
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * Empty sections path → redirect with error notice.
     */
    public function test_handle_create_config_rejects_empty_sections_path(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = '';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect on empty path');
            $this->assertStringContainsString('notice=error', $redirectUrl);
        } finally {
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * When file_put_contents() fails (unwritable directory), redirect with an error notice.
     *
     * We simulate this by pointing get_template_directory() at a read-only path.
     */
    public function test_handle_create_config_redirects_with_error_on_file_write_failure(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        // Point get_template_directory() at an unwritable path
        $unwritableDir = sys_get_temp_dir() . '/sek-readonly-' . uniqid();
        mkdir($unwritableDir, 0555, true); // read + execute only, no write

        add_filter('template_directory', function () use ($unwritableDir) {
            return $unwritableDir;
        });

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = 'resources/views/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect on write failure');
            $this->assertStringContainsString('notice=error', $redirectUrl);
        } finally {
            remove_all_filters('template_directory');
            chmod($unwritableDir, 0755);
            rmdir($unwritableDir);
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * renderEmptyState() must render a form with the expected structure:
     * sekeditor_create_config nonce, hidden action field, directory inputs, submit button.
     */
    public function test_render_empty_state_outputs_creation_form(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(false);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        // Form must post to admin-post.php
        $this->assertStringContainsString('admin-post.php', $output, 'Form action must point to admin-post.php');
        // Hidden action value
        $this->assertStringContainsString('sekeditor_create_config', $output, 'Form must include sekeditor_create_config action');
        // Nonce field
        $this->assertStringContainsString('sekeditor_create_config_nonce_field', $output, 'Form must include the create-config nonce field');
        // Directory inputs with default values
        $this->assertStringContainsString('name="sekeditor_sections_dir"', $output, 'Form must include sekeditor_sections_dir input');
        $this->assertStringContainsString('name="sekeditor_post_types_dir"', $output, 'Form must include sekeditor_post_types_dir input');
        $this->assertStringContainsString('resources/views/blocks', $output, 'Sections dir input must have default value');
        $this->assertStringContainsString('config/post-types', $output, 'Post-types dir input must have default value');
        // Submit button
        $this->assertStringContainsString('button-primary', $output, 'Form must include a primary submit button');
        $this->assertStringContainsString('Create Configuration', $output, 'Submit button must say Create Configuration');
    }

    /**
     * renderEmptyState() (ipd-2-2) must append a "Learn more" link into the
     * .sek.yml docs page, built through the sekeditor_docs_url()/DocsLinks
     * substrate (ipd-1-1) — never a hardcoded URL.
     */
    public function test_render_empty_state_includes_sek_yml_docs_link(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $this->configFileManager
            ->method('isConfigured')
            ->willReturn(false);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $expectedUrl = sekeditor_docs_url(DocsLinks::get('sekYml'));

        $this->assertStringContainsString(
            '<a href="' . esc_url($expectedUrl) . '"',
            $output,
            'Expected the empty-state description to link to the .sek.yml docs page'
        );
        $this->assertStringContainsString('target="_blank" rel="noopener"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('learnMoreConfigSetupLabel')), $output);
    }

    /**
     * Both ipd-2-2 "Learn more" link-label strings must use the free
     * plugin's 'section-editor-kit' text domain.
     */
    public function test_learn_more_link_labels_use_section_editor_kit_domain(): void
    {
        $capturedDomains = [];
        $spy = function ($translation, $text, $domain) use (&$capturedDomains) {
            $capturedDomains[] = $domain;
            return $translation;
        };
        add_filter('gettext', $spy, 10, 3);

        Strings::get('learnMoreConfigSetupLabel');
        Strings::get('learnMoreMapFieldLabel');

        remove_filter('gettext', $spy, 10);

        $this->assertNotEmpty($capturedDomains, 'Expected the gettext filter to fire at least once');
        foreach ($capturedDomains as $domain) {
            $this->assertSame('section-editor-kit', $domain);
        }
    }

    /**
     * Tilde-prefixed path (~/something) → redirect with error notice.
     */
    public function test_handle_create_config_rejects_tilde_prefixed_path(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = '~/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect on tilde-prefixed path');
            $this->assertStringContainsString('notice=error', $redirectUrl);
        } finally {
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * When .sek.yml already exists → redirect with error notice (overwrite protection).
     */
    public function test_handle_create_config_rejects_overwrite_of_existing_config(): void
    {
        $adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminUserId);

        // Create a temporary theme directory with an existing .sek.yml
        $themeDir = sys_get_temp_dir() . '/sek-theme-' . uniqid();
        mkdir($themeDir, 0755, true);
        file_put_contents($themeDir . '/.sek.yml', "sections: existing\n");

        add_filter('template_directory', function () use ($themeDir) {
            return $themeDir;
        });

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = 'resources/views/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertNotNull($redirectUrl, 'Expected a redirect when .sek.yml already exists');
            $this->assertStringContainsString('notice=error', $redirectUrl);

            // Original file must not have been overwritten
            $content = file_get_contents($themeDir . '/.sek.yml');
            $this->assertStringContainsString('existing', $content, 'Original .sek.yml must not be overwritten');
        } finally {
            remove_all_filters('template_directory');
            $this->removeDir($themeDir);
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    // -------------------------------------------------------------------------
    // File-mod permission on the manual setup form (pds-5-2)
    //
    // The create-config form and its handler consult wp_is_file_mod_allowed()
    // with AdminPages::CREATE_CONFIG_FILE_MOD_CONTEXT, as StarterInstaller does
    // with its own context. A `file_mod_allowed` filter stands in for
    // DISALLOW_FILE_MODS (a constant cannot be undefined inside one process).
    // -------------------------------------------------------------------------

    /**
     * File changes disallowed: a valid, authorised POST is refused with an
     * error notice before anything is written into the theme.
     */
    public function test_handle_create_config_refuses_and_writes_nothing_when_file_mods_are_disallowed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $themeDir = sys_get_temp_dir() . '/sek-theme-' . uniqid();
        mkdir($themeDir, 0755, true);
        add_filter('template_directory', function () use ($themeDir) {
            return $themeDir;
        });

        $contexts = [];
        $disallow = function ($allowed, $context) use (&$contexts) {
            $contexts[] = $context;
            return false;
        };
        add_filter('file_mod_allowed', $disallow, 10, 2);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = 'resources/views/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertContains(AdminPages::CREATE_CONFIG_FILE_MOD_CONTEXT, $contexts);
            $this->assertNotNull($redirectUrl, 'Expected a redirect when file changes are disallowed');
            $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);
            $this->assertStringContainsString('notice=error', $redirectUrl);
            $this->assertStringContainsString(
                'message=' . urlencode(Strings::get('createConfigFileModsDisallowed')),
                $redirectUrl
            );
            $this->assertTrue($this->adminPages->terminated, 'Expected terminate() to be called after redirect');

            $this->assertFileDoesNotExist($themeDir . '/.sek.yml', 'Nothing may be written while file changes are disallowed');
            $this->assertDirectoryDoesNotExist($themeDir . '/resources');
            $this->assertDirectoryDoesNotExist($themeDir . '/config');
        } finally {
            remove_filter('file_mod_allowed', $disallow, 10);
            remove_all_filters('template_directory');
            $this->removeDir($themeDir);
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * File changes allowed: the handler asks with its own context and writes
     * .sek.yml as before.
     */
    public function test_handle_create_config_writes_when_file_mods_are_allowed_for_its_context(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $themeDir = sys_get_temp_dir() . '/sek-theme-' . uniqid();
        mkdir($themeDir, 0755, true);
        add_filter('template_directory', function () use ($themeDir) {
            return $themeDir;
        });

        // Allow only this handler's context, so the write proves the context is the one passed.
        $allowOnlyCreateConfig = function ($allowed, $context) {
            return $context === AdminPages::CREATE_CONFIG_FILE_MOD_CONTEXT;
        };
        add_filter('file_mod_allowed', $allowOnlyCreateConfig, 10, 2);

        $_POST['sekeditor_create_config_nonce_field'] = wp_create_nonce('sekeditor_create_config_nonce');
        $_POST['sekeditor_sections_dir']   = 'resources/views/blocks';
        $_POST['sekeditor_post_types_dir'] = 'config/post-types';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        try {
            $this->adminPages->handleCreateConfig();

            $this->assertSame('sekeditor_create_config', AdminPages::CREATE_CONFIG_FILE_MOD_CONTEXT);
            $this->assertFileExists($themeDir . '/.sek.yml');
            $this->assertNotNull($redirectUrl);
            $this->assertStringContainsString('notice=config_created', $redirectUrl);
            $this->assertTrue($this->adminPages->terminated);
        } finally {
            remove_filter('file_mod_allowed', $allowOnlyCreateConfig, 10);
            remove_all_filters('template_directory');
            $this->removeDir($themeDir);
            unset(
                $_POST['sekeditor_create_config_nonce_field'],
                $_POST['sekeditor_sections_dir'],
                $_POST['sekeditor_post_types_dir']
            );
        }
    }

    /**
     * Empty state with file changes disallowed: a blocked notice (with the docs
     * link) replaces the form, so no submit is offered and the "fill in the
     * directories below" description is not shown.
     */
    public function test_empty_state_shows_the_blocked_notice_and_no_form_when_file_mods_are_disallowed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->configFileManager->method('isConfigured')->willReturn(false);
        add_filter('file_mod_allowed', '__return_false');

        try {
            ob_start();
            $this->adminPages->renderSectionsPage();
            $output = (string) ob_get_clean();
        } finally {
            remove_filter('file_mod_allowed', '__return_false');
        }

        $this->assertStringContainsString('sek-create-config-blocked', $output);
        $this->assertStringContainsString(esc_html(Strings::get('createConfigFileModsDisallowed')), $output);
        $this->assertStringContainsString('<a href="' . esc_url(sekeditor_docs_url(DocsLinks::get('sekYml'))) . '"', $output);
        $this->assertStringNotContainsString('value="sekeditor_create_config"', $output);
        $this->assertStringNotContainsString('sekeditor_create_config_nonce_field', $output);
        $this->assertStringNotContainsString(esc_attr(Strings::get('createConfigButton')), $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('configSetupDescription')), $output);
    }

    /**
     * Empty state with file changes allowed: the form renders and the blocked
     * notice does not.
     */
    public function test_empty_state_renders_the_form_and_no_blocked_notice_when_file_mods_are_allowed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->configFileManager->method('isConfigured')->willReturn(false);
        add_filter('file_mod_allowed', '__return_true');

        try {
            ob_start();
            $this->adminPages->renderSectionsPage();
            $output = (string) ob_get_clean();
        } finally {
            remove_filter('file_mod_allowed', '__return_true');
        }

        $this->assertStringContainsString('value="sekeditor_create_config"', $output);
        $this->assertStringContainsString('value="' . esc_attr(Strings::get('createConfigButton')) . '"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('configSetupDescription')), $output);
        $this->assertStringNotContainsString('sek-create-config-blocked', $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('createConfigFileModsDisallowed')), $output);
    }

    // -------------------------------------------------------------------------
    // data-cms script emission (pa-8.5-8)
    // -------------------------------------------------------------------------

    /**
     * renderEditorPage('content-type', 'page.yaml', false) must emit a
     * <script type="application/json" data-cms> element.
     */
    public function test_render_editor_page_content_type_emits_data_cms_script(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'content-type';
        $_GET['path'] = 'page.yaml';

        $this->configFileManager
            ->method('readFile')
            ->willReturn(['preview' => true, 'previewDebounce' => 500, 'fields' => []]);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString(
            '<script type="application/json" data-cms>',
            $output,
            'renderEditorPage must emit a data-cms script for content-type branch'
        );

        unset($_GET['type'], $_GET['path']);
    }

    /**
     * renderEditorPage('section', 'hero.yaml', false) must emit a
     * <script type="application/json" data-cms> element.
     */
    public function test_render_editor_page_section_emits_data_cms_script(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString(
            '<script type="application/json" data-cms>',
            $output,
            'renderEditorPage must emit a data-cms script for section branch'
        );

        unset($_GET['type'], $_GET['path']);
    }

    /**
     * renderEditorPage('content-type', '', true) (create mode) must also emit
     * the data-cms script — the React app mounts in create mode too.
     */
    public function test_render_editor_page_create_mode_emits_data_cms_script(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type']   = 'content-type';
        $_GET['action'] = 'create';

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $this->assertStringContainsString(
            '<script type="application/json" data-cms>',
            $output,
            'renderEditorPage must emit a data-cms script in create mode'
        );

        unset($_GET['type'], $_GET['action']);
    }

    /**
     * The body of the data-cms script must be valid JSON with the expected
     * top-level keys: postId, restUrl, nonce, capabilities, extensions,
     * googleMapsKey, googleMapsMapId.
     */
    public function test_render_editor_page_data_cms_json_has_expected_keys(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        // Extract the JSON body from the data-cms script tag.
        $matched = preg_match(
            '/<script type="application\/json" data-cms>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected exactly one data-cms script element in output');

        $decoded = json_decode($matches[1], true);
        $this->assertNotNull($decoded, 'data-cms script body must be valid JSON');

        $expectedKeys = ['postId', 'restUrl', 'adminUrl', 'nonce', 'capabilities', 'extensions', 'googleMapsKey', 'googleMapsMapId'];
        foreach ($expectedKeys as $key) {
            $this->assertArrayHasKey($key, $decoded, "data-cms JSON must contain key '{$key}'");
        }

        // capabilities must itself be an array with the four expected keys
        $this->assertIsArray($decoded['capabilities'], 'capabilities must be an array');
        foreach (['upload_files', 'edit_theme_options', 'list_users', 'edit_posts'] as $cap) {
            $this->assertArrayHasKey($cap, $decoded['capabilities'], "capabilities must contain '{$cap}'");
        }

        // restUrl and adminUrl must be strings (runtime-dependent values, assert type only)
        $this->assertIsString($decoded['restUrl'], 'restUrl must be a string');
        $this->assertIsString($decoded['adminUrl'], 'adminUrl must be a string');

        // No callback answered the filter: extensions serialises as an empty object, not [].
        $this->assertStringContainsString('"extensions":{}', $matches[1], 'extensions must serialise as {}');

        // The Pro-aware keys are gone.
        foreach (['isPremiumActive', 'globalSectionsEnabled', 'featureFlagsUrl'] as $removed) {
            $this->assertArrayNotHasKey($removed, $decoded, "data-cms JSON must not contain '{$removed}'");
        }

        // googleMapsKey and googleMapsMapId are always present strings (empty when the option is unset)
        $this->assertIsString($decoded['googleMapsKey'], 'googleMapsKey must be a string');
        $this->assertIsString($decoded['googleMapsMapId'], 'googleMapsMapId must be a string');

        unset($_GET['type'], $_GET['path']);
    }

    /**
     * A sekeditor/editor_extensions callback's value reaches the config editor's
     * data-cms as `extensions`, and the filter context names the config-editor
     * screen (postId stays 0 and carries no extension meaning).
     */
    public function test_render_editor_page_data_cms_delivers_filter_callback_extensions(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);
        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        $seen = [];
        $callback = static function ($extensions, $context) use (&$seen) {
            $seen = $context;
            return $extensions + ['demo' => ['on' => true]];
        };
        add_filter('sekeditor/editor_extensions', $callback, 10, 2);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        remove_filter('sekeditor/editor_extensions', $callback, 10);
        unset($_GET['type'], $_GET['path']);

        $this->assertSame(1, preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/s', $output, $matches));
        $decoded = json_decode($matches[1], true);

        $this->assertSame(['screen' => 'config-editor', 'post_id' => 0], $seen);
        $this->assertSame(['demo' => ['on' => true]], $decoded['extensions']);
        $this->assertSame(0, $decoded['postId']);
    }

    /**
     * When the sekeditor_google_maps option is set, renderEditPage's data-cms
     * emitter must surface both values verbatim (googleMapsKey / googleMapsMapId).
     */
    public function test_render_editor_page_data_cms_google_maps_keys_from_option(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        update_option('sekeditor_google_maps', ['api_key' => 'AIza-test', 'map_id' => 'MAP-test']);

        $_GET['type'] = 'section';
        $_GET['path'] = 'hero.yaml';

        $this->configFileManager
            ->method('readFile')
            ->with('hero.yaml', 'sections')
            ->willReturn(['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]);

        $this->configFileManager
            ->method('listSections')
            ->willReturn([]);

        ob_start();
        $this->adminPages->renderEditPage();
        $output = ob_get_clean();

        $matched = preg_match(
            '/<script type="application\/json" data-cms>(.*?)<\/script>/s',
            $output,
            $matches
        );
        $this->assertSame(1, $matched, 'Expected exactly one data-cms script element in output');

        $decoded = json_decode($matches[1], true);
        $this->assertNotNull($decoded, 'data-cms script body must be valid JSON');

        $this->assertSame('AIza-test', $decoded['googleMapsKey']);
        $this->assertSame('MAP-test', $decoded['googleMapsMapId']);

        delete_option('sekeditor_google_maps');
        unset($_GET['type'], $_GET['path']);
    }

    /**
     * The emitted postId must be the integer 0 regardless of $type and $path,
     * matching the synthetic-context sentinel used by the premium global-section
     * editor (pa-8-1). pa-8.5-6's UI guard applies to both contexts.
     */
    public function test_render_editor_page_data_cms_post_id_is_zero(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $cases = [
            ['type' => 'content-type', 'path' => 'page.yaml', 'readReturn' => ['preview' => true, 'fields' => []]],
            ['type' => 'section',      'path' => 'hero.yaml',  'readReturn' => ['handle' => 'hero', 'fields' => []]],
        ];

        foreach ($cases as $case) {
            $cfm = $this->createMock(\SEKEditor\ConfigFileManager::class);
            $cfm->method('readFile')->willReturn($case['readReturn']);
            $cfm->method('listSections')->willReturn([]);

            $adminPages = new TestableAdminPages($cfm);

            $_GET['type'] = $case['type'];
            $_GET['path'] = $case['path'];

            ob_start();
            // Access renderEditorPage via the public renderEditPage() wrapper
            $adminPages->renderEditPage();
            $output = ob_get_clean();

            $matched = preg_match(
                '/<script type="application\/json" data-cms>(.*?)<\/script>/s',
                $output,
                $matches
            );
            $this->assertSame(1, $matched, "Expected data-cms script for type={$case['type']}");

            $decoded = json_decode($matches[1], true);
            $this->assertNotNull($decoded, 'data-cms body must be valid JSON');
            $this->assertSame(0, $decoded['postId'], "postId must be integer 0 for type={$case['type']}");

            unset($_GET['type'], $_GET['path']);
        }
    }

    // -------------------------------------------------------------------------
    // Demo content panel (skt-7-2)
    // -------------------------------------------------------------------------

    public function test_sections_page_omits_demo_panel_when_no_demo_importer_injected(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $this->configFileManager->method('isConfigured')->willReturn(true);
        $this->configFileManager->method('listSections')->willReturn([]);

        ob_start();
        $this->adminPages->renderSectionsPage(); // constructed without a DemoImporter in setUp()
        $output = ob_get_clean();

        $this->assertStringNotContainsString('sek-demo-content-panel', $output);
    }

    public function test_sections_page_shows_import_button_when_not_imported(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $configFileManager = $this->createMock(ConfigFileManager::class);
        $configFileManager->method('isConfigured')->willReturn(true);
        $configFileManager->method('listSections')->willReturn([]);

        $demoImporter = $this->createMock(DemoImporter::class);
        $demoImporter->method('isImported')->willReturn(false);

        $adminPages = new TestableAdminPages($configFileManager, null, null, $demoImporter);

        ob_start();
        $adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-demo-content-panel', $output);
        $this->assertStringContainsString('action" value="sekeditor_import_demo"', $output);
        $this->assertStringContainsString('sekeditor_import_demo_nonce', $output);
        // Not-yet-imported state: no remove button offered.
        $this->assertStringNotContainsString('action" value="sekeditor_remove_demo"', $output);
    }

    public function test_sections_page_shows_reimport_and_remove_buttons_when_already_imported(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $configFileManager = $this->createMock(ConfigFileManager::class);
        $configFileManager->method('isConfigured')->willReturn(true);
        $configFileManager->method('listSections')->willReturn([]);

        $demoImporter = $this->createMock(DemoImporter::class);
        $demoImporter->method('isImported')->willReturn(true);

        $adminPages = new TestableAdminPages($configFileManager, null, null, $demoImporter);

        ob_start();
        $adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $this->assertStringContainsString('action" value="sekeditor_import_demo"', $output);
        $this->assertStringContainsString('action" value="sekeditor_remove_demo"', $output);
        $this->assertStringContainsString('sekeditor_remove_demo_nonce', $output);
    }

    // -------------------------------------------------------------------------
    // Help & Resources hub (ipd-5-1)
    // -------------------------------------------------------------------------

    public function test_render_help_resources_page_dies_without_manage_options_capability(): void
    {
        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $died = false;
        add_filter('wp_die_handler', function () use (&$died) {
            return function () use (&$died) {
                $died = true;
            };
        });

        ob_start();
        $this->adminPages->renderHelpResourcesPage();
        ob_get_clean();

        $this->assertTrue($died, 'Expected wp_die() to be called for user without manage_options capability');
    }

    public function test_render_help_resources_page_outputs_grouped_doc_links_and_editor_tips(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        ob_start();
        $this->adminPages->renderHelpResourcesPage();
        $output = ob_get_clean();

        $this->assertStringContainsString(esc_html(Strings::get('helpResourcesLabel')), $output);
        $this->assertStringContainsString(esc_html(Strings::get('helpResourcesIntro')), $output);

        // At least one link-out per named group, asserted on the DocsLinks-path
        // portion of the built URL (not the raw domain literal) so the test
        // survives a SEKEDITOR_DOCS_BASE_URL change.
        $this->assertStringContainsString(DocsLinks::get('sekYml'), $output, 'Expected a Defining Sections group link-out to sekYml()');
        $this->assertStringContainsString(DocsLinks::get('fieldTypesCatalogue'), $output, 'Expected a Reference group link-out to fieldTypesCatalogue()');
        $this->assertStringContainsString(DocsLinks::get('editingValues'), $output, 'Expected an Editing group link-out to editingValues()');

        // sekeditor_docs_url()-built href, not a bare path string.
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('sekYml')), $output);

        // The shared editor-tips list surfaced, proving the hub reads through
        // DocsHelpTabs::editorTips() rather than a duplicated inline copy.
        $this->assertStringContainsString(esc_html(Strings::get('docsEditorTipSavingHalfFinished')), $output);
        $this->assertStringContainsString(esc_html(Strings::get('docsEditorTipUndoRedo')), $output);
        $this->assertStringContainsString(sekeditor_docs_url(DocsLinks::get('historyAndClipboard')), $output);
    }

    public function test_help_resources_editor_tips_match_shared_docs_help_tabs_source(): void
    {
        // Confirms the hub and the MetaBox Help tab draw from the identical
        // shared source (DocsHelpTabs::editorTips()) — the load-bearing
        // structural decision that prevents the two surfaces from drifting.
        $tips = DocsHelpTabs::editorTips();

        $this->assertCount(5, $tips);
        foreach ($tips as $pair) {
            $this->assertIsArray($pair);
            $this->assertCount(2, $pair);
            [$tip, $docsPath] = $pair;
            $this->assertIsString($tip);
            $this->assertNotSame('', $tip);
            $this->assertIsString($docsPath);
            $this->assertNotSame('', $docsPath);
        }
    }

    // -------------------------------------------------------------------------
    // First-run demo sections install (pds-2-5)
    //
    // Every StarterInstaller here writes into a throwaway theme dir under
    // get_temp_dir() (removed in tearDown()); the bundled starter/ tree is only
    // read as the install source (lesson fixture-isolation-for-round-trip-tests).
    // -------------------------------------------------------------------------

    private const BARE_PAGE_PHP = "<?php\nget_header();\n\nwhile (have_posts()) :\n    the_post();\n    the_content();\nendwhile;\n\nget_footer();\n";

    private function makeStarterTheme(?string $pagePhp = null): string
    {
        $dir = get_temp_dir() . 'sek-adminpages-starter-' . str_replace('.', '-', uniqid('', true));
        mkdir($dir, 0777, true);
        file_put_contents($dir . '/style.css', "/*\nTheme Name: Throwaway\n*/\n");
        if ($pagePhp !== null) {
            file_put_contents($dir . '/page.php', $pagePhp);
        }
        $this->starterThemeDirs[] = $dir;
        return $dir;
    }

    private function removeStarterThemeDir(string $dir): void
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

    private function starterInstallerFor(string $themeDir): StarterInstaller
    {
        return new StarterInstaller($themeDir, SEKEDITOR_PLUGIN_DIR . 'starter');
    }

    private function starterAdminPages(
        StarterInstaller $installer,
        bool $configured = false,
        int $starterPageId = 0,
        bool $showcaseImported = false
    ): TestableAdminPages {
        $configFileManager = $this->createMock(ConfigFileManager::class);
        $configFileManager->method('isConfigured')->willReturn($configured);
        $configFileManager->method('listSections')->willReturn([]);

        $demoImporter = $this->createMock(DemoImporter::class);
        $demoImporter->method('pageId')->willReturn($starterPageId);
        $demoImporter->method('isImported')->willReturn($showcaseImported);

        return new TestableAdminPages($configFileManager, null, null, $demoImporter, $installer);
    }

    private function renderStarterScreen(TestableAdminPages $adminPages, string $mode = 'install'): string
    {
        $_GET['mode'] = $mode;
        ob_start();
        $adminPages->renderStarterInstallPage();
        return (string) ob_get_clean();
    }

    private function renderSections(TestableAdminPages $adminPages): string
    {
        ob_start();
        $adminPages->renderSectionsPage();
        return (string) ob_get_clean();
    }

    private function starterRemoveUrl(): string
    {
        return esc_url(add_query_arg('mode', 'remove', admin_url('admin.php?page=sekeditor-starter-install')));
    }

    /**
     * Leave the kept-files state: install, edit one written section file, then
     * uninstall. The edited file is kept, the untouched .sek.yml is deleted (so
     * the theme is unconfigured) and the narrowed manifest still matches.
     */
    private function makeKeptFilesState(string $themeDir): StarterInstaller
    {
        $installer = $this->starterInstallerFor($themeDir);
        $this->assertTrue($installer->install(false)['ok']);
        file_put_contents($themeDir . '/sections/sek-hero.yaml', "\n# edited by the user\n", FILE_APPEND);
        $result = $installer->uninstall();
        $this->assertSame(['sections/sek-hero.yaml'], $result['kept']);
        $this->assertFileDoesNotExist($themeDir . '/.sek.yml');
        $this->assertTrue($installer->isInstalled());
        $this->assertTrue($installer->manifestMatchesTheme());
        return $installer;
    }

    /** Install into $themeDir, then rewrite the recorded theme name so it is distinguishable from the throwaway themes. */
    private function installRecordedAs(string $themeDir, string $themeName): void
    {
        $this->assertTrue($this->starterInstallerFor($themeDir)->install(false)['ok']);
        $manifest = get_option(StarterInstaller::OPTION);
        $manifest['themeName'] = $themeName;
        update_option(StarterInstaller::OPTION, $manifest, false);
    }

    public function test_register_menu_registers_hidden_starter_install_page_with_sekeditor_highlighting(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $adminPages = $this->starterAdminPages($this->starterInstallerFor($this->makeStarterTheme()));

        $deprecations = [];
        set_error_handler(
            static function (int $errno, string $errstr) use (&$deprecations): bool {
                $deprecations[] = $errstr;
                return true;
            },
            E_DEPRECATED
        );
        try {
            $adminPages->registerMenu();
        } finally {
            restore_error_handler();
        }

        $this->assertSame([], $deprecations);
        global $_registered_pages;
        $this->assertSame('admin_page_sekeditor-starter-install', get_plugin_page_hookname('sekeditor-starter-install', 'options.php'));
        $this->assertArrayHasKey('admin_page_sekeditor-starter-install', $_registered_pages);

        set_current_screen('admin_page_sekeditor-starter-install');
        $this->assertSame('sekeditor-config', $adminPages->filterParentFile('options.php'));
        $this->assertSame('sekeditor-config', $adminPages->filterSubmenuFile(null));
    }

    public function test_register_menu_skips_the_starter_install_page_without_an_installer(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        global $_registered_pages;
        unset($_registered_pages['admin_page_sekeditor-starter-install']);

        $this->adminPages->registerMenu();

        $this->assertArrayNotHasKey('admin_page_sekeditor-starter-install', $_registered_pages);
    }

    public function test_empty_state_renders_the_install_demo_sections_card_with_an_installer(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $adminPages = $this->starterAdminPages($this->starterInstallerFor($this->makeStarterTheme()));

        $output = $this->renderSections($adminPages);

        $this->assertStringContainsString('sek-starter-install-card', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterInstallHeading')), $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterInstallCardDescription')), $output);
        $this->assertStringContainsString('href="' . esc_url(admin_url('admin.php?page=sekeditor-starter-install')) . '"', $output);
        // The card sits above the existing create-config form, which still renders.
        $this->assertStringContainsString('value="sekeditor_create_config"', $output);
        $this->assertLessThan(strpos($output, 'value="sekeditor_create_config"'), strpos($output, 'sek-starter-install-card'));
    }

    public function test_empty_state_has_no_install_card_without_an_installer(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->configFileManager->method('isConfigured')->willReturn(false);

        ob_start();
        $this->adminPages->renderSectionsPage();
        $output = ob_get_clean();

        $this->assertStringNotContainsString('sekeditor-starter-install', $output);
        $this->assertStringContainsString('value="sekeditor_create_config"', $output);
    }

    public function test_starter_install_screen_lists_every_planned_item(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        $plan = $installer->plan();
        $this->assertSame([], $plan['blockers']);

        $output = $this->renderStarterScreen($this->starterAdminPages($installer));

        // The intro names the theme the files go into (the target dir's own
        // header), not get_template()/get_stylesheet().
        $this->assertStringContainsString(esc_html(Strings::get('starterInstallIntro', 'Throwaway')), $output);
        preg_match('#<ul class="sek-starter-plan"[^>]*>(.*?)</ul>#s', $output, $list);
        $this->assertNotEmpty($list, 'Expected the itemised plan list');
        $this->assertSame(count($plan['items']), substr_count($list[1], '<li>'));

        $labels = [
            'config' => 'starterItemConfig',
            'section' => 'starterItemSection',
            'post-type' => 'starterItemPostType',
            'page-template' => 'starterItemPageTemplate',
            'demo-content' => 'starterItemDemoContent',
        ];
        foreach ($plan['items'] as $item) {
            $this->assertStringContainsString(esc_html(Strings::get($labels[$item['type']])), $list[1]);
            if (isset($item['path'])) {
                $this->assertStringContainsString('<code>' . esc_html($item['path']) . '</code>', $list[1]);
            }
        }
        $this->assertStringContainsString('<code>.sek.yml</code>', $list[1]);
        $this->assertStringContainsString('<code>sek-starter-template.php</code>', $list[1]);

        $this->assertStringContainsString('value="sekeditor_install_starter"', $output);
        $this->assertStringContainsString('name="sekeditor_install_starter_nonce"', $output);
        $this->assertStringContainsString('value="' . esc_attr(Strings::get('starterConfirmInstallButton')) . '"', $output);
        $this->assertStringContainsString('href="' . esc_url(admin_url('admin.php?page=sekeditor-config')) . '"', $output);
        $this->assertStringNotContainsString('confirm(', $output);
    }

    public function test_starter_install_screen_offers_an_unchecked_page_php_checkbox_only_when_offered(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $offered = $this->starterInstallerFor($this->makeStarterTheme(self::BARE_PAGE_PHP));
        $this->assertTrue($offered->plan()['pagePhpEditOffered']);
        $output = $this->renderStarterScreen($this->starterAdminPages($offered));

        $this->assertSame(1, preg_match('#<input type="checkbox" name="sekeditor_starter_edit_page_php"[^>]*>#', $output, $checkbox));
        $this->assertStringNotContainsString('checked', $checkbox[0]);
        $this->assertStringContainsString(esc_html(Strings::get('starterPagePhpEditDescription')), $output);
        $this->assertStringContainsString('<code>page.php</code>', $output);

        $notOffered = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertFalse($notOffered->plan()['pagePhpEditOffered']);
        $output = $this->renderStarterScreen($this->starterAdminPages($notOffered));

        $this->assertStringNotContainsString('sekeditor_starter_edit_page_php', $output);
        $this->assertStringContainsString('value="sekeditor_install_starter"', $output);
    }

    public function test_starter_install_blockers_suppress_confirm_and_show_the_create_config_form(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $themeDir = $this->makeStarterTheme();
        mkdir($themeDir . '/templates');
        file_put_contents($themeDir . '/templates/index.html', '<!-- wp:post-content /-->');
        file_put_contents($themeDir . '/.sek.yml', "sections: sections\n");

        $output = $this->renderStarterScreen($this->starterAdminPages($this->starterInstallerFor($themeDir)));

        $this->assertStringContainsString('sek-starter-blockers', $output);
        // Nothing will be changed, so neither the intro nor the itemised changes are shown.
        $this->assertStringNotContainsString(esc_html(Strings::get('starterInstallIntro', 'Throwaway')), $output);
        $this->assertStringNotContainsString('sek-starter-plan', $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('starterItemConfig')), $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterBlockerSiteEditorTheme', 'templates/index.html')), $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterBlockerTargetExists', '.sek.yml')), $output);
        $this->assertStringNotContainsString('value="sekeditor_install_starter"', $output);
        $this->assertStringNotContainsString(esc_attr(Strings::get('starterConfirmInstallButton')), $output);
        // Read-only degradation: the existing create-config form and docs link.
        $this->assertStringContainsString('value="sekeditor_create_config"', $output);
        $this->assertStringContainsString('sekeditor_create_config_nonce_field', $output);
        $this->assertStringContainsString('<a href="' . esc_url(sekeditor_docs_url(DocsLinks::get('sekYml'))) . '"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterManualSetupIntro')), $output);
        $this->assertStringNotContainsString('sek-create-config-blocked', $output);
    }

    /**
     * The starter screen with file changes disallowed (pds-5-2): the
     * file-mods blocker is listed, and the manual-setup fallback shows the
     * blocked notice instead of the create-config form and its intro.
     */
    public function test_starter_screen_offers_no_create_config_form_when_file_mods_are_disallowed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        add_filter('file_mod_allowed', '__return_false');

        try {
            $output = $this->renderStarterScreen($this->starterAdminPages($installer));
        } finally {
            remove_filter('file_mod_allowed', '__return_false');
        }

        $this->assertStringContainsString('sek-starter-blockers', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterBlockerFileModsDisallowed')), $output);
        $this->assertStringNotContainsString('value="sekeditor_install_starter"', $output);
        $this->assertStringContainsString('sek-create-config-blocked', $output);
        $this->assertStringContainsString(esc_html(Strings::get('createConfigFileModsDisallowed')), $output);
        $this->assertStringContainsString('<a href="' . esc_url(sekeditor_docs_url(DocsLinks::get('sekYml'))) . '"', $output);
        $this->assertStringNotContainsString('value="sekeditor_create_config"', $output);
        $this->assertStringNotContainsString(esc_attr(Strings::get('createConfigButton')), $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('starterManualSetupIntro')), $output);
    }

    public function test_already_installed_blocker_names_the_recorded_theme_when_it_differs(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->installRecordedAs($this->makeStarterTheme(), 'sek-recorded-theme');
        $other = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertFalse($other->manifestMatchesTheme());

        $output = $this->renderStarterScreen($this->starterAdminPages($other));

        $this->assertStringContainsString(
            esc_html(Strings::get('starterBlockerAlreadyInstalledOtherTheme', 'sek-recorded-theme')),
            $output
        );
        $this->assertStringNotContainsString('value="sekeditor_install_starter"', $output);
        $this->assertStringNotContainsString($this->starterRemoveUrl(), $output);
    }

    public function test_already_installed_message_gives_the_kept_files_guidance_when_only_kept_files_remain(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->makeKeptFilesState($this->makeStarterTheme());

        // pageId(starter) is 0: the importer's record went with the earlier removal.
        $output = $this->renderStarterScreen($this->starterAdminPages($installer, false, 0));

        $this->assertStringContainsString(esc_html(Strings::get('starterBlockerAlreadyInstalledKeptFiles')), $output);
        $this->assertStringContainsString('href="' . $this->starterRemoveUrl() . '"', $output);
        $this->assertStringNotContainsString('value="sekeditor_install_starter"', $output);
    }

    public function test_kept_files_state_on_an_unconfigured_theme_links_the_empty_state_to_remove_mode(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->makeKeptFilesState($this->makeStarterTheme());

        $output = $this->renderSections($this->starterAdminPages($installer, false, 0));

        $this->assertStringContainsString(esc_html(Strings::get('starterKeptFilesCardDescription')), $output);
        $this->assertStringContainsString('href="' . $this->starterRemoveUrl() . '"', $output);
        $this->assertStringNotContainsString('href="' . esc_url(admin_url('admin.php?page=sekeditor-starter-install')) . '"', $output);
    }

    public function test_starter_remove_screen_itemises_the_manifest(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme(self::BARE_PAGE_PHP));
        $this->assertTrue($installer->install(true)['ok']);
        $pageId = self::factory()->post->create(['post_type' => 'page', 'post_title' => 'SEK starter']);

        $output = $this->renderStarterScreen($this->starterAdminPages($installer, true, $pageId), 'remove');

        preg_match('#<ul class="sek-starter-removal"[^>]*>(.*?)</ul>#s', $output, $list);
        $this->assertNotEmpty($list, 'Expected the itemised removal list');
        $manifest = $installer->manifest();
        foreach (array_keys($manifest['files']) as $path) {
            $this->assertStringContainsString(esc_html(Strings::get('starterRemoveItemFile')) . ' <code>' . esc_html($path) . '</code>', $list[1]);
        }
        foreach ($manifest['createdDirs'] as $dir) {
            $this->assertStringContainsString('<code>' . esc_html($dir) . '</code>', $list[1]);
        }
        $this->assertStringContainsString(esc_html(Strings::get('starterRemoveItemPagePhp')), $list[1]);
        $this->assertStringContainsString(esc_html(Strings::get('starterRemoveItemDemoPage', 'SEK starter')), $list[1]);

        $this->assertStringContainsString('value="sekeditor_remove_starter"', $output);
        $this->assertStringContainsString('name="sekeditor_remove_starter_nonce"', $output);
        $this->assertStringContainsString('value="' . esc_attr(Strings::get('starterConfirmRemoveButton')) . '"', $output);
        $this->assertStringNotContainsString('confirm(', $output);
    }

    public function test_starter_remove_screen_shows_no_confirm_on_a_theme_mismatch_and_names_the_recorded_theme(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $this->installRecordedAs($this->makeStarterTheme(), 'sek-recorded-theme');
        $other = $this->starterInstallerFor($this->makeStarterTheme());

        $output = $this->renderStarterScreen($this->starterAdminPages($other, true, 0), 'remove');

        $this->assertStringContainsString(esc_html(Strings::get('starterRemoveOtherTheme', 'sek-recorded-theme')), $output);
        $this->assertStringNotContainsString('value="sekeditor_remove_starter"', $output);
        $this->assertStringNotContainsString('sek-starter-removal', $output);
    }

    public function test_starter_remove_screen_names_the_theme_recorded_at_install(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertTrue($installer->install(false)['ok']);

        $output = $this->renderStarterScreen($this->starterAdminPages($installer, true, 0), 'remove');

        $this->assertStringContainsString(esc_html(Strings::get('starterRemoveIntro', 'Throwaway')), $output);
    }

    public function test_admin_title_names_remove_mode_on_the_starter_screen_only(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $adminPages = $this->starterAdminPages($this->starterInstallerFor($this->makeStarterTheme()));
        $installTitle = Strings::get('starterInstallHeading');
        $full = $installTitle . ' &lsaquo; Site &#8212; WordPress';

        set_current_screen('admin_page_sekeditor-starter-install');
        $_GET['mode'] = 'remove';
        $this->assertSame(
            Strings::get('starterRemoveLinkLabel') . ' &lsaquo; Site &#8212; WordPress',
            $adminPages->filterAdminTitle($full, $installTitle)
        );

        $_GET['mode'] = 'install';
        $this->assertSame($full, $adminPages->filterAdminTitle($full, $installTitle));
        unset($_GET['mode']);
        $this->assertSame($full, $adminPages->filterAdminTitle($full, $installTitle));

        // Another screen with mode=remove in its query is left alone.
        set_current_screen('admin_page_sekeditor-config-edit');
        $_GET['mode'] = 'remove';
        $this->assertSame('Edit &lsaquo; Site', $adminPages->filterAdminTitle('Edit &lsaquo; Site', 'Edit'));
        unset($_GET['mode']);
    }

    public function test_register_menu_hooks_the_admin_title_filter(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $adminPages = $this->starterAdminPages($this->starterInstallerFor($this->makeStarterTheme()));

        $adminPages->registerMenu();

        $this->assertSame(10, has_filter('admin_title', [$adminPages, 'filterAdminTitle']));
        remove_filter('admin_title', [$adminPages, 'filterAdminTitle'], 10);
    }

    public function test_starter_remove_screen_says_so_when_nothing_is_installed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());

        $output = $this->renderStarterScreen($this->starterAdminPages($installer), 'remove');

        $this->assertStringContainsString(esc_html(Strings::get('starterNothingInstalled')), $output);
        $this->assertStringNotContainsString('value="sekeditor_remove_starter"', $output);
    }

    public function test_sections_page_hides_the_showcase_import_while_a_starter_install_exists(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertTrue($installer->install(false)['ok']);

        $output = $this->renderSections($this->starterAdminPages($installer, true, 0, false));

        $this->assertStringContainsString('sek-demo-content-panel', $output);
        $this->assertStringNotContainsString('value="sekeditor_import_demo"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('demoImportUnavailableWhileStarterInstalled')), $output);

        // An already-imported showcase keeps its Remove form.
        $output = $this->renderSections($this->starterAdminPages($installer, true, 0, true));

        $this->assertStringNotContainsString('value="sekeditor_import_demo"', $output);
        $this->assertStringContainsString('value="sekeditor_remove_demo"', $output);
    }

    public function test_sections_page_offers_view_and_remove_links_once_installed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertTrue($installer->install(false)['ok']);
        $pageId = self::factory()->post->create(['post_type' => 'page', 'post_status' => 'publish']);

        $output = $this->renderSections($this->starterAdminPages($installer, true, $pageId));

        $this->assertStringContainsString('sek-starter-installed-panel', $output);
        $this->assertStringContainsString('href="' . esc_url(get_permalink($pageId)) . '"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('starterViewDemoPageLabel')), $output);
        $this->assertStringContainsString('href="' . $this->starterRemoveUrl() . '"', $output);
    }

    public function test_view_demo_page_is_not_rendered_when_the_starter_page_id_is_zero(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());
        $this->assertTrue($installer->install(false)['ok']);

        $output = $this->renderSections($this->starterAdminPages($installer, true, 0));

        $this->assertStringContainsString('sek-starter-installed-panel', $output);
        $this->assertStringNotContainsString(esc_html(Strings::get('starterViewDemoPageLabel')), $output);
        $this->assertStringContainsString('href="' . $this->starterRemoveUrl() . '"', $output);
    }

    public function test_sections_page_omits_the_starter_panel_when_nothing_is_installed(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $installer = $this->starterInstallerFor($this->makeStarterTheme());

        $output = $this->renderSections($this->starterAdminPages($installer, true));

        $this->assertStringNotContainsString('sek-starter-installed-panel', $output);
        $this->assertStringContainsString('value="sekeditor_import_demo"', $output);
    }
}
