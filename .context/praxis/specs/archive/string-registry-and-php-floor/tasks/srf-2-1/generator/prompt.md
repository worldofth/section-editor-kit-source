# Generator: srf-2-1 — Shared ArrayRegistry strict-getter trait in sek-core + unit tests

You are a generator implementing the shared retrieval utility that Phases 3–5 of this spec consume. Your job is to build a single trait — `SEK\Core\Support\ArrayRegistry` — that provides one variadic strict getter over a keyed array of values-or-closures, and a unit test that pins its behaviour. This is net-new PHP; you are not migrating or refactoring existing code. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

The spec reshapes two string registries (`DocsLinks`, `Strings` free + pro) from one-static-method-per-value into keyed arrays retrieved through a single strict getter. That getter's lookup + closure-resolution + loud-on-missing logic must be written **once** so all three registry classes `use` it. `sek-core` (`packages/sek-core/`, namespace `SEK\Core\`) is the only package both plugins already depend on across the free/pro boundary, so it is the trait's home. Phases 3, 4, and 5 will each `use SEK\Core\Support\ArrayRegistry;` and implement only their own `entries()` data — so this trait is the load-bearing contract for the entire reshape. Get it exactly right.

## What to build

Two net-new files.

### 1. The trait — `packages/sek-core/src/Support/ArrayRegistry.php`

Create the `Support/` subdirectory (it does not exist yet — `packages/sek-core/src/` currently holds only `Contracts/` and `ValueObjects/`). The file declares `trait ArrayRegistry` in namespace `SEK\Core\Support`.

**Follow the sek-core file-header convention** (read `packages/sek-core/src/Contracts/ExtensionRegistry.php` to confirm): `<?php`, a blank line, `declare(strict_types=1);`, a blank line, the `namespace SEK\Core\Support;` line, then the type declaration with its opening brace on its own line (Allman style). Carry a short docblock explaining the trait's contract.

**The trait provides one public method and requires one abstract supplier:**

```php
abstract protected static function entries(): array;

public static function get(string $key, mixed ...$args): string
```

`entries()` is the abstract each consuming class implements — it returns `array<string, string|\Closure>`, **built at call time** (the consuming class will return it from a method body, never a `const`/static default). Your trait does not implement `entries()`; it declares it abstract so any class that `use`s the trait must supply it.

**`get()` behaviour — implement exactly this:**

1. Fetch the entries once: `$entries = static::entries();` (use `static::`, not `self::`, so late static binding resolves to the consuming class).
2. **Loud on unknown key** — if `$key` is not present (use `array_key_exists($key, $entries)`, not `isset`, so a legitimately-`null`... — actually entries are never null here, but `array_key_exists` is the correct key-presence primitive):
   - When `defined('WP_DEBUG') && WP_DEBUG` is true: `throw new \OutOfBoundsException("Unknown registry key: {$key}");`
   - Otherwise: `error_log(...)` a message naming the missing key and the calling class (`static::class`), then `return $key;` — a **visible, non-empty sentinel**. Never return `''` / silent-empty (93 call sites feed getter results straight into escaped echo; a blank return is an invisible-UI hazard the whole strict-getter design exists to prevent).
3. **Resolve the value** — let `$value = $entries[$key];`. If `$value instanceof \Closure`, `return $value(...$args);` (spread the variadic args into the closure). Otherwise `return $value;` (the stored constant string, verbatim).

**Do NOT memoize** `entries()` or any resolved value. A memo would freeze translated bytes at first call, and a `switch_to_locale()` mid-request would then serve stale strings. Rebuild per call — the arrays are small and admin-render-path cheap. If you feel tempted to add a static `$cache`, don't; the per-call rebuild is a deliberate correctness choice, not an oversight to optimise.

