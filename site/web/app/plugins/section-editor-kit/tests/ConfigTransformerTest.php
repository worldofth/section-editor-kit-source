<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigTransformer;
use SEKEditor\Tests\Support\EmulatesFieldEntryReconcile;

/**
 * Tests for ConfigTransformer — the bidirectional JSON↔YAML transformation layer.
 *
 * Strategy: every round-trip test follows the pattern:
 *   config → editorToConfig inverted → configToEditor → editorToConfig → assert identical to input
 *
 * Because _id UUIDs are generated fresh each time, round-trip tests go in one
 * direction only: config → editor → config. We strip _id before comparing since
 * they are ephemeral and deliberately not present in the config.
 *
 * The "editor to config to editor" direction is validated separately for key
 * structural properties where needed.
 */
class ConfigTransformerTest extends \WP_UnitTestCase
{
    use EmulatesFieldEntryReconcile;

    private ConfigTransformer $transformer;

    public function setUp(): void
    {
        parent::setUp();
        $this->transformer = new ConfigTransformer();
    }

    // =========================================================================
    // Helpers
    // =========================================================================

    /**
     * Full round-trip: config → editor JSON → config.
     * Asserts the final config is identical to the input config.
     */
    private function assertRoundTrip(array $config, string $configType = 'section'): void
    {
        $editorData     = $this->transformer->configToEditor($config, $configType);
        $configRestored = $this->transformer->editorToConfig($editorData, $configType);

        $this->assertEquals($config, $configRestored, 'Round-trip failed: restored config does not match input.');
    }

    /**
     * Returns a minimal valid section config with no fields.
     */
    private function baseConfig(array $overrides = []): array
    {
        return array_merge([
            'label'    => 'Test Section',
            'handle'   => 'test',
            'category' => 'tests',
            'fields'   => [],
        ], $overrides);
    }

    /**
     * Returns a config with a single field of the given type and options.
     */
    private function configWithField(array $field): array
    {
        return $this->baseConfig(['fields' => [$field]]);
    }

    /**
     * Builds a minimal field array with required base properties.
     */
    private function field(string $type, array $extra = []): array
    {
        return array_merge([
            'label'  => ucfirst($type) . ' Field',
            'handle' => $type . '_handle',
            'type'   => $type,
        ], $extra);
    }

    // =========================================================================
    // Top-level config properties
    // =========================================================================

    public function test_top_level_required_properties_round_trip(): void
    {
        $config = [
            'label'    => 'Hero Section',
            'handle'   => 'hero',
            'category' => 'heroes',
            'fields'   => [],
        ];
        $this->assertRoundTrip($config);
    }

    public function test_top_level_optional_properties_round_trip(): void
    {
        $config = [
            'label'        => 'Hero Section',
            'handle'       => 'hero',
            'templatePath' => 'blocks.hero',
            'category'     => 'heroes',
            'icon'         => 'layout',
            'image'        => 'images/hero.png',
            'description'  => 'A hero section with a heading and subtitle.',
            'fields'       => [],
        ];
        $this->assertRoundTrip($config);
    }

    public function test_optional_top_level_properties_omitted_when_absent(): void
    {
        $config = $this->baseConfig();
        $editor = $this->transformer->configToEditor($config);

        $this->assertArrayNotHasKey('templatePath', $editor);
        $this->assertArrayNotHasKey('icon', $editor);
        $this->assertArrayNotHasKey('image', $editor);
        $this->assertArrayNotHasKey('description', $editor);
    }

    // =========================================================================
    // Empty fields array
    // =========================================================================

    public function test_empty_fields_array_round_trips(): void
    {
        $this->assertRoundTrip($this->baseConfig());
    }

    // =========================================================================
    // Simple field types (no type-specific options)
    // =========================================================================

    public function test_simple_field_types_round_trip(): void
    {
        $types = ['text', 'email', 'password', 'url', 'switch', 'hidden', 'image', 'file'];
        foreach ($types as $type) {
            $config = $this->configWithField($this->field($type));
            $this->assertRoundTrip($config, 'section');
        }
    }

