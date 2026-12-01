<?php
/**
 * Starterkit Classic — plain-PHP theme bootstrap.
 *
 * No Acorn, no Blade, no Composer autoload — classic `require`s only. This
 * is the deliberate contrast with the Blade `starterkit` kit: the same SEK
 * sections, taught through plain WordPress template PHP.
 */

if (! defined('ABSPATH')) {
    exit;
}

define('STARTERKIT_CLASSIC_VERSION', '0.1.0');

require get_template_directory() . '/inc/helpers.php';
require get_template_directory() . '/inc/render.php';
require get_template_directory() . '/inc/sek-required.php';

/**
 * Theme setup.
 */
add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');

    add_theme_support('html5', [
        'caption',
        'comment-form',
        'comment-list',
        'gallery',
        'search-form',
        'script',
        'style',
    ]);

    add_theme_support('customize-selective-refresh-widgets');

    register_nav_menus([
        'primary_navigation' => __('Primary Navigation', 'starterkit-classic'),
    ]);
});

/**
 * Enqueue the shipped, pre-compiled CSS/JS — the committed public/css/app.css
 * and public/js/app.js are sufficient on their own; npm run build only needs
 * to run again after a source edit. Standard
 * wp_enqueue_style/wp_enqueue_script — no @vite, no Acorn asset pipeline.
 */
add_action('wp_enqueue_scripts', function () {
    $cssRelative = 'public/css/app.css';
    $jsRelative = 'public/js/app.js';

    $cssPath = get_theme_file_path($cssRelative);
    if (file_exists($cssPath)) {
        wp_enqueue_style(
            'starterkit-classic-app',
            get_theme_file_uri($cssRelative),
            [],
            (string) filemtime($cssPath)
        );
    }

    $jsPath = get_theme_file_path($jsRelative);
    if (file_exists($jsPath)) {
        wp_enqueue_script(
            'starterkit-classic-app',
            get_theme_file_uri($jsRelative),
            [],
            (string) filemtime($jsPath),
            true
        );
    }
});
