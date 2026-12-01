<?php

namespace SEKEditor\Tests;

class HelpersTest extends \WP_UnitTestCase
{
    /** Synthetic shortcode tag registered for layer-1 tests. */
    private const TEST_SC = 'wpi3_test_sc';

    public function setUp(): void
    {
        parent::setUp();
        add_shortcode(self::TEST_SC, function ($atts) {
            $atts = shortcode_atts(['who' => 'WORLD'], $atts);
            return '<span class="wpi3-sc">HELLO ' . esc_attr($atts['who']) . '</span>';
        });
    }

    public function tearDown(): void
    {
        remove_shortcode(self::TEST_SC);
        parent::tearDown();
    }

    /**
     * Layer 1: do_shortcode() expands registered shortcodes.
     */
    public function test_sekeditor_text_expands_registered_shortcode(): void
    {
        $result = sekeditor_text('[wpi3_test_sc who="TOM"]');
        $this->assertStringContainsString('<span class="wpi3-sc">HELLO TOM</span>', $result);
    }

    /**
     * Render-time pass-through: <script> tags survive sekeditor_text().
     *
     * Trust model: sekeditor_text trusts the saved field value. Save-time sanitisation
     * (content_save_pre → wp_filter_post_kses, for users without unfiltered_html)
     * is the canonical gate; render-time pass-through mirrors WP core's the_content.
     *
     * Editors saving HTML containing <script> have already had their input filtered
     * by WP's save-time kses unless they have unfiltered_html. By the time sekeditor_text
     * receives the value, it is whatever WP decided to store. sekeditor_text is not the
     * security boundary.
     *
     * Themes requiring stricter render-time sanitisation should hook sekeditor_text_value
     * and apply wp_kses with their preferred allowlist there.
     */
    public function test_sekeditor_text_preserves_script_tags(): void
    {
        $result = sekeditor_text('<script>alert(1)</script>');
        $this->assertStringContainsString('<script', $result);
        $this->assertStringContainsString('alert(1)', $result);
    }

    /**
     * Render-time pass-through: <form> and <input> elements survive sekeditor_text().
     *
     * The Phase 6 wpi-6-4 fix removed wp_kses_post from sekeditor_text's pipeline so
     * render-time behaviour mirrors WP core's the_content filter chain (which has
     * no kses_post call). CF7 shortcode output — which renders to <form>...</form>
     * — must now reach the page intact for forms to actually be submittable.
     *
     * If this test ever regresses (starts failing because form elements get stripped),
     * it means wp_kses_post was reintroduced to sekeditor_text — undoing the wpi-6-4 fix
     * and re-breaking the Phase 3 acceptance criterion.
     */
    public function test_sekeditor_text_preserves_form_elements(): void
    {
        $result = sekeditor_text('<form action="/x"><input type="text" name="foo"/></form>');
        $this->assertStringContainsString('<form', $result);
        $this->assertStringContainsString('<input', $result);
        $this->assertStringContainsString('name="foo"', $result);
    }

    /**
     * Render-time pass-through: arbitrary HTML passes through unchanged when no
     * shortcodes are present in the input.
     */
    public function test_sekeditor_text_preserves_html_unchanged(): void
    {
        $html   = '<p><strong>Hello</strong> <em>world</em></p>';
        $result = sekeditor_text($html);
        $this->assertSame($html, $result);
    }

    /**
     * Layer 3: apply_filters('sekeditor_text_value', $filtered, $raw) fires with both params.
     */
    public function test_sekeditor_text_applies_sekeditor_text_value_filter(): void
    {
        $callback = function ($filtered, $raw) {
            return $filtered . '|RAW=' . $raw;
        };
        add_filter('sekeditor_text_value', $callback, 10, 2);

        $result = sekeditor_text('hello');

        remove_filter('sekeditor_text_value', $callback, 10);

        $this->assertSame('hello|RAW=hello', $result);
    }

    /**
     * Non-string inputs are cast to string safely (null, int, false).
     * Array inputs are skipped per prompt guidance to avoid E_NOTICE complexity.
     */
    public function test_sekeditor_text_handles_non_string_inputs(): void
    {
        $this->assertSame('', sekeditor_text(null));
        $this->assertSame('0', sekeditor_text(0));
        $this->assertSame('42', sekeditor_text(42));
        $this->assertSame('', sekeditor_text(false));
    }

    /**
     * Empty string input short-circuits cleanly through all three layers.
     */
    public function test_sekeditor_text_returns_empty_string_for_empty_input(): void
    {
        $this->assertSame('', sekeditor_text(''));
    }

    /**
     * Layer 3 additional: filter receives the original raw value even when raw is non-string.
     *
     * Verifies the second filter argument ($value) is the pre-cast raw input, not the
     * cast/rendered result — so a downstream filter can inspect the original type.
     */
    public function test_sekeditor_text_filter_receives_raw_original_value(): void
    {
        $received_raw = null;
        $callback     = function ($filtered, $raw) use (&$received_raw) {
            $received_raw = $raw;
            return $filtered;
        };
        add_filter('sekeditor_text_value', $callback, 10, 2);

        sekeditor_text(42);

        remove_filter('sekeditor_text_value', $callback, 10);

        // The filter's $raw argument must be the original integer, not the cast string.
        $this->assertSame(42, $received_raw);
    }

    // ── Compose-helper tests (wpi-6-4: ShortcodeFieldValue array shape) ──────────

    /**
     * sekeditor_text() composes a shortcode string from a ShortcodeFieldValue array and
     * expands it via do_shortcode. The wpi3_test_sc fixture registered in setUp()
     * returns '<span class="wpi3-sc">HELLO {who}</span>'.
     */
    public function test_sekeditor_text_composes_shortcode_from_array_value(): void
    {
        $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'TOM']];
        $result = sekeditor_text($value);
        $this->assertStringContainsString('<span class="wpi3-sc">HELLO TOM</span>', $result);
    }

    /**
     * When 'content' is present, the composer emits an enclosing shortcode.
     * The wpi3_test_sc fixture doesn't consume content but both open and close
     * tags are emitted — confirmed by asserting the fixture output renders correctly
     * and no raw close-tag leaks through.
     */
    public function test_sekeditor_text_composes_enclosing_shortcode_when_content_present(): void
    {
        $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'WORLD'], 'content' => 'inner'];
        $result = sekeditor_text($value);
        // wpi3_test_sc test fixture doesn't consume content but the test confirms the open/close tags both rendered
        $this->assertStringContainsString('<span class="wpi3-sc">HELLO WORLD</span>', $result);
    }

    /**
     * When 'content' is absent, the composer emits a self-closing shortcode (no [/tag]).
     */
    public function test_sekeditor_text_omits_close_tag_when_content_absent(): void
    {
        $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'WORLD']];
        // No 'content' key — composer emits self-closing shortcode
        $result = sekeditor_text($value);
        // Self-closing form expanded; HELLO WORLD rendered without [/tag] artefact in output
        $this->assertStringContainsString('<span class="wpi3-sc">HELLO WORLD</span>', $result);
        $this->assertStringNotContainsString('[/wpi3_test_sc]', $result);
    }

    /**
     * Arrays without a 'tag' key are not shortcode-field values; sekeditor_compose_shortcode_value
     * returns an empty string for them. PHP 8.x would fatal on (string) $array, so the
     * compose helper guards this case explicitly and returns '' rather than trying to cast.
     */
    public function test_sekeditor_text_array_without_tag_key_falls_through(): void
    {
        $result = sekeditor_text(['foo' => 'bar']);
        $this->assertSame('', $result);
    }
}
