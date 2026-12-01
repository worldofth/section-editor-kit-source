# Integration Sites — ifm-5-2

This file enumerates the exact paths and conventions for placing the PHP runner and its PHPUnit test class within the premium plugin tree. The conventions are pinned by existing premium-plugin classes (`GlobalSectionsRepository`, `SectionWalker`, `UsageIndexer`); follow them exactly.

## 1. New file: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`

### Namespace and class declaration

```php
<?php

declare(strict_types=1);

namespace WCEPro\Migrations;

use WCE\Migrations\Path;

/**
 * Migration runner for the inactive-fields-and-migrations feature (PHP side).
 *
 * Mirrors the TypeScript implementation at src/lib/migrations/runner.ts byte-for-byte
 * at the output level. The shared fixture file at tests/fixtures/migrations/parity-cases.json
 * pins the contract across both languages; any drift between this class and the TS runner
 * is a CI failure surfaced by the fixture-driven parity tests.
 *
 * No WordPress dependencies. Pure PHP read-modify-return over plain associative arrays.
 * The runner does NOT write to post meta — that is FR-13's write strategy implemented
 * in ifm-6-3. This class is the transform-only side of the contract.
 */
final class Runner
{
    public const REASON_TARGET_MISSING  = 'target-missing';
    public const REASON_TARGET_IS_ARRAY = 'target-is-array';
    public const REASON_SOURCE_MISSING  = 'source-missing';

    /** @var list<string> */
    private const ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children'];

    /**
     * @param array<string, mixed> $values
     * @param array<string, mixed> $lostValues
     * @param array<int, array<string, mixed>> $fieldConfigs
     * @param array<int, array<string, mixed>> $migrations
     * @return array{values: array<string, mixed>, lostValues: array<string, mixed>, failures: list<array<string, mixed>>}
     */
    public function migrateAfterReconcile(
        array $values,
        array $lostValues,
        array $fieldConfigs,
        array $migrations
    ): array {
        // ... implementation ...
    }

    // ... private helpers (resolveFieldConfig, getAtPath, setAtPath, deleteAtPath,
    //     getNestedAtPath, setNestedAtPath, deleteNestedAtPath) ...
}
```

### File location

- **Host path**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`
- **Container path**: `/var/www/html/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`

### PSR-4 autoload

Premium plugin's `composer.json` already declares:

```json
"autoload": {
  "psr-4": {
    "WCEPro\\": "includes/"
  }
}
```

`WCEPro\Migrations\Runner` resolves to `includes/Migrations/Runner.php` automatically. No autoload regeneration needed for runtime loading. The free plugin's autoload (`WCE\` → its own `includes/`) is registered separately; both autoloaders are active during PHPUnit runs.

If `composer dump-autoload` is needed to refresh the optimised classmap, run via `make composer dump-autoload` (from `docker/.../docker-compose.yml`'s php-cli service). But for development this is rarely necessary — PSR-4 lookup resolves at class-load time.

### `use WCE\Migrations\Path;` discipline

The runner consumes ifm-1-2's `WCE\Migrations\Path` directly via a `use` import. This is the free→premium dependency direction (assumption A4 in `spec.md`). Do NOT:

- Re-implement `dottedToPath` inside the runner (duplicates ifm-1-2's work and creates a drift vector).
- Inject `Path` via a constructor argument (over-engineering for a static-method utility).
- Call `\WCE\Migrations\Path::dottedToPath(...)` with the leading-backslash absolute namespace form (the `use` import is cleaner).

The static-method call `Path::dottedToPath($s)` is the convention.

### Existing premium class shape references

Read these existing files to absorb the conventions:

- **`includes/SectionWalker.php`** — pure-PHP utility class with no WordPress dependencies. Demonstrates the namespace, the typed-array docblock style, the documentation-heavy class docblock at the top. Closest shape match for the runner.
- **`includes/GlobalSectionsRepository.php`** — slightly more complex (has $wpdb interaction), but demonstrates the convention of declaring class constants and named arrays. The runner mirrors the discipline of explicit class-constants for sentinel strings.

## 2. New file: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`

### Namespace and class declaration

