<?php

declare(strict_types=1);

namespace SEKEditor\Core\Contracts;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Describes a field type registered with the ExtensionRegistry.
 *
 * Implementations are typically simple immutable value objects constructed by
 * the consumer plugin and passed by reference to the registry's
 * register_field_type() method. The implementation lives with the consumer
 * (e.g., premium provides FieldType implementations for global-section and
 * auto-uuid types).
 */
interface FieldType
{
    /**
     * The unique handle the field type is identified by in YAML configs and
     * React rendering. Conventionally lower-snake-case, matching the
     * existing field-type YAML files under configs/field-types/.
     *
     * Example: 'global-section', 'auto-uuid'.
     */
    public function get_handle(): string;

    /**
     * Whether the field type is rendered eagerly (synchronously alongside the
     * editor mount) or lazily (loaded on demand when the field becomes
     * visible). Most existing field types are eager; lazy is for field types
     * whose render footprint or data fetch is expensive.
     */
    public function is_lazy(): bool;
}
