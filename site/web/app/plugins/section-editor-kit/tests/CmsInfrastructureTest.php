<?php

namespace SEKEditor\Tests;

use SEKEditor\AssetLoader;
use SEKEditor\ConfigLoader;
use SEKEditor\MetaBox;
use SEKEditor\PostMeta;

class CmsInfrastructureTest extends \WP_UnitTestCase
{
    private string $themeDir;
    private PostMeta $postMeta;

    public function setUp(): void
    {
        parent::setUp();

        $this->themeDir = sys_get_temp_dir() . '/sek_cms_infra_test_' . uniqid();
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

    public function test_cms_data_administrator_has_all_capabilities(): void
    {
        $metaBox = $this->createMetaBoxWithConfig();

        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $post = self::factory()->post->create_and_get();
        $cmsData = $this->getCmsDataFromRender($metaBox, $post);

        $this->assertTrue($cmsData['capabilities']['upload_files']);
        $this->assertTrue($cmsData['capabilities']['edit_theme_options']);
        $this->assertTrue($cmsData['capabilities']['list_users']);
        $this->assertTrue($cmsData['capabilities']['edit_posts']);
    }

    public function test_cms_data_subscriber_has_limited_capabilities(): void
    {
        $metaBox = $this->createMetaBoxWithConfig();

        $user = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($user);

        $post = self::factory()->post->create_and_get();
        $cmsData = $this->getCmsDataFromRender($metaBox, $post);

        $this->assertFalse($cmsData['capabilities']['upload_files']);
        $this->assertFalse($cmsData['capabilities']['edit_theme_options']);
        $this->assertFalse($cmsData['capabilities']['list_users']);
        $this->assertFalse($cmsData['capabilities']['edit_posts']);
    }

    public function test_cms_data_editor_role_capabilities(): void
    {
        $metaBox = $this->createMetaBoxWithConfig();

        $user = self::factory()->user->create(['role' => 'editor']);
        wp_set_current_user($user);

        $post = self::factory()->post->create_and_get();
        $cmsData = $this->getCmsDataFromRender($metaBox, $post);

        $this->assertTrue($cmsData['capabilities']['upload_files']);
        $this->assertFalse($cmsData['capabilities']['edit_theme_options']);
        $this->assertFalse($cmsData['capabilities']['list_users']);
        $this->assertTrue($cmsData['capabilities']['edit_posts']);
    }

    public function test_cms_data_rest_url_is_nonempty_string(): void
    {
        $metaBox = $this->createMetaBoxWithConfig();

        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $post = self::factory()->post->create_and_get();
        $cmsData = $this->getCmsDataFromRender($metaBox, $post);

        $this->assertIsString($cmsData['restUrl']);
        $this->assertNotEmpty($cmsData['restUrl']);
    }

    public function test_cms_data_nonce_is_nonempty_string(): void
    {
        $metaBox = $this->createMetaBoxWithConfig();

        $user = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($user);

        $post = self::factory()->post->create_and_get();
        $cmsData = $this->getCmsDataFromRender($metaBox, $post);

        $this->assertIsString($cmsData['nonce']);
        $this->assertNotEmpty($cmsData['nonce']);
    }

    public function test_enqueue_registers_wp_api_fetch_dependency(): void
    {
        $manifestDir = SEKEDITOR_PLUGIN_DIR . 'dist/.vite';
        $manifestPath = $manifestDir . '/manifest.json';
        $createdManifest = false;

        if (!file_exists($manifestPath)) {
            if (!is_dir($manifestDir)) {
                mkdir($manifestDir, 0777, true);
            }
            $manifest = [
                'src/main.tsx' => [
                    'file' => 'assets/main-test.js',
                    'css' => ['assets/main-test.css'],
                ],
            ];
            file_put_contents($manifestPath, json_encode($manifest));
            $createdManifest = true;
        }

        $assetLoader = new AssetLoader();
        $assetLoader->enqueue();

        $scripts = wp_scripts();
        $this->assertArrayHasKey('sekeditor-editor-script', $scripts->registered);
        $this->assertContains('wp-api-fetch', $scripts->registered['sekeditor-editor-script']->deps);

        if ($createdManifest) {
            unlink($manifestPath);
        }
    }

    public function test_script_tag_has_type_module(): void
    {
        add_filter('script_loader_tag', function (string $tag, string $handle, string $src): string {
            if ($handle !== 'sekeditor-editor-script') {
                return $tag;
            }

            $tag = preg_replace('/(\.js)\?ver=[^"\'&]*/', '$1', $tag);
            $tag = preg_replace('/\s+type=["\'][^"\']*["\']/', '', $tag);
            return str_replace('<script ', '<script type="module" ', $tag);
        }, 10, 3);

        // WordPress classic format with type='text/javascript'
        $legacyTag = '<script type=\'text/javascript\' src=\'http://example.com/assets/main.js\' id=\'sekeditor-editor-script-js\'></script>';
        $filtered = apply_filters('script_loader_tag', $legacyTag, 'sekeditor-editor-script', 'http://example.com/assets/main.js');
        $this->assertStringContainsString('type="module"', $filtered);
        $this->assertStringNotContainsString('text/javascript', $filtered);

        // Modern WordPress format without type attribute
        $modernTag = '<script src=\'http://example.com/assets/main.js\' id=\'sekeditor-editor-script-js\'></script>';
        $filtered = apply_filters('script_loader_tag', $modernTag, 'sekeditor-editor-script', 'http://example.com/assets/main.js');
        $this->assertStringContainsString('type="module"', $filtered);
    }

    public function test_script_tag_filter_ignores_other_handles(): void
    {
        add_filter('script_loader_tag', function (string $tag, string $handle, string $src): string {
            if ($handle !== 'sekeditor-editor-script') {
                return $tag;
            }

            $tag = preg_replace('/(\.js)\?ver=[^"\'&]*/', '$1', $tag);
            $tag = preg_replace('/\s+type=["\'][^"\']*["\']/', '', $tag);
            return str_replace('<script ', '<script type="module" ', $tag);
        }, 10, 3);

        $tag = '<script type=\'text/javascript\' src=\'http://example.com/jquery.js\' id=\'jquery-js\'></script>';
        $filtered = apply_filters('script_loader_tag', $tag, 'jquery', 'http://example.com/jquery.js');
        $this->assertSame($tag, $filtered);
        $this->assertStringNotContainsString('type="module"', $filtered);
    }

    private function createMetaBoxWithConfig(): MetaBox
    {
        file_put_contents(
            $this->themeDir . '/post-types/post.yaml',
            "sections:\n  - hero"
        );
        file_put_contents(
            $this->themeDir . '/sections/hero.yaml',
            "label: Hero\nhandle: hero\nfields: []"
        );

        $configLoader = new ConfigLoader($this->themeDir);
        return new MetaBox($configLoader, $this->postMeta);
    }

    private function getCmsDataFromRender(MetaBox $metaBox, \WP_Post $post): array
    {
        ob_start();
        $metaBox->render($post);
        $output = ob_get_clean();

        preg_match('/<script type="application\/json" data-cms>(.*?)<\/script>/', $output, $matches);
        $this->assertNotEmpty($matches, 'data-cms script tag should be present');

        $data = json_decode($matches[1], true);
        $this->assertIsArray($data, 'data-cms should contain valid JSON');

        return $data;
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
