<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ExtensionRegistryImpl;
use SEKEditor\Core\Contracts\ExtensionRegistry;
use SEKEditor\Core\Contracts\FieldType;
use SEKEditor\Core\Contracts\Table;

/**
 * Covers ExtensionRegistryImpl's contract conformance and the
 * sekeditor/register_extensions hook firing in the WP test environment.
 */
final class ExtensionRegistryImplTest extends \WP_UnitTestCase
{
    public function test_implements_extension_registry_contract(): void
    {
        $registry = new ExtensionRegistryImpl();
        $this->assertInstanceOf(ExtensionRegistry::class, $registry);
    }

    public function test_register_field_type_stores_by_handle(): void
    {
        $registry = new ExtensionRegistryImpl();
        $field = $this->createMock(FieldType::class);
        $field->method('get_handle')->willReturn('global-section');

        $registry->register_field_type($field);

        $this->assertArrayHasKey('global-section', $registry->get_field_types());
    }

    public function test_register_table_stores_by_handle(): void
    {
        $registry = new ExtensionRegistryImpl();
        $table = $this->createMock(Table::class);
        $table->method('get_handle')->willReturn('section_usage');

        $registry->register_table($table);

        $this->assertArrayHasKey('section_usage', $registry->get_tables());
    }

    public function test_register_extensions_action_fires_with_registry(): void
    {
        $captured = null;
        add_action('sekeditor/register_extensions', function ($registry) use (&$captured) {
            $captured = $registry;
        }, 10);

        // Simulate the priority-5 callback the plugin entry file registers.
        // The plugin file's hook fires once at WordPress's plugins_loaded;
        // here we invoke it manually to keep the test focused on contract.
        $registry = new ExtensionRegistryImpl();
        do_action('sekeditor/register_extensions', $registry);

        $this->assertInstanceOf(ExtensionRegistry::class, $captured);
        $this->assertSame($registry, $captured);
    }

    public function test_double_registration_overwrites_by_handle(): void
    {
        $registry = new ExtensionRegistryImpl();

        $first = $this->createMock(FieldType::class);
        $first->method('get_handle')->willReturn('global-section');
        $second = $this->createMock(FieldType::class);
        $second->method('get_handle')->willReturn('global-section');

        $registry->register_field_type($first);
        $registry->register_field_type($second);

        $this->assertSame($second, $registry->get_field_types()['global-section']);
    }

    public function test_field_types_directories_start_empty(): void
    {
        $this->assertSame([], (new ExtensionRegistryImpl())->get_field_types_directories());
    }

    public function test_register_field_types_directory_keeps_registration_order(): void
    {
        $registry = new ExtensionRegistryImpl();

        $registry->register_field_types_directory('/plugins/b/configs/field-types/');
        $registry->register_field_types_directory('/plugins/a/configs/field-types/');

        $this->assertSame(
            ['/plugins/b/configs/field-types/', '/plugins/a/configs/field-types/'],
            $registry->get_field_types_directories()
        );
    }

    public function test_register_field_types_directory_ignores_a_duplicate_path(): void
    {
        $registry = new ExtensionRegistryImpl();

        $registry->register_field_types_directory('/plugins/a/configs/field-types/');
        $registry->register_field_types_directory('/plugins/b/configs/field-types/');
        // The same path again, with and without the trailing slash.
        $registry->register_field_types_directory('/plugins/a/configs/field-types/');
        $registry->register_field_types_directory('/plugins/a/configs/field-types');

        $this->assertSame(
            ['/plugins/a/configs/field-types/', '/plugins/b/configs/field-types/'],
            $registry->get_field_types_directories()
        );
    }

    public function test_register_field_types_directory_normalises_the_trailing_slash(): void
    {
        $registry = new ExtensionRegistryImpl();

        $registry->register_field_types_directory('/plugins/a/configs/field-types');
        $registry->register_field_types_directory('/plugins/b/configs/field-types///');

        $this->assertSame(
            ['/plugins/a/configs/field-types/', '/plugins/b/configs/field-types/'],
            $registry->get_field_types_directories()
        );
    }
}
