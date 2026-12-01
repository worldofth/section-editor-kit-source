<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Field-type-aware recursive sanitizer for stored section data (`_sekeditor_data`).
 *
 * WordPress core runs `wp_filter_post_kses` over `post_content`, but `_sekeditor_data`
 * is post **meta**, not `post_content`, so that boundary never applies. This
 * class is that missing boundary: given a decoded section-data structure and the
 * resolved field-config tree for the same level, it walks the two together and
 * neutralizes every string leaf according to the leaf's field `type` (kses for
 * rich-HTML fields, `esc_url_raw` for URL fields, `sanitize_text_field` for plain
 * scalars, `sanitize_hex_color` for colours, pass-through for numeric/boolean).
 *
 * ── PURE, GATE-FREE TRANSFORM ────────────────────────────────────────────────
 * `sanitize()` takes NO user context and calls NO `current_user_can()`. The
 * `unfiltered_html` gate (skip sanitizing for administrators, matching
 * `the_content` semantics) is applied by the CALLER, not here. Keeping the gate
 * out of the recursion is deliberate: it makes the transform fully unit-testable
 * without faking a user, and keeps the single security-relevant decision (who is
 * trusted) at the write callsite where the request context lives.
 *
 * ── WHY A SHARED HELPER (lesson shared-helper-vs-inline-…-cross-callsite-descents)
 * This descent runs at N ≥ 3 PHP write callsites, so it is factored once rather
 * than inlined per callsite. rsh-2-2 wires it (behind the `unfiltered_html` gate)
 * into:
 *   1. `SEKEditor\PostMeta::save()`                       — classic-editor metabox save
 *   2. `writePostData()` (apply / apply-all paths)  — REST mutation write
 *   3. `GlobalSectionsRepository::create()`/`update()` (pro) — global-section write
 * It lives in the **free** plugin (`SEKEditor` namespace) so both the free `PostMeta`
 * and the pro repository callsites can reach it across the `plugins_loaded`
 * cross-plugin contract.
 *
 * ── DESCENT SHAPE ────────────────────────────────────────────────────────────
 * `sanitize()` mirrors the canonical descent of `reconcileFields`
 * (src/lib/sectionsDataLayer.ts) and `DemoImporter::remapFields()`: it recurses
 * the *config* tree by the field-type discriminator at each level
 * (`sections` → `children` → `tabs` → `repeater` → leaf/compound), NEVER by
 * enumerating "places a section can live". Section instances live wherever the
 * page-type config places them, at arbitrary depth; a fixed list of nesting
 * locations silently drifts the moment a new wrapper permutation is introduced.
 * See lesson section-callsites-must-mirror-reconciliations-recursive-descent.
 *
 * Orphan-skip parity: when a stored section handle has no matching config entry,
 * the subtree is left untouched (not dropped, not errored) — mirroring
 * `remapFields()`/`descendFields()` orphan-skip.
 */
class SectionDataSanitizer
{
    /**
     * Compound object field types (single associative sub-object). Mirrors
     * `COMPOUND_OBJECT_TYPES` in src/lib/sectionsDataLayer.ts. Their string
     * sub-fields are neutralized by sub-field semantics (see neutralizeCompoundObject).
     *
     * @var list<string>
     */
    private const COMPOUND_OBJECT_TYPES = [
        'link', 'image', 'file', 'address', 'map', 'location',
        'post-object', 'taxonomy', 'user', 'menu',
    ];

    /**
     * Leaf types that carry no HTML/URL and must pass through untouched. Includes
     * the numeric/temporal scalars AND the compound-array types that store arrays
     * of IDs / section-handle references (`gallery`, `section-picker`). `repeater`
     * — the fourth COMPOUND_ARRAY_TYPE — is a structural discriminator handled by
     * the descent, not a pass-through leaf.
     *
     * `block-padding` is deliberately NOT here: its `start`/`end` entries are
     * free-text CSS dimensions interpolated into a `<style>` element by the theme
     * hero templates (both dialects), so a pass-through would allow CSS-rule
     * injection by an authenticated writer bypassing the UI. It is validated by
     * {@see neutralizeBlockPadding()} against a CSS-dimension whitelist instead.
     *
     * @var list<string>
     */
    private const PASS_THROUGH_TYPES = [
        'number', 'switch', 'range', 'calendar', 'time', 'datetime', 'date-range',
        'hidden', 'gallery', 'section-picker',
    ];

