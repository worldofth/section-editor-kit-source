<?php
/**
 * Plugin Name: Section Editor Kit
 * Plugin URI:  https://www.sectioneditorkit.com
 * Description: Define sections in your theme's YAML config, compose pages from them in the admin with a live preview, and render them with your theme's templates.
 * Version:     1.0.1
 * Author:      Tom Hopkins
 * Author URI:  https://tom-hopkins.codes
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: section-editor-kit
 * Requires PHP:      8.2
 * Requires at least: 6.7
 */

if (! defined('ABSPATH')) {
    exit;
}

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/includes/helpers.php';

define('SEKEDITOR_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('SEKEDITOR_PLUGIN_URL', plugin_dir_url(__FILE__));
define('SEKEDITOR_VERSION', '1.0.1');
define('SEKEDITOR_PLUGIN_FILE', __FILE__);

// The GitHub build's updater. The wp.org build ships without includes/Updater/, so the
// file_exists() guard is what keeps its absence clean. The class stays inert unless this
// file's header carries the GitHub Update URI, which only the github build has.
if (file_exists(__DIR__ . '/includes/Updater/GitHubUpdater.php')) {
    \SEKEditor\Updater\GitHubUpdater::register(SEKEDITOR_PLUGIN_FILE);
}

// Base URL for the production docs site. The trailing slash is load-bearing:
// sekeditor_docs_url() concatenates this directly against a leading-slash-trimmed
// path. To point the links elsewhere during local development, filter
// `sekeditor_docs_url`; never edit this constant.
define('SEKEDITOR_DOCS_BASE_URL', 'https://docs.sectioneditorkit.com/');

/**
 * Accessor for the section renderer — the plugin's public theme API.
 *
 * Returns the one `SectionRenderer` instance that sekeditor_bootstrap() wires into
 * `SectionRenderService` and publishes in `$GLOBALS['sekeditor_section_renderer']`.
 * It is available once this plugin file has loaded, which covers every hook from
 * `plugins_loaded` on and every theme template.
 *
 * There is deliberately no fallback. `SectionRenderer` carries per-instance state
 * (its `$loadedRecords` cache), so a fresh instance would silently diverge from the
 * renderer the bootstrap wired up; a call made before the slot is set is a load-order
 * bug and fails loudly. Do not add a `?? new SectionRenderer()` fallback.
 */
function sekeditor(): \SEKEditor\SectionRenderer {
    return $GLOBALS['sekeditor_section_renderer'];
}

/**
 * Accessor for the cross-plugin extension registry.
 *
 * The registry is instantiated and stored in `$GLOBALS['sekeditor_extension_registry']`
 * by the priority-5 `plugins_loaded` callback below. Callers that need the
 * populated registry should hook at priority 10 or later on `plugins_loaded`,
 * or run on any later WordPress action (`init`, `admin_menu`, REST routes, etc.).
 *
 * Silent-empty-fallback semantics: if this function is called BEFORE the
 * priority-5 callback has fired (e.g., from a `muplugins_loaded` callback or
 * any other hook earlier than `plugins_loaded:5`), it returns a fresh empty
 * `ExtensionRegistryImpl` rather than throwing. This is contract-defined
 * ("no extensions registered yet"), not an error condition. The accessor mirrors
 * the explicit-`$GLOBALS`-slot shape of the sibling `sekeditor()`, but the empty
 * fallback is specific to the registry: "no extensions yet" is a valid state,
 * whereas "no renderer" is not, so `sekeditor()` has no fallback. If a
 * future feature needs a louder pre-priority-5 contract, raise it as a
 * deliberate design decision; do not "fix" the fallback in passing.
 */
function sekeditor_extension_registry(): \SEKEditor\ExtensionRegistryImpl {
    return $GLOBALS['sekeditor_extension_registry'] ?? new \SEKEditor\ExtensionRegistryImpl();
}

register_activation_hook(__FILE__, [\SEKEditor\PreviewController::class, 'onActivation']);

/**
 * Wire the free plugin: instantiate every service and register every hook that
 * consumes one.
 *
 * The services are ordinary locals of this function — the plugin file declares no
 * file-scope service variables, so nothing here depends on the file being included
 * at global scope (wp-cli and the PHPUnit bootstrap both include it from inside a
 * function). The one instance theme code needs, the section renderer, is published
 * through the explicit `$GLOBALS['sekeditor_section_renderer']` slot that sekeditor() reads,
 * mirroring `$GLOBALS['sekeditor_extension_registry']`.
 *
 * Called exactly once, at the bottom of this file. Calling it again would
 * double-register every hook and publish a second renderer.
 */
function sekeditor_bootstrap(): void {
    // `sekeditor/theme_directory` (default get_template_directory()) is where the config
    // lives on disk; its URL twin `sekeditor/theme_uri` (default
    // get_template_directory_uri(), see sekeditor_theme_uri()) is what a relative
    // `svgPath` resolves against. A site that filters `sekeditor/theme_directory` must
    // filter `sekeditor/theme_uri` to the matching URL. ConfigLoader looks the URI up
    // itself, so no argument is passed here.
    $configLoader = new \SEKEditor\ConfigLoader(apply_filters('sekeditor/theme_directory', get_template_directory()));
    $postMeta = new \SEKEditor\PostMeta($configLoader);
    $metaBox = new \SEKEditor\MetaBox($configLoader, $postMeta);
    $assetLoader = new \SEKEditor\AssetLoader();
    $sectionRenderer = new \SEKEditor\SectionRenderer();
    $sectionRenderService = new \SEKEditor\SectionRenderService($configLoader, $sectionRenderer);
    // Explicit prefixed slot, mirroring `$GLOBALS['sekeditor_section_renderer']`: read
    // only by sekeditor_render_sections() (includes/helpers.php), set once here. There
    // is deliberately no public accessor function for the service.
    $GLOBALS['sekeditor_section_render_service'] = $sectionRenderService;
    $previewController = new \SEKEditor\PreviewController($sectionRenderService);
    $configFileManager = new \SEKEditor\ConfigFileManager(apply_filters('sekeditor/theme_directory', get_template_directory()));
    $demoImporter = new \SEKEditor\DemoImporter($configLoader);
    $starterInstaller = new \SEKEditor\StarterInstaller(
        apply_filters('sekeditor/theme_directory', get_template_directory()),
        SEKEDITOR_PLUGIN_DIR . 'starter',
        get_stylesheet_directory()
    );
    $adminPages = new \SEKEditor\AdminPages($configFileManager, null, $configLoader, $demoImporter, $starterInstaller);
    $demoContentHandler = new \SEKEditor\DemoContentHandler($demoImporter, $starterInstaller);
    $demoShortcodes = new \SEKEditor\DemoShortcodes();
    $settings = new \SEKEditor\Settings();
    $configFormHandler = new \SEKEditor\ConfigFormHandler($configFileManager);
    $clipboardRepository = new \SEKEditor\ClipboardRepository();
    $restController = new \SEKEditor\RestController($clipboardRepository, $sectionRenderService);
    $docsHelpTabs = new \SEKEditor\DocsHelpTabs($metaBox);

    $GLOBALS['sekeditor_section_renderer'] = $sectionRenderer;

    add_action('init', [$postMeta, 'register']);
    add_action('save_post', [$postMeta, 'save']);

    // Demo/fallback shortcode provider for the bundled showcase (see DemoShortcodes).
    // Late priority (20) + a shortcode_exists() guard ensure any real forms plugin
    // that registers the same tag at the default priority wins.
    add_action('init', [$demoShortcodes, 'register'], 20);

    add_action('rest_api_init', [$restController, 'register']);

    add_action('admin_menu', [$adminPages, 'registerMenu']);
    add_action('admin_menu', [$settings, 'registerMenu']);
    add_action('admin_menu', [$docsHelpTabs, 'register']);
    add_action('admin_init', [$settings, 'registerSettings']);
    add_action('admin_post_sekeditor_save_config', [$configFormHandler, 'handleSubmission']);
    add_action('admin_post_sekeditor_create_config', [$adminPages, 'handleCreateConfig']);
    add_action('admin_post_sekeditor_import_demo', [$demoContentHandler, 'handleImport']);
    add_action('admin_post_sekeditor_remove_demo', [$demoContentHandler, 'handleRemove']);
    add_action('admin_post_sekeditor_install_starter', [$demoContentHandler, 'handleInstallStarter']);
    add_action('admin_post_sekeditor_remove_starter', [$demoContentHandler, 'handleRemoveStarter']);
    add_action('admin_notices', [$configFormHandler, 'renderAdminNotice']);
    add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors']);
    add_action('admin_notices', [$demoContentHandler, 'renderAdminNotice']);

    add_action('init', [$previewController, 'registerRewriteRule']);
    add_filter('query_vars', [$previewController, 'registerQueryVars']);
    add_action('template_redirect', [$previewController, 'handleTemplateRedirect']);

    add_action('plugins_loaded', function () {
        // Cross-plugin extension contract.
        //
        // Priority hierarchy on plugins_loaded:
        //   4  — consumer registers its sekeditor/register_extensions listener
        //   5  — owner (this callback) instantiates the registry and fires
        //        sekeditor/register_extensions
        //   10 — consumer wires its services
        //   20 — consumer's version-compat guard
        //
        // A consumer must attach its listener at priority 4 or earlier: a
        // listener attached at priority 5 or later arrives after the action
        // has fired and never runs.
        //
        // See the premium plugin's entry file for the consumer side and the
        // version-compat fallback guard at priority 20.
        $registry = new \SEKEditor\ExtensionRegistryImpl();
        do_action('sekeditor/register_extensions', $registry);

        // Make the registry retrievable by later code paths in the free
        // plugin (e.g., REST controllers, asset loaders) that need to
        // iterate registered field types or modal tabs. A global is
        // acceptable here — it is an explicit, prefixed `$GLOBALS` slot,
        // the same pattern sekeditor_bootstrap() uses to publish the section
        // renderer in `$GLOBALS['sekeditor_section_renderer']` (read by sekeditor()).
        $GLOBALS['sekeditor_extension_registry'] = $registry;
    }, 5);

    add_action('plugins_loaded', function () use ($metaBox) {
        // Take over the edit screen (force-disable the block editor) ONLY for post
        // types that have an SEK config — a per-type file, or main.yaml as the
        // apply-to-all catch-all (see ConfigLoader::getConfigForPostType). An
        // unconfigured post type keeps WordPress's own editor decision. The gate
        // lives on MetaBox::shouldUseBlockEditor (hasConfig) so the takeover has a
        // single config-presence source shared with register()/render() and the
        // enqueue gate.
        add_filter('use_block_editor_for_post', [$metaBox, 'shouldUseBlockEditor'], 10, 2);
    });

    add_action('add_meta_boxes', function (string $post_type) use ($metaBox) {
        $metaBox->register($post_type);
    });

    add_action('edit_form_after_title', function (\WP_Post $post) use ($metaBox) {
        $metaBox->render($post);
    });

    add_action('admin_enqueue_scripts', function () use ($metaBox, $assetLoader) {
        $screen = get_current_screen();

        if (!$screen) {
            return;
        }

        $isConfigEditorScreen = str_contains($screen->id, 'sekeditor-config-edit');

        // Sections list (toplevel_page_sekeditor-config) and Content Types list
        // (config-editor_page_sekeditor-config-content-types) render no .sek-editor
        // React root — they are plain PHP admin pages (also the setup/empty-state
        // screen, rendered on either of these two hooks when no config exists
        // yet). They still get the Bitter-title chrome + brand fonts (php-admin-pages
        // rules.json contract), but not the full editor bundle, which has nothing
        // to mount on there.
        $isSectionsListScreen = $screen->id === 'toplevel_page_sekeditor-config';
        $isContentTypesListScreen = $screen->id === 'config-editor_page_sekeditor-config-content-types';
        // The hidden demo-sections install/remove screen is a plain PHP page too.
        $isStarterInstallScreen = $screen->id === 'admin_page_sekeditor-starter-install';

        if ($isSectionsListScreen || $isContentTypesListScreen || $isStarterInstallScreen) {
            $assetLoader->enqueueAdminChrome();
            return;
        }

        if (!$isConfigEditorScreen) {
            // For non-config-editor screens, only enqueue on post edit screens
            // when a config exists for the post type.
            if ($screen->base !== 'post') {
                return;
            }

            $postType = $screen->post_type ?? '';
            if (!$metaBox->hasConfig($postType)) {
                return;
            }
        }

        // Enqueue media and editor on both post edit screens and config editor screens.
        wp_enqueue_media();
        wp_enqueue_editor();

        $assetLoader->enqueue();

        // The admin-chrome stylesheet (Bitter title + body touch) applies ONLY
        // to the config-editor screen, not to post-edit screens: on post-edit,
        // the .wrap h1 is WordPress's own ("Edit Page"), and Bitter must not
        // reach it — this screen is the shared metabox arena, not a page SEK
        // owns end to end. sekeditor-fonts is loaded either way (the editor needs
        // Manrope regardless of which branch this is).
        if ($isConfigEditorScreen) {
            $assetLoader->enqueueAdminChrome();
        }

        // Yoast integration applies on any post-edit screen regardless of whether
        // the post type has a SEK config — Yoast analyses all post types. Do NOT
        // enqueue on config-editor screens (Yoast is not active there).
        if ($screen->base === 'post') {
            $assetLoader->enqueueYoastIntegration();
        }
    });

    // Register the ESM script tag filter once at plugin bootstrap. The filter
    // internally gates on the handle (sekeditor-editor-script), so it only affects our
    // script regardless of which screen triggered the enqueue. Registering at
    // bootstrap (rather than inside admin_enqueue_scripts) prevents closure
    // stacking if the hook fires multiple times.
    add_filter('script_loader_tag', function (string $tag, string $handle, string $src): string {
        if ($handle !== 'sekeditor-editor-script' && $handle !== 'sekeditor-yoast-integration') {
            return $tag;
        }

        // Strip any ?ver= query string from the module src. ESM module identity
        // is URL-based, so a query string causes the browser to treat the main
        // bundle as a different module than the one lazy chunks import via
        // relative paths, creating duplicate React instances.
        $tag = preg_replace('/(\.js)\?ver=[^"\'&]*/', '$1', $tag);

        $tag = preg_replace('/\s+type=["\'][^"\']*["\']/', '', $tag);
        return str_replace('<script ', '<script type="module" ', $tag);
    }, 10, 3);
}

sekeditor_bootstrap();
