<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Resolves the `options.svgPath` of every field in a config tree against the
 * active theme's URL, so the editor (which `fetch`es the path as given) gets a
 * URL it can load on any install.
 *
 * The rule (documented beside the `svgPath` option in the field-type docs):
 *
 *  - A **relative** `svgPath` resolves against the theme URL, meaning the
 *    directory that holds `.sek.yml`. Relative means no URL scheme
 *    (`^[a-z][a-z0-9+.-]*:`), not protocol-relative (`//host/...`) and not
 *    root-relative (`/path`).
 *  - A single leading `./` is dropped before the join.
 *  - Absolute URLs (`https://`, `data:` ...), protocol-relative and
 *    root-relative paths pass through unchanged.
 *  - An empty string and any non-string value are left untouched.
 *
 * The walk is key-agnostic: it descends into every nested array (repeater and
 * group `fields`, `children` and `sections` entries, `tabs`) and rewrites only
 * an `svgPath` that sits inside an `options` array, whatever the field type
 * (`icon`, `button-group`, `color`, or any future one). No other key is read
 * or changed.
 *
 * Pure: no WordPress calls, no I/O. The caller supplies the base URI (see
 * sekeditor_theme_uri()). The YAML on disk keeps the relative value; resolution
 * happens only on the read path that feeds the editor (see ConfigLoader).
 */
final class SvgPathResolver
{
    /**
     * @param array  $fields  A config fragment: a list of fields, a section or a
     *                        whole assembled post-type config.
     * @param string $baseUri The theme URL. A trailing slash is optional.
     * @return array The same structure with each relative `options.svgPath`
     *               resolved.
     */
    public static function resolve(array $fields, string $baseUri): array
    {
        return self::walk($fields, rtrim($baseUri, '/'), false);
    }

    /**
     * Resolve a single path value against the base URI.
     *
     * @param mixed  $path    The raw `svgPath` value.
     * @param string $baseUri The theme URL (trailing slash optional).
     * @return mixed The resolved string, or $path unchanged when it is not a
     *               non-empty relative string.
     */
    public static function resolvePath(mixed $path, string $baseUri): mixed
    {
        if (!is_string($path) || $path === '') {
            return $path;
        }

        if (preg_match('/^[a-z][a-z0-9+.-]*:/i', $path) === 1) {
            return $path;
        }

        if ($path[0] === '/') {
            // Root-relative ('/x') and protocol-relative ('//host/x').
            return $path;
        }

        if (str_starts_with($path, './')) {
            $path = substr($path, 2);
        }

        return rtrim($baseUri, '/') . '/' . $path;
    }

    /**
     * @param array  $node      Any array in the config tree.
     * @param string $baseUri   Base URI without a trailing slash.
     * @param bool   $isOptions True when $node is a field's `options` array.
     */
    private static function walk(array $node, string $baseUri, bool $isOptions): array
    {
        foreach ($node as $key => $value) {
            if (!is_array($value)) {
                if ($isOptions && $key === 'svgPath') {
                    $node[$key] = self::resolvePath($value, $baseUri);
                }
                continue;
            }

            $node[$key] = self::walk($value, $baseUri, $key === 'options');
        }

        return $node;
    }
}