    /**
     * Allowed CSS length grammar for a `block-padding` `start`/`end` dimension.
     * A bare `0` (the "None" preset) OR a non-negative number with an allowed
     * length unit. Anything else (e.g. `48px; } body { display:none } .x {`) is
     * rejected to empty string so it cannot break out of the padding declaration
     * and inject arbitrary CSS rules. Kept intentionally narrow — padding-block
     * never needs calc()/var()/negative values in the shipped themes.
     */
    private const CSS_DIMENSION_PATTERN = '/^(0|[0-9]*\.?[0-9]+(px|rem|em|%|vh|vw))$/';

    /**
     * Sub-field keys inside a compound object whose string value is a URL and so
     * gets `esc_url_raw` (kills `javascript:`/`data:` schemes) instead of
     * `sanitize_text_field`. e.g. `link.url`, `image.url`, `image.thumbnail`.
     *
     * @var list<string>
     */
    private const URL_SUBFIELD_KEYS = ['url', 'thumbnail'];

    /**
     * Recursively neutralize a decoded section-data level against its resolved
     * field-config list. Pure: no user context, no `current_user_can()`.
     *
     * @param array<string,mixed>              $sectionData   Values-map keyed by field handle at this
     *                                                        level (mirrors the `&$data` that
     *                                                        `DemoImporter::remapFields()` receives). At
     *                                                        the top level this is the decoded `_sekeditor_data`;
     *                                                        at nested levels it is a section-instance
     *                                                        `values` map, a tab's values map, or a
     *                                                        repeater row.
     * @param array<int,array<string,mixed>>   $resolvedFields Config field-config nodes for this level
     *                                                        (e.g. `ConfigLoader::getConfigForPostType()['fields']`,
     *                                                        or a section config's `fields`). Each node is an
     *                                                        assoc array keyed by `'type'` and `'handle'`, with
     *                                                        nested children under `'fields'` (tabs/tab/repeater)
     *                                                        or `'sections'` (sections/children).
     * @return array<string,mixed> The neutralized values-map (same shape as $sectionData).
     */
    public static function sanitize(array $sectionData, array $resolvedFields): array
    {
        foreach ($resolvedFields as $field) {
            if (!is_array($field)) {
                continue;
            }

            $type   = $field['type'] ?? null;
            $handle = $field['handle'] ?? null;

            if (!is_string($type) || !is_string($handle)) {
                continue;
            }

            // Field declared in config but absent from stored data — nothing to do.
            if (!array_key_exists($handle, $sectionData)) {
                continue;
            }

            if ($type === 'sections' || $type === 'children') {
                if (!is_array($sectionData[$handle])) {
                    // Structurally invalid data (a scalar where an instance array is
                    // expected). The render walker (descendFields) skips this shape
                    // too and never outputs it, so leave it untouched rather than fatal.
                    continue;
                }

                // Array-form section configs only. A scalar-string named-list ref
                // (`sections: "fieldTypes"`, React-resolved via `sectionLists`) yields
                // []; every instance under it is then orphan-skipped. This is deliberate
                // parity with the render walker `SectionRenderService::descendFields`
                // (post-`ConfigLoader::resolveHandles`, which expands only array-form
                // handle lists), NOT an oversight — the sanitizer protects exactly what
                // renders. If a future front-end-rendered config adopts a scalar-string
                // `sections:` ref, BOTH walkers must be updated together.
                $sectionConfigs = is_array($field['sections'] ?? null) ? $field['sections'] : [];

                foreach ($sectionData[$handle] as $i => $instance) {
                    if (!is_array($instance)) {
                        continue;
                    }

                    $instanceHandle = (string) ($instance['handle'] ?? '');
                    $sectionConfig  = self::findConfigByHandle($sectionConfigs, $instanceHandle);

                    // Orphan-skip: stored handle with no matching config is left
                    // untouched (mirrors remapFields()/descendFields()).
                    if ($sectionConfig === null) {
                        continue;
                    }

                    if (isset($instance['values']) && is_array($instance['values'])) {
                        $nestedFields = is_array($sectionConfig['fields'] ?? null) ? $sectionConfig['fields'] : [];
                        $sectionData[$handle][$i]['values'] = self::sanitize($instance['values'], $nestedFields);
                    }
                }
            } elseif ($type === 'tabs') {
                if (!is_array($sectionData[$handle])) {
                    continue;
                }

                $tabFields = is_array($field['fields'] ?? null) ? $field['fields'] : [];

                foreach ($tabFields as $tabConfig) {
                    if (!is_array($tabConfig)) {
                        continue;
                    }

                    $tabHandle = $tabConfig['handle'] ?? null;
                    if (!is_string($tabHandle) || ($tabConfig['type'] ?? null) !== 'tab') {
                        continue;
                    }

                    // The `__kind` marker key is never a config tab handle, so it is
                    // never matched here and passes through untouched.
                    if (!isset($sectionData[$handle][$tabHandle]) || !is_array($sectionData[$handle][$tabHandle])) {
                        continue;
                    }

                    $innerFields = is_array($tabConfig['fields'] ?? null) ? $tabConfig['fields'] : [];
                    $sectionData[$handle][$tabHandle] = self::sanitize($sectionData[$handle][$tabHandle], $innerFields);
                }
            } elseif ($type === 'repeater') {
                if (!is_array($sectionData[$handle])) {
                    continue;
                }

                $rowFields = is_array($field['fields'] ?? null) ? $field['fields'] : [];
                if (empty($rowFields)) {
                    continue;
                }

                // Each row is a values-map keyed by row-field handle — recurse it as
                // its own level so a row-field that is itself compound (or, in a future
                // config permutation, structural) is dispatched by its own type. This
                // is a documented additive superset of the render walker, which treats
                // a repeater as a rendering leaf; a repeater row can still carry a
                // token/HTML-bearing compound sub-field.
                foreach ($sectionData[$handle] as $i => $row) {
                    if (!is_array($row)) {
                        continue;
                    }
                    $sectionData[$handle][$i] = self::sanitize($row, $rowFields);
                }
            } else {
                // Leaf (scalar) or compound-object field.
                $sectionData[$handle] = self::neutralizeLeaf($sectionData[$handle], $type);
            }
        }

        return $sectionData;
    }

