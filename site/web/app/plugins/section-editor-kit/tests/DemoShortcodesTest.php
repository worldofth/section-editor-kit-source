<?php

namespace SEKEditor\Tests;

use SEKEditor\DemoShortcodes;

/**
 * Tests for DemoShortcodes — the demo/fallback newsletter-signup shortcode
 * provider added in the Phase 8 review-fix to resolve finding L2 (the showcase
 * page rendered literal raw-shortcode text).
 */
class DemoShortcodesTest extends \WP_UnitTestCase
{
    private const TAG = 'sekeditor_newsletter_signup';

    public function tearDown(): void
    {
        remove_shortcode(self::TAG);
        parent::tearDown();
    }

    /**
     * register() claims the tag when nothing else has, and the composed
     * showcase shortcode expands to real markup rather than raw text.
     */
    public function test_registers_and_expands_showcase_shortcode(): void
    {
        remove_shortcode(self::TAG);
        (new DemoShortcodes())->register();

        $this->assertTrue(shortcode_exists(self::TAG));

        // Compose exactly the shape the callout stores (see the showcase fixture)
        // and expand it the same way sekeditor_text() does.
        $composed = sekeditor_compose_shortcode_value([
            'tag' => self::TAG,
            'atts' => ['source' => 'starterkit-showcase'],
            'content' => 'Get occasional notes on building sites that last.',
        ]);
        $rendered = do_shortcode($composed);

        // The raw shortcode string must NOT survive to the output.
        $this->assertStringNotContainsString('[' . self::TAG, $rendered);
        // The intro copy and an email input must be present.
        $this->assertStringContainsString('Get occasional notes on building sites that last.', $rendered);
        $this->assertStringContainsString('type="email"', $rendered);
    }

    /**
     * register() yields to a real provider that already claimed the tag.
     */
    public function test_does_not_override_existing_provider(): void
    {
        add_shortcode(self::TAG, fn() => 'REAL PROVIDER OUTPUT');

        (new DemoShortcodes())->register();

        $this->assertSame('REAL PROVIDER OUTPUT', do_shortcode('[' . self::TAG . ']'));
    }
}
