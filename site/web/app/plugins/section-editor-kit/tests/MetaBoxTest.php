<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\MetaBox;
use SEKEditor\PostMeta;

class MetaBoxTest extends \WP_UnitTestCase
{
    private string $themeDir;
    private PostMeta $postMeta;

    public function setUp(): void
    {
        parent::setUp();

        $this->themeDir = sys_get_temp_dir() . '/sek_metabox_test_' . uniqid();
        mkdir($this->themeDir . '/sections', 0777, true);
        mkdir($this->themeDir . '/post-types', 0777, true);
        file_put_contents($this->themeDir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");

        $this->postMeta = new PostMeta();
        $this->postMeta->register();
    }

    public function tearDown(): void
    {
        $this->removeDir($this->themeDir);
        parent::tearDown();
    }

    private function createMetaBox(): MetaBox
    {
        return new MetaBox(new ConfigLoader($this->themeDir), $this->postMeta);
    }

    public function test_register_removes_editor_support(): void
    {
        // Positive: a post type WITH config → the takeover strips native editor support.
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
            "fields:\n  - label: Content\n    handle: content\n    type: text"
        );

        $metaBox = $this->createMetaBox();
        $postType = 'post';
        add_post_type_support($postType, 'editor');
        $this->assertTrue(post_type_supports($postType, 'editor'));

        $metaBox->register($postType);

        $this->assertFalse(post_type_supports($postType, 'editor'));
    }

    public function test_register_retains_editor_support_when_no_config(): void
    {
        // Negative: a post type with NO config AND NO main.yaml → the takeover is
        // gated off, so native editor support is retained. Paired with the positive
        // above per negative-enqueue-assertion-discipline — a positive-only test
        // cannot see a gate that silently leaks the takeover onto every post type.
        $metaBox = $this->createMetaBox();
        $postType = 'post';
        add_post_type_support($postType, 'editor');
        $this->assertTrue(post_type_supports($postType, 'editor'));

        $metaBox->register($postType);

        $this->assertTrue(post_type_supports($postType, 'editor'));
    }

    public function test_should_use_block_editor_returns_false_for_configured_post(): void
    {
        // Positive: block editor disabled for a post whose post type has config.
        file_put_contents(
            $this->themeDir . '/post-types/page.yaml',
            "fields:\n  - label: Content\n    handle: content\n    type: text"
        );

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get(['post_type' => 'page']);

        $this->assertFalse($metaBox->shouldUseBlockEditor(true, $post));
    }

    public function test_should_use_block_editor_returns_incoming_value_for_unconfigured_post(): void
    {
        // Negative: no config + no main.yaml → the takeover does not apply and the
        // incoming WordPress decision is returned unchanged (native editor kept),
        // whether WordPress wanted the block editor (true) or not (false).
        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get(['post_type' => 'post']);

        $this->assertTrue($metaBox->shouldUseBlockEditor(true, $post));
        $this->assertFalse($metaBox->shouldUseBlockEditor(false, $post));
    }

    public function test_main_yaml_makes_takeover_apply_to_all_post_types(): void
    {
        // main.yaml is the deliberate apply-to-all catch-all: with it present,
        // hasConfig() is true for any post type (ConfigLoader::getConfigForPostType
        // falls back to 'main'), so the takeover applies everywhere — the gate must
        // not break this.
        file_put_contents(
            $this->themeDir . '/post-types/main.yaml',
            "fields:\n  - label: Content\n    handle: content\n    type: text"
        );

        $metaBox = $this->createMetaBox();
        $this->assertTrue($metaBox->hasConfig('some_custom_type'));

        add_post_type_support('some_custom_type', 'editor');
        $metaBox->register('some_custom_type');
        $this->assertFalse(post_type_supports('some_custom_type', 'editor'));

        $post = self::factory()->post->create_and_get();
        $this->assertFalse($metaBox->shouldUseBlockEditor(true, $post));
    }

    public function test_has_config_returns_true_when_config_exists(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/page.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $metaBox = $this->createMetaBox();
        $this->assertTrue($metaBox->hasConfig('page'));
    }

    public function test_has_config_returns_false_when_no_config(): void
    {
        $metaBox = $this->createMetaBox();
        $this->assertFalse($metaBox->hasConfig('nonexistent'));
    }

    public function test_render_outputs_nonce_field(): void
    {
        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('sekeditor_data_nonce', $output);
    }

    public function test_render_outputs_empty_state_when_no_config(): void
    {
        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-empty-state', $output);
        $this->assertStringContainsString('No section editor configuration found', $output);
    }

    public function test_render_outputs_editor_container_with_config(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('sek-editor', $output);
        $this->assertStringContainsString('data-post-type="post"', $output);
        $this->assertStringContainsString('data-field-id="sekeditor_data"', $output);
        $this->assertStringContainsString('sek-editor__root', $output);
    }

    public function test_render_includes_config_json_script_tag(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('data-config', $output);
        $this->assertStringContainsString('"fields"', $output);
    }

