<?php

namespace SEKEditor\Tests\Support;

use SEKEditor\Core\Support\ArrayRegistry;

/**
 * Fixture registry exercising every entry shape ArrayRegistry::get() must
 * resolve: a constant string, a single-arg closure, a two-arg closure, and
 * a count-branching closure standing in for a `_n()`-style plural.
 */
class ArrayRegistryFixture
{
    use ArrayRegistry;

    protected static function entries(): array
    {
        return [
            'someConstant' => 'a constant value',
            'greeting' => static fn (string $name): string => "Hello, {$name}!",
            'pair' => static fn (string $a, string $b): string => "{$a}-{$b}",
            'itemCount' => static fn (int $n): string => $n === 1 ? 'item' : 'items',
        ];
    }
}

/**
 * Fixture that overrides the `isDebug()` seam to false, standing in for a
 * production (WP_DEBUG-off) build so the non-throwing unknown-key arm —
 * return-the-key sentinel — can be exercised under a test bootstrap that
 * otherwise pins WP_DEBUG true for the whole run.
 */
class ArrayRegistryNonDebugFixture
{
    use ArrayRegistry;

    protected static function entries(): array
    {
        return [
            'someConstant' => 'a constant value',
        ];
    }

    protected static function isDebug(): bool
    {
        return false;
    }
}

class ArrayRegistryTest extends \WP_UnitTestCase
{
    public function test_constant_entry_returns_verbatim(): void
    {
        $this->assertSame('a constant value', ArrayRegistryFixture::get('someConstant'));
    }

    public function test_single_arg_closure_entry_resolves_with_args(): void
    {
        $this->assertSame('Hello, World!', ArrayRegistryFixture::get('greeting', 'World'));
    }

    public function test_multi_arg_closure_spreads_variadic_args(): void
    {
        $this->assertSame('a-b', ArrayRegistryFixture::get('pair', 'a', 'b'));
    }

    public function test_count_driven_closure_returns_singular_for_one(): void
    {
        $this->assertSame('item', ArrayRegistryFixture::get('itemCount', 1));
    }

    public function test_count_driven_closure_returns_plural_for_two(): void
    {
        $this->assertSame('items', ArrayRegistryFixture::get('itemCount', 2));
    }

    public function test_unknown_key_throws_under_wp_debug(): void
    {
        // The WP test bootstrap defines WP_DEBUG true, so the default
        // isDebug() seam returns true and this is the throwing branch.
        $this->expectException(\OutOfBoundsException::class);

        ArrayRegistryFixture::get('nope');
    }

    // ── Non-throwing sentinel branch (production / WP_DEBUG false) ────
    //
    // ArrayRegistry::get() has a second unknown-key branch — when the
    // `isDebug()` seam is false, it returns the key itself as a visible
    // sentinel instead of throwing (no log: production stays silent). The WP test
    // bootstrap pins WP_DEBUG true for the whole run and PHP cannot redefine
    // a defined constant mid-run, so the branch is reached here via the
    // ArrayRegistryNonDebugFixture, whose isDebug() override returns false.
    // This exercises the production arm that actually protects the escaped
    // echo call sites, confirming it returns the non-empty key sentinel
    // (never a silent empty string).
    public function test_unknown_key_returns_key_sentinel_when_not_debug(): void
    {
        $this->assertSame(
            'missingKey',
            ArrayRegistryNonDebugFixture::get('missingKey'),
            'non-debug unknown-key miss returns the key itself as a visible sentinel'
        );
    }

    public function test_unknown_key_exception_message_escapes_the_key(): void
    {
        $this->expectException(\OutOfBoundsException::class);
        $this->expectExceptionMessage('Unknown registry key: &lt;b&gt;');

        ArrayRegistryFixture::get('<b>');
    }
}
