<?php

declare(strict_types=1);

namespace SEKEditor;

use SEKEditor\Core\Contracts\ExtensionRegistry;
use SEKEditor\Core\Contracts\FieldType;
use SEKEditor\Core\Contracts\Table;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Free-plugin implementation of the ExtensionRegistry contract.
 *
 * Accumulates registrations from consumer plugins (via the
 * sekeditor/register_extensions action) into per-kind arrays. The free plugin
 * is the single owner of the registry instance — premium type-hints
 * against the SEKEditor\Core\Contracts\ExtensionRegistry interface but never
 * instantiates its own implementation.
 */
final class ExtensionRegistryImpl implements ExtensionRegistry
{
    /** @var array<string, FieldType> Keyed by handle. Last writer wins. */
    private array $field_types = [];

    /** @var array<string, Table> Keyed by handle. Last writer wins. */
    private array $tables = [];

    /** @var list<string> Absolute paths with a trailing slash, in registration order. */
    private array $field_types_directories = [];

    public function register_field_type(FieldType $field_type): void
    {
        $this->field_types[$field_type->get_handle()] = $field_type;
    }

    public function register_table(Table $table): void
    {
        $this->tables[$table->get_handle()] = $table;
    }

    /**
     * Records a field-type YAML directory. The path is normalised to end in
     * exactly one slash so the loader can append `<handle>.yaml`; a path that
     * is already recorded is ignored, which keeps registration order stable.
     */
    public function register_field_types_directory(string $absolute_path): void
    {
        $normalised = rtrim($absolute_path, '/\\') . '/';

        if (!in_array($normalised, $this->field_types_directories, true)) {
            $this->field_types_directories[] = $normalised;
        }
    }

    /**
     * @return array<string, FieldType>
     */
    public function get_field_types(): array
    {
        return $this->field_types;
    }

    /**
     * @return array<string, Table>
     */
    public function get_tables(): array
    {
        return $this->tables;
    }

    /**
     * @return list<string> Directories (trailing slash) in registration order.
     */
    public function get_field_types_directories(): array
    {
        return $this->field_types_directories;
    }
}
