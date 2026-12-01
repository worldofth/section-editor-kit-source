<?php
/**
 * Theme helper functions for classic PHP block templates.
 *
 * `starterkit_classic_resolve_attachment_id()`, `starterkit_classic_image()`, `starterkit_classic_image_url()` delegate to
 * sekeditor() (the plugin's section-renderer accessor function) for the actual
 * attachment/image resolution.
 *
 * `sekeditor()`, `sekeditor_text()` and `sekeditor_compose_shortcode_value()` come from the
 * PLUGIN — `sekeditor()` is defined in section-editor-kit.php, the other two in
 * includes/helpers.php. They are intentionally NOT redefined here. When the
 * plugin is not active none of them exist: the templates check
 * `function_exists('sekeditor')` first (see inc/sek-required.php), and the image
 * helpers below return '' in that case.
 *
 * There is no `starterkit_classic_url()` helper — links are read inline as
 * `$data['field']['url']` / `['label']` (label threaded through
 * `sekeditor_text()`).
 */

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Resolve an attachment ID from an image field value. Image fields store
 * objects with an 'id' key. Extracts the ID for passing to
 * wp_get_attachment_image().
 */
function starterkit_classic_resolve_attachment_id($value)
{
    if (is_array($value) && isset($value['id'])) {
        return $value['id'];
    }

    return $value;
}

function starterkit_classic_image($attachmentId, $size = 'full', $attr = [])
{
    if (! function_exists('sekeditor')) {
        return '';
    }

    return sekeditor()->imageTag(starterkit_classic_resolve_attachment_id($attachmentId), $size, $attr);
}

function starterkit_classic_image_url($attachmentId, $size = 'full')
{
    if (! function_exists('sekeditor')) {
        return '';
    }

    return sekeditor()->imageUrl(starterkit_classic_resolve_attachment_id($attachmentId), $size);
}

/**
 * Resolve an `icon` field's stored symbol name to an inline SVG referencing
 * the theme's external, browser-cacheable sprite (public/icons/sprite.svg,
 * built by bin/build-icons.mjs — see resources/icons/manifest.json for the
 * curated name -> Tabler-outline-glyph map).
 *
 * Renders `<svg ...><use href="{spriteUrl}?v={mtime}#{name}"></use></svg>`,
 * where the sprite's `<symbol>` ids are the bare manifest names (`<name>`), the
 * same ids the editor's icon picker references through the block YAML's
 * `svgPath: public/icons/sprite.svg`. Icons render as
 * currentColor strokes (fill:none) — no separate colour prop is needed, the
 * icon inherits whatever text colour surrounds it.
 *
 * Degrades gracefully (returns an empty string, never a broken `<use>`) when
 * $name has no curated symbol in the manifest OR the sprite has not been
 * built yet — both are expected, recoverable states.
 */
function icon(string $name, string $class = 'inline-block h-[1em] w-[1em] shrink-0'): string
{
    static $manifest = null;

    if ($manifest === null) {
        $manifestPath = get_theme_file_path('resources/icons/manifest.json');
        $manifest = file_exists($manifestPath)
            ? (json_decode(file_get_contents($manifestPath), true) ?: [])
            : [];
    }

    if ($name === '' || ! array_key_exists($name, $manifest)) {
        return '';
    }

    $spriteRelative = 'public/icons/sprite.svg';
    $spritePath = get_theme_file_path($spriteRelative);

    if (! file_exists($spritePath)) {
        return '';
    }

    $spriteUrl = get_theme_file_uri($spriteRelative) . '?v=' . filemtime($spritePath);

    return sprintf(
        '<svg class="%s" aria-hidden="true" focusable="false"><use href="%s#%s"></use></svg>',
        esc_attr($class),
        esc_url($spriteUrl),
        esc_attr($name)
    );
}

/**
 * Render a `map` field's stored `{lat, lng, address}` shape as a static,
 * deterministic coordinate/address card — no Google Maps JS, no API key, no
 * external network call at render time, which keeps screenshots and
 * offline/CI rendering of the showcase page reproducible. Reuses the
 * `icon()` helper above (the `map-pin` glyph is part of the curated icon
 * manifest, resources/icons/manifest.json) so the pin mark comes from the same sprite as every
 * other icon field.
 */
function starterkit_classic_static_map(array $map): string
{
    $lat = $map['lat'] ?? null;
    $lng = $map['lng'] ?? null;
    $address = $map['address'] ?? '';

    if ($lat === null || $lng === null) {
        return '';
    }

    $coords = sprintf('%s, %s', esc_html((string) $lat), esc_html((string) $lng));

    return sprintf(
        '<div class="sek-static-map flex items-center gap-3 rounded-lg border border-black/10 bg-black/[0.03] p-6">'
            . '<span class="shrink-0 text-2xl" aria-hidden="true">%s</span>'
            . '<div><div class="font-semibold">%s</div><div class="text-sm opacity-70">%s</div></div>'
            . '</div>',
        icon('map-pin'),
        esc_html($address),
        $coords
    );
}