```php
<?php

declare(strict_types=1);

namespace WCEPro\Tests\Migrations;

use WCEPro\Migrations\Runner;

/**
 * Tests for WCEPro\Migrations\Runner — the PHP migration runner.
 *
 * tests/fixtures/migrations/parity-cases.json is the canonical source of truth
 * for TS↔PHP migration runner parity; any drift is a finding.
 *
 * The fixture file is read by both this PHPUnit class (via @dataProvider) and
 * src/lib/migrations/runner.test.ts (via Vitest it.each). Both must assert
 * byte-identical output for every fixture case; any divergence is a parity failure.
 *
 * Note on associative-vs-list distinction in PHP: PHP's json_decode returns
 * both `{}` and `[]` as empty PHP arrays. The empty-array shape distinction
 * (JSON object vs JSON array) is therefore not enforceable at the PHP-comparison
 * level. The TS test enforces it; this PHP test verifies the runner produces
 * the right key-set when non-empty and the empty case when empty, which is
 * sufficient for parity at the meaningful semantic level.
 */
final class RunnerTest extends \WP_UnitTestCase
{
    /** @var array<int, array<string, mixed>> */
    private static array $fixtureCases;

    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();

        $fixturePath = self::resolveFixturePath();
        $json        = file_get_contents($fixturePath);
        if ($json === false) {
            throw new \RuntimeException("Could not read fixture file at: {$fixturePath}");
        }
        $decoded            = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        self::$fixtureCases = $decoded['cases'];
    }

    private static function resolveFixturePath(): string
    {
        // RunnerTest lives at:
        //   site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
        // The fixture lives at:
        //   tests/fixtures/migrations/parity-cases.json
        // Six levels up from __DIR__ lands at the repo root (/var/www/html in container).
        $candidate = __DIR__ . '/../../../../../../tests/fixtures/migrations/parity-cases.json';
        $resolved  = realpath($candidate);
        if ($resolved === false) {
            throw new \RuntimeException(
                "Fixture path does not resolve from __DIR__: {$candidate}"
            );
        }
        return $resolved;
    }

    /**
     * @return iterable<string, array{0: array<string, mixed>}>
     */
    public function fixtureCases(): iterable
    {
        // setUpBeforeClass has not run yet at @dataProvider-collection time, so
        // we must read the fixture independently here. Use the same resolution.
        $fixturePath = self::resolveFixturePath();
        $decoded     = json_decode(file_get_contents($fixturePath), true, 512, JSON_THROW_ON_ERROR);
        foreach ($decoded['cases'] as $case) {
            yield $case['name'] => [$case];
        }
    }

    /**
     * @dataProvider fixtureCases
     * @param array<string, mixed> $case
     */
    public function test_fixture_case_parity(array $case): void
    {
        $runner = new Runner();
        $result = $runner->migrateAfterReconcile(
            $case['input']['values'],
            $case['input']['lostValues'],
            $case['input']['fieldConfigs'],
            $case['input']['migrations'],
        );

        $this->assertSame($case['expected']['values'],     $result['values'],     'values diverge from fixture');
        $this->assertSame($case['expected']['lostValues'], $result['lostValues'], 'lostValues diverge from fixture');
        $this->assertSame($case['expected']['failures'],   $result['failures'],   'failures diverge from fixture');
    }
}
```

### File location

- **Host path**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`
- **Container path**: `/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`

### PSR-4 test autoload

Premium plugin's `composer.json` already declares:

```json
"autoload-dev": {
  "psr-4": {
    "WCEPro\\Tests\\": "tests/"
  }
}
```

`WCEPro\Tests\Migrations\RunnerTest` resolves to `tests/Migrations/RunnerTest.php` automatically. ifm-1-2 already validated subdirectory discovery works for `WCE\Tests\Migrations\PathTest` in the free plugin (mirror pattern); no autoloader regeneration is needed for the test class to discover at PHPUnit load time.

If after writing the file `--list-tests` does not show `RunnerTest::test_fixture_case_parity`, run `make composer dump-autoload-dev` and retry. Per the Makefile, `make composer dump-autoload-dev` is the canonical refresh command for the dev autoloader.

### Existing test shape references

- **`tests/SectionWalkerTest.php`** — purest reference: pure-PHP test, no WordPress globals needed, fixture-style assertion patterns. Closest shape match for RunnerTest.
- **`tests/UsageIndexerTest.php`** — uses `WP_UnitTestCase` because UsageIndexer interacts with `$wpdb`. RunnerTest doesn't need WP globals, but extending `WP_UnitTestCase` is harmless and provides the standard PHPUnit machinery; matches premium-test conventions.
- **`site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`** (free plugin) — the `@dataProvider` pattern reference. Note the test methods receive the provider's array entries as arguments; the provider returns `array<string, array{0: <type>, 1: <type>, ...}>`. Mirror this shape.

### Why `@dataProvider` not `it.each`-style

PHP doesn't have Vitest's `it.each`. The closest equivalent is `@dataProvider`, which generates one test method invocation per provider entry. The key benefit for parity: `--testdox` output shows one line per fixture case with the case name (because `yield $case['name'] => [$case]` makes the case name the data-set key). This is the shape the evaluator's `--testdox` named-test verification depends on.

## 3. Fixture-file path resolution

The fixture lives at the repo root, NOT inside either plugin's tree. From `RunnerTest.php`:

```
__DIR__ = /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations
       ../../../../../../tests/fixtures/migrations/parity-cases.json
       = /var/www/html/tests/fixtures/migrations/parity-cases.json
