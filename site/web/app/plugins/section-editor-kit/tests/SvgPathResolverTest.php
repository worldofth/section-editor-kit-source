<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigTransformer;
use SEKEditor\SvgPathResolver;

/**
 * The relative-svgPath rule: a relative path resolves against the theme URL; a
 * scheme, protocol-relative or root-relative path passes through; a single
 * leading "./" is dropped; the walk touches only `options.svgPath`.
 */
class SvgPathResolverTest extends \WP_UnitTestCase
{
    private const BASE = 'https://example.test/app/themes/kit';

    private function iconField(mixed $svgPath): array
    {
        return [
            'label'   => 'Icon',
            'handle'  => 'icon',
            'type'    => 'icon',
            'options' => ['svgPath' => $svgPath, 'icons' => [['label' => 'Home', 'value' => 'home']]],
        ];
    }

    private function resolvedPathOf(mixed $svgPath, string $base = self::BASE): mixed
    {
        $out = SvgPathResolver::resolve([$this->iconField($svgPath)], $base);

        return $out[0]['options']['svgPath'];
    }

    public function test_relative_path_resolves_against_the_base(): void
    {
        $this->assertSame(self::BASE . '/public/icons/sprite.svg', $this->resolvedPathOf('public/icons/sprite.svg'));
    }

    public function test_single_leading_dot_slash_is_dropped(): void
    {
        $this->assertSame(self::BASE . '/public/icons/sprite.svg', $this->resolvedPathOf('./public/icons/sprite.svg'));
        // Only ONE "./" is dropped; the rest is the author's path.
        $this->assertSame(self::BASE . '/./x.svg', $this->resolvedPathOf('././x.svg'));
    }

    public function test_root_relative_path_passes_through(): void
    {
        $this->assertSame('/app/themes/kit/sprite.svg', $this->resolvedPathOf('/app/themes/kit/sprite.svg'));
    }

    public function test_absolute_https_url_passes_through(): void
    {
        $this->assertSame('https://cdn.example.test/s.svg', $this->resolvedPathOf('https://cdn.example.test/s.svg'));
    }

    public function test_protocol_relative_url_passes_through(): void
    {
        $this->assertSame('//cdn.example.test/s.svg', $this->resolvedPathOf('//cdn.example.test/s.svg'));
    }

    public function test_data_uri_passes_through(): void
    {
        $this->assertSame('data:image/svg+xml,%3Csvg%3E%3C/svg%3E', $this->resolvedPathOf('data:image/svg+xml,%3Csvg%3E%3C/svg%3E'));
    }

    public function test_empty_string_is_left_untouched(): void
    {
        $this->assertSame('', $this->resolvedPathOf(''));
    }

    public function test_non_string_values_are_left_untouched(): void
    {
        $this->assertNull($this->resolvedPathOf(null));
        $this->assertSame(42, $this->resolvedPathOf(42));
        $this->assertFalse($this->resolvedPathOf(false));
    }

    public function test_base_uri_with_and_without_trailing_slash_gives_one_separator(): void
    {
        $expected = self::BASE . '/sprite.svg';
        $this->assertSame($expected, $this->resolvedPathOf('sprite.svg', self::BASE));
        $this->assertSame($expected, $this->resolvedPathOf('sprite.svg', self::BASE . '/'));
        $this->assertSame($expected, $this->resolvedPathOf('./sprite.svg', self::BASE . '/'));
    }

    public function test_field_without_svg_path_is_unchanged(): void
    {
        $fields = [
            ['label' => 'Title', 'handle' => 'title', 'type' => 'text', 'options' => ['placeholder' => 'x']],
            ['label' => 'Body', 'handle' => 'body', 'type' => 'textarea'],
            $this->iconField('a.svg'),
        ];
        $out = SvgPathResolver::resolve($fields, self::BASE);

        $this->assertSame($fields[0], $out[0]);
        $this->assertSame($fields[1], $out[1]);
        $this->assertSame(self::BASE . '/a.svg', $out[2]['options']['svgPath']);
    }

    public function test_only_svg_path_changes_on_a_resolved_field(): void
    {
        $field = $this->iconField('a.svg');
        $out = SvgPathResolver::resolve([$field], self::BASE)[0];

        $expected = $field;
        $expected['options']['svgPath'] = self::BASE . '/a.svg';
        $this->assertSame($expected, $out);
    }

    public function test_svg_path_outside_options_is_not_touched(): void
    {
        $fields = [['label' => 'X', 'handle' => 'x', 'type' => 'text', 'svgPath' => 'a.svg', 'default' => 'b.svg']];

        $this->assertSame($fields, SvgPathResolver::resolve($fields, self::BASE));
    }

    public function test_nested_repeater_group_and_children_fields_resolve(): void
    {
        $fields = [
            [
                'label' => 'Rows', 'handle' => 'rows', 'type' => 'repeater',
                'fields' => [
                    $this->iconField('rows.svg'),
                    [
                        'label' => 'Group', 'handle' => 'g', 'type' => 'group',
                        'fields' => [$this->iconField('./group.svg')],
                    ],
                ],
            ],
            [
                'label' => 'Kids', 'handle' => 'kids', 'type' => 'children',
                'sections' => [[
                    'handle' => 'child', 'label' => 'Child',
                    'fields' => [[
                        'label' => 'Buttons', 'handle' => 'b', 'type' => 'button-group',
                        'options' => ['svgPath' => 'child.svg', 'choices' => []],
                    ]],
                ]],
            ],
            [
                'label' => 'Tabs', 'handle' => 't', 'type' => 'tabs',
                'fields' => [[
                    'label' => 'One', 'handle' => 'one', 'type' => 'tab',
                    'fields' => [[
                        'label' => 'Colour', 'handle' => 'c', 'type' => 'color',
                        'options' => ['svgPath' => 'tab.svg'],
                    ]],
                ]],
            ],
        ];

        $out = SvgPathResolver::resolve($fields, self::BASE);

        $this->assertSame(self::BASE . '/rows.svg', $out[0]['fields'][0]['options']['svgPath']);
        $this->assertSame(self::BASE . '/group.svg', $out[0]['fields'][1]['fields'][0]['options']['svgPath']);
        $this->assertSame(self::BASE . '/child.svg', $out[1]['sections'][0]['fields'][0]['options']['svgPath']);
        $this->assertSame(self::BASE . '/tab.svg', $out[2]['fields'][0]['fields'][0]['options']['svgPath']);
    }

    public function test_resolution_is_idempotent(): void
    {
        $once = SvgPathResolver::resolve([$this->iconField('a.svg')], self::BASE);

        $this->assertSame($once, SvgPathResolver::resolve($once, self::BASE));
    }

    public function test_config_editor_transform_keeps_a_relative_svg_path_raw(): void
    {
        // The config editor (AdminPages -> ConfigTransformer) never goes through
        // the resolver: a relative path survives YAML -> editor -> YAML in memory.
        $transformer = new ConfigTransformer();
        $config = [
            'label'  => 'Hero', 'handle' => 'hero', 'templatePath' => 'blocks.hero',
            'fields' => [$this->iconField('public/icons/sprite.svg')],
        ];

        $editor = $transformer->configToEditor($config, 'section');
        $json = json_encode($editor, JSON_UNESCAPED_SLASHES);
        $this->assertStringContainsString('"svgPath":"public/icons/sprite.svg"', $json);
        $this->assertStringNotContainsString('https://', $json);

        $saved = $transformer->editorToConfig($editor, 'section');
        $this->assertSame('public/icons/sprite.svg', $saved['fields'][0]['options']['svgPath']);
    }
}
