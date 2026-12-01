<?php
/**
 * The visible, in-theme recursive-descent render loop — the plain-PHP twin
 * of the Blade `starterkit` theme's sek-sections.blade.php + sek-section.blade.php
 * pair. This is deliberately part of the theme, not a plugin render
 * primitive: the loop IS what the classic starter kit teaches.
 *
 * What a developer copying this loop needs to know:
 *   - every top-level section instance renders inside an outer
 *     `data-sek-sections` wrapper;
 *   - a section whose handle is `__global_wrapper__` is not rendered
 *     directly — it fires
 *     do_action_ref_array('sekeditor/render_global_section', [&$resolved, $uniqueId])
 *     to resolve the referenced global section's own child instances, then
 *     recurses into each resolved child with `$sekAttr` forced to '';
 *   - a section only renders when it passes the allow-gate:
 *     SectionRenderer::isAllowedPath() AND SectionRenderer::resolveTemplateFile()
 *     both agree the resolved .php file exists — reuse this shared plugin
 *     gate rather than hand-rolling a second check;
 *   - each block is included with ONLY $data and $sekAttr in scope (the
 *     include runs inside a closure that accepts exactly those two
 *     parameters), so blocks/<name>.php renders identically here or via the
 *     plugin's own preview render path;
 *   - `$sekAttr`, when explicitly passed, wins over the computed default —
 *     the `__global_wrapper__` recursion above relies on this to force ''
 *     on every resolved global child even during preview;
 *   - a section that fails the gate falls back to a `sek-preview-error` div
 *     that still carries the raw `$sekAttr`.
 *
 * This loop recurses by walking `$sections`, not by enumerating fixed
 * section locations — it does not descend into a rendered section's own
 * nested `sections`/`children`/`tabs` fields. A block that embeds another
 * section instance (e.g. callout's `embeddedCta` field) reads that embedded
 * instance's `values` directly instead of re-invoking this loop.
 */

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Render every top-level section instance in $sections, wrapped in the
 * `data-sek-sections` marker the preview client's DOM-diff keys off of.
 *
 * @param array $sections List of section-instance arrays (each carrying at
 *                         least handle/id/templatePath/values).
 * @return string Concatenated HTML.
 */
function starterkit_render_sections(array $sections): string
{
    $html = '<div data-sek-sections>';

    foreach ($sections as $section) {
        if (! is_array($section)) {
            continue;
        }
        $html .= starterkit_render_section($section);
    }

    $html .= '</div>';

    return $html;
}

/**
 * Render a single section instance.
 *
 * @param array       $section The section-instance array.
 * @param string|null $sekAttr An explicitly passed `sekAttr` (wins over the
 *                              computed default when non-null — the
 *                              __global_wrapper__ recursion below relies on
 *                              this to force '' on resolved global children
 *                              even during preview).
 * @return string Rendered HTML (the block's markup, or a sek-preview-error div).
 */
function starterkit_render_section(array $section, ?string $sekAttr = null): string
{
    // $sekAttr is '' or ' data-section-id="{escaped-id}"' (leading space
    // included). An explicitly passed-in value wins over the computed default.
    if ($sekAttr === null) {
        $sekAttr = \SEKEditor\SectionRenderer::isPreviewContext()
            ? ' data-section-id="' . esc_attr($section['id'] ?? '') . '"'
            : '';
    }

    $handle = $section['handle'] ?? '';

    if ($handle === '__global_wrapper__') {
        $uniqueId = $section['values']['reference']['unique_id'] ?? null;
        $resolvedSections = [];

        if (! empty($uniqueId)) {
            do_action_ref_array('sekeditor/render_global_section', [&$resolvedSections, $uniqueId]);
        }

        $html = '';
        foreach ($resolvedSections as $resolvedSection) {
            if (! is_array($resolvedSection)) {
                continue;
            }
            $html .= starterkit_render_section($resolvedSection, '');
        }

        return $html;
    }

    $templatePath = (string) ($section['templatePath'] ?? '');

    if ($templatePath !== '' && \SEKEditor\SectionRenderer::isAllowedPath($templatePath)) {
        // Reuse the plugin's gated resolver — do not hand-roll a weaker
        // check. resolveTemplateFile() re-validates the allow-prefix,
        // rejects traversal tokens, and asserts realpath-under-theme-base
        // before ever touching the filesystem for is_file().
        $file = \SEKEditor\SectionRenderer::resolveTemplateFile($templatePath);

        if ($file !== null) {
            $data = is_array($section['values'] ?? null) ? $section['values'] : [];

            return starterkit_include_block($file, $data, $sekAttr);
        }
    }

    return sprintf(
        '<div%s class="sek-preview-error" style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">Template "%s" not found or disallowed</div>',
        $sekAttr,
        esc_html($templatePath !== '' ? $templatePath : 'missing')
    );
}

/**
 * Include a resolved block .php file with ONLY $data and $sekAttr in scope,
 * so the same blocks/<name>.php renders identically whether reached via this
 * theme loop or the plugin's own preview render path. The include runs
 * inside a static closure whose only parameters are ($__file, $data,
 * $sekAttr) — no extract() of any wider scope, so the included template
 * cannot see any variable from this function beyond the two it's
 * contractually given.
 *
 * @param string $__file  Absolute, already-gated .php path.
 * @param array  $data    Section field values ($section['values'] ?? []).
 * @param string $sekAttr '' or ' data-section-id="{escaped-id}"'.
 * @return string Buffered output of the included file.
 */
function starterkit_include_block(string $__file, array $data, string $sekAttr): string
{
    ob_start();
    (static function (string $__file, array $data, string $sekAttr): void {
        include $__file;
    })($__file, $data, $sekAttr);

    return (string) ob_get_clean();
}