    public function test_render_includes_hidden_input_with_saved_data(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        // Save some data first
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));
        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data'] = '{"heading":{"value":"Test"}}';
        $this->postMeta->save($post->ID);
        unset($_POST['sekeditor_data_nonce'], $_POST['sekeditor_data']);

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('name="sekeditor_data"', $output);
        $this->assertStringContainsString('type="hidden"', $output);
        $this->assertStringContainsString('heading', $output);
    }

    public function test_render_hidden_input_has_default_value_when_no_saved_data(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString("value='{}'", $output);
    }

    public function test_render_includes_cms_data_script_tag(): void
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
"fields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get();

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertStringContainsString('data-cms', $output);

        preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/', $output, $matches);
        $this->assertNotEmpty($matches, 'data-cms script tag should contain JSON content');

        $cmsData = json_decode($matches[1], true);
        $this->assertIsArray($cmsData);

        $this->assertArrayHasKey('restUrl', $cmsData);
        $this->assertArrayHasKey('nonce', $cmsData);
        $this->assertArrayHasKey('capabilities', $cmsData);

        $this->assertIsString($cmsData['restUrl']);
        $this->assertIsString($cmsData['nonce']);

        $this->assertIsArray($cmsData['capabilities']);
        $expectedCaps = ['upload_files', 'edit_theme_options', 'list_users', 'edit_posts'];
        $this->assertCount(count($expectedCaps), $cmsData['capabilities']);
        foreach ($expectedCaps as $cap) {
            $this->assertArrayHasKey($cap, $cmsData['capabilities']);
            $this->assertIsBool($cmsData['capabilities'][$cap]);
        }
    }

    private function renderPageCmsJson(): string
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "fields:\n  - label: A\n    handle: a\n    type: text");
        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get(['post_type' => 'page']);

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        $this->assertSame(1, preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/', $output, $matches));

        return $matches[1];
    }

    public function test_render_emits_extensions_as_an_empty_object_and_no_pro_keys(): void
    {
        $json = $this->renderPageCmsJson();

        $this->assertStringContainsString('"extensions":{}', $json, 'No callback answered: extensions must serialise as {} not []');

        $cmsData = json_decode($json, true);
        $this->assertArrayHasKey('extensions', $cmsData);
        foreach (['isPremiumActive', 'globalSectionsEnabled', 'featureFlagsUrl'] as $removed) {
            $this->assertArrayNotHasKey($removed, $cmsData, "'{$removed}' must no longer be emitted");
        }
    }

    public function test_render_delivers_a_filter_callbacks_extensions_and_its_context(): void
    {
        $seen = [];
        $callback = static function ($extensions, $context) use (&$seen) {
            $seen = $context;
            return $extensions + ['demo' => ['on' => true]];
        };
        add_filter('sekeditor/editor_extensions', $callback, 10, 2);
        $json = $this->renderPageCmsJson();
        remove_filter('sekeditor/editor_extensions', $callback, 10);

        $this->assertSame('post', $seen['screen']);
        $this->assertGreaterThan(0, $seen['post_id']);
        $this->assertSame(['demo' => ['on' => true]], json_decode($json, true)['extensions']);
    }

    public function test_render_degrades_a_non_array_filter_answer_to_an_empty_object(): void
    {
        $callback = static fn() => 'not-an-array';
        add_filter('sekeditor/editor_extensions', $callback, 10, 2);
        $json = $this->renderPageCmsJson();
        remove_filter('sekeditor/editor_extensions', $callback, 10);

        $this->assertStringContainsString('"extensions":{}', $json);
    }

    public function test_render_emits_google_maps_keys_as_empty_strings_when_option_unset(): void
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "fields:\n  - label: A\n    handle: a\n    type: text");
        delete_option('sekeditor_google_maps');

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get(['post_type' => 'page']);

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/', $output, $matches);
        $this->assertNotEmpty($matches, 'data-cms script tag should contain JSON content');

        $cmsData = json_decode($matches[1], true);

        $this->assertArrayHasKey('googleMapsKey', $cmsData);
        $this->assertArrayHasKey('googleMapsMapId', $cmsData);
        $this->assertIsString($cmsData['googleMapsKey']);
        $this->assertIsString($cmsData['googleMapsMapId']);
        $this->assertSame('', $cmsData['googleMapsKey']);
        $this->assertSame('', $cmsData['googleMapsMapId']);
    }

    public function test_render_emits_google_maps_keys_from_stored_option(): void
    {
        file_put_contents($this->themeDir . '/post-types/page.yaml', "fields:\n  - label: A\n    handle: a\n    type: text");
        update_option('sekeditor_google_maps', ['api_key' => 'AIza-test', 'map_id' => 'MAP-test']);

        $metaBox = $this->createMetaBox();
        $post = self::factory()->post->create_and_get(['post_type' => 'page']);

        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/', $output, $matches);
        $this->assertNotEmpty($matches, 'data-cms script tag should contain JSON content');

        $cmsData = json_decode($matches[1], true);

        $this->assertSame('AIza-test', $cmsData['googleMapsKey']);
        $this->assertSame('MAP-test', $cmsData['googleMapsMapId']);

        delete_option('sekeditor_google_maps');
    }

    private function removeDir(string $dir): void
    {
        if (!is_dir($dir)) {
            return;
        }
        $items = scandir($dir);
        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }
            $path = $dir . '/' . $item;
            is_dir($path) ? $this->removeDir($path) : unlink($path);
        }
        rmdir($dir);
    }
}
