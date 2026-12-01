<?php

declare(strict_types=1);

namespace SEKEditor\Core\Support;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Shared strict-getter contract for keyed string registries.
 *
 * A consuming class provides `entries()` — a keyed array of constant strings
 * or closures (`array<string, string|\Closure>`), rebuilt fresh on every
 * call rather than cached, so a mid-request `switch_to_locale()` is honoured
 * instead of serving translated bytes frozen at first call.
 *
 * `get()` resolves a key against that array: a constant string entry is
 * returned verbatim, a `\Closure` entry is invoked with the variadic `$args`
 * spread in and its return value used. An unknown key never resolves to a
 * silent empty string in escaped output: it throws under `WP_DEBUG`, and
 * otherwise returns the key itself as a visible sentinel. The debug/production
 * branch is selected via the `isDebug()` seam so both arms are exercisable
 * under test.
 */
trait ArrayRegistry
{
    /**
     * Return the keyed array of entries this registry serves.
     *
     * Built at call time by the consuming class — never a `const` or a
     * cached static default — so late static binding and per-request
     * locale changes are always reflected.
     *
     * @return array<string, string|\Closure>
     */
    abstract protected static function entries(): array;

    /**
     * Resolve `$key` against `entries()`, spreading `$args` into a closure
     * entry, or returning a constant entry verbatim.
     *
     * Unknown keys throw under `WP_DEBUG`; otherwise the key itself is
     * returned as a visible sentinel.
     */
    public static function get(string $key, mixed ...$args): string
    {
        $entries = static::entries();

        if (!array_key_exists($key, $entries)) {
            if (static::isDebug()) {
                throw new \OutOfBoundsException('Unknown registry key: ' . esc_html($key));
            }

            return $key;
        }

        $value = $entries[$key];

        if ($value instanceof \Closure) {
            return $value(...$args);
        }

        return $value;
    }

    /**
     * Whether an unknown-key miss should throw (debug builds) rather than
     * return the key sentinel (production builds).
     *
     * Defaults to WordPress's `WP_DEBUG`, so production behaviour is
     * unchanged. Extracted as a `protected static` seam purely for
     * testability: the WP test bootstrap pins `WP_DEBUG` true for the whole
     * run and PHP cannot redefine a defined constant mid-run, so without a
     * seam the non-throwing sentinel arm can never execute under test. A
     * fixture overrides this predicate to exercise that branch.
     */
    protected static function isDebug(): bool
    {
        return defined('WP_DEBUG') && WP_DEBUG;
    }
}
