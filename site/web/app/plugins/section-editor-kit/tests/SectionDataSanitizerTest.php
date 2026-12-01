<?php

namespace SEKEditor\Tests;

use SEKEditor\SectionDataSanitizer;

/**
 * Unit tests for the pure, gate-free field-type-aware section-data sanitizer.
 *
 * The transform takes no user context, so no user factory / request state is
 * needed — every test constructs an input values-map + config-fields list
 * literally and asserts the neutralized output.
 */
class SectionDataSanitizerTest extends \WP_UnitTestCase
{
    // Common malicious payloads.
    private const SCRIPT = '<script>alert("xss")</script>';
    private const JS_URL = 'javascript:alert(document.cookie)';

    // ── Leaf field types ─────────────────────────────────────────────────────

    public function test_wysiwyg_preserves_rich_html_but_strips_script(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['body' => '<p>Hello <strong>world</strong></p>' . self::SCRIPT],
            [['type' => 'wysiwyg', 'handle' => 'body']]
        );

        $this->assertStringContainsString('<p>Hello <strong>world</strong></p>', $out['body']);
        $this->assertStringNotContainsString('<script', $out['body']);
    }

    public function test_textarea_uses_kses_and_strips_script(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['note' => '<em>keep</em>' . self::SCRIPT],
            [['type' => 'textarea', 'handle' => 'note']]
        );

        $this->assertStringContainsString('<em>keep</em>', $out['note']);
        $this->assertStringNotContainsString('<script', $out['note']);
    }

    public function test_textarea_strips_form_and_input(): void
    {
        // wp_kses_post deliberately drops <form>/<input> — expected and correct.
        $out = SectionDataSanitizer::sanitize(
            ['note' => '<p>ok</p><form><input name="x"></form>'],
            [['type' => 'textarea', 'handle' => 'note']]
        );

        $this->assertStringContainsString('<p>ok</p>', $out['note']);
        $this->assertStringNotContainsString('<form', $out['note']);
        $this->assertStringNotContainsString('<input', $out['note']);
    }

    public function test_text_strips_all_tags(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['heading' => '<b>Title</b>' . self::SCRIPT],
            [['type' => 'text', 'handle' => 'heading']]
        );

        $this->assertStringNotContainsString('<', $out['heading']);
        $this->assertStringNotContainsString('<script', $out['heading']);
    }

    public function test_email_reduced_to_plain_text(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['email' => '<b>a@b.com</b>'],
            [['type' => 'email', 'handle' => 'email']]
        );

        $this->assertSame('a@b.com', $out['email']);
    }

    public function test_password_reduced_to_plain_text(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['pw' => '<i>secret</i>'],
            [['type' => 'password', 'handle' => 'pw']]
        );

        $this->assertSame('secret', $out['pw']);
    }

    public function test_url_strips_javascript_scheme(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['link' => self::JS_URL],
            [['type' => 'url', 'handle' => 'link']]
        );

        // esc_url_raw rejects the javascript: scheme → empty string.
        $this->assertSame('', $out['link']);
    }

    public function test_url_preserves_valid_http_url(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['link' => 'https://example.com/page?a=1'],
            [['type' => 'url', 'handle' => 'link']]
        );

        $this->assertStringStartsWith('https://example.com/page', $out['link']);
    }

    public function test_oembed_strips_javascript_scheme(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['embed' => self::JS_URL],
            [['type' => 'oembed', 'handle' => 'embed']]
        );

        $this->assertSame('', $out['embed']);
    }

    public function test_color_returns_empty_for_non_hex(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['bg' => 'red; background:url(javascript:alert(1))'],
            [['type' => 'color', 'handle' => 'bg']]
        );

        // sanitize_hex_color returns null for a non-hex value.
        $this->assertNull($out['bg']);
    }

    public function test_color_preserves_valid_hex(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['bg' => '#ff0000'],
            [['type' => 'color', 'handle' => 'bg']]
        );

        $this->assertSame('#ff0000', $out['bg']);
    }

    public function test_number_switch_range_pass_through_untouched(): void
    {
        $input = ['count' => 42, 'enabled' => true, 'level' => 3.5];
        $out = SectionDataSanitizer::sanitize(
            $input,
            [
                ['type' => 'number', 'handle' => 'count'],
                ['type' => 'switch', 'handle' => 'enabled'],
                ['type' => 'range', 'handle' => 'level'],
            ]
        );

        $this->assertSame($input, $out);
    }

    public function test_unrecognised_type_defaults_to_sanitize_text_field(): void
    {
        $out = SectionDataSanitizer::sanitize(
            ['weird' => '<b>x</b>' . self::SCRIPT],
            [['type' => 'some-future-type', 'handle' => 'weird']]
        );

        $this->assertStringNotContainsString('<', $out['weird']);
    }

    // ── Nested-depth recursion parity (the load-bearing case) ────────────────

    /**
     * Returns the top-level neutralized value for a wysiwyg leaf carrying the
     * malicious payload — the reference every nested case must match.
     */
    private function topLevelWysiwygResult(): string
    {
        $payload = '<p>keep</p>' . self::SCRIPT;
        $out = SectionDataSanitizer::sanitize(
            ['f' => $payload],
            [['type' => 'wysiwyg', 'handle' => 'f']]
        );
        return $out['f'];
    }

    public function test_children_depth_parity(): void
    {
        $expected = $this->topLevelWysiwygResult();
        $payload  = '<p>keep</p>' . self::SCRIPT;

        $data = [
            'blocks' => [
                ['handle' => 'hero', 'values' => ['f' => $payload]],
            ],
        ];
        $config = [[
            'type' => 'children',
            'handle' => 'blocks',
            'sections' => [[
                'handle' => 'hero',
                'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $actual = $out['blocks'][0]['values']['f'];

        $this->assertSame($expected, $actual, 'nested-in-children neutralization must equal top-level');
        $this->assertStringNotContainsString('<script', $actual);
    }

    public function test_sections_depth_parity(): void
    {
        $expected = $this->topLevelWysiwygResult();
        $payload  = '<p>keep</p>' . self::SCRIPT;

        $data = [
            'page_sections' => [
                ['handle' => 'hero', 'values' => ['f' => $payload]],
            ],
        ];
        $config = [[
            'type' => 'sections',
            'handle' => 'page_sections',
            'sections' => [[
                'handle' => 'hero',
                'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $actual = $out['page_sections'][0]['values']['f'];

        $this->assertSame($expected, $actual);
        $this->assertStringNotContainsString('<script', $actual);
    }

    public function test_tabs_depth_parity(): void
    {
        $expected = $this->topLevelWysiwygResult();
        $payload  = '<p>keep</p>' . self::SCRIPT;

        $data = [
            'page_tabs' => [
                '__kind' => 'tabs',
                'content_tab' => ['f' => $payload],
            ],
        ];
        $config = [[
            'type' => 'tabs',
            'handle' => 'page_tabs',
            'fields' => [[
                'type' => 'tab',
                'handle' => 'content_tab',
                'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $actual = $out['page_tabs']['content_tab']['f'];

        $this->assertSame($expected, $actual);
        $this->assertStringNotContainsString('<script', $actual);
        // __kind marker preserved untouched.
        $this->assertSame('tabs', $out['page_tabs']['__kind']);
    }

    public function test_repeater_depth_parity(): void
    {
        $expected = $this->topLevelWysiwygResult();
        $payload  = '<p>keep</p>' . self::SCRIPT;

        $data = [
            'rows' => [
                ['f' => $payload],
                ['f' => 'safe'],
            ],
        ];
        $config = [[
            'type' => 'repeater',
            'handle' => 'rows',
            'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $actual = $out['rows'][0]['f'];

        $this->assertSame($expected, $actual);
        $this->assertStringNotContainsString('<script', $actual);
        $this->assertSame('safe', $out['rows'][1]['f']);
    }

    public function test_deeply_nested_tabs_then_children_parity(): void
    {
        $expected = $this->topLevelWysiwygResult();
        $payload  = '<p>keep</p>' . self::SCRIPT;

        // page_tabs → content_tab → inner_blocks (children) → hero → f
        $data = [
            'page_tabs' => [
                '__kind' => 'tabs',
                'content_tab' => [
                    'inner_blocks' => [
                        ['handle' => 'hero', 'values' => ['f' => $payload]],
                    ],
                ],
            ],
        ];
        $config = [[
            'type' => 'tabs',
            'handle' => 'page_tabs',
            'fields' => [[
                'type' => 'tab',
                'handle' => 'content_tab',
                'fields' => [[
                    'type' => 'children',
                    'handle' => 'inner_blocks',
                    'sections' => [[
                        'handle' => 'hero',
                        'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
                    ]],
                ]],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $actual = $out['page_tabs']['content_tab']['inner_blocks'][0]['values']['f'];

        $this->assertSame($expected, $actual);
        $this->assertStringNotContainsString('<script', $actual);
    }

    // ── Compound sub-field descent ───────────────────────────────────────────

    public function test_compound_link_url_and_title_descent(): void
    {
        $data = [
            'cta' => [
                'type' => 'url',
                'url' => self::JS_URL,
                'label' => '<b>Click</b> me',
                'target' => '_blank',
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'link', 'handle' => 'cta']]);

        // url sub-field → esc_url_raw (javascript: killed).
        $this->assertSame('', $out['cta']['url']);
        // label sub-field → sanitize_text_field (tags stripped).
        $this->assertStringNotContainsString('<', $out['cta']['label']);
        // bounded-enum sub-fields survive as plain text.
        $this->assertSame('_blank', $out['cta']['target']);
        $this->assertSame('url', $out['cta']['type']);
    }

    public function test_compound_address_string_sanitized_numbers_pass_through(): void
    {
        $data = [
            'place' => [
                'address' => '<script>x</script>10 Downing St',
                'lat' => 51.5034,
                'lng' => -0.1276,
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'address', 'handle' => 'place']]);

        $this->assertStringNotContainsString('<script', $out['place']['address']);
        $this->assertSame(51.5034, $out['place']['lat']);
        $this->assertSame(-0.1276, $out['place']['lng']);
    }

    public function test_compound_image_url_keys_use_esc_url_raw(): void
    {
        $data = [
            'img' => [
                'id' => 42,
                'url' => self::JS_URL,
                'thumbnail' => self::JS_URL,
                'alt' => '<b>alt</b>',
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'image', 'handle' => 'img']]);

        $this->assertSame(42, $out['img']['id']);
        $this->assertSame('', $out['img']['url']);
        $this->assertSame('', $out['img']['thumbnail']);
        $this->assertStringNotContainsString('<', $out['img']['alt']);
    }

    // ── Orphan-section skip ──────────────────────────────────────────────────

    public function test_orphan_instance_left_untouched(): void
    {
        // Stored handle 'ghost' has no matching config → left verbatim, unsanitized.
        $data = [
            'blocks' => [
                ['handle' => 'ghost', 'values' => ['f' => self::SCRIPT]],
            ],
        ];
        $config = [[
            'type' => 'children',
            'handle' => 'blocks',
            'sections' => [[
                'handle' => 'hero',
                'fields' => [['type' => 'wysiwyg', 'handle' => 'f']],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);

        // Orphan subtree preserved verbatim (mirrors importer skip semantics).
        $this->assertSame(self::SCRIPT, $out['blocks'][0]['values']['f']);
    }

    // ── Non-string / multi-value leaves ──────────────────────────────────────

    public function test_multi_select_array_maps_over_string_elements(): void
    {
        $data = ['tags' => ['<b>alpha</b>', '<script>x</script>beta']];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'select', 'handle' => 'tags']]);

        $this->assertIsArray($out['tags']);
        $this->assertCount(2, $out['tags']);
        foreach ($out['tags'] as $tag) {
            $this->assertStringNotContainsString('<', $tag);
        }
    }

    public function test_multi_checkbox_array_does_not_fatal(): void
    {
        $data = ['opts' => ['one', 'two', 'three']];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'checkbox', 'handle' => 'opts']]);

        $this->assertSame(['one', 'two', 'three'], $out['opts']);
    }

    public function test_gallery_array_of_ids_passes_through(): void
    {
        $data = ['imgs' => [12, 13, 14]];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'gallery', 'handle' => 'imgs']]);

        $this->assertSame([12, 13, 14], $out['imgs']);
    }

    public function test_block_padding_numeric_map_passes_through(): void
    {
        // A scalar-valued map (non-entry shape): every value is a non-array, so the
        // validator has no start/end dimension to touch and leaves it verbatim.
        $data = ['pad' => ['top' => 10, 'bottom' => 20]];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'block-padding', 'handle' => 'pad']]);

        $this->assertSame(['top' => 10, 'bottom' => 20], $out['pad']);
    }

    public function test_block_padding_valid_dimensions_preserved(): void
    {
        // The real stored shape: a list of {breakpoint,start,end} entries. Valid
        // CSS lengths (incl. the bare "0" None-preset and a decimal rem) survive.
        $data = [
            'sectionPadding' => [
                ['breakpoint' => 'mobile', 'start' => '48px', 'end' => '0'],
                ['breakpoint' => 'desktop', 'start' => '1.5rem', 'end' => '112px'],
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'block-padding', 'handle' => 'sectionPadding']]);

        $this->assertSame($data['sectionPadding'], $out['sectionPadding']);
    }

    public function test_block_padding_rejects_css_rule_injection(): void
    {
        // An authenticated writer bypassing the UI tries to break out of the
        // padding-block declaration in the hero <style> element. The malicious
        // dimension is rejected to empty string; the valid sibling survives.
        $payload = '48px; } body { display:none } .x {';
        $data = [
            'sectionPadding' => [
                ['breakpoint' => 'mobile', 'start' => $payload, 'end' => '48px'],
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'block-padding', 'handle' => 'sectionPadding']]);

        $this->assertSame('', $out['sectionPadding'][0]['start']);
        $this->assertSame('48px', $out['sectionPadding'][0]['end']);
        // breakpoint (a non-dimension key) is untouched.
        $this->assertSame('mobile', $out['sectionPadding'][0]['breakpoint']);
    }

    public function test_block_padding_rejects_disallowed_units_and_functions(): void
    {
        $data = [
            'sectionPadding' => [
                ['breakpoint' => 'mobile', 'start' => 'calc(100% - 10px)', 'end' => '-5px'],
                ['breakpoint' => 'desktop', 'start' => '10pt', 'end' => 'var(--x)'],
            ],
        ];
        $out = SectionDataSanitizer::sanitize($data, [['type' => 'block-padding', 'handle' => 'sectionPadding']]);

        // Every disallowed dimension is neutralized to empty string.
        $this->assertSame('', $out['sectionPadding'][0]['start']);
        $this->assertSame('', $out['sectionPadding'][0]['end']);
        $this->assertSame('', $out['sectionPadding'][1]['start']);
        $this->assertSame('', $out['sectionPadding'][1]['end']);
    }

    // ── Empty / malformed input ──────────────────────────────────────────────

    public function test_empty_data_returns_empty(): void
    {
        $this->assertSame([], SectionDataSanitizer::sanitize([], [['type' => 'text', 'handle' => 'x']]));
    }

    public function test_empty_config_leaves_data_untouched(): void
    {
        $data = ['x' => '<script>y</script>'];
        $this->assertSame($data, SectionDataSanitizer::sanitize($data, []));
    }

    public function test_missing_values_key_on_instance_does_not_fatal(): void
    {
        $data = ['blocks' => [['handle' => 'hero']]]; // no 'values'
        $config = [[
            'type' => 'children',
            'handle' => 'blocks',
            'sections' => [[
                'handle' => 'hero',
                'fields' => [['type' => 'text', 'handle' => 'f']],
            ]],
        ]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $this->assertSame($data, $out);
    }

    public function test_scalar_where_structure_expected_left_untouched(): void
    {
        // A string stored where a sections array is expected: structurally invalid,
        // never rendered, left untouched rather than fataled.
        $data = ['blocks' => 'not-an-array'];
        $config = [['type' => 'sections', 'handle' => 'blocks', 'sections' => []]];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $this->assertSame('not-an-array', $out['blocks']);
    }

    public function test_field_absent_from_data_is_skipped(): void
    {
        $data = ['present' => '<b>x</b>'];
        $config = [
            ['type' => 'text', 'handle' => 'present'],
            ['type' => 'text', 'handle' => 'absent'],
        ];

        $out = SectionDataSanitizer::sanitize($data, $config);
        $this->assertArrayNotHasKey('absent', $out);
        $this->assertStringNotContainsString('<', $out['present']);
    }
}
