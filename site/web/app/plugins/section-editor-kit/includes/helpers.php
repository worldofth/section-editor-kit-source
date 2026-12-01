<?php
/**
 * Global helper functions exposed by the Section Editor Kit plugin.
 *
 * These helpers are intentionally outside the SEKEditor namespace so themes and other
 * plugins can call them without `use SEKEditor\...` imports.
 */

if (! defined('ABSPATH')) {
    exit;
}

if (! function_exists('sekeditor_compose_shortcode_value')) {
    /**
     * Compose a shortcode string from the ShortcodeFieldValue shape.
     *
     * The shortcode field stores values as an array with shape:
     *   {tag: string, atts: Record<string, string>, content?: string}
     *
     * This helper converts that compound value to a shortcode string suitable for
     * do_shortcode(). For non-shortcode-field inputs (strings, other scalars), the
     * value is cast to string and returned unchanged.
     *
     * Attribute keys are sanitised via sanitize_key(); attribute values are escaped
     * via esc_attr() to prevent attribute injection. The content field (for enclosing
     * shortcodes) is NOT escaped — shortcode inner content commonly contains HTML
     * markup. Themes requiring stricter content sanitisation should hook sekeditor_text_value
     * and apply their own pass post-do_shortcode.
     *
     * @param mixed $value The raw field value. Array with 'tag' key = shortcode shape;
     *                     anything else is cast to string.
     * @return string A shortcode string (or plain cast string for non-shortcode values).
     */
    function sekeditor_compose_shortcode_value($value): string
    {
        if (is_array($value) && !isset($value['tag'])) {
            // Array without 'tag' key is not a shortcode-field value; return empty string
            // (PHP 8.x cannot cast arrays to string without fatal error).
            return '';
        }
        if (!is_array($value)) {
            return (string) $value;
        }

        $tag     = (string) $value['tag'];
        $atts    = $value['atts'] ?? [];
        $content = $value['content'] ?? null;

        $attrParts = [];
        foreach ($atts as $key => $val) {
            $attrParts[] = sanitize_key($key) . '="' . esc_attr((string) $val) . '"';
        }
        $attrString = empty($attrParts) ? '' : ' ' . implode(' ', $attrParts);

        if ($content !== null && $content !== '') {
            return '[' . $tag . $attrString . ']' . $content . '[/' . $tag . ']';
        }

        return '[' . $tag . $attrString . ']';
    }
}

if (! function_exists('sekeditor_text')) {
    /**
     * Render a text/textarea/wysiwyg/shortcode field value with shortcode expansion.
     *
     * Pipeline:
     *   1. sekeditor_compose_shortcode_value() — if the value is a shortcode-field array shape
     *      ({tag, atts, content?}), compose it into a shortcode string. Otherwise cast to string.
     *   2. do_shortcode()  — expand any registered shortcodes embedded in the value.
     *   3. apply_filters('sekeditor_text_value', $rendered, $original) — theme/plugin override hook.
     *
     * This matches WordPress core's the_content filter chain, which runs do_shortcode
     * at priority 11 with NO kses sanitisation at render time. Save-time sanitisation
     * is handled separately by content_save_pre → wp_filter_post_kses (only for users
     * without unfiltered_html capability); render time is pure pass-through.
     *
     * If a theme requires stricter sanitisation, hook the sekeditor_text_value filter and
     * apply wp_kses (with a permissive allowlist if needed) inside the callback.
     *
     * @param mixed $value The raw field value (typically a string from _sekeditor_data, or a
     *                     shortcode-field array shape {tag, atts, content?}).
     * @return string The shortcode-expanded, filter-overridable HTML.
     */
    function sekeditor_text($value): string
    {
        $composed = sekeditor_compose_shortcode_value($value);
        $rendered = do_shortcode($composed);
        return apply_filters('sekeditor_text_value', $rendered, $value);
    }
}

if (! function_exists('sekeditor_docs_url')) {
    /**
     * Build an absolute docs-site URL from a registry-supplied path.
     *
     * Joins SEKEDITOR_DOCS_BASE_URL and $path (leading slash trimmed so the base
     * URL's trailing slash is the single separator), then runs the result
     * through the `sekeditor_docs_url` filter so a self-hosting or enterprise site
     * can repoint docs. Mirrors sekeditor_text()'s function_exists + in-body-filter
     * shape.
     *
     * @param string $path A DocsLinks path string, e.g. 'defining-sections/sek-yml'.
     * @return string An absolute docs-site URL.
     */
    function sekeditor_docs_url(string $path): string
    {
        $url = SEKEDITOR_DOCS_BASE_URL . ltrim($path, '/');
        return apply_filters('sekeditor_docs_url', $url, $path);
    }
}

if (! function_exists('sekeditor_theme_uri')) {
    /**
     * The URL of the directory that holds `.sek.yml`: the base a relative
     * `svgPath` option resolves against before the config reaches the editor
     * (see SEKEditor\SvgPathResolver).
     *
     * Defaults to get_template_directory_uri() and runs through the
     * `sekeditor/theme_uri` filter. It mirrors the `sekeditor/theme_directory` filter
     * (default get_template_directory()) that tells the plugin where the config
     * lives on disk: a site that filters `sekeditor/theme_directory` to read the
     * config from somewhere else must filter `sekeditor/theme_uri` to the matching
     * URL, or relative `svgPath` values resolve against the active theme.
     *
     * @return string An absolute URL, without a guaranteed trailing slash.
     */
    function sekeditor_theme_uri(): string
    {
        return (string) apply_filters('sekeditor/theme_uri', get_template_directory_uri());
    }
}

if (! function_exists('sekeditor_render_sections')) {
    /**
     * Render a post's SEK sections, for use in a theme template.
     *
     * Returns the post's sections as HTML inside a `<div data-sek-sections>`
     * wrapper. It returns the markup and does not print it, so the caller
     * echoes it:
     *
     *     echo sekeditor_render_sections();
     *
     * Call it inside The Loop to render the current post, or pass a post ID.
     * Live preview in the section editor works when this tag sits in a
     * template the full-page preview renders (PreviewController::renderTemplate():
     * classic pages use the assigned page template, then page.php, singular.php,
     * index.php; other post types single.php, singular.php, index.php; Blade
     * uses the page/single, singular and index views). front-page.php,
     * page-{slug}.php and similar templates are never what the preview renders.
     * During a preview request each section carries the `data-section-id`
     * marker the editor uses to update sections in place.
     *
     * Outside preview it returns '' when the post has no SEK data (or no
     * section to render), so a theme can fall back to the post content:
     *
     *     $sections = sekeditor_render_sections();
     *     if ($sections !== '') {
     *         echo $sections;
     *     } else {
     *         the_content();
     *     }
     *
     * Also returns '' when the post does not exist, its post type has no SEK
     * config, or the plugin has not finished loading.
     *
     * @param int|null $postId The post to render. Defaults to the current post (get_the_ID()).
     * @return string The sections HTML, or ''.
     */
    function sekeditor_render_sections(?int $postId = null): string
    {
        $service = $GLOBALS['sekeditor_section_render_service'] ?? null;
        if (! $service instanceof \SEKEditor\SectionRenderService) {
            return '';
        }

        $postId = $postId ?? get_the_ID();
        if (! $postId) {
            return '';
        }

        return $service->renderPage((int) $postId);
    }
}
