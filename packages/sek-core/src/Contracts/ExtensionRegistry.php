<?php

declare(strict_types=1);

namespace SEKEditor\Core\Contracts;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Registry of extension surface points exposed by the free plugin to consumers
 * (notably the premium plugin) via the sekeditor/register_extensions action.
 *
 * Consumers receive an instance of an implementation of this interface as the
 * sole parameter to their callback. Each register_* method is idempotent on a
 * per-key basis: calling register_field_type() twice with the same handle is
 * defined behaviour at the implementation's discretion (the free plugin's
 * implementation overwrites; this contract does not constrain that decision).
 *
 * Implementations live in the free plugin (consumed via Composer path
 * repository) — premium type-hints against this interface but never bundles
 * its own copy.
 */
interface ExtensionRegistry
{
    /**
     * Register a field type that the editor's React layer can render.
     *
     * @param FieldType $field_type Value object describing the field type.
     */
    public function register_field_type(FieldType $field_type): void;

    /**
     * Register a custom database table the consumer plugin manages.
     *
     * Registration is descriptive — it records the table's existence in the
     * registry. dbDelta migration responsibility remains with the consumer
     * plugin's activation hook; the registry tracks the relationship for
     * cross-cutting tooling (rebuild scripts, integrity checks).
     *
     * @param Table $table Value object describing the table.
     */
    public function register_table(Table $table): void;

    /**
     * Register a directory of field-type YAML files the consumer plugin ships.
     *
     * The free plugin's field-type loader scans every registered directory in
     * addition to its own, so a consumer contributes field-type definitions
     * without the free plugin knowing the consumer's path. Registration is
     * descriptive: it records the directory, and the loader reads it later.
     * A directory registered twice is recorded once.
     *
     * @param string $absolute_path Absolute filesystem path of the directory.
     */
    public function register_field_types_directory(string $absolute_path): void;
}
