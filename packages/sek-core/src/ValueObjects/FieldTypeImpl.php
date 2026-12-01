<?php

declare(strict_types=1);

namespace SEKEditor\Core\ValueObjects;

use SEKEditor\Core\Contracts\FieldType;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Immutable value object describing a field type registered with the
 * ExtensionRegistry. Constructed by consumer plugins (e.g., the premium
 * plugin's Bootstrap.php) and passed by reference to the registry's
 * register_field_type() method.
 *
 * The handle is the unique identifier matching React-side rendering and
 * YAML config conventions (lower-snake-case or hyphenated). is_lazy
 * distinguishes eager-bundled field types from lazy-imported ones — this
 * mirrors the React build-time __FEATURE_FIELD_*__ tree-shaking decision
 * and lets server-side consumers (e.g., admin-page enumeration in Phase 8)
 * surface the laziness as metadata.
 */
final class FieldTypeImpl implements FieldType
{
    public function __construct(
        private readonly string $handle,
        private readonly bool $is_lazy
    ) {
    }

    public function get_handle(): string
    {
        return $this->handle;
    }

    public function is_lazy(): bool
    {
        return $this->is_lazy;
    }
}
