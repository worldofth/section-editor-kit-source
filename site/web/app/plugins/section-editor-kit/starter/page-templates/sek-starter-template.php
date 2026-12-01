<?php
/**
 * Template Name: SEK Starter
 *
 * Page template written into the active theme by the Section Editor Kit
 * starter install. It renders the page's SEK sections and falls back to the
 * post content when the page has no SEK data or the plugin is inactive.
 */

if (! defined('ABSPATH')) {
    exit;
}

get_header();

while (have_posts()) :
    the_post();

    $sekeditor_starter_sections = function_exists('sekeditor_render_sections') ? sekeditor_render_sections() : '';
    if ($sekeditor_starter_sections !== '') {
        echo $sekeditor_starter_sections; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled section markup from the theme's configured section templates, each of which owns its own output (the bundled ones escape attributes and URLs and print text fields neutralised at save time by SectionDataSanitizer, the same trust model as post content) and whose error text is esc_html()'d; escaping here would destroy the markup
    } else {
        the_content();
    }
endwhile;

get_footer();
