<?php

declare(strict_types=1);

namespace SEKEditor\Tests\Migrations;

use SEKEditor\Migrations\Path;

/**
 * Tests for SEKEditor\Migrations\Path — the path ↔ dotted-string utility.
 *
 * Canonical fixture table mirrors path.test.ts's it.each block byte-for-byte.
 * Any change to either table must be reflected in the other.
 */
class PathTest extends \WP_UnitTestCase
{
    // =========================================================================
    // Data providers
    // =========================================================================

    /**
     * Returns the canonical fixture cases shared with the TypeScript test suite.
     * Shape: [[dottedString, [pathArray]], ...]
     *
     * @return array<string, array{string, array<int|string>}>
     */
    public function canonicalFixtures(): array
    {
        return [
            'single segment (string)'          => ['heading', ['heading']],
            'single segment (numeric)'         => ['0', [0]],
            'two segments'                     => ['tabs.seo', ['tabs', 'seo']],
            'three segments, all strings'      => ['tabs.seo.meta_title', ['tabs', 'seo', 'meta_title']],
            'mixed strings and numbers'        => ['fields.2.value', ['fields', 2, 'value']],
            'underscore in segment'            => ['old_subhead', ['old_subhead']],
            'hyphen in segment'               => ['meta-desc', ['meta-desc']],
        ];
    }

    // =========================================================================
    // Canonical fixture round-trips
    // =========================================================================

    /**
     * @dataProvider canonicalFixtures
     * @param string $dotted
     * @param array<int|string> $path
     */
    public function test_pathToDotted(string $dotted, array $path): void
    {
        $this->assertSame($dotted, Path::pathToDotted($path));
    }

    /**
     * @dataProvider canonicalFixtures
     * @param string $dotted
     * @param array<int|string> $path
     */
    public function test_dottedToPath(string $dotted, array $path): void
    {
        $this->assertSame($path, Path::dottedToPath($dotted));
    }

    // =========================================================================
    // Empty input round-trips
    // =========================================================================

    public function test_empty_string_returns_empty_path(): void
    {
        $this->assertSame([], Path::dottedToPath(''));
    }

    public function test_empty_path_returns_empty_string(): void
    {
        $this->assertSame('', Path::pathToDotted([]));
    }

    // =========================================================================
    // Invalid input throws
    // =========================================================================

    public function test_throws_on_leading_dot(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('invalid dotted path: .foo');
        Path::dottedToPath('.foo');
    }

    public function test_throws_on_trailing_dot(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('invalid dotted path: foo.');
        Path::dottedToPath('foo.');
    }
}
