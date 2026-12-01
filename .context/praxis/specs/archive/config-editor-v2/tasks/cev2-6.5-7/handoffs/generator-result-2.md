# Generator Result: cev2-6.5-7 — Iteration 2

## Summary

Fixed the critical save round-trip failure identified in evaluator-result-1.md. The root cause was that `reconcileValues` in `sectionsDataLayer.ts` resets any `type: sections` field with `sections: []` to an empty array, wiping all existing field sections from `initialValues`. By restoring `'sections' => $fieldTypeConfigs` in the PHP meta-config for the `content` field in both branches, `reconcileValues` can now match existing sections (e.g. `{handle: 'tabs', values: {...}}`) against the field-type catalog and preserve them.

Also reverted the incorrect `SectionsField` fallback — `SectionsField` no longer uses `useFieldTypes()`, it uses `config.sections` directly as originally designed. The `ChildrenField` fallback to `fieldTypes` and the `ConfigContext.getSectionConfig` fallback remain correct and unchanged.

## Changes Made

### `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

Restored `'sections' => $fieldTypeConfigs` on the `content` field in both the content-type branch and the section editor branch of `renderEditorPage()`. Previously changed to `'sections' => []` in iteration 1 — this caused `reconcileValues` to wipe all field data on load.

### `src/components/fields/SectionsField.tsx`

Reverted the iteration 1 change. Removed the `useFieldTypes` import and fallback. `SectionsField` now uses `config.sections` directly (which is populated with `$fieldTypeConfigs` from PHP). This is correct because:
1. `config.sections` contains the field-type catalog (available types for the Add button)
2. Existing sections are rendered via `getSectionConfig(section.handle)` which finds field-type configs by handle through the config tree or fieldTypes fallback

### `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

Updated `test_render_edit_page_section_emits_field_type_configs_in_data_config`:
- Changed `assertCount(0, ...)` to `assertGreaterThan(0, ...)` for `sectionsField['sections']`
- Updated docstring and assertion message to reflect new behavior

Updated docstring for `test_render_edit_page_section_injects_field_types_into_children_fields` to reflect accurate behavior.

## Root Cause Analysis

The data flow was:
1. PHP: `configToEditor($data, 'content-type')` → transforms `{type: 'tabs', handle: 'page_tabs', ...}` into `{id, handle: 'tabs', values: {label: 'Page Layout', handle: 'page_tabs'}}` — section handles in editor ARE the field types
2. React: `reconcileValues(initialValues, config.fields, true)` runs before mount
3. `reconcileFields` hits: `field.type === 'sections'` (the `content` field in meta-config)
4. With `sections: []` → falls into the `else if (field.type === 'sections')` branch → `values[field.handle] = []` — WIPES existing data
5. With `sections: $fieldTypeConfigs` → falls into the `if (field.type === 'sections' && field.sections && field.sections.length > 0)` branch → `reconcileSections(currentArray, field.sections, ...)` → matches `{handle: 'tabs'}` against `fieldTypeConfigs.find(c => c.handle === 'tabs')` → PRESERVES data

The `data-field-types` script tag continues to be emitted for `ChildrenField` nested pickers (which use `useFieldTypes()` fallback). This is unchanged and correct.

## Validation Results

```yaml
php-test: passed   # make test — 306 tests, 1136 assertions
type-check: passed # npm run type-check — exit 0
test: passed       # npm run test -- — 91 files, 1516 tests
build: passed      # npm run build — exit 0
lint-config-field-types: passed  # 37 files, 37 passed
```

## Files Changed

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `src/components/fields/SectionsField.tsx`
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