The return type is always `string`. Constant entries return their string; closure entries must return a string (the consuming classes' closures wrap `sprintf(__())` / `_n()` which yield strings).

### 2. The test — `site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php`

sek-core has **no test harness of its own** (no `phpunit.xml`, no `tests/`, no `require-dev`). Its `src/` classes are autoloadable from within the free plugin via the symlinked Composer path repository, so the trait's test runs through the **free plugin's** PHPUnit suite. Create the net-new `tests/Support/` subdirectory under the free plugin.

**Follow the free-plugin test convention** (read `tests/DocsLinksTest.php` to confirm): `<?php`, a blank line, then `namespace SEK\Tests\Support;` (maps to `SEK\Tests\` → `tests/` per the free plugin's `autoload-dev`, so the `Support` sub-namespace matches the `tests/Support/` path). **No `declare(strict_types=1)`** here — the free-plugin test files do not use it (only sek-core's `src/` does). The class `extends \WP_UnitTestCase` (leading-backslash FQN). Assertions are `assertSame`, expected-first, matching `DocsLinksTest`.

**Define a small fixture class in the test file** that `use`s the trait and supplies a fixed `entries()` — e.g. a constant entry, a single-arg closure entry, a two-arg closure entry, and (to prove the `_n()`-style path) a count-driven closure. Then write test methods (snake_case `test_*` names, `: void` return) covering these edge cases:

- **Constant entry returns verbatim**: `get('someConstant')` returns the exact stored string.
- **Closure entry resolves with args**: `get('greeting', 'World')` (or similar) returns the computed string; a two-arg closure `get('pair', 'a', 'b')` proves `...$args` spreads correctly.
- **Count-driven closure returns singular vs plural**: a `_n()`-style closure (or a plain count-branching closure — you need not require WP i18n to be loaded for the fixture; a `$n === 1 ? 'item' : 'items'` closure exercises the same variadic-count path) returns the singular form for count 1 and the plural for count 2.
- **Unknown key throws under `WP_DEBUG`**: assert `get('nope')` throws `\OutOfBoundsException`. `WP_DEBUG` is defined `true` in the WP test bootstrap, so this branch is the one the test suite naturally exercises; use `expectException(\OutOfBoundsException::class)`.
- **Unknown key returns the key (sentinel) when `WP_DEBUG` is false**: this is the harder branch to reach because the test harness defines `WP_DEBUG` true. Document the branch in a comment and, if practical within the harness, exercise it (e.g. via a fixture method that calls the non-throwing path directly, or a runkit-free approach). If it is not reachable without redefining a constant, assert the throwing branch and note in your handoff that the `error_log`+return-key branch is covered by inspection rather than execution — do not fake coverage.

## Runtime-read list

Read these before writing. Line numbers are advisory; locate by structural marker.

- `packages/sek-core/src/Contracts/ExtensionRegistry.php` — the sek-core file-header + namespace + Allman-brace + `declare(strict_types=1)` style your trait must mirror.
- `packages/sek-core/composer.json` — confirms the `SEK\Core\` PSR-4 root at `src/` (so `SEK\Core\Support\ArrayRegistry` resolves to `src/Support/ArrayRegistry.php`). Note there is no `autoload-dev`/`require-dev`/`scripts` here — do not add any; the trait needs none.
- `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — the `\WP_UnitTestCase` test-method pattern, the `SEK\Tests` namespace shape, the no-`declare(strict_types=1)` header, and the `assertSame` expected-first assertion style to mirror for `ArrayRegistryTest`.
- `site/web/app/plugins/section-editor-kit/composer.json` — confirms `SEK\Tests\` → `tests/` (`autoload-dev`), so `tests/Support/ArrayRegistryTest.php` needs namespace `SEK\Tests\Support`.

## Boundaries

- Build only the trait file and the test file (plus their two net-new directories). Do **not** touch `DocsLinks.php`, `Strings.php`, or any call site — the actual registry conversions are Phases 3–5, not this task.
- Do **not** add a `scripts` block, `require-dev`, or a `phpunit.xml` to `packages/sek-core/` — the trait ships as pure `src/` and its test runs via the free plugin's existing suite.
- Do **not** memoize. (Restating because it is the one subtle correctness trap.)
- Do **not** implement `entries()` in the trait — it is abstract; only the fixture (in the test) and the future registry classes supply it.

## Verification before you hand off

- `packages/sek-core/src/Support/ArrayRegistry.php` exists, declares `trait ArrayRegistry` in `namespace SEK\Core\Support`, carries `declare(strict_types=1)` + Allman braces, declares `abstract protected static function entries(): array`, and implements `public static function get(string $key, mixed ...$args): string` with the exact loud-on-missing + closure-resolution behaviour above.
- `site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php` exists in `namespace SEK\Tests\Support`, extends `\WP_UnitTestCase`, and covers constant / single-arg closure / multi-arg closure / count-branch / unknown-key-throws (and documents the non-throwing sentinel branch).
- Run a quick sanity grep that no memoization crept in: `rg -n 'static \$' packages/sek-core/src/Support/ArrayRegistry.php` should return nothing (no static cache variable).

## Output

After completing both files, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record both files created and the two new directories, note the "static context declined" decision for the four canonical files (read live, not staged), and state explicitly how the unknown-key-when-`WP_DEBUG`-false branch is covered (executed vs by-inspection).

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
