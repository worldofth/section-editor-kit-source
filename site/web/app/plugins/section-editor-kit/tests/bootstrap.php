<?php
/**
 * PHPUnit bootstrap file for section-editor-kit.
 */

// Load plugin's Composer autoload (for symfony/yaml etc.)
require_once dirname(__DIR__) . '/vendor/autoload.php';

// Point WP test suite to the PHPUnit Polyfills
define('WP_TESTS_PHPUNIT_POLYFILLS_PATH', dirname(__DIR__) . '/vendor/yoast/phpunit-polyfills');

// Set the path to the WordPress tests lib
$_tests_dir = getenv('WP_TESTS_DIR');
if (!$_tests_dir) {
    $_tests_dir = '/tmp/wordpress-tests-lib';
}

// Check that the test library exists
if (!file_exists($_tests_dir . '/includes/functions.php')) {
    echo "Could not find {$_tests_dir}/includes/functions.php\n";
    exit(1);
}

// Give access to tests_add_filter() function
require_once $_tests_dir . '/includes/functions.php';

/**
 * Manually load the plugin being tested.
 */
function _manually_load_plugin() {
    require dirname(__DIR__) . '/section-editor-kit.php';
}
tests_add_filter('muplugins_loaded', '_manually_load_plugin');

/**
 * Optionally manually load the premium plugin too — used by tests that
 * exercise the cross-plugin extension contract end-to-end.
 *
 * Gated on the WP_TESTS_LOAD_SEK_PRO env var so existing single-plugin
 * tests are not affected. Cross-plugin tests opt in by setting the env
 * var or calling _manually_load_premium_plugin() directly from a custom
 * bootstrap.
 */
function _manually_load_premium_plugin(): void {
    $premium_path = dirname(__DIR__, 2) . '/section-editor-kit-pro/section-editor-kit-pro.php';
    if (file_exists($premium_path)) {
        require $premium_path;
    }
}

if (getenv('WP_TESTS_LOAD_SEK_PRO') === '1') {
    // Pro lives beside this plugin (the site's plugins directory), not under the
    // test library's ABSPATH/wp-content/plugins. Point WP_PLUGIN_DIR at the real
    // directory, before WordPress derives it, so plugin_basename() resolves Pro's
    // main file and plugins that read their own plugin data (as Pro does) find their file.
    if (!defined('WP_PLUGIN_DIR')) {
        define('WP_PLUGIN_DIR', dirname(__DIR__, 2));
    }
    tests_add_filter('muplugins_loaded', '_manually_load_premium_plugin');
}

// Start up the WP testing environment
require $_tests_dir . '/includes/bootstrap.php';