```

Six `../` levels up land at `/var/www/html`. Verify with `realpath()` — if it returns `false`, the path is wrong; throw a `\RuntimeException` with a clear message rather than silently no-op-ing (don't `markTestSkipped` — a fixture-resolution failure is a test infrastructure bug, not a "this test doesn't apply" signal).

The `host-vs-container-path-discipline` lesson is in play: the path resolution must work inside the Docker container, where the repo root is `/var/www/html`. From the host filesystem the repo root is `/data/projects/wp-component-editor` — but `make test` runs inside the container, so the canonical resolution is the container path. The `__DIR__` + `realpath()` pattern works in both locations because PHP's `__DIR__` is the filesystem path at runtime (host or container) and the relative `../../../../../../tests/fixtures/...` resolution is filesystem-agnostic.

## 4. Existing phpunit conventions

- The free plugin has `phpunit.xml.dist` at `site/web/app/plugins/wp-component-editor/phpunit.xml.dist`. The free suite runs through this config.
- The premium suite is invoked ad-hoc (per the Makefile `test` target) with `--bootstrap tests/bootstrap.php` pointing at the FREE plugin's bootstrap and the path argument `../wp-component-editor-pro/tests` as the discovery root.
- PHPUnit's default discovery recurses subdirectories — `RunnerTest.php` at `tests/Migrations/RunnerTest.php` is discovered without phpunit.xml.dist additions in the premium plugin.
- No new `phpunit.xml.dist` should be created for the premium plugin. Adding one would change the suite-invocation contract Makefile establishes; flag as a deviation if you find yourself needing one.

## 5. Out-of-scope reminders

- **Do NOT write to `wp_postmeta`**. The runner is transform-only. `wp_save_post_revision`, `update_post_meta`, `UsageIndexer::index_post` calls are FR-13's territory in ifm-6-3. If the runner has a `write()` or `apply()` method that touches `$wpdb`, that's scope expansion.
- **Do NOT add REST endpoints**. ifm-6-1 owns REST.
- **Do NOT modify ifm-5-1's fixture file**. If you find an edge case that requires fixture changes, that's a deviation; the right path is to flag it in the deviation section of the generator-result handoff and (if approved by the human at orchestration time) revisit ifm-5-1.
- **Do NOT modify ifm-1-2's `WCE\Migrations\Path` class**. If the PHP runner needs a path-utility extension, that's a deviation; same flagging rule.
- **Do NOT modify any TypeScript file**. The TS test already reads the fixture; if the PHP test reads the same fixture and asserts the same expected values, both pass independently.

## 6. Validation commands the generator should run informally

Before declaring the task done, run:

```bash
# Discover that the test class is loaded
make composer dump-autoload-dev
# (only if autoload needs refreshing — try without first)

# Confirm the test class appears in PHPUnit's discovery
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --list-tests ../wp-component-editor-pro/tests/Migrations"

# Run only the new test class to iterate quickly
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/Migrations"

# Full suite parity check (also runs the free suite)
make test
```

Per `make test`'s definition, the premium suite is gated by the `WP_TESTS_LOAD_WPCE_PRO` env var (so existing single-plugin tests are not affected by premium loading). The evaluator's `premium-suite-default-test` discipline applies to the SUITE invocation, not the per-test gating — `make test` runs both suites by default; that's the contract. Do not introduce per-class env-var gating inside RunnerTest.
