<?php

namespace SEKEditor\Tests;

class ScriptModuleTagTest extends \WP_UnitTestCase
{
    /**
     * Simulate the filter logic from section-editor-kit.php to test
     * the tag transformation in isolation.
     */
    private function applyModuleFilter(string $tag, string $handle): string
    {
        if ($handle !== 'sekeditor-editor-script') {
            return $tag;
        }

        $tag = preg_replace('/(\.js)\?ver=[^"\'&]*/', '$1', $tag);
        $tag = preg_replace('/\s+type=["\'][^"\']*["\']/', '', $tag);
        return str_replace('<script ', '<script type="module" ', $tag);
    }

    public function test_adds_type_module_to_matching_handle(): void
    {
        $tag = '<script src="https://example.com/dist/assets/main-abc123.js" id="sekeditor-editor-script-js"></script>';
        $result = $this->applyModuleFilter($tag, 'sekeditor-editor-script');

        $this->assertStringContainsString('type="module"', $result);
        $this->assertStringContainsString('src="https://example.com/dist/assets/main-abc123.js"', $result);
    }

    public function test_does_not_modify_other_handles(): void
    {
        $tag = '<script src="https://example.com/jquery.js" id="jquery-js"></script>';
        $result = $this->applyModuleFilter($tag, 'jquery');

        $this->assertStringNotContainsString('type="module"', $result);
        $this->assertSame($tag, $result);
    }

    public function test_replaces_existing_type_attribute_double_quotes(): void
    {
        $tag = '<script type="text/javascript" src="https://example.com/dist/assets/main-abc123.js" id="sekeditor-editor-script-js"></script>';
        $result = $this->applyModuleFilter($tag, 'sekeditor-editor-script');

        $this->assertStringContainsString('type="module"', $result);
        $this->assertStringNotContainsString('text/javascript', $result);
        $this->assertSame(1, substr_count($result, 'type='));
    }

    public function test_replaces_existing_type_attribute_single_quotes(): void
    {
        $tag = "<script type='text/javascript' src='https://example.com/dist/assets/main-abc123.js' id='sekeditor-editor-script-js'></script>";
        $result = $this->applyModuleFilter($tag, 'sekeditor-editor-script');

        $this->assertStringContainsString('type="module"', $result);
        $this->assertStringNotContainsString('text/javascript', $result);
        $this->assertSame(1, substr_count($result, 'type='));
    }

    public function test_modern_wordpress_tag_without_type(): void
    {
        $tag = '<script src="https://example.com/dist/assets/main-abc123.js" id="sekeditor-editor-script-js"></script>';
        $result = $this->applyModuleFilter($tag, 'sekeditor-editor-script');

        $this->assertSame(
            '<script type="module" src="https://example.com/dist/assets/main-abc123.js" id="sekeditor-editor-script-js"></script>',
            $result
        );
    }

    public function test_strips_ver_query_string_from_src(): void
    {
        $tag = '<script src="https://example.com/dist/assets/main-abc123.js?ver=1.0.0" id="sekeditor-editor-script-js"></script>';
        $result = $this->applyModuleFilter($tag, 'sekeditor-editor-script');

        $this->assertStringNotContainsString('?ver=', $result);
        $this->assertStringContainsString('src="https://example.com/dist/assets/main-abc123.js"', $result);
        $this->assertStringContainsString('type="module"', $result);
    }

    public function test_does_not_strip_ver_from_other_handles(): void
    {
        $tag = '<script src="https://example.com/jquery.js?ver=3.7.1" id="jquery-js"></script>';
        $result = $this->applyModuleFilter($tag, 'jquery');

        $this->assertStringContainsString('?ver=3.7.1', $result);
    }
}
