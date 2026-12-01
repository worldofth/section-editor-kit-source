<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class MetaBox
{
    private ConfigLoader $configLoader;
    private PostMeta $postMeta;
    private array $configCache = [];

    public function __construct(ConfigLoader $configLoader, PostMeta $postMeta)
    {
        $this->configLoader = $configLoader;
        $this->postMeta = $postMeta;
    }

    public function register(string $post_type): void
    {
        // Gate the edit-screen takeover on config presence: only strip the
        // native editor for post types that actually have an SEK config (a
        // per-type file, or main.yaml as the apply-to-all catch-all — see
        // ConfigLoader::getConfigForPostType). An unconfigured post type keeps
        // its native editor. hasConfig() is the single config-presence source
        // shared with render(), shouldUseBlockEditor(), and the enqueue gate.
        if (!$this->hasConfig($post_type)) {
            return;
        }

        remove_post_type_support($post_type, 'editor');
    }

    /**
     * Filter callback for `use_block_editor_for_post`.
     *
     * Disables the block editor ONLY for a post whose post type has an SEK
     * config; otherwise returns WordPress's own incoming decision unchanged so
     * the native editor stands for unconfigured types. Consults the same
     * hasConfig() as register()/render() — there is no second config path.
     *
     * @param mixed         $useBlockEditor The incoming WordPress decision.
     * @param \WP_Post|null $post           The post being edited.
     * @return mixed False for a configured post type; otherwise $useBlockEditor.
     */
    public function shouldUseBlockEditor($useBlockEditor, $post = null)
    {
        if ($post instanceof \WP_Post && $this->hasConfig($post->post_type)) {
            return false;
        }

        return $useBlockEditor;
    }

    public function render(\WP_Post $post): void
    {
        $config = $this->getConfig($post->post_type);

        wp_nonce_field('sekeditor_save_data', 'sekeditor_data_nonce');

        if ($config === null) {
            echo '<div class="sek-empty-state" style="margin: 20px 0; padding: 12px; background: #fff; border: 1px solid #c3c4c7;">';
            echo '<p>' . esc_html(Strings::get('noConfigFoundForPostType')) . '</p>';
            echo '</div>';
            return;
        }

        $fieldId = 'sekeditor_data';

        echo '<div class="sek-editor" data-post-type="' . esc_attr($post->post_type) . '" data-field-id="' . esc_attr($fieldId) . '">';
        echo '<script type="application/json" data-config>' . wp_json_encode($config, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';

        // Extension seam: plugins answer this filter with the `extensions` record
        // the editor receives in its CMS data. An empty answer serialises as `{}`
        // and a non-array answer from a third party degrades to `{}`.
        $extensions = apply_filters('sekeditor/editor_extensions', [], ['screen' => 'post', 'post_id' => $post->ID]);

        // Google Maps key + Map ID: emitted regardless of whether the option
        // is set (empty string when unset) — the React side degrades to a
        // placeholder on an empty key, so the contract is "present, possibly
        // empty," never "absent."
        $googleMapsConfig = Settings::getGoogleMapsConfig();

        $cmsData = [
            'postId' => $post->ID,
            'restUrl' => rest_url(),
            'adminUrl' => admin_url(),
            'nonce' => wp_create_nonce('wp_rest'),
            'capabilities' => [
                'upload_files' => current_user_can('upload_files'),
                'edit_theme_options' => current_user_can('edit_theme_options'),
                'list_users' => current_user_can('list_users'),
                'edit_posts' => current_user_can('edit_posts'),
            ],
            'extensions' => (object) (is_array($extensions) ? $extensions : []),
            'googleMapsKey' => $googleMapsConfig['apiKey'],
            'googleMapsMapId' => $googleMapsConfig['mapId'],
        ];
        echo '<script type="application/json" data-cms>' . wp_json_encode($cmsData, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';
        // esc_attr() encodes single quotes too, so the single-quoted attribute stays well-formed.
        echo '<input name="' . esc_attr($fieldId) . '" type="hidden" value=\'' . esc_attr($this->postMeta->load($post->ID)) . '\'>';
        echo '<div class="sek-editor__root"></div>';
        echo '</div>';
    }

    public function hasConfig(string $post_type): bool
    {
        return $this->getConfig($post_type) !== null;
    }

    private function getConfig(string $post_type): ?array
    {
        if (!array_key_exists($post_type, $this->configCache)) {
            $this->configCache[$post_type] = $this->configLoader->getConfigForPostType($post_type);
        }
        return $this->configCache[$post_type];
    }
}
