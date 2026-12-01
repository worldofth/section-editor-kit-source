<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class PostMeta
{
    /**
     * ConfigLoader used to resolve the post-type field config so the save-time
     * sanitizer (rsh-2-2) is field-type-aware. Injected by the plugin bootstrap
     * (section-editor-kit.php). Nullable so existing/edge instantiations without a
     * loader still construct — in that case save() falls back to the conservative
     * all-leaf neutralizer (the documented A1 exception) rather than skipping
     * sanitization. Do NOT construct a fresh ConfigLoader or read global state inside
     * save(); use this injected instance.
     */
    public function __construct(private ?ConfigLoader $configLoader = null)
    {
    }

    public function register(): void
    {
        register_post_meta('', '_sekeditor_data', [
            'type' => 'string',
            'single' => true,
            'show_in_rest' => false,
            'auth_callback' => function () {
                return current_user_can('edit_posts');
            },
        ]);
    }

    public function save(int $postId): void
    {
        if (
            !isset($_POST['sekeditor_data_nonce'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_data_nonce'])),
                'sekeditor_save_data'
            )
        ) {
            return;
        }

        if (wp_is_post_autosave($postId) || wp_is_post_revision($postId)) {
            return;
        }

        if (!current_user_can('edit_post', $postId)) {
            return;
        }

        if (!isset($_POST['sekeditor_data'])) {
            return;
        }

        // Raw JSON body from the section editor; sanitize_text_field() would corrupt it. It is decoded and
        // rejected below unless valid. For users without unfiltered_html, a non-array body is rejected and a
        // decoded array is sanitised per field by SectionDataSanitizer; users with unfiltered_html keep raw
        // HTML, as WordPress core does for post_content. Escaping happens again at output (MetaBox
        // esc_attr()s the stored value).
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- raw JSON body, json_decode()d and sanitised per field by SectionDataSanitizer below (non-array bodies are rejected for users without unfiltered_html)
        $value = wp_unslash($_POST['sekeditor_data']);

        $decoded = json_decode($value, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return;
        }

        // ── Save-time sanitization boundary (rsh-2-2) ────────────────────────
        // `_sekeditor_data` is post META, so WordPress core's `wp_filter_post_kses`
        // (which only touches `post_content`) never neutralizes it. This is the
        // one raw-string writer and the ONLY write callsite a non-admin
        // (Author/Contributor via a front-end/membership plugin) can reach live,
        // so it is the active XSS-defense surface.
        //
        // Gate at the callsite, not in the transform: users WITH `unfiltered_html`
        // (administrators, and editors on single-site) bypass sanitization so
        // their raw HTML round-trips intact, matching WP core's `the_content`
        // semantics. For the trusted-user path, store the original string
        // verbatim (preserves the exact bytes the editor serialized).
        if (current_user_can('unfiltered_html')) {
            update_post_meta($postId, '_sekeditor_data', wp_slash($value));
            return;
        }

        // Non-trusted user: a non-array body (a JSON scalar such as a bare
        // string) has no field structure for the sanitizer to descend, so it
        // would otherwise be stored unsanitised. The editor always posts an
        // object (at minimum `{}`), so reject it and keep the existing value.
        if (!is_array($decoded)) {
            return;
        }

        // Resolve the post-type field config so the sanitizer
        // descends keyed to the right per-field neutralizer, then sanitize.
        $config = $this->configLoader?->getConfigForPostType((string) get_post_type($postId));
        $fields = is_array($config['fields'] ?? null) ? $config['fields'] : [];

        $clean = !empty($fields)
            ? SectionDataSanitizer::sanitize($decoded, $fields)
            // A1 exception: config unresolvable (no loader injected, or post type
            // has no SEK config). Do NOT skip sanitization — fall back to a
            // conservative all-leaf neutralizer. Not expected to fire in practice.
            : SectionDataSanitizer::conservativeSanitize($decoded);

        $encoded = wp_json_encode($clean);
        if ($encoded === false) {
            // Encoding failed — do not clobber the existing value with garbage.
            return;
        }

        update_post_meta($postId, '_sekeditor_data', wp_slash($encoded));
    }

    public function load(int $postId): string
    {
        $value = get_post_meta($postId, '_sekeditor_data', true);

        return $value ?: '{}';
    }
}
