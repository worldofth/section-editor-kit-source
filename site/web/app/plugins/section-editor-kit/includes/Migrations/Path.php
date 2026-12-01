<?php

declare(strict_types=1);

// The handle-pattern constraint (^[a-zA-Z_][a-zA-Z0-9_-]*$) reserves '.' from
// handle names, so a segment never contains a literal dot and no escaping is needed.

namespace SEKEditor\Migrations;

if (! defined('ABSPATH')) {
    exit;
}

final class Path
{
    /**
     * Converts a path array to a dotted string.
     * An empty array returns an empty string.
     * Non-string values are cast to string (integers → their decimal string form).
     */
    public static function pathToDotted(array $path): string
    {
        return implode('.', array_map('strval', $path));
    }

    /**
     * Parses a dotted string back to a path array.
     * An empty string returns an empty array.
     * Segments matching /^(0|[1-9]\d*)$/ are coerced to int; all others remain string.
     *
     * @throws \InvalidArgumentException if the string has a leading or trailing dot.
     */
    public static function dottedToPath(string $s): array
    {
        if ($s !== '' && ($s[0] === '.' || $s[strlen($s) - 1] === '.')) {
            throw new \InvalidArgumentException('invalid dotted path: ' . esc_html($s));
        }

        if ($s === '') {
            return [];
        }

        $integerPattern = '/^(0|[1-9]\d*)$/';

        return array_map(function (string $segment) use ($integerPattern): int|string {
            if (preg_match($integerPattern, $segment) === 1) {
                return (int) $segment;
            }
            return $segment;
        }, explode('.', $s));
    }
}