    /**
     * Conservative config-less fallback for the A1 exception (no field config
     * resolvable at a write callsite). Recursively neutralizes every string leaf
     * with `wp_kses_post` (preserves rich HTML, strips `<script>`) and `esc_url_raw`
     * for URL-shaped keys (kills `javascript:`/`data:` schemes on link/url leaves).
     * Non-string scalars pass through untouched.
     *
     * This is NOT a second mode of the field-type-aware `sanitize()`: it fires only
     * when no config is available to drive the type-keyed descent (no loader injected,
     * or a post type / global config with no SEK config). It is exposed as `public
     * static` so every write callsite — the free `PostMeta::save()` and the pro
     * `RestController` callsites (which reach it across the `plugins_loaded`
     * cross-plugin contract, behind their existing `class_exists` guards) — shares this
     * single copy rather than each inlining a verbatim duplicate.
     *
     * @param mixed       $value
     * @param string|null $key   The associative key the value was stored under (for
     *                           URL-shaped-key detection); null at the top level.
     * @return mixed
     */
    public static function conservativeSanitize($value, ?string $key = null)
    {
        if (is_array($value)) {
            $out = [];
            foreach ($value as $k => $v) {
                $out[$k] = self::conservativeSanitize($v, is_string($k) ? $k : $key);
            }
            return $out;
        }

        if (is_string($value)) {
            $urlKeys = ['url', 'href', 'link', 'thumbnail', 'src'];
            return ($key !== null && in_array($key, $urlKeys, true))
                ? esc_url_raw($value)
                : wp_kses_post($value);
        }

        return $value;
    }

    /**
     * Find the section config whose `handle` matches $handle, or null (orphan).
     *
     * @param array<int,mixed> $sectionConfigs
     * @return array<string,mixed>|null
     */
    private static function findConfigByHandle(array $sectionConfigs, string $handle): ?array
    {
        foreach ($sectionConfigs as $sc) {
            if (is_array($sc) && ($sc['handle'] ?? null) === $handle) {
                return $sc;
            }
        }
        return null;
    }

