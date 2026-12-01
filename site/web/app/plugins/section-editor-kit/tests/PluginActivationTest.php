<?php

namespace SEKEditor\Tests;

class PluginActivationTest extends \WP_UnitTestCase
{
    public function test_plugin_classes_exist(): void
    {
        $this->assertTrue(class_exists('SEKEditor\ConfigLoader'));
        $this->assertTrue(class_exists('SEKEditor\PostMeta'));
        $this->assertTrue(class_exists('SEKEditor\MetaBox'));
        $this->assertTrue(class_exists('SEKEditor\AssetLoader'));
        $this->assertTrue(class_exists('SEKEditor\PreviewController'));
    }

    public function test_init_hook_is_registered(): void
    {
        $this->assertNotFalse(has_action('init'));
    }

    public function test_save_post_hook_is_registered(): void
    {
        $this->assertNotFalse(has_action('save_post'));
    }

    public function test_add_meta_boxes_hook_is_registered(): void
    {
        $this->assertNotFalse(has_action('add_meta_boxes'));
    }

    public function test_edit_form_after_title_hook_is_registered(): void
    {
        $this->assertNotFalse(has_action('edit_form_after_title'));
    }

    public function test_template_redirect_hook_is_registered(): void
    {
        $this->assertNotFalse(has_action('template_redirect'));
    }

    public function test_query_vars_filter_is_registered(): void
    {
        $this->assertNotFalse(has_filter('query_vars'));
    }

    public function test_block_editor_filter_is_registered(): void
    {
        // The blanket __return_false takeover is gone; a config-gated callback
        // (MetaBox::shouldUseBlockEditor) is registered in its place.
        $this->assertFalse(has_filter('use_block_editor_for_post', '__return_false'));
        $this->assertNotFalse(has_filter('use_block_editor_for_post'));
    }

    public function test_classic_editor_filter_retains_native_editor_for_unconfigured_post(): void
    {
        // Negative half of the paired assertion (the positive — takeover applies
        // for a configured post type — is exercised in MetaBoxTest against a
        // config-bearing MetaBox; the bootstrap's real MetaBox points at the test
        // theme, which has no .sek.yml, so every post type is unconfigured here).
        // With no config, the filter leaves WordPress's own decision untouched.
        $post = self::factory()->post->create_and_get();

        $this->assertTrue(apply_filters('use_block_editor_for_post', true, $post));
        $this->assertFalse(apply_filters('use_block_editor_for_post', false, $post));
    }
}