    public function test_field_base_properties_round_trip(): void
    {
        $config = $this->configWithField([
            'label'       => 'Heading',
            'handle'      => 'heading',
            'type'        => 'text',
            'description' => 'Main heading',
            'triggersPreviewRefresh' => true,
            'showWhen'    => ['field' => 'layout', 'value' => 'hero'],
            'validation'  => [
                ['type' => 'required', 'message' => 'Heading is required'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // hidden
    // =========================================================================

    public function test_hidden_field_with_value_round_trips(): void
    {
        $config = $this->configWithField([
            'label'       => 'Section ID',
            'handle'      => 'sectionId',
            'type'        => 'hidden',
            'description' => 'Internal identifier passed to the template',
            'value'       => 'my-section-value',
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_hidden_field_without_value_round_trips(): void
    {
        // A hidden field with no value key at all should still round-trip cleanly.
        $config = $this->configWithField([
            'label'  => 'Hidden Flag',
            'handle' => 'hiddenFlag',
            'type'   => 'hidden',
        ]);
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // number
    // =========================================================================

    public function test_number_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('number', [
            'options' => ['min' => 1, 'max' => 100, 'step' => 1],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_number_field_partial_options_round_trip(): void
    {
        $config = $this->configWithField($this->field('number', [
            'options' => ['min' => 0, 'max' => 50],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // textarea
    // =========================================================================

    public function test_textarea_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('textarea', [
            'options' => ['minLength' => 50, 'maxLength' => 500],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // range
    // =========================================================================

    public function test_range_field_single_round_trip(): void
    {
        $config = $this->configWithField($this->field('range', [
            'options' => ['min' => 40, 'max' => 100, 'step' => 5],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_range_field_dual_round_trip(): void
    {
        $config = $this->configWithField($this->field('range', [
            'options' => [
                'min'        => 0,
                'max'        => 1000,
                'step'       => 10,
                'dual'       => true,
                'defaultMin' => 100,
                'defaultMax' => 500,
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_range_field_with_default_value_round_trip(): void
    {
        $config = $this->configWithField($this->field('range', [
            'options' => ['min' => 0, 'max' => 100, 'step' => 1, 'defaultValue' => 50],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // select
    // =========================================================================

    public function test_select_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('select', [
            'options' => [
                'options' => [
                    ['label' => 'Left', 'value' => 'left'],
                    ['label' => 'Center', 'value' => 'center'],
                    ['label' => 'Right', 'value' => 'right'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_select_field_with_display_multiple_searchable_round_trip(): void
    {
        $config = $this->configWithField($this->field('select', [
            'options' => [
                'multiple'   => true,
                'display'    => 'transfer',
                'searchable' => true,
                'options'    => [
                    ['label' => 'Hero', 'value' => 'hero'],
                    ['label' => 'CTA', 'value' => 'cta'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_select_field_combobox_round_trip(): void
    {
        $config = $this->configWithField($this->field('select', [
            'options' => [
                'display' => 'combobox',
                'options' => [
                    ['label' => 'Small', 'value' => '14px'],
                    ['label' => 'Medium', 'value' => '16px'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // radio
    // =========================================================================

    public function test_radio_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('radio', [
            'options' => [
                'options' => [
                    ['label' => 'Left', 'value' => 'left'],
                    ['label' => 'Center', 'value' => 'center'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // checkbox
    // =========================================================================

    public function test_checkbox_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('checkbox', [
            'options' => [
                'options' => [
                    ['label' => 'Animations', 'value' => 'animations'],
                    ['label' => 'Dark Mode', 'value' => 'dark-mode'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // button-group
    // =========================================================================

    public function test_button_group_text_round_trip(): void
    {
        $config = $this->configWithField($this->field('button-group', [
            'options' => [
                'display' => 'text',
                'options' => [
                    ['label' => 'S', 'value' => 'small'],
                    ['label' => 'M', 'value' => 'medium'],
                    ['label' => 'L', 'value' => 'large'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_button_group_icon_multi_round_trip(): void
    {
        $config = $this->configWithField($this->field('button-group', [
            'options' => [
                'display'  => 'icon-text',
                'multiple' => true,
                'svgPath'  => 'icons/social.svg',
                'options'  => [
                    ['label' => 'Email', 'value' => 'email', 'icon' => 'mail'],
                    ['label' => 'Search', 'value' => 'search', 'icon' => 'search'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // color
    // =========================================================================

    public function test_color_field_swatches_only_round_trip(): void
    {
        $config = $this->configWithField($this->field('color', [
            'options' => [
                'swatchesOnly' => true,
                'swatches'     => [
                    ['label' => 'White', 'value' => '#ffffff'],
                    ['label' => 'Black', 'value' => '#000000'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_color_field_freeform_round_trip(): void
    {
        $config = $this->configWithField($this->field('color', [
            'options' => ['freeform' => true],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // calendar / time / datetime / date-range
    // =========================================================================

    public function test_calendar_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('calendar', [
            'options' => ['format' => 'yyyy-MM-dd'],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_time_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('time', [
            'options' => ['format' => 'HH:mm'],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_datetime_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('datetime', [
            'options' => ['format' => 'yyyy-MM-dd HH:mm'],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_date_range_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('date-range', [
            'options' => ['format' => 'yyyy-MM-dd'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // icon
    // =========================================================================

    public function test_icon_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('icon', [
            'options' => [
                'svgPath'    => 'icons/feature-icons.svg',
                'searchable' => false,
                'icons'      => [
                    ['label' => 'Home', 'value' => 'home'],
                    ['label' => 'Search', 'value' => 'search'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // tabs
    // =========================================================================

    public function test_tabs_field_round_trip(): void
    {
        // The field-type-driven editor models tab entries as {label, handle, type,
        // description} — without nested field arrays. Nested tab content is not
        // representable in the editor form and is not preserved through the round-trip.
        $config = $this->configWithField($this->field('tabs', [
            'options' => ['showTitle' => false],
            'fields'  => [
                ['label' => 'Content', 'handle' => 'content', 'type' => 'tab'],
                ['label' => 'Settings', 'handle' => 'settings', 'type' => 'tab'],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_tabs_field_with_description_round_trip(): void
    {
        $config = $this->configWithField($this->field('tabs', [
            'fields'  => [
                ['label' => 'Content', 'handle' => 'content', 'type' => 'tab', 'description' => 'Main content tab'],
                ['label' => 'Settings', 'handle' => 'settings', 'type' => 'tab'],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // repeater
    // =========================================================================

    public function test_repeater_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('repeater', [
            'options' => [
                'maxEntries'  => 5,
                'minEntries'  => 1,
                'collapsible' => true,
            ],
            'fields' => [
                ['label' => 'Platform', 'handle' => 'platform', 'type' => 'text'],
                ['label' => 'URL', 'handle' => 'url', 'type' => 'url'],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // children
    // =========================================================================

    public function test_children_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('children', [
            'multiple' => false,
            'sections' => ['button_config', 'icon_config'],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_children_field_multiple_round_trip(): void
    {
        $config = $this->configWithField($this->field('children', [
            'multiple' => true,
            'sections' => ['card', 'hero'],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_children_field_with_inline_section_objects_round_trip(): void
    {
        // DL-1 regression guard: inline section objects (full {label, handle, category, fields})
        // must survive the load→editor→save round-trip without being dropped.
        $config = $this->configWithField($this->field('children', [
            'multiple' => true,
            'sections' => [
                [
                    'label'    => 'Feature',
                    'handle'   => 'feature',
                    'category' => 'content',
                    'fields'   => [
                        ['label' => 'Title',       'handle' => 'title',       'type' => 'text'],
                        ['label' => 'Description', 'handle' => 'description', 'type' => 'textarea'],
                    ],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_children_field_mixed_handle_and_inline_sections_round_trip(): void
    {
        // Backward-compat guard: handle-string sections and inline objects must
        // both survive when they appear in the same sections array.
        $config = $this->configWithField($this->field('children', [
            'multiple' => true,
            'sections' => [
                'hero',
                [
                    'label'    => 'Feature',
                    'handle'   => 'feature',
                    'category' => 'content',
                    'fields'   => [
                        ['label' => 'Title', 'handle' => 'title', 'type' => 'text'],
                    ],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // sections
    // =========================================================================

    public function test_sections_field_round_trip(): void
    {
        // sections field has no type-specific options beyond what's in base
        $config = $this->configWithField($this->field('sections'));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // block-padding
    // =========================================================================

    public function test_block_padding_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('block-padding', [
            'description' => 'Responsive block padding',
            'options'     => [
                'breakpoints' => [
                    ['label' => 'Mobile', 'value' => 'mobile'],
                    ['label' => 'Tablet', 'value' => 'tablet'],
                    ['label' => 'Desktop', 'value' => 'desktop'],
                ],
                'presets' => [
                    ['label' => 'None', 'value' => '0'],
                    ['label' => 'SM', 'value' => '16px'],
                    ['label' => 'LG', 'value' => '32px'],
                ],
                'defaults' => [
                    ['breakpoint' => 'mobile', 'start' => '16px', 'end' => '16px'],
                    ['breakpoint' => 'desktop', 'start' => '32px', 'end' => '32px'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // link
    // =========================================================================

    public function test_link_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('link', [
            'options' => [
                'types'   => ['url', 'page', 'anchor'],
                'anchors' => [
                    ['label' => 'Header', 'value' => '#header'],
                    ['label' => 'Footer', 'value' => '#footer'],
                ],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // address
    // =========================================================================

    public function test_address_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('address', [
            'options' => [
                'placeholder' => 'Search for an address...',
                'countries'   => ['gb', 'us'],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_address_field_minimal_round_trip(): void
    {
        $config = $this->configWithField($this->field('address', [
            'options' => ['placeholder' => 'Enter address'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // map
    // =========================================================================

    public function test_map_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('map', [
            'options' => [
                'defaultCenter'  => ['lat' => 51.5074, 'lng' => -0.1278],
                'defaultZoom'    => 12,
                'reverseGeocode' => true,
                'height'         => 350,
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // location
    // =========================================================================

    public function test_location_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('location', [
            'options' => [
                'placeholder'   => 'Search for a location...',
                'defaultCenter' => ['lat' => 51.5074, 'lng' => -0.1278],
                'defaultZoom'   => 12,
                'height'        => 350,
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    public function test_location_field_with_countries_round_trip(): void
    {
        $config = $this->configWithField($this->field('location', [
            'options' => [
                'placeholder' => 'Find a location...',
                'countries'   => ['gb'],
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // gallery
    // =========================================================================

    public function test_gallery_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('gallery', [
            'options' => ['max' => 6],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // post-object
    // =========================================================================

    public function test_post_object_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('post-object', [
            'options' => [
                'post_type'   => ['posts', 'pages'],
                'placeholder' => 'Search for a post...',
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // taxonomy
    // =========================================================================

    public function test_taxonomy_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('taxonomy', [
            'options' => [
                'taxonomy'    => 'category',
                'multiple'    => true,
                'placeholder' => 'Select categories...',
            ],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // user
    // =========================================================================

    public function test_user_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('user', [
            'options' => ['placeholder' => 'Search users...'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // menu
    // =========================================================================

    public function test_menu_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('menu', [
            'options' => ['placeholder' => 'Select a menu'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // wysiwyg
    // =========================================================================

    public function test_wysiwyg_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('wysiwyg', [
            'options' => ['toolbar' => 'full'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // oembed
    // =========================================================================

    public function test_oembed_field_round_trip(): void
    {
        $config = $this->configWithField($this->field('oembed', [
            'options' => ['placeholder' => 'Paste a URL...'],
        ]));
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // Nested structures
    // =========================================================================

    public function test_children_field_with_inline_sections_round_trip(): void
    {
        // Children stores section handles only. The config loader resolves them.
        $config = $this->baseConfig([
            'fields' => [
                [
                    'label'    => 'CTA Text',
                    'handle'   => 'text',
                    'type'     => 'text',
                ],
                [
                    'label'    => 'Button Settings',
                    'handle'   => 'button',
                    'type'     => 'children',
                    'multiple' => false,
                    'sections' => ['button_config'],
                ],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_tabs_containing_entries_round_trip(): void
    {
        // The field-type-driven editor stores tab entries as simple records
        // {label, handle, type, description}. Nested tab fields arrays are not
        // modelled in the editor form, so this test uses flat tab entries only.
        $config = $this->configWithField([
            'label'   => 'Content Tabs',
            'handle'  => 'contentTabs',
            'type'    => 'tabs',
            'options' => ['showTitle' => true],
            'fields'  => [
                ['label' => 'Main', 'handle' => 'main', 'type' => 'tab'],
                ['label' => 'Media', 'handle' => 'media', 'type' => 'tab'],
                ['label' => 'Settings', 'handle' => 'settings', 'type' => 'tab', 'description' => 'Tab settings'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_repeater_with_fields_round_trip(): void
    {
        // The field-type-driven editor stores repeater field entries as
        // {label, handle, type, description} — simple flat records without options
        // or nested arrays. This is the extent of what the editor form represents.
        $config = $this->configWithField([
            'label'   => 'Social Links',
            'handle'  => 'socialLinks',
            'type'    => 'repeater',
            'options' => ['maxEntries' => 5],
            'fields'  => [
                ['label' => 'Platform', 'handle' => 'platform', 'type' => 'text'],
                ['label' => 'URL', 'handle' => 'url', 'type' => 'url'],
                ['label' => 'Description', 'handle' => 'description', 'type' => 'textarea'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // Edge cases
    // =========================================================================

    public function test_optional_properties_omitted_when_absent(): void
    {
        $config = $this->configWithField($this->field('text'));
        $restored = $this->transformer->editorToConfig(
            $this->transformer->configToEditor($config)
        );

        // Optional properties must not appear when absent
        $field = $restored['fields'][0];
        $this->assertArrayNotHasKey('description', $field);
        $this->assertArrayNotHasKey('validation', $field);
        $this->assertArrayNotHasKey('showWhen', $field);
        $this->assertArrayNotHasKey('adornment', $field);
        $this->assertArrayNotHasKey('triggersPreviewRefresh', $field);
        $this->assertArrayNotHasKey('options', $field);
    }

    public function test_validation_rules_array_round_trip(): void
    {
        $config = $this->configWithField([
            'label'      => 'Heading',
            'handle'     => 'heading',
            'type'       => 'text',
            'validation' => [
                ['type' => 'required', 'message' => 'Heading is required'],
                ['type' => 'email'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_validation_min_max_length_rules_round_trip(): void
    {
        $config = $this->configWithField([
            'label'      => 'Username',
            'handle'     => 'username',
            'type'       => 'text',
            'validation' => [
                ['type' => 'required', 'message' => 'Username is required'],
                ['type' => 'minLength', 'message' => 'Too short', 'value' => 3],
                ['type' => 'maxLength', 'message' => 'Too long', 'value' => 20],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_show_when_configuration_round_trip(): void
    {
        $config = $this->baseConfig([
            'fields' => [
                ['label' => 'Type', 'handle' => 'type', 'type' => 'select', 'options' => ['options' => [['label' => 'URL', 'value' => 'url']]]],
                [
                    'label'    => 'URL',
                    'handle'   => 'url',
                    'type'     => 'url',
                    'showWhen' => ['field' => 'type', 'value' => 'url'],
                ],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_adornment_pre_icon_round_trip(): void
    {
        $config = $this->configWithField([
            'label'     => 'Price',
            'handle'    => 'price',
            'type'      => 'number',
            'adornment' => [
                'pre' => ['icon' => 'pound-sterling'],
            ],
            'options'   => ['min' => 0, 'max' => 1000],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_adornment_pre_and_post_round_trip(): void
    {
        $config = $this->configWithField([
            'label'     => 'Price',
            'handle'    => 'price',
            'type'      => 'number',
            'adornment' => [
                'pre'  => ['icon' => 'pound-sterling'],
                'post' => ['text' => 'GBP'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_adornment_full_pre_post_round_trip(): void
    {
        $config = $this->configWithField([
            'label'     => 'Annotated',
            'handle'    => 'annotated',
            'type'      => 'text',
            'adornment' => [
                'pre'  => ['icon' => 'search', 'text' => 'Search'],
                'post' => ['icon' => 'x', 'text' => 'Clear'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // Type coercion verification
    // =========================================================================

    /**
     * Numbers must survive the round-trip as integers, not strings.
     */
    public function test_numeric_values_survive_round_trip_as_integers(): void
    {
        $config = $this->configWithField($this->field('number', [
            'options' => ['min' => 1, 'max' => 100, 'step' => 5],
        ]));

        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $opts = $restored['fields'][0]['options'];
        $this->assertSame(1, $opts['min'], 'min must be integer after round-trip');
        $this->assertSame(100, $opts['max'], 'max must be integer after round-trip');
        $this->assertSame(5, $opts['step'], 'step must be integer after round-trip');
        $this->assertIsInt($opts['min']);
        $this->assertIsInt($opts['max']);
        $this->assertIsInt($opts['step']);
    }

    /**
     * Boolean values must survive the round-trip as booleans, not strings.
     */
    public function test_boolean_values_survive_round_trip_as_booleans(): void
    {
        $config = $this->configWithField($this->field('range', [
            'options' => ['min' => 0, 'max' => 100, 'dual' => true],
        ]));

        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $this->assertSame(true, $restored['fields'][0]['options']['dual']);
        $this->assertIsBool($restored['fields'][0]['options']['dual']);
    }

    public function test_float_coordinates_survive_round_trip(): void
    {
        $config = $this->configWithField($this->field('map', [
            'options' => [
                'defaultCenter' => ['lat' => 51.5074, 'lng' => -0.1278],
                'defaultZoom'   => 12,
                'height'        => 350,
            ],
        ]));

        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $center = $restored['fields'][0]['options']['defaultCenter'];
        $this->assertSame(51.5074, $center['lat']);
        $this->assertSame(-0.1278, $center['lng']);
        $this->assertIsFloat($center['lat']);
        $this->assertIsFloat($center['lng']);
    }

    public function test_validation_length_value_survives_as_integer(): void
    {
        $config = $this->configWithField([
            'label'      => 'Bio',
            'handle'     => 'bio',
            'type'       => 'text',
            'validation' => [
                ['type' => 'minLength', 'value' => 10],
                ['type' => 'maxLength', 'value' => 100],
            ],
        ]);

        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $validation = $restored['fields'][0]['validation'];
        $this->assertSame(10, $validation[0]['value']);
        $this->assertSame(100, $validation[1]['value']);
    }

    // =========================================================================
    // _id stripping
    // =========================================================================

    public function test_id_fields_stripped_in_editor_to_config(): void
    {
        // Simulate editor output using the new Section object format:
        // `content` key, section handle IS the field type, values use direct handles.
        $editorData = [
            'label'    => 'Test',
            'handle'   => 'test',
            'category' => 'tests',
            'content'  => [
                [
                    'id'     => 'uuid-field-1',
                    'handle' => 'select',
                    'values' => [
                        'label'   => 'Select Field',
                        'handle'  => 'mySelect',
                        'options' => [
                            ['_id' => 'uuid-opt-1', 'label' => 'A', 'value' => 'a'],
                            ['_id' => 'uuid-opt-2', 'label' => 'B', 'value' => 'b'],
                        ],
                    ],
                ],
            ],
        ];

        $config = $this->transformer->editorToConfig($editorData);

        $this->assertArrayNotHasKey('id', $config['fields'][0]);
        foreach ($config['fields'][0]['options']['options'] as $opt) {
            $this->assertArrayNotHasKey('_id', $opt);
        }
    }

    public function test_id_fields_added_in_config_to_editor(): void
    {
        $config = $this->configWithField($this->field('select', [
            'options' => [
                'options' => [
                    ['label' => 'A', 'value' => 'a'],
                    ['label' => 'B', 'value' => 'b'],
                ],
            ],
        ]));

        $editorData = $this->transformer->configToEditor($config);

        // New architecture: section path writes to `content`, not `fields`.
        // Each entry is a Section with an `id` (not `_id`) and `values` sub-object.
        // Options use direct handles — `options` not `selectOptions`.
        $section = $editorData['content'][0];
        $this->assertArrayHasKey('id', $section);
        $this->assertNotEmpty($section['id']);
        foreach ($section['values']['options'] as $opt) {
            $this->assertArrayHasKey('_id', $opt);
            $this->assertNotEmpty($opt['_id']);
        }
    }

    // =========================================================================
    // Full realistic configs (from actual YAML files)
    // =========================================================================

    public function test_hero_config_round_trip(): void
    {
        $config = [
            'label'        => 'Hero Section',
            'handle'       => 'hero',
            'templatePath' => 'blocks.header-5',
            'category'     => 'heroes',
            'icon'         => 'layout',
            'fields'       => [
                [
                    'label'      => 'Heading',
                    'handle'     => 'heading',
                    'type'       => 'text',
                    'description'=> 'Main heading displayed prominently at the top',
                    'validation' => [
                        ['type' => 'required', 'message' => 'Heading is required'],
                    ],
                ],
                [
                    'label'       => 'Subheading',
                    'handle'      => 'subheading',
                    'type'        => 'text',
                    'description' => 'Secondary text beneath the heading',
                ],
                [
                    'label'       => 'Contact Email',
                    'handle'      => 'email',
                    'type'        => 'email',
                    'description' => 'Email address shown in the hero section',
                    'validation'  => [
                        ['type' => 'required'],
                        ['type' => 'email', 'message' => 'Please enter a valid email address'],
                    ],
                ],
            ],
        ];

        $this->assertRoundTrip($config);
    }

    public function test_showcase_number_and_adornment_round_trip(): void
    {
        $config = $this->baseConfig([
            'label'        => 'Showcase',
            'handle'       => 'showcase',
            'templatePath' => 'sections.showcase',
            'icon'         => 'layout',
            'fields'       => [
                [
                    'label'       => 'Display Order',
                    'handle'      => 'displayOrder',
                    'type'        => 'number',
                    'description' => 'Numeric position for sorting this section',
                    'options'     => ['min' => 1, 'max' => 100, 'step' => 1],
                ],
                [
                    'label'     => 'Price',
                    'handle'    => 'price',
                    'type'      => 'number',
                    'adornment' => [
                        'pre'  => ['icon' => 'pound-sterling'],
                        'post' => ['text' => 'GBP'],
                    ],
                ],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_multi_field_type_config_round_trip(): void
    {
        // A config exercising many different field types simultaneously
        $config = $this->baseConfig([
            'templatePath' => 'blocks.multi',
            'fields'       => [
                $this->field('text'),
                $this->field('email'),
                $this->field('switch'),
                $this->field('number', ['options' => ['min' => 0, 'max' => 10]]),
                $this->field('select', ['options' => ['options' => [['label' => 'A', 'value' => 'a']]]]),
                $this->field('textarea', ['options' => ['maxLength' => 200]]),
                $this->field('image'),
                $this->field('gallery', ['options' => ['max' => 8]]),
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    // =========================================================================
    // SD-2b: empty-array serialisation (fields: {  } → fields: [])
    // =========================================================================

    public function test_empty_repeater_fields_serialises_as_sequence_not_mapping(): void
    {
        // SD-2b regression guard: a repeater with genuinely zero nested fields
        // must serialise as `fields: []` (empty sequence) not `fields: {  }`
        // (empty mapping). The fix is DUMP_EMPTY_ARRAY_AS_SEQUENCE in ConfigFileManager.
        //
        // Note: buildNestedFieldsForConfig always writes `$field['fields'] = []` for
        // repeater and tabs — so the restored config always has `fields: []` even when
        // the input did not declare it. The input config must include `fields: []` to
        // be comparable with the round-trip output.
        $config = $this->configWithField($this->field('repeater', ['fields' => []]));

        // Round-trip through editor — produces a repeater with empty fields array
        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        // Serialise with the same flags used by ConfigFileManager::writeFile
        $yaml = \Symfony\Component\Yaml\Yaml::dump(
            $restored,
            PHP_INT_MAX,
            2,
            \Symfony\Component\Yaml\Yaml::DUMP_COMPACT_NESTED_MAPPING | \Symfony\Component\Yaml\Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE
        );

        $this->assertStringNotContainsString('{  }', $yaml, 'Empty fields array must not serialise as {  } (empty mapping).');
        $this->assertStringContainsString('fields: []', $yaml, 'Empty repeater fields must serialise as fields: [] (empty sequence).');

        // Verify the parsed-back structure is identical (round-trip stability)
        $parsed = \Symfony\Component\Yaml\Yaml::parse($yaml);
        $this->assertEquals($config, $parsed, 'YAML round-trip of empty-fields repeater must be stable.');
    }

    public function test_empty_tabs_fields_serialises_as_sequence_not_mapping(): void
    {
        // SD-2b regression guard for tabs type (same root cause as repeater).
        $config = $this->configWithField($this->field('tabs', ['fields' => []]));

        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $yaml = \Symfony\Component\Yaml\Yaml::dump(
            $restored,
            PHP_INT_MAX,
            2,
            \Symfony\Component\Yaml\Yaml::DUMP_COMPACT_NESTED_MAPPING | \Symfony\Component\Yaml\Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE
        );

        $this->assertStringNotContainsString('{  }', $yaml, 'Empty tabs fields array must not serialise as {  } (empty mapping).');
        $this->assertStringContainsString('fields: []', $yaml, 'Empty tabs fields must serialise as fields: [] (empty sequence).');

        $parsed = \Symfony\Component\Yaml\Yaml::parse($yaml);
        $this->assertEquals($config, $parsed, 'YAML round-trip of empty-fields tabs must be stable.');
    }

    public function test_top_level_empty_fields_serialises_as_sequence(): void
    {
        // Confirms the top-level fields: [] on a section with no fields also
        // serialises as a sequence (not {  }) with the new dump flags.
        $config     = $this->baseConfig(); // fields: []
        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        $yaml = \Symfony\Component\Yaml\Yaml::dump(
            $restored,
            PHP_INT_MAX,
            2,
            \Symfony\Component\Yaml\Yaml::DUMP_COMPACT_NESTED_MAPPING | \Symfony\Component\Yaml\Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE
        );

        $this->assertStringNotContainsString('{  }', $yaml, 'Top-level empty fields must not serialise as {  }.');
        $this->assertStringContainsString('fields: []', $yaml, 'Top-level empty fields must serialise as fields: [].');

        $parsed = \Symfony\Component\Yaml\Yaml::parse($yaml);
        $this->assertEquals($config, $parsed, 'YAML round-trip of empty-section fields must be stable.');
    }

    // =========================================================================
    // Yaml::dump style test
    // =========================================================================

    public function test_config_produces_valid_array_for_yaml_dump(): void
    {
        // This test verifies that editorToConfig() produces a clean PHP array
        // that can be serialised and parsed back to an identical structure.
        // (Actual Yaml::dump is called in ConfigFileManager; here we verify
        // the input array is structurally correct.)
        $config = [
            'label'    => 'Block Padding Section',
            'handle'   => 'bp',
            'category' => 'layout',
            'fields'   => [
                [
                    'label'   => 'Block Padding',
                    'handle'  => 'bp',
                    'type'    => 'block-padding',
                    'options' => [
                        'breakpoints' => [
                            ['label' => 'Mobile', 'value' => 'mobile'],
                            ['label' => 'Desktop', 'value' => 'desktop'],
                        ],
                        'presets' => [
                            ['label' => 'None', 'value' => 0],
                            ['label' => 'SM', 'value' => '8px'],
                        ],
                        'defaults' => [
                            ['breakpoint' => 'mobile', 'start' => '16px', 'end' => '16px'],
                        ],
                    ],
                ],
            ],
        ];

        // Round-trip through editor and back
        $editorData = $this->transformer->configToEditor($config);
        $restored   = $this->transformer->editorToConfig($editorData);

        // Verify the structure can be YAML-dumped and parsed back intact
        $yaml   = \Symfony\Component\Yaml\Yaml::dump($restored, PHP_INT_MAX, 2);
        $parsed = \Symfony\Component\Yaml\Yaml::parse($yaml);

        $this->assertEquals($config, $parsed, 'YAML round-trip did not produce identical structure.');

        // Verify structural properties of the YAML string:
        // field definitions should be expanded, not inlined to a single line
        $this->assertStringContainsString('breakpoints:', $yaml, 'breakpoints should be expanded');
        $this->assertStringContainsString('label: Mobile', $yaml, 'breakpoint labels should be expanded');

        // Numbers should not be quoted
        $this->assertStringNotContainsString("'0'", $yaml, 'zero preset value should not be quoted');
    }

    // =========================================================================
    // Content-type config — full field hierarchy architecture
    // =========================================================================

    /**
     * Returns the canonical content-type config structure: preview scalars +
     * a full field hierarchy (same structure as a section config).
     */
    private function contentTypeConfig(array $overrides = []): array
    {
        return array_merge([
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [],
        ], $overrides);
    }

    public function test_contentType_empty_fields_round_trip(): void
    {
        $config = $this->contentTypeConfig();
        $this->assertRoundTrip($config, 'content-type');
    }

    public function test_contentType_preview_scalars_round_trip(): void
    {
        $config = $this->contentTypeConfig([
            'preview'         => true,
            'previewDebounce' => 300,
            'fields'          => [],
        ]);
        $this->assertRoundTrip($config, 'content-type');
    }

    public function test_contentType_preview_off_round_trip(): void
    {
        $config = $this->contentTypeConfig([
            'preview'         => false,
            'previewDebounce' => 500,
            'fields'          => [],
        ]);
        $this->assertRoundTrip($config, 'content-type');
    }

    public function test_contentType_with_sections_field_round_trip(): void
    {
        $config = $this->contentTypeConfig([
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [
                [
                    'label'    => 'Page Sections',
                    'handle'   => 'content',
                    'type'     => 'sections',
                    'sections' => ['hero', 'cta', 'showcase'],
                ],
            ],
        ]);
        $this->assertRoundTrip($config, 'content-type');
    }

    public function test_contentType_with_tabs_hierarchy_round_trip(): void
    {
        // Mirrors the real main.yaml structure: tabs → tab → sections/select fields.
        $config = $this->contentTypeConfig([
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [
                [
                    'label'  => 'Page Layout',
                    'handle' => 'page_tabs',
                    'type'   => 'tabs',
                    'fields' => [
                        [
                            'label'  => 'Content',
                            'handle' => 'content_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'    => 'Page Sections',
                                    'handle'   => 'content',
                                    'type'     => 'sections',
                                    'sections' => ['hero', 'cta'],
                                ],
                            ],
                        ],
                        [
                            'label'  => 'Settings',
                            'handle' => 'settings_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'   => 'Background Color',
                                    'handle'  => 'bg_color',
                                    'type'    => 'select',
                                    'options' => [
                                        'options' => [
                                            ['label' => 'White', 'value' => 'bg-white'],
                                            ['label' => 'Slate', 'value' => 'bg-slate-50'],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
        $this->assertRoundTrip($config, 'content-type');
    }

    public function test_contentType_configToEditor_returns_full_field_hierarchy(): void
    {
        $config = $this->contentTypeConfig([
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [
                [
                    'label'    => 'Page Sections',
                    'handle'   => 'content',
                    'type'     => 'sections',
                    'sections' => ['hero', 'cta'],
                ],
            ],
        ]);

        $editor = $this->transformer->configToEditor($config, 'content-type');

        $this->assertTrue($editor['preview']);
        $this->assertSame(500, $editor['previewDebounce']);
        // Fields are stored in `content` key as Section objects (same as sections).
        $this->assertArrayHasKey('content', $editor);
        $this->assertIsArray($editor['content']);
        $this->assertCount(1, $editor['content']);
        // The field type is stored as the section handle.
        $this->assertSame('sections', $editor['content'][0]['handle']);
    }

    public function test_contentType_configToEditor_empty_fields_produces_empty_content(): void
    {
        $config = $this->contentTypeConfig(['fields' => []]);

        $editor = $this->transformer->configToEditor($config, 'content-type');

        $this->assertSame([], $editor['content']);
    }

    public function test_contentType_editorToConfig_produces_correct_fields(): void
    {
        // Simulate what the editor sends back after editing a content type.
        $editorData = [
            'preview'         => true,
            'previewDebounce' => 500,
            'content'         => [
                [
                    'id'     => 'abc123',
                    'handle' => 'sections',
                    'values' => [
                        'label'    => 'Page Sections',
                        'handle'   => 'content',
                    ],
                ],
            ],
        ];

        $config = $this->transformer->editorToConfig($editorData, 'content-type');

        $this->assertTrue($config['preview']);
        $this->assertSame(500, $config['previewDebounce']);
        $this->assertCount(1, $config['fields']);
        $this->assertSame('sections', $config['fields'][0]['type']);
        $this->assertSame('content', $config['fields'][0]['handle']);
        $this->assertSame('Page Sections', $config['fields'][0]['label']);
    }

    public function test_contentType_full_round_trip_with_tabs_and_select(): void
    {
        // Inline equivalent of main.yaml (Wave 1 fixture) — full hierarchy.
        $config = [
            'preview'         => true,
            'previewDebounce' => 250,
            'fields'          => [
                [
                    'label'  => 'Page Layout',
                    'handle' => 'page_tabs',
                    'type'   => 'tabs',
                    'fields' => [
                        [
                            'label'  => 'Content',
                            'handle' => 'content_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'    => 'Page Sections',
                                    'handle'   => 'content',
                                    'type'     => 'sections',
                                    'sections' => ['hero', 'tabs_container', 'cta'],
                                ],
                            ],
                        ],
                        [
                            'label'  => 'Settings',
                            'handle' => 'settings_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'                 => 'Background Color',
                                    'handle'                => 'bg_color',
                                    'type'                  => 'select',
                                    'triggersPreviewRefresh' => true,
                                    'options'               => [
                                        'options' => [
                                            ['label' => 'White', 'value' => 'bg-white'],
                                            ['label' => 'Slate 50', 'value' => 'bg-slate-50'],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ];

        $this->assertRoundTrip($config, 'content-type');
    }

    // =========================================================================
    // Migrations round-trip (ifm-1-4)
    // =========================================================================

    public function test_migrations_move_rule_round_trips(): void
    {
        $config = $this->baseConfig([
            'migrations' => [
                ['from' => 'heading', 'to' => 'title'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_migrations_delete_rule_round_trips(): void
    {
        $config = $this->baseConfig([
            'migrations' => [
                ['from' => 'old_subhead', 'delete' => true],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_migrations_mixed_shapes_round_trip(): void
    {
        $config = $this->baseConfig([
            'migrations' => [
                ['from' => 'heading', 'to' => 'title'],
                ['from' => 'old_subhead', 'delete' => true],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_migrations_dotted_path_round_trips(): void
    {
        $config = $this->baseConfig([
            'migrations' => [
                ['from' => 'tabs.seo.meta_desc', 'to' => 'tabs.seo.description'],
            ],
        ]);
        $this->assertRoundTrip($config);
    }

    public function test_migrations_empty_array_omitted(): void
    {
        // A config with migrations: [] should round-trip and NOT insert
        // migrations: [] into the output (keep YAML clean).
        $config = $this->baseConfig();
        $editorData     = $this->transformer->configToEditor($config);
        $configRestored = $this->transformer->editorToConfig($editorData);

        $this->assertArrayNotHasKey('migrations', $configRestored, 'migrations key must not appear when absent in input');
    }

    public function test_migrations_absent_round_trips(): void
    {
        // A config with no migrations key round-trips and the key stays absent.
        $config = $this->baseConfig([
            'fields' => [
                ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'],
            ],
        ]);
        $editorData     = $this->transformer->configToEditor($config);
        $configRestored = $this->transformer->editorToConfig($editorData);

        $this->assertArrayNotHasKey('migrations', $configRestored, 'migrations must not be inserted when absent in input');
        $this->assertEquals($config, $configRestored, 'Round-trip failed: restored config does not match input.');
    }

    // =========================================================================
    // Editor payload: the $sekWrapper shape and untransformed top-level keys
    // (pds-4.5-1). pds-4-review found that a wrapped payload reached
    // editorToConfig() unread and produced ['fields' => []]: one orphaned
    // top-level key cost the whole config.
    // =========================================================================

    /**
     * A two-field section config with a migration, in the shape configToEditor()
     * hands the editor (Section objects under `content`, `_id`s included).
     */
    private function twoFieldSectionConfig(): array
    {
        return $this->baseConfig([
            'templatePath' => 'sections.hero',
            'icon'         => 'layout',
            'description'  => 'A hero.',
            'fields'       => [
                ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'],
                ['label' => 'Count', 'handle' => 'count', 'type' => 'number', 'options' => ['min' => 1, 'max' => 5]],
            ],
            'migrations'   => [
                ['from' => 'title', 'to' => 'heading'],
                ['from' => 'legacy', 'delete' => true],
            ],
        ]);
    }

    public function test_wrapped_payload_writes_every_field_known_key_and_orphan_verbatim(): void
    {
        $config = $this->twoFieldSectionConfig();
        $values = $this->transformer->configToEditor($config, 'section');
        $values['_filePath'] = 'hero.yaml';

        $orphans = [
            'image'         => 'images/hero.png',
            'x_custom_note' => 'keep me',
            'x_custom_map'  => ['owner' => 'tom', 'tags' => ['a', 'b'], 'count' => 3, 'on' => true],
        ];

        $written = $this->transformer->editorToConfig(
            ['$sekWrapper' => true, 'values' => $values, 'lostValues' => $orphans],
            'section'
        );

        $this->assertNotSame(['fields' => []], $written, 'The pre-pds-4.5-1 result: a wrapped payload lost everything');
        $this->assertEquals($config + $orphans, $written);
        foreach ($orphans as $key => $value) {
            $this->assertSame($value, $written[$key], "Orphan '{$key}' must be written verbatim under its own key");
        }
        $this->assertCount(2, $written['fields']);
        $this->assertSame($config['migrations'], $written['migrations']);
        $this->assertArrayNotHasKey('$sekWrapper', $written);
        $this->assertArrayNotHasKey('values', $written);
        $this->assertArrayNotHasKey('lostValues', $written);
        $this->assertArrayNotHasKey('_filePath', $written);
    }

    public function test_flat_payload_preserves_an_untransformed_key_and_never_leaks_editor_only_keys(): void
    {
        $config = $this->twoFieldSectionConfig();
        $values = $this->transformer->configToEditor($config, 'section');
        $values['_filePath']     = 'hero.yaml';
        $values['x_custom_note'] = 'keep me';
        $values['image']         = 'images/hero.png';

        $written = $this->transformer->editorToConfig($values, 'section');

        $this->assertSame('keep me', $written['x_custom_note'] ?? null, 'An untransformed key in a flat payload must survive');
        $this->assertSame('images/hero.png', $written['image'] ?? null);
        $this->assertArrayNotHasKey('_filePath', $written, 'The editor-only _filePath must not reach the YAML');
        $this->assertArrayNotHasKey('content', $written, 'The editor-side content list is written as fields, never as content');
        $this->assertStringNotContainsString('_id', wp_json_encode($written), 'Generated _ids must not reach the YAML');
        $this->assertEquals($config + ['x_custom_note' => 'keep me', 'image' => 'images/hero.png'], $written);
    }

    public function test_values_take_precedence_over_an_orphan_of_the_same_key(): void
    {
        $values = $this->transformer->configToEditor($this->baseConfig(), 'section');
        $values['icon']          = 'star';
        $values['image']         = '';
        $values['x_custom_note'] = 'from the values';

        $written = $this->transformer->editorToConfig([
            '$sekWrapper' => true,
            'values'      => $values,
            'lostValues'  => [
                'icon'          => 'stale-icon',
                'image'         => 'stale.png',
                'x_custom_note' => 'stale note',
                'fields'        => [['label' => 'Stale', 'handle' => 'stale', 'type' => 'text']],
                '_filePath'     => 'stale.yaml',
                'x_only_orphan' => 'kept',
            ],
        ], 'section');

        $this->assertSame('star', $written['icon'], 'A key the values supply wins over the orphan copy');
        $this->assertArrayNotHasKey('image', $written, 'A key present in the values (even empty) is the editor\'s; the stale orphan is not written');
        $this->assertSame('from the values', $written['x_custom_note']);
        $this->assertSame([], $written['fields'], 'The transformed fields win over an orphan named fields');
        $this->assertArrayNotHasKey('_filePath', $written, 'An editor-only key is never written, even as an orphan');
        $this->assertSame('kept', $written['x_only_orphan']);
    }

    public function test_wrapped_content_type_payload_writes_fields_scalars_and_orphans(): void
    {
        $config = [
            'preview'         => true,
            'previewDebounce' => 400,
            'fields'          => [
                ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'],
                ['label' => 'Sections', 'handle' => 'sections_list', 'type' => 'sections', 'sections' => ['hero', 'cta']],
            ],
            'migrations'      => [['from' => 'old', 'to' => 'heading']],
        ];
        $values = $this->transformer->configToEditor($config, 'content-type');
        $values['_filePath'] = 'page.yaml';

        $orphans = ['sections' => ['hero', 'cta'], 'x_custom_note' => 'keep me', 'label' => 'Page'];

        $written = $this->transformer->editorToConfig(
            ['$sekWrapper' => true, 'values' => $values, 'lostValues' => $orphans],
            'content-type'
        );

        $this->assertEquals($config + $orphans, $written);
        $this->assertSame(['hero', 'cta'], $written['sections']);
        $this->assertSame('keep me', $written['x_custom_note']);
        $this->assertArrayNotHasKey('_filePath', $written);
    }

    public function test_only_the_true_sentinel_marks_a_wrapper(): void
    {
        // A flat payload whose config happens to hold top-level `values` and
        // `lostValues` keys is not a wrapper: both are written back verbatim.
        $flat = $this->transformer->configToEditor($this->baseConfig(), 'section');
        $flat['values']     = ['a' => 1];
        $flat['lostValues'] = ['b' => 2];

        $written = $this->transformer->editorToConfig($flat, 'section');

        $this->assertSame('Test Section', $written['label']);
        $this->assertSame(['a' => 1], $written['values']);
        $this->assertSame(['b' => 2], $written['lostValues']);
    }

    public function test_configToEditor_passes_untransformed_top_level_keys_through_verbatim(): void
    {
        $config = $this->baseConfig([
            'image'         => 'images/hero.png',
            'x_custom_note' => 'keep me',
            'x_custom_map'  => ['owner' => 'tom', 'tags' => ['a', 'b']],
        ]);

        $editor = $this->transformer->configToEditor($config, 'section');

        $this->assertSame('images/hero.png', $editor['image']);
        $this->assertSame('keep me', $editor['x_custom_note'], 'configToEditor() dropped unknown keys before pds-4.5-1, so the next save deleted them');
        $this->assertSame(['owner' => 'tom', 'tags' => ['a', 'b']], $editor['x_custom_map']);
        $this->assertArrayNotHasKey('fields', $editor, 'fields is transformed to content, never passed through');
        $this->assertSame([], $editor['content']);

        $this->assertEquals($config, $this->transformer->editorToConfig($editor, 'section'), 'Flat round trip keeps the unknown keys');
    }

    public function test_configToEditor_passes_a_post_type_schema_key_through(): void
    {
        // `sections` is a schema-valid PostTypeConfig key that configToEditor()
        // has no transform for and the post-type editor has no field for: it
        // passes through, like an unknown key, to become an orphan on load and
        // to be written back unchanged on save.
        $config = ['fields' => [], 'sections' => ['hero'], 'x_custom_note' => 'keep me'];

        $editor = $this->transformer->configToEditor($config, 'content-type');

        $this->assertSame(['hero'], $editor['sections']);
        $this->assertSame('keep me', $editor['x_custom_note']);
        $this->assertEquals($config, $this->transformer->editorToConfig($editor, 'content-type'));
    }

    // =========================================================================
    // Field-level orphans (pds-4.5-2, pds-4.5-review M1). The field transform
    // was a whitelist in both directions: a key inside a field's config that
    // it did not read never reached the editor and was never written back, at
    // every nesting depth. Each field entry now carries those keys in its own
    // `lostValues`, and the save writes them back; editor form handles never
    // reach the YAML.
    // =========================================================================

    /**
     * A field entry as the editor holds it: a Section whose handle is the
     * field type.
     */
    private function fieldEntry(string $type, array $values, array $lostValues = []): array
    {
        $entry = ['id' => 'id-' . ($values['handle'] ?? $type), 'handle' => $type, 'values' => $values];
        if (!empty($lostValues)) {
            $entry['lostValues'] = $lostValues;
        }
        return $entry;
    }

    /**
     * Both top-level payload shapes HiddenInput.tsx posts for $values.
     */
    private function payloadIn(string $shape, array $values): array
    {
        return $shape === 'wrapped'
            ? ['$sekWrapper' => true, 'values' => $values, 'lostValues' => ['x_top' => 'top']]
            : $values;
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function payloadShapeProvider(): array
    {
        return ['wrapped payload' => ['wrapped'], 'flat payload' => ['flat']];
    }

    /**
     * Recursively sorts associative-array keys; lists keep their order.
     */
    private function sortKeys(mixed $value): mixed
    {
        if (!is_array($value)) {
            return $value;
        }
        $value = array_map(fn ($v) => $this->sortKeys($v), $value);
        if (!array_is_list($value)) {
            ksort($value);
        }
        return $value;
    }

    /**
     * Fails if any editor-only name, or a dotted key, appears anywhere in a
     * written config.
     */
    private function assertNoEditorVocabulary(array $written): void
    {
        $editorOnly = [
            '_id', 'id', '__kind', '_inline', 'lostValues', '$sekWrapper', '_filePath', 'values',
            'showWhenField', 'showWhenValue', 'adornmentPreIcon', 'adornmentPreText', 'adornmentPostIcon',
            'adornmentPostText', 'minLengthValue', 'maxLengthValue', 'childrenSections', 'sectionHandle',
        ];
        $walk = function (array $node, string $path) use (&$walk, $editorOnly): void {
            foreach ($node as $key => $value) {
                if (is_string($key)) {
                    $this->assertNotContains($key, $editorOnly, "Editor-only key at {$path}/{$key}");
                    $this->assertStringNotContainsString('.', $key, "Dotted key at {$path}/{$key}");
                }
                if (is_array($value)) {
                    $walk($value, "{$path}/{$key}");
                }
            }
        };
        $walk($written, '');
    }

    /**
     * @dataProvider payloadShapeProvider
     */
    public function test_a_field_entrys_lost_values_are_written_into_its_field_config_verbatim(string $shape): void
    {
        $orphans = ['x_note' => 'keep me', 'x_map' => ['owner' => 'tom', 'tags' => ['a', 'b']]];
        $values  = [
            'label'   => 'S',
            'handle'  => 's',
            'content' => [
                $this->fieldEntry('text', ['label' => 'Heading', 'handle' => 'heading']),
                $this->fieldEntry('text', ['label' => 'Intro', 'handle' => 'intro', 'description' => ''], $orphans),
            ],
        ];

        $written = $this->transformer->editorToConfig($this->payloadIn($shape, $values), 'section');

        $this->assertSame(['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'], $written['fields'][0]);
        $this->assertSame(
            ['label' => 'Intro', 'handle' => 'intro', 'type' => 'text', 'x_note' => 'keep me', 'x_map' => ['owner' => 'tom', 'tags' => ['a', 'b']]],
            $written['fields'][1],
            'Before pds-4.5-2 the field was written as label, handle and type only (pds-4.5-review F1)'
        );
        $this->assertNoEditorVocabulary($written);
    }

    /**
     * @dataProvider payloadShapeProvider
     */
    public function test_nested_field_entries_write_their_own_lost_values_at_their_depth(string $shape): void
    {
        $values = [
            'label'   => 'S',
            'handle'  => 's',
            'content' => [
                $this->fieldEntry('repeater', ['label' => 'Cards', 'handle' => 'cards', 'fields' => [
                    $this->fieldEntry('text', ['label' => 'Title', 'handle' => 'title'], ['x_inner' => ['owner' => 'tom']]),
                ]]),
                $this->fieldEntry('tabs', ['label' => 'Panels', 'handle' => 'panels', 'fields' => [
                    $this->fieldEntry('tab', ['label' => 'One', 'handle' => 'one', 'fields' => [
                        $this->fieldEntry('text', ['label' => 'Deep', 'handle' => 'deep'], ['x_deep' => 'keep me']),
                    ]], ['x_tab' => 7]),
                ]]),
                $this->fieldEntry('children', ['label' => 'Items', 'handle' => 'items', 'multiple' => '', 'childrenSections' => [
                    [
                        'id'         => 'cs-1',
                        'handle'     => 'child-section',
                        'values'     => ['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'description' => '', 'fields' => [
                            $this->fieldEntry('text', ['label' => 'Heading', 'handle' => 'heading'], ['x_child' => false]),
                        ]],
                        'lostValues' => ['_inline' => true, 'x_sect' => 'keep me'],
                    ],
                ]]),
            ],
        ];

        $written = $this->transformer->editorToConfig($this->payloadIn($shape, $values), 'section');

        $this->assertSame([
            [
                'label'  => 'Cards',
                'handle' => 'cards',
                'type'   => 'repeater',
                'fields' => [['label' => 'Title', 'handle' => 'title', 'type' => 'text', 'x_inner' => ['owner' => 'tom']]],
            ],
            [
                'label'  => 'Panels',
                'handle' => 'panels',
                'type'   => 'tabs',
                'fields' => [[
                    'label'  => 'One',
                    'handle' => 'one',
                    'type'   => 'tab',
                    'fields' => [['label' => 'Deep', 'handle' => 'deep', 'type' => 'text', 'x_deep' => 'keep me']],
                    'x_tab'  => 7,
                ]],
            ],
            [
                'label'    => 'Items',
                'handle'   => 'items',
                'type'     => 'children',
                'sections' => [[
                    'label'    => 'Card',
                    'handle'   => 'card',
                    'category' => 'content',
                    'fields'   => [['label' => 'Heading', 'handle' => 'heading', 'type' => 'text', 'x_child' => false]],
                    'x_sect'   => 'keep me',
                ]],
            ],
        ], $written['fields']);
        $this->assertNoEditorVocabulary($written);
    }

    /**
     * A section config with an unknown key at every depth a field config
     * nests: a top-level field, a repeater's field, a tab and its field, a
     * children field's inline section and that section's field.
     */
    private function configWithFieldLevelUnknownKeys(): array
    {
        return $this->baseConfig(['fields' => [
            ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text', 'x_note' => 'keep me'],
            ['label' => 'Cards', 'handle' => 'cards', 'type' => 'repeater', 'options' => ['maxEntries' => 6], 'x_rep' => ['a', 'b'], 'fields' => [
                ['label' => 'Title', 'handle' => 'title', 'type' => 'text', 'x_inner' => ['owner' => 'tom', 'tags' => ['a', 'b']]],
            ]],
            ['label' => 'Panels', 'handle' => 'panels', 'type' => 'tabs', 'fields' => [
                ['label' => 'One', 'handle' => 'one', 'type' => 'tab', 'x_tab' => 7, 'fields' => [
                    ['label' => 'Deep', 'handle' => 'deep', 'type' => 'number', 'options' => ['min' => 1], 'x_deep' => true],
                ]],
            ]],
            ['label' => 'Items', 'handle' => 'items', 'type' => 'children', 'multiple' => true, 'sections' => [
                ['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'x_sect' => 'keep me', 'migrations' => [['from' => 'a', 'to' => 'heading']], 'fields' => [
                    ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text', 'x_child' => null],
                ]],
            ]],
        ]]);
    }

    public function test_configToEditor_delivers_a_field_configs_unknown_keys_in_its_entrys_lost_values_at_every_depth(): void
    {
        $content = $this->transformer->configToEditor($this->configWithFieldLevelUnknownKeys(), 'section')['content'];

        $repeaterField = $content[1]['values']['fields'][0];
        $tab           = $content[2]['values']['fields'][0];
        $childSection  = $content[3]['values']['childrenSections'][0];

        $this->assertSame(['x_note' => 'keep me'], $content[0]['lostValues'] ?? null, 'P1: top-level field');
        $this->assertSame(['x_rep' => ['a', 'b']], $content[1]['lostValues'] ?? null);
        $this->assertSame(['x_inner' => ['owner' => 'tom', 'tags' => ['a', 'b']]], $repeaterField['lostValues'] ?? null, 'P2: repeater field');
        $this->assertSame(['x_tab' => 7], $tab['lostValues'] ?? null);
        $this->assertSame(['x_deep' => true], $tab['values']['fields'][0]['lostValues'] ?? null, 'P3: tabs > tab > field');
        $this->assertSame(['x_sect' => 'keep me', 'migrations' => [['from' => 'a', 'to' => 'heading']]], $childSection['lostValues'] ?? null);
        $this->assertSame(['x_child' => null], $childSection['values']['fields'][0]['lostValues'] ?? null, 'P4: children inline section field');
        $this->assertArrayNotHasKey('x_note', $content[0]['values'], 'Unknown keys travel in lostValues, never as form values');
        $this->assertArrayNotHasKey('lostValues', $content[2], 'A field without unknown keys gets no lostValues');
    }

    public function test_unmounted_flat_round_trip_keeps_field_level_unknown_keys_at_every_depth(): void
    {
        // An editor that never mounted posts PHP's own initial values: no
        // reconcile runs between configToEditor() and editorToConfig().
        $config = $this->configWithFieldLevelUnknownKeys();

        $written = $this->transformer->editorToConfig($this->transformer->configToEditor($config, 'section'), 'section');

        $this->assertSame($this->sortKeys($config), $this->sortKeys($written));
        $this->assertNoEditorVocabulary($written);
    }

    public function test_reconciled_round_trip_keeps_field_level_unknown_keys_at_every_depth(): void
    {
        // A mounted editor reconciles every field entry against its type's
        // form before HiddenInput posts it. The entry lostValues PHP delivered
        // match no form field, so reconcile keeps them.
        $config  = $this->configWithFieldLevelUnknownKeys();
        $editor  = $this->transformer->configToEditor($config, 'section');
        $editor['content'] = $this->reconcileFieldEntries($editor['content'], $this->fieldTypeForms());

        foreach (['wrapped', 'flat'] as $shape) {
            $written = $this->transformer->editorToConfig($this->payloadIn($shape, $editor), 'section');
            unset($written['x_top']);
            $this->assertSame($this->sortKeys($config), $this->sortKeys($written), "{$shape} payload");
            $this->assertNoEditorVocabulary($written);
        }
    }

    /**
     * @dataProvider payloadShapeProvider
     */
    public function test_editor_only_values_and_orphaned_form_handles_never_reach_the_config(string $shape): void
    {
        // L1: the values every form leaves behind, with reconcile's empty
        // defaults. L2: form handles in an entry's lostValues: reconcile's
        // dotted tabs keys, option handles of another type, markers. Only
        // x_keep is the config's own key.
        $formNoise = fn (string $handle) => [
            'label'                  => 'Count',
            'handle'                 => $handle,
            'description'            => '',
            'showWhenField'          => '',
            'showWhenValue'          => '',
            'validation'             => [['_id' => 'v-1', 'type' => 'minLength', 'message' => 'Too short', 'minLengthValue' => 3, 'maxLengthValue' => '']],
            'adornment'              => ['__kind' => 'tabs', 'pre' => ['adornmentPreIcon' => '', 'adornmentPreText' => ''], 'post' => ['adornmentPostIcon' => '', 'adornmentPostText' => '']],
            'triggersPreviewRefresh' => '',
            'min'                    => '',
            'max'                    => '5',
            'step'                   => '',
        ];
        $orphanedHandles = [
            'adornment.pre.adornmentPreIcon' => 'star',
            'adornment.extra.adornmentExtra' => 'lost tab',
            'placeholder'                    => 'from an address form',
            'countries'                      => [['_id' => 'c-1', 'value' => 'gb']],
            'minLengthValue'                 => 4,
            'sectionHandle'                  => 'hero',
            'childrenSections'               => [],
            '_id'                            => 'stale-id',
            'id'                             => 'stale-id',
            '__kind'                         => 'tabs',
            '_inline'                        => true,
            'lostValues'                     => ['nested' => 1],
            'x_keep'                         => 'yes',
        ];
        $values = [
            'label'   => 'S',
            'handle'  => 's',
            'content' => [
                $this->fieldEntry('number', $formNoise('count'), $orphanedHandles),
                $this->fieldEntry('repeater', ['label' => 'Rows', 'handle' => 'rows', 'maxEntries' => '', 'minEntries' => '', 'collapsible' => '', 'showWhenField' => '', 'showWhenValue' => '', 'fields' => [
                    $this->fieldEntry('number', $formNoise('inner'), $orphanedHandles),
                ]]),
            ],
        ];

        $written = $this->transformer->editorToConfig($this->payloadIn($shape, $values), 'section');

        $expectedNumber = fn (string $handle) => [
            'label'      => 'Count',
            'handle'     => $handle,
            'type'       => 'number',
            'validation' => [['type' => 'minLength', 'message' => 'Too short', 'value' => 3]],
            'options'    => ['max' => 5],
            'x_keep'     => 'yes',
        ];
        $this->assertSame($expectedNumber('count'), $written['fields'][0]);
        $this->assertSame(['label' => 'Rows', 'handle' => 'rows', 'type' => 'repeater', 'fields' => [$expectedNumber('inner')]], $written['fields'][1]);
        $this->assertNoEditorVocabulary($written);
    }

    public function test_configToEditor_delivers_only_keys_the_save_writes_back(): void
    {
        // A field-config key named like an editor form handle or marker, or a
        // dotted key, is not delivered: the save could not tell it from the
        // editor's own vocabulary, so it would be shown and then dropped.
        $config = $this->configWithField([
            'label'               => 'Heading',
            'handle'              => 'heading',
            'type'                => 'text',
            'min'                 => 3,
            'placeholder'         => 'p',
            '_id'                 => 'q',
            'adornment.pre.icon'  => 'star',
            'x_keep'              => 'yes',
        ]);

        $entry = $this->transformer->configToEditor($config, 'section')['content'][0];

        $this->assertSame(['x_keep' => 'yes'], $entry['lostValues']);
        $this->assertSame(
            ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text', 'x_keep' => 'yes'],
            $this->transformer->editorToConfig($this->transformer->configToEditor($config, 'section'), 'section')['fields'][0]
        );
    }

    public function test_a_transformed_key_wins_over_a_same_named_orphan(): void
    {
        $entry = $this->fieldEntry('text', [
            'label'                  => 'New',
            'handle'                 => 'heading',
            'description'            => 'Fresh',
            'showWhenField'          => 'mode',
            'showWhenValue'          => 'on',
            'triggersPreviewRefresh' => '',
        ], [
            'label'                  => 'stale',
            'handle'                 => 'old_heading',
            'type'                   => 'number',
            'description'            => 'stale',
            'showWhen'               => ['field' => 'other', 'value' => 'off'],
            'triggersPreviewRefresh' => 'true',
            'options'                => ['min' => 9],
            'fields'                 => [['label' => 'Stale', 'handle' => 'stale', 'type' => 'text']],
            'sections'               => ['stale'],
            'multiple'               => true,
            'value'                  => 'stale',
            'x_only_orphan'          => 'kept',
        ]);

        $written = $this->transformer->editorToConfig(['label' => 'S', 'handle' => 's', 'content' => [$entry]], 'section');

        $this->assertSame([
            'label'         => 'New',
            'handle'        => 'heading',
            'type'          => 'text',
            'description'   => 'Fresh',
            'showWhen'      => ['field' => 'mode', 'value' => 'on'],
            'x_only_orphan' => 'kept',
        ], $written['fields'][0], 'The transformed value wins; a key present in the values, even empty, is the editor\'s');
    }

    public function test_a_known_key_the_types_form_has_no_input_for_is_written_back_from_the_orphan(): void
    {
        // tabs, tab and hidden forms have no description/showWhen/validation/
        // adornment/triggersPreviewRefresh inputs, so reconcile moves those
        // loaded values to the entry's lostValues. The transform reads them
        // there and writes them back in their YAML shape.
        $tabsExtras = [
            'description'            => 'Panels help',
            'showWhen'               => ['field' => 'mode', 'value' => 'tabs'],
            'triggersPreviewRefresh' => true,
            'validation'             => [['type' => 'minLength', 'value' => 2, 'message' => 'Too short']],
            'adornment'              => ['pre' => ['icon' => 'star'], 'post' => ['text' => 'cm']],
        ];
        $config = $this->baseConfig(['fields' => [
            ['label' => 'Panels', 'handle' => 'panels', 'type' => 'tabs', 'fields' => [
                ['label' => 'One', 'handle' => 'one', 'type' => 'tab', 'fields' => [['label' => 'A', 'handle' => 'a', 'type' => 'text']]] + $tabsExtras,
            ]] + $tabsExtras,
            ['label' => 'Anchor', 'handle' => 'anchor', 'type' => 'hidden', 'value' => 'top'] + $tabsExtras,
        ]]);

        $editor = $this->transformer->configToEditor($config, 'section');
        $editor['content'] = $this->reconcileFieldEntries($editor['content'], $this->fieldTypeForms());
        $this->assertSame(
            ['description', 'triggersPreviewRefresh', 'showWhenField', 'showWhenValue', 'adornment', 'validation'],
            array_keys($editor['content'][0]['lostValues']),
            'Reconcile moves the keys the tabs form has no input for to lostValues'
        );

        $written = $this->transformer->editorToConfig($editor, 'section');

        $this->assertSame($this->sortKeys($config), $this->sortKeys($written));
        $this->assertNoEditorVocabulary($written);
    }

    public function test_wrapped_post_type_payload_writes_field_level_lost_values(): void
    {
        $config = [
            'preview' => true,
            'fields'  => [
                ['label' => 'Subtitle', 'handle' => 'subtitle', 'type' => 'text', 'x_note' => 'keep me'],
                ['label' => 'Links', 'handle' => 'links', 'type' => 'repeater', 'fields' => [
                    ['label' => 'Url', 'handle' => 'url', 'type' => 'url', 'x_inner' => ['owner' => 'tom']],
                ]],
            ],
        ];
        $editor = $this->transformer->configToEditor($config, 'content-type');
        $editor['content'] = $this->reconcileFieldEntries($editor['content'], $this->fieldTypeForms());
        $editor['_filePath'] = 'page.yaml';

        $written = $this->transformer->editorToConfig(
            ['$sekWrapper' => true, 'values' => $editor, 'lostValues' => ['x_custom_note' => 'top']],
            'content-type'
        );

        $this->assertSame('keep me', $written['fields'][0]['x_note']);
        $this->assertSame(['owner' => 'tom'], $written['fields'][1]['fields'][0]['x_inner']);
        $this->assertSame($this->sortKeys($config + ['x_custom_note' => 'top']), $this->sortKeys($written));
        $this->assertNoEditorVocabulary($written);
    }

    public function test_shortcode_placeholder_and_section_picker_sections_round_trip(): void
    {
        // Both are schema-valid field keys the transform did not carry before
        // pds-4.5-2: the editor's shortcode Placeholder input was never saved.
        $config = $this->baseConfig(['fields' => [
            ['label' => 'Form', 'handle' => 'form', 'type' => 'shortcode', 'placeholder' => 'Pick a form'],
            ['label' => 'Pick', 'handle' => 'pick', 'type' => 'section-picker', 'sections' => ['hero', 'cta']],
        ]]);

        $this->assertRoundTrip($config);

        $written = $this->transformer->editorToConfig(['label' => 'S', 'handle' => 's', 'content' => [
            $this->fieldEntry('shortcode', ['label' => 'Form', 'handle' => 'form', 'placeholder' => 'Typed in the editor']),
        ]], 'section');
        $this->assertSame('Typed in the editor', $written['fields'][0]['placeholder']);
    }

    /**
     * Reads a private constant of ConfigTransformer.
     */
    private function transformerConstant(string $name): array
    {
        return (new \ReflectionClassConstant(ConfigTransformer::class, $name))->getValue();
    }

    public function test_field_form_handles_match_the_field_type_forms(): void
    {
        $pluginDir = dirname(__DIR__);
        $files     = glob($pluginDir . '/configs/field-types/*.yaml') ?: [];
        $premium   = glob(dirname($pluginDir) . '/section-editor-kit-pro/configs/field-types/*.yaml') ?: [];
        $this->assertNotEmpty($files);

        $topLevel = [];
        $nested   = [];
        foreach (array_merge($files, $premium) as $file) {
            $form = \Symfony\Component\Yaml\Yaml::parseFile($file);
            foreach ($form['fields'] as $field) {
                $topLevel[] = $field['handle'];
                // A field entry nested one level down is also a field entry:
                // the inline `tab` form inside tabs.yaml.
                foreach (is_array($field['sections'] ?? null) ? $field['sections'] : [] as $inline) {
                    if (($inline['handle'] ?? '') === 'tab') {
                        $topLevel = array_merge($topLevel, array_column($inline['fields'], 'handle'));
                    }
                }
                foreach ($field['fields'] ?? [] as $sub) {
                    $nested[] = $sub['handle'];
                    foreach ($sub['fields'] ?? [] as $subSub) {
                        $nested[] = $subSub['handle'];
                    }
                }
            }
        }

        $this->assertEqualsCanonicalizing(
            array_values(array_unique($topLevel)),
            $this->transformerConstant('FIELD_FORM_HANDLES'),
            'FIELD_FORM_HANDLES must list exactly the field-type forms\' handles: update it with the YAML'
        );
        foreach ($this->transformerConstant('FIELD_NESTED_FORM_HANDLES') as $handle) {
            if ($handle === 'sectionHandle') {
                continue; // ConfigTransformer's own children shape (a) key, not a form handle.
            }
            $this->assertContains($handle, $nested, "{$handle} is a nested field-type form handle");
        }
    }

    /**
     * A sample value per field-config property, for the schema guard below.
     * A property with no entry gets the string 'sample'.
     */
    private function sampleFieldProperty(string $type, string $property): mixed
    {
        return match ($property) {
            'description'            => 'Help text',
            'adornment'              => ['pre' => ['icon' => 'star', 'text' => 'a'], 'post' => ['icon' => 'x', 'text' => 'b']],
            'showWhen'               => ['field' => 'mode', 'value' => 'on'],
            'validation'             => [['type' => 'required', 'message' => 'Required']],
            'triggersPreviewRefresh' => true,
            'multiple'               => true,
            'value'                  => 'fixed',
            'placeholder'            => 'Pick one',
            'fields'                 => $type === 'tabs'
                ? [['label' => 'One', 'handle' => 'one', 'type' => 'tab', 'fields' => [['label' => 'A', 'handle' => 'a', 'type' => 'text']]]]
                : [['label' => 'A', 'handle' => 'a', 'type' => 'text']],
            'sections'               => $type === 'children'
                ? [['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'fields' => [['label' => 'A', 'handle' => 'a', 'type' => 'text']]]]
                : ['hero'],
            default                  => 'sample',
        };
    }

    /**
     * Every sample the schema guard round-trips for a field-config property,
     * keyed by a label for the failure message. A children field's
     * `sections` holds inline sections, handle references, or both, and the
     * client reconciles each kind differently, so all three are sampled
     * (pds-4.5-3).
     *
     * @return array<string, mixed>
     */
    private function sampleFieldPropertyVariants(string $type, string $property): array
    {
        $sample = $this->sampleFieldProperty($type, $property);
        if ($type !== 'children' || $property !== 'sections') {
            return ['' => $sample];
        }
        return [
            ' (inline section)'    => $sample,
            ' (handle reference)'  => ['hero'],
            ' (mixed, in order)'   => ['hero', $sample[0], 'cta'],
        ];
    }

    public function test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input(): void
    {
        // The guard for a key a later schema adds: every property of every
        // SectionConfigField variant must round-trip, both as configToEditor()
        // hands it over and after the editor's reconcile against the type's
        // form. A new property survives as an orphan unless its name is an
        // editor form handle; then this fails until the transform is taught it.
        // `options` is excluded: its shape is per type, and the 45-file corpus
        // round trip covers it.
        //
        // Every type runs the reconciled round trip. A type with no editor
        // form (auto-uuid, migration-path, section-picker) reconciles into the
        // client's lost-value stub, which the save must read as that type;
        // before pds-4.5-3 the guard skipped those types and a mounted save
        // corrupted them (pds-4.5-re-review M1). An extension's field type is
        // not in the schema (psl-1-5); the 'global-section' entries in
        // configWithFormLessFieldsAndHandleReferences() cover that case.
        $schema   = json_decode((string) file_get_contents(dirname(__DIR__) . '/schemas/section.schema.json'), true);
        $variants = array_map(
            fn (array $v) => isset($v['$ref']) ? $schema['definitions'][substr($v['$ref'], strlen('#/definitions/'))] : $v,
            $schema['definitions']['SectionConfigField']['oneOf']
        );
        $forms    = $this->fieldTypeForms();
        $checked  = 0;
        $formLess = [];

        foreach ($variants as $variant) {
            $type = $variant['properties']['type']['const'];
            foreach (array_keys($variant['properties']) as $property) {
                if (in_array($property, ['type', 'label', 'handle', 'options'], true)) {
                    continue;
                }
                foreach ($this->sampleFieldPropertyVariants($type, $property) as $sampleLabel => $sample) {
                    $field = ['label' => 'F', 'handle' => 'f', 'type' => $type];
                    if (in_array($type, ['tabs', 'repeater'], true)) {
                        // The save always writes these two types' required `fields`.
                        $field['fields'] = $this->sampleFieldProperty($type, 'fields');
                    }
                    $field[$property] = $sample;
                    // A tab only exists inside a tabs field.
                    $config = $this->configWithField($type === 'tab'
                        ? ['label' => 'T', 'handle' => 't', 'type' => 'tabs', 'fields' => [$field]]
                        : $field);
                    $label = "{$type}.{$property}{$sampleLabel}";

                    $editor = $this->transformer->configToEditor($config, 'section');
                    $this->assertSame(
                        $this->sortKeys($config),
                        $this->sortKeys($this->transformer->editorToConfig($editor, 'section')),
                        "{$label}: unmounted round trip"
                    );

                    $editor['content'] = $this->reconcileFieldEntries($editor['content'], $forms);
                    if (!isset($forms[$type === 'tab' ? 'tabs' : $type])) {
                        $this->assertArrayNotHasKey('values', $editor['content'][0], "{$label}: reconciles into a lost-value stub");
                        $formLess[$type] = true;
                    }
                    $this->assertSame(
                        $this->sortKeys($config),
                        $this->sortKeys($this->transformer->editorToConfig($editor, 'section')),
                        "{$label}: reconciled round trip"
                    );
                    $checked++;
                }
            }
        }

        $this->assertGreaterThan(200, $checked, 'Every variant property was exercised');
        $this->assertEqualsCanonicalizing(
            ['auto-uuid', 'migration-path', 'section-picker'],
            array_keys($formLess),
            'The form-less types ran the reconciled round trip as lost-value stubs'
        );
    }

    // =========================================================================
    // Form-less field types and handle-reference children (pds-4.5-3,
    // pds-4.5-re-review M1). A field whose type has no editor form reaches
    // the save as the client's lost-value stub `{id, handle: <type>,
    // lostValues}`; the save used to write the type name as its handle and
    // drop `type`. A children field's handle references were dropped by the
    // client's reconcile before the save.
    // =========================================================================

    /**
     * The client's lost-value stub for a field entry whose type has no form.
     */
    private function lostStub(string $type, array $lostValues): array
    {
        return ['id' => 'stub-' . ($lostValues['handle'] ?? $type), 'handle' => $type, 'lostValues' => $lostValues];
    }

    /**
     * Both top-level payload shapes for both editors.
     *
     * @return array<string, array{0: string, 1: string}>
     */
    public static function payloadShapeAndEditorProvider(): array
    {
        return [
            'wrapped, section editor'   => ['wrapped', 'section'],
            'flat, section editor'      => ['flat', 'section'],
            'wrapped, post type editor' => ['wrapped', 'content-type'],
            'flat, post type editor'    => ['flat', 'content-type'],
        ];
    }

    /**
     * @dataProvider payloadShapeAndEditorProvider
     */
    public function test_a_lost_value_stub_is_written_as_its_field_type_at_every_depth(string $shape, string $configType): void
    {
        $stubs = fn (string $depth) => [
            $this->lostStub('auto-uuid', ['label' => 'Uid', 'handle' => "uid_{$depth}"]),
            $this->lostStub('migration-path', ['label' => 'Mig', 'handle' => "mig_{$depth}"]),
            $this->lostStub('section-picker', ['label' => 'Pick', 'handle' => "pick_{$depth}", 'sections' => ['hero', 'cta']]),
        ];
        $written = fn (string $depth) => [
            ['label' => 'Uid', 'handle' => "uid_{$depth}", 'type' => 'auto-uuid'],
            ['label' => 'Mig', 'handle' => "mig_{$depth}", 'type' => 'migration-path'],
            ['label' => 'Pick', 'handle' => "pick_{$depth}", 'type' => 'section-picker', 'sections' => ['hero', 'cta']],
        ];
        $values = ($configType === 'section' ? ['label' => 'S', 'handle' => 's'] : ['preview' => true]) + [
            'content' => [
                ...$stubs('top'),
                $this->fieldEntry('repeater', ['label' => 'Cards', 'handle' => 'cards', 'fields' => [
                    $this->fieldEntry('text', ['label' => 'Title', 'handle' => 'title']),
                    ...$stubs('rep'),
                ]]),
                $this->fieldEntry('tabs', ['label' => 'Panels', 'handle' => 'panels', 'fields' => [
                    $this->fieldEntry('tab', ['label' => 'One', 'handle' => 'one', 'fields' => $stubs('tab')]),
                ]]),
                $this->fieldEntry('children', ['label' => 'Items', 'handle' => 'items', 'multiple' => '', 'childrenSections' => [
                    [
                        'id'         => 'cs-1',
                        'handle'     => 'child-section',
                        'values'     => ['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'description' => '', 'fields' => $stubs('ch')],
                        'lostValues' => ['_inline' => true],
                    ],
                ]]),
            ],
        ];

        $config = $this->transformer->editorToConfig($this->payloadIn($shape, $values), $configType);

        $this->assertSame([
            ...$written('top'),
            ['label' => 'Cards', 'handle' => 'cards', 'type' => 'repeater', 'fields' => [
                ['label' => 'Title', 'handle' => 'title', 'type' => 'text'],
                ...$written('rep'),
            ]],
            ['label' => 'Panels', 'handle' => 'panels', 'type' => 'tabs', 'fields' => [
                ['label' => 'One', 'handle' => 'one', 'type' => 'tab', 'fields' => $written('tab')],
            ]],
            ['label' => 'Items', 'handle' => 'items', 'type' => 'children', 'sections' => [
                ['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'fields' => $written('ch')],
            ]],
        ], $config['fields'], 'Before pds-4.5-3 a stub was written as {label, handle: <type name>}, with no type');
        $this->assertNoEditorVocabulary($config);
    }

    /**
     * @dataProvider payloadShapeProvider
     */
    public function test_a_lost_value_stub_writes_the_editor_values_it_carries_in_yaml_shape(string $shape): void
    {
        // L2: a form-less field loaded with showWhen, adornment, validation,
        // description and triggersPreviewRefresh. configToEditor() puts them
        // in the entry's values in form shape; the stub merges them into its
        // lostValues together with the field's unknown key.
        $lost = fn (string $handle) => [
            'label'                  => 'Uid',
            'handle'                 => $handle,
            'description'            => 'Help',
            'triggersPreviewRefresh' => 'true',
            'showWhenField'          => 'mode',
            'showWhenValue'          => 'on',
            'adornment'              => [
                '__kind' => 'tabs',
                'pre'    => ['adornmentPreIcon' => 'star', 'adornmentPreText' => ''],
                'post'   => ['adornmentPostIcon' => '', 'adornmentPostText' => 'cm'],
            ],
            'validation'             => [
                ['_id' => 'v-1', 'type' => 'required', 'message' => 'Req'],
                ['_id' => 'v-2', 'type' => 'minLength', 'message' => 'Too short', 'minLengthValue' => 3],
            ],
            'x_keep'                 => 'yes',
        ];
        $expected = fn (string $handle) => [
            'label'                  => 'Uid',
            'handle'                 => $handle,
            'type'                   => 'auto-uuid',
            'description'            => 'Help',
            'triggersPreviewRefresh' => true,
            'showWhen'               => ['field' => 'mode', 'value' => 'on'],
            'adornment'              => ['pre' => ['icon' => 'star'], 'post' => ['text' => 'cm']],
            'validation'             => [['type' => 'required', 'message' => 'Req'], ['type' => 'minLength', 'message' => 'Too short', 'value' => 3]],
            'x_keep'                 => 'yes',
        ];
        $values = ['label' => 'S', 'handle' => 's', 'content' => [
            $this->lostStub('auto-uuid', $lost('uid')),
            $this->fieldEntry('repeater', ['label' => 'Rows', 'handle' => 'rows', 'fields' => [
                $this->lostStub('auto-uuid', $lost('inner')),
            ]]),
        ]];

        $written = $this->transformer->editorToConfig($this->payloadIn($shape, $values), 'section');

        $this->assertSame($expected('uid'), $written['fields'][0]);
        $this->assertSame(['label' => 'Rows', 'handle' => 'rows', 'type' => 'repeater', 'fields' => [$expected('inner')]], $written['fields'][1]);
        $this->assertNoEditorVocabulary($written);
    }

    /**
     * A config with every form-less type and a handle-reference and a mixed
     * children field at every depth a field config nests.
     */
    private function configWithFormLessFieldsAndHandleReferences(): array
    {
        $entries = fn (string $d) => [
            ['label' => 'Uid', 'handle' => "uid_{$d}", 'type' => 'auto-uuid', 'showWhen' => ['field' => 'mode', 'value' => 'on'], 'x_note' => 'keep me'],
            ['label' => 'Mig', 'handle' => "mig_{$d}", 'type' => 'migration-path'],
            ['label' => 'Pick', 'handle' => "pick_{$d}", 'type' => 'section-picker', 'sections' => ['hero']],
            ['label' => 'Glob', 'handle' => "glob_{$d}", 'type' => 'global-section', 'validation' => [['type' => 'required']]],
            ['label' => 'Kids', 'handle' => "kids_{$d}", 'type' => 'children', 'multiple' => true, 'sections' => ['hero']],
            ['label' => 'Mix', 'handle' => "mix_{$d}", 'type' => 'children', 'multiple' => true, 'sections' => [
                'hero',
                ['label' => 'Card', 'handle' => 'card', 'category' => 'content', 'fields' => [['label' => 'A', 'handle' => 'a', 'type' => 'text']]],
                'cta',
            ]],
        ];
        return $this->baseConfig(['fields' => [
            ...$entries('top'),
            ['label' => 'Cards', 'handle' => 'cards', 'type' => 'repeater', 'fields' => $entries('rep')],
            ['label' => 'Panels', 'handle' => 'panels', 'type' => 'tabs', 'fields' => [
                ['label' => 'One', 'handle' => 'one', 'type' => 'tab', 'fields' => $entries('tab')],
            ]],
            ['label' => 'Items', 'handle' => 'items', 'type' => 'children', 'multiple' => true, 'sections' => [
                ['label' => 'Member', 'handle' => 'member', 'category' => 'content', 'fields' => $entries('ch')],
            ]],
        ]]);
    }

    public function test_reconciled_round_trip_keeps_form_less_fields_and_handle_references_at_every_depth(): void
    {
        // The mounted editor's payload, built with the client mirror
        // (EmulatesFieldEntryReconcile): form-less entries become lost-value
        // stubs at every depth, handle references stay in place.
        $config = $this->configWithFormLessFieldsAndHandleReferences();
        foreach (['section', 'content-type'] as $configType) {
            $editor            = $this->transformer->configToEditor($config, $configType);
            $editor['content'] = $this->reconcileFieldEntries($editor['content'], $this->fieldTypeForms());
            $this->assertArrayNotHasKey('values', $editor['content'][0], 'auto-uuid reconciles into a stub');
            $this->assertSame(
                ['_id', 'sectionHandle'],
                array_keys($editor['content'][5]['values']['childrenSections'][0]),
                'A handle reference is kept verbatim'
            );

            foreach (['wrapped', 'flat'] as $shape) {
                $written = $this->transformer->editorToConfig($this->payloadIn($shape, $editor), $configType);
                unset($written['x_top']);
                $this->assertSame($this->sortKeys($config), $this->sortKeys($written), "{$configType}, {$shape} payload");
                $this->assertNoEditorVocabulary($written);
            }
        }
    }
}
