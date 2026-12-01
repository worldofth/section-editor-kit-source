<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Editable Google Maps API key + Map ID setting.
 *
 * Stores both values as one array option (`sekeditor_google_maps`, shape
 * ['api_key' => string, 'map_id' => string]) registered via the WordPress
 * Settings API, surfaced as a submenu page under the existing `sekeditor-config`
 * top-level menu, and read back through the static getGoogleMapsConfig()
 * getter. MetaBox and AdminPages both call the static getter to emit the
 * values into their `data-cms` payloads — a static getter avoids injecting
 * a Settings instance into either class, both of which are constructed
 * independently in the plugin bootstrap.
 */
class Settings
{
    public const OPTION_NAME = 'sekeditor_google_maps';
    private const OPTION_GROUP = 'sekeditor_google_maps_group';
    private const SETTINGS_PAGE = 'sekeditor-config-settings';
    private const SECTION_ID = 'sekeditor_google_maps_section';

    /**
     * The full default shape — never a partial array. Reused by the
     * register_setting() default, the getter's get_option() fallback, and
     * the field renderers' get_option() fallback so all three read sites
     * agree on the empty-state shape.
     */
    private const DEFAULT_VALUE = ['api_key' => '', 'map_id' => ''];

    /**
     * Hooked to admin_init. Registers the option, its settings section, and
     * its two fields (API key, Map ID).
     */
    public function registerSettings(): void
    {
        register_setting(self::OPTION_GROUP, self::OPTION_NAME, [
            'type' => 'array',
            'sanitize_callback' => [$this, 'sanitize'],
            'default' => self::DEFAULT_VALUE,
        ]);

        add_settings_section(
            self::SECTION_ID,
            Strings::get('googleMapsSettingsSectionTitle'),
            [$this, 'renderSectionDescription'],
            self::SETTINGS_PAGE
        );

        add_settings_field(
            'sekeditor_google_maps_api_key',
            Strings::get('googleMapsApiKeyLabel'),
            [$this, 'renderApiKeyField'],
            self::SETTINGS_PAGE,
            self::SECTION_ID
        );

        add_settings_field(
            'sekeditor_google_maps_map_id',
            Strings::get('googleMapsMapIdLabel'),
            [$this, 'renderMapIdField'],
            self::SETTINGS_PAGE,
            self::SECTION_ID
        );
    }

    /**
     * Hooked to admin_menu. Registers the settings page as a submenu of the
     * existing `sekeditor-config` top-level menu.
     */
    public function registerMenu(): void
    {
        add_submenu_page(
            'sekeditor-config',
            Strings::get('googleMapsSettingsPageTitle'),
            Strings::get('googleMapsSettingsMenuLabel'),
            'manage_options',
            self::SETTINGS_PAGE,
            [$this, 'renderSettingsPage']
        );
    }

    /**
     * Renders the settings page: a standard Settings-API form wrapped in the
     * WordPress admin `<form method="post" action="options.php">` envelope.
     */
    public function renderSettingsPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        echo '<div class="wrap">';
        echo '<h1>' . esc_html(Strings::get('googleMapsSettingsPageTitle')) . '</h1>';
        settings_errors();
        echo '<form method="post" action="options.php">';
        settings_fields(self::OPTION_GROUP);
        do_settings_sections(self::SETTINGS_PAGE);
        submit_button();
        echo '</form>';
        echo '</div>';
    }

    public function renderSectionDescription(): void
    {
        echo '<p>' . esc_html(Strings::get('googleMapsSettingsSectionDescription'))
            . ' <a href="' . esc_url(sekeditor_docs_url(DocsLinks::get('fieldTypeAnchor', 'map'))) . '" target="_blank" rel="noopener">'
            . esc_html(Strings::get('learnMoreMapFieldLabel')) . '</a></p>';
    }

    public function renderApiKeyField(): void
    {
        $config = get_option(self::OPTION_NAME, self::DEFAULT_VALUE);
        $value = is_array($config) && isset($config['api_key']) ? (string) $config['api_key'] : '';
        echo '<input type="text" id="sekeditor_google_maps_api_key" name="' . esc_attr(self::OPTION_NAME) . '[api_key]" value="' . esc_attr($value) . '" class="regular-text">';
    }

    public function renderMapIdField(): void
    {
        $config = get_option(self::OPTION_NAME, self::DEFAULT_VALUE);
        $value = is_array($config) && isset($config['map_id']) ? (string) $config['map_id'] : '';
        echo '<input type="text" id="sekeditor_google_maps_map_id" name="' . esc_attr(self::OPTION_NAME) . '[map_id]" value="' . esc_attr($value) . '" class="regular-text">';
    }

    /**
     * register_setting() sanitize_callback. Always returns the full
     * ['api_key' => ..., 'map_id' => ...] shape (never a partial array), so
     * a save that omits a field does not corrupt the stored option.
     *
     * @param mixed $input Raw value submitted to options.php; expected to be
     *                      an array but defensively handled otherwise.
     * @return array{api_key: string, map_id: string}
     */
    public function sanitize($input): array
    {
        $input = is_array($input) ? $input : [];

        return [
            'api_key' => isset($input['api_key']) ? sanitize_text_field((string) $input['api_key']) : '',
            'map_id' => isset($input['map_id']) ? sanitize_text_field((string) $input['map_id']) : '',
        ];
    }

    /**
     * Reads the stored Google Maps option and returns it in the
     * `data-cms` payload shape (camelCase keys), coercing missing/empty
     * sub-keys to ''. Both MetaBox and AdminPages call this to emit
     * `googleMapsKey` / `googleMapsMapId` — the values are always present
     * and always strings (empty string when the option is unset).
     *
     * @return array{apiKey: string, mapId: string}
     */
    public static function getGoogleMapsConfig(): array
    {
        $option = get_option(self::OPTION_NAME, self::DEFAULT_VALUE);

        $apiKey = is_array($option) && isset($option['api_key']) ? (string) $option['api_key'] : '';
        $mapId = is_array($option) && isset($option['map_id']) ? (string) $option['map_id'] : '';

        return ['apiKey' => $apiKey, 'mapId' => $mapId];
    }
}
