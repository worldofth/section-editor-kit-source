# Generator Result: Add Children Field-Type YAML Definition

## Status: Complete

## What Was Done

Created `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — the missing field-type YAML definition for the `children` field type.

## File Created

**Path**: `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml`

### Properties

- `handle`: children
- `label`: Children
- `icon`: layers
- `description`: Embeds child sections that can be independently edited within the parent section.
- `category`: Layout

### Fields (configuration form)

Follows the same common fields pattern used by all other field-type YAMLs:

1. **Base properties**: `label` (text, required), `handle` (text, required), `description` (textarea)
2. **Conditional visibility**: `showWhenField` (text), `showWhenValue` (text)
3. **Validation rules**: `validation` (repeater with rule type, message, minLengthValue, maxLengthValue)
4. **Adornment**: `adornment` (tabs with pre/post icon+text)
5. **Misc**: `triggersPreviewRefresh` (switch)
6. **Type-specific**: `multiple` (switch) — whether to allow multiple child section instances

Note: The `sections` array is intentionally omitted from the configuration form. It is structural content that varies per usage and is defined inline in the parent section YAML (as seen in `tabs.yaml` and `repeater.yaml` where `sections: []` is set as a YAML property directly on the field, not as a configurable form field).

## PHP Discovery Verification

Read `AdminPages.php`'s `loadFieldTypes()` method. It uses:

```php
$files = glob($dir . '*.yaml') ?: [];
```

This glob pattern will automatically discover `children.yaml` alongside all other field-type YAMLs in the flat `configs/field-types/` directory. No code changes needed.

## Pattern Conformance

The new file exactly matches the structure of `tabs.yaml` and `repeater.yaml` (other Layout category field types), including the full common fields block (`label`, `handle`, `description`, `showWhenField`, `showWhenValue`, `validation` repeater, `adornment` tabs, `triggersPreviewRefresh` switch) followed by type-specific options.

## Acceptance Criteria Met

- `children.yaml` exists in `configs/field-types/` with correct YAML structure
- PHP `loadFieldTypes()` will discover it via glob — confirmed by reading the method
- YAML structure matches the established pattern from other field-type definitions
