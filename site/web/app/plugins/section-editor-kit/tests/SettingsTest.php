<?php

namespace SEKEditor\Tests;

use SEKEditor\DocsLinks;
use SEKEditor\Settings;
use SEKEditor\Strings;

class SettingsTest extends \WP_UnitTestCase
{
    public function tearDown(): void
    {
        delete_option('sekeditor_google_maps');
        parent::tearDown();
    }

    public function test_get_google_maps_config_defaults_to_empty_when_unset(): void
    {
        delete_option('sekeditor_google_maps');

        $config = Settings::getGoogleMapsConfig();

        $this->assertSame(['apiKey' => '', 'mapId' => ''], $config);
    }

    public function test_get_google_maps_config_returns_stored_values(): void
    {
        update_option('sekeditor_google_maps', ['api_key' => 'AIza-test', 'map_id' => 'MAP-test']);

        $config = Settings::getGoogleMapsConfig();

        $this->assertSame(['apiKey' => 'AIza-test', 'mapId' => 'MAP-test'], $config);
    }

    public function test_get_google_maps_config_coerces_missing_sub_keys_to_empty_string(): void
    {
        update_option('sekeditor_google_maps', ['api_key' => 'AIza-test']);

        $config = Settings::getGoogleMapsConfig();

        $this->assertSame(['apiKey' => 'AIza-test', 'mapId' => ''], $config);
    }

    public function test_sanitize_strips_tags_and_whitespace(): void
    {
        $settings = new Settings();

        $sanitized = $settings->sanitize([
            'api_key' => '  <b>AIza-test</b>  ',
            'map_id' => '  <i>MAP-test</i>  ',
        ]);

        $this->assertSame('AIza-test', $sanitized['api_key']);
        $this->assertSame('MAP-test', $sanitized['map_id']);
    }

    public function test_sanitize_always_returns_full_two_key_shape_from_partial_input(): void
    {
        $settings = new Settings();

        $sanitized = $settings->sanitize(['api_key' => 'only-key']);

        $this->assertArrayHasKey('api_key', $sanitized);
        $this->assertArrayHasKey('map_id', $sanitized);
        $this->assertSame('only-key', $sanitized['api_key']);
        $this->assertSame('', $sanitized['map_id']);
    }

    public function test_sanitize_handles_non_array_input_defensively(): void
    {
        $settings = new Settings();

        $sanitized = $settings->sanitize('not-an-array');

        $this->assertSame(['api_key' => '', 'map_id' => ''], $sanitized);
    }

    public function test_register_settings_registers_the_option(): void
    {
        $settings = new Settings();
        $settings->registerSettings();

        $registered = get_registered_settings();

        $this->assertArrayHasKey('sekeditor_google_maps', $registered);
        $this->assertSame('array', $registered['sekeditor_google_maps']['type']);
        $this->assertSame(['api_key' => '', 'map_id' => ''], $registered['sekeditor_google_maps']['default']);
    }

    /**
     * renderSectionDescription() (ipd-2-2) must append a "Learn more" link
     * into the map field type's catalogue anchor, built through the
     * sekeditor_docs_url()/DocsLinks substrate (ipd-1-1) — never a hardcoded URL.
     */
    public function test_render_section_description_includes_map_docs_link(): void
    {
        $settings = new Settings();

        ob_start();
        $settings->renderSectionDescription();
        $output = ob_get_clean();

        $expectedUrl = sekeditor_docs_url(DocsLinks::get('fieldTypeAnchor', 'map'));

        $this->assertStringContainsString(
            '<a href="' . esc_url($expectedUrl) . '"',
            $output,
            'Expected the description to link to the map field type docs anchor'
        );
        $this->assertStringContainsString('target="_blank" rel="noopener"', $output);
        $this->assertStringContainsString(esc_html(Strings::get('learnMoreMapFieldLabel')), $output);
    }
}