    /**
     * Neutralize a single leaf value by its field type. Compound objects descend
     * their sub-fields; scalar leaves are neutralized by the type→function mapping.
     *
     * @param mixed $value
     * @return mixed
     */
    private static function neutralizeLeaf($value, string $type)
    {
        if (in_array($type, self::COMPOUND_OBJECT_TYPES, true)) {
            return is_array($value)
                ? self::neutralizeCompoundObject($value)
                : self::applyStringNeutralizer($value, 'sanitize_text_field');
        }

        if ($type === 'block-padding') {
            return self::neutralizeBlockPadding($value);
        }

        if (in_array($type, self::PASS_THROUGH_TYPES, true)) {
            return $value;
        }

        return match ($type) {
            'wysiwyg', 'textarea' => self::applyStringNeutralizer($value, 'wp_kses_post'),
            'url', 'oembed'       => self::applyStringNeutralizer($value, 'esc_url_raw'),
            'color'              => self::applyStringNeutralizer($value, 'sanitize_hex_color'),
            // text, email, password, select, radio, checkbox, button-group, icon,
            // shortcode, and any unrecognised scalar string → conservative default.
            default              => self::applyStringNeutralizer($value, 'sanitize_text_field'),
        };
    }

    /**
     * Descend a compound object's sub-fields and neutralize its string values by
     * sub-field key semantics: URL-bearing keys get `esc_url_raw`, other strings
     * get `sanitize_text_field`, arrays recurse, and non-strings (IDs, lat/lng,
     * booleans) pass through. Applies to `link`/`image`/`address`/`map`/… whose
     * internal shape is fixed (not config-driven).
     *
     * @param array<mixed,mixed> $value
     * @return array<mixed,mixed>
     */
    private static function neutralizeCompoundObject(array $value): array
    {
        $out = [];
        foreach ($value as $key => $sub) {
            if (is_array($sub)) {
                $out[$key] = self::neutralizeCompoundObject($sub);
            } elseif (is_string($sub)) {
                $out[$key] = in_array($key, self::URL_SUBFIELD_KEYS, true)
                    ? esc_url_raw($sub)
                    : sanitize_text_field($sub);
            } else {
                $out[$key] = $sub;
            }
        }
        return $out;
    }

    /**
     * Neutralize a `block-padding` value: a list of responsive entries shaped
     * `[{breakpoint, start, end}]`. Only the `start`/`end` dimensions are read
     * back out — the theme hero templates (both dialects) interpolate them
     * verbatim into a `<style>` element — so each is validated against the
     * CSS-length whitelist and reset to empty string when it does not match,
     * closing the CSS-rule-injection vector for a caller who writes `_sekeditor_data`
     * directly (bypassing the `BlockPaddingField` UI). Every other key
     * (`breakpoint`, and any future non-dimension key) passes through untouched,
     * as does a non-list value (a structurally-invalid map the hero walker never
     * reads — mirrors the render walker's ignore semantics).
     *
     * @param mixed $value
     * @return mixed
     */
    private static function neutralizeBlockPadding($value)
    {
        if (!is_array($value)) {
            return $value;
        }

        foreach ($value as $i => $entry) {
            if (!is_array($entry)) {
                continue;
            }
            foreach (['start', 'end'] as $dimKey) {
                if (isset($entry[$dimKey]) && is_string($entry[$dimKey])) {
                    $value[$i][$dimKey] = self::sanitizeCssDimension($entry[$dimKey]);
                }
            }
        }

        return $value;
    }

    /**
     * Return $value if it is an allowed CSS length dimension, else empty string.
     * The whitelist ({@see CSS_DIMENSION_PATTERN}) admits a bare `0` and a
     * non-negative number with an allowed unit; anything carrying `;`, `}`,
     * whitespace, or a disallowed token is rejected so it cannot terminate the
     * padding declaration and inject sibling CSS rules.
     */
    private static function sanitizeCssDimension(string $value): string
    {
        return preg_match(self::CSS_DIMENSION_PATTERN, $value) === 1 ? $value : '';
    }

    /**
     * Apply a string neutralizer with a non-string guard. A "scalar" leaf may
     * actually store an ARRAY (multi-`select`, multi-`checkbox`, multi-mode
     * `button-group`): passing an array to `sanitize_text_field`/`wp_kses_post`/
     * `esc_url_raw` raises a PHP error. So: map over array elements, apply the
     * neutralizer only to actual strings, and pass through non-string scalars
     * (int/float/bool/null) untouched.
     *
     * @param mixed  $value
     * @param callable-string $fn One of the WP string sanitizers.
     * @return mixed
     */
    private static function applyStringNeutralizer($value, string $fn)
    {
        if (is_array($value)) {
            return array_map(static fn($v) => self::applyStringNeutralizer($v, $fn), $value);
        }
        if (is_string($value)) {
            return $fn($value);
        }
        return $value;
    }
}
