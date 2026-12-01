<?php

namespace SEKEditor\Tests;

/**
 * Bootstrap-level regression tests for section-editor-kit.php.
 *
 * tests/bootstrap.php includes the plugin from inside a function
 * (_manually_load_plugin), so any variable the entry file declares at "file
 * scope" is really a function local — exactly the condition under which the
 * old `global $sectionRenderer;` read in sekeditor() returned null. wp-cli loads the
 * plugin the same way. These tests pin that sekeditor() works under that load shape.
 */
class BootstrapTest extends \WP_UnitTestCase
{
    public function test_sekeditor_returns_section_renderer_when_plugin_loaded_from_function_scope(): void
    {
        $this->assertInstanceOf(\SEKEditor\SectionRenderer::class, sekeditor());
    }

    public function test_sekeditor_returns_the_same_instance_on_repeated_calls(): void
    {
        $this->assertSame(sekeditor(), sekeditor());
    }

    public function test_section_render_service_slot_holds_the_service_when_plugin_loaded_from_function_scope(): void
    {
        $this->assertInstanceOf(\SEKEditor\SectionRenderService::class, $GLOBALS['sekeditor_section_render_service'] ?? null);
    }

    public function test_sekeditor_render_sections_template_tag_is_defined(): void
    {
        $this->assertTrue(function_exists('sekeditor_render_sections'));
    }
}
