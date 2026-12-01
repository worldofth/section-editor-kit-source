<?php
/**
 * Missing-plugin handling.
 *
 * This theme renders its sections through the Section Editor Kit plugin. If the
 * plugin is not active, `sekeditor()` does not exist, so the templates must not call
 * it. This file supplies:
 *
 * - the plugin download URL, defined once;
 * - a dismissible admin notice (shown only when the plugin is missing);
 * - the front-end message that stands in for the sections.
 *
 * The check is `function_exists('sekeditor')`, not `is_plugin_active()`: the latter
 * needs wp-admin/includes/plugin.php, which is not loaded on the front end.
 */

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Where to download the Section Editor Kit plugin ZIP.
 */
function starterkit_classic_download_url(): string
{
    return 'https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip';
}

/**
 * The docs page that explains the download and install.
 */
function starterkit_classic_docs_url(): string
{
    return 'https://docs.sectioneditorkit.com/getting-started/download/';
}

/**
 * Dismissible admin notice with the download link.
 */
function starterkit_classic_plugin_missing_notice(): void
{
    if (! current_user_can('activate_plugins')) {
        return;
    }

    printf(
        '<div class="notice notice-warning is-dismissible"><p>%s <a href="%s">%s</a> &middot; <a href="%s">%s</a></p></div>',
        esc_html__('Starterkit Classic needs the Section Editor Kit plugin to show its sections. Install and activate the plugin.', 'starterkit-classic'),
        esc_url(starterkit_classic_download_url()),
        esc_html__('Download the plugin', 'starterkit-classic'),
        esc_url(starterkit_classic_docs_url()),
        esc_html__('Read the install steps', 'starterkit-classic')
    );
}

if (! function_exists('sekeditor')) {
    add_action('admin_notices', 'starterkit_classic_plugin_missing_notice');
}

/**
 * Front-end message shown in place of the sections when the plugin is missing.
 * Returns escaped markup. The download link is for administrators only.
 */
function starterkit_classic_plugin_missing_markup(): string
{
    $message = esc_html__('This page needs Section Editor Kit. Its sections cannot be shown until the plugin is installed and active.', 'starterkit-classic');

    if (current_user_can('activate_plugins')) {
        $message .= sprintf(
            ' <a href="%s">%s</a>',
            esc_url(starterkit_classic_download_url()),
            esc_html__('Download the plugin', 'starterkit-classic')
        );
    }

    return '<div class="sek-missing" style="max-width:48rem;margin:3rem auto;padding:1.5rem;border:1px solid currentColor;border-radius:0.5rem;"><p style="margin:0;">' . $message . '</p></div>';
}
