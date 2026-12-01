# Generator: Update ConfigTransformer for New Field-Type Form Shapes

You are a generator implementing the ConfigTransformer update for the config-editor-v2 spec. The config editor now uses individual field-type YAML files where each field type has its own purpose-built form with direct handles, replacing the old shared meta-config form that used namespace-prefixed handles. The transformer must be updated to work with these new form shapes.

## What to Build

Update `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` so that both `editorToConfig()` and `configToEditor()` work with the new direct-handle form shapes produced by the field-type YAML config forms.

### The Core Change

Previously, all field types shared a single meta-config form. To avoid handle collisions, type-specific options used namespace-prefixed handles like `numberMin`, `selectMultiple`, `buttonGroupDisplay`. The transformer's `buildTypeOptionsForConfig()` and `unflattenTypeOptionsToEditor()` methods mapped these prefixed handles to/from the YAML `options` structure.

Now each field type has its own form defined in `configs/field-types/{type}.yaml`. These forms use direct handles because there are no collisions — each form only contains fields relevant to its type. For example:

- Number: `min`, `max`, `step` (not `numberMin`, `numberMax`, `numberStep`)
- Select: `multiple`, `display`, `searchable`, `options` (not `selectMultiple`, `selectDisplay`, etc.)
- Tabs: `showTitle`, `fields` (not `tabsShowTitle`, `tabsFields`)
- Color: `swatchesOnly`, `freeform`, `svgPath`, `swatches` (not `colorSwatchesOnly`, etc.)

The transformer's type-specific switch statements must be updated to read/write these direct handles instead of the namespace-prefixed ones.

### Type Injection

The field type is no longer selected from a dropdown in the form — it's implicit in which field-type YAML was chosen from the modal. Here is how the mapping works end-to-end:

1. `AdminPages::renderEditorPage()` (line 200) calls `loadFieldTypes()` which parses every YAML in `configs/field-types/`. Each parsed config has a `handle` property (e.g., `"text"`, `"select"`, `"number"`).
2. These configs are assembled into a `type: sections` field (lines 201-210) and passed to the React editor as `$metaConfigData`.
3. When the user picks a field type from the modal, the React data layer calls `createEmptySection(sectionConfig)` in `src/lib/sectionsDataLayer.ts` (line 417). This creates a Section with `handle: sectionConfig.handle` — so the section's `handle` property IS the field type name (e.g., `"text"`).
4. The section's `values` object contains form field values keyed by their handles from the field-type YAML (e.g., `label`, `handle`, `min`, `max`). There is NO `type` field in the form — the field-type YAMLs do not include a `type` dropdown.
5. When the form is submitted, the editor JSON's `fields` repeater contains entries where each entry's section handle corresponds to the field type, but the `type` property is absent from the entry's values.

During `editorToConfig()`, the transformer must inject the `type` property. The section handle in the editor data (the handle of the section added from the field-type picker) equals the field type name. The current code at line 118 does `$this->setIfPresent($field, 'type', $entry['type'] ?? null)` — this reads `type` from the entry's values, but with the new form shapes, `type` is not a form field. You need to determine where the section handle is available in the editor data structure and use it to set the type. Read the editor JSON structure carefully — look at how sections are serialised before reaching the transformer.

During `configToEditor()`, the `type` property is already present in the YAML config and should be passed through as before.

### Files to Read Before Starting

Read these files to understand the current state:

1. `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — the full file. Key methods:
   - `editorToConfig()` (line 31) and `configToEditor()` (line 65) — public API
   - `buildTypeOptionsForConfig()` (line 247) — editor→config type-specific switch with ~30 cases using namespace-prefixed handles
   - `unflattenTypeOptionsToEditor()` (line 635) — config→editor type-specific switch mirroring the above
   - `buildNestedFieldsForConfig()` (line 476) — handles tabs/repeater/children nested fields
   - `transformFieldEntryToConfig()` (line 111) — per-field entry transformation
   - `transformFieldConfigToEditor()` (line 558) — per-field config→editor transformation

2. `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — simplest field type (common fields only, no type-specific options)
3. `site/web/app/plugins/wp-component-editor/configs/field-types/select.yaml` — complex field type with `multiple`, `display`, `searchable`, `options` repeater
4. `site/web/app/plugins/wp-component-editor/configs/field-types/number.yaml` — `min`, `max`, `step`
5. `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — `showTitle`, `fields` (children type)
6. `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — nested fields
7. `site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml` — compound with `breakpoints`, `presets`, `defaults`
8. `site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml` — `types`, `anchors`
9. `site/web/app/plugins/wp-component-editor/configs/field-types/map.yaml` — `defaultCenterLat`, `defaultCenterLng`, `defaultZoom`, etc.
10. `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — existing test patterns (don't modify tests — that's cev2-5-2's scope)

Read all field-type YAMLs in `configs/field-types/` to understand the complete set of direct handles you need to support. List them in `configs/field-types/` and read each one.

### Predecessor Output

Phase 4 (cev2-4-1, cev2-4-2) confirmed the field-type-as-section architectural approach:

- cev2-4-1 verified that the existing React pipeline (AdminPages → ConfigContext → ComponentList → ComponentCard → FieldRenderer) renders field-type configs without any code changes. Zero files were modified.
- cev2-4-2 modified `tabs.yaml` and `repeater.yaml` to use `type: children, multiple: true, sections: []` for their nested fields. Added `injectChildrenSections()` to `AdminPages.php` which recursively walks meta-config and injects the full field-type array into empty `sections` arrays (depth-limited to 1 level). Fixed `findSectionConfigByHandle` in `ConfigContext.tsx` to use breadth-first two-pass search.

The content-type transformer path (`configType = 'content-type'`) is not in scope for this task but must not be broken by your changes.

## Transformation Strategy

With purpose-built forms, the type-specific options simplify significantly. Many field types have options whose form handles match the YAML option keys directly. The transformation approach should be:

1. **Common fields** (label, handle, description, showWhen, validation, adornment, triggersPreviewRefresh) — these transform identically regardless of field type. The existing logic for these is correct and should be preserved.

2. **Type-specific options** — update `buildTypeOptionsForConfig()` to read direct handles instead of namespace-prefixed ones. For many types this is near-passthrough (e.g., number's `min` maps directly to `options.min`). For types with structural transforms (link types repeater → flat string array, address countries → flat array, map defaultCenter lat/lng → nested object), the structural logic stays but the source handles change.

3. **Nested fields** — update `buildNestedFieldsForConfig()` to read direct handles. Tabs uses `fields` (was `tabsFields`). Repeater uses `fields` (was `repeaterFields`). Children uses `fields`/`sections` as before.

4. **Reverse direction** — update `unflattenTypeOptionsToEditor()` to write direct handles instead of namespace-prefixed ones.

5. **Type injection** — in `transformFieldEntryToConfig()`, ensure the `type` property is set. The field type comes from the section config's handle. Read how `AdminPages` passes field-type configs to understand where this mapping lives.

### Handle Mapping Reference

Here is the complete old→new handle mapping for `buildTypeOptionsForConfig`. Read each field-type YAML to verify these against reality before implementing:

| Type | Old handle | New handle |
|------|-----------|------------|
| number | `numberMin` | `min` |
| number | `numberMax` | `max` |
| number | `numberStep` | `step` |
| textarea | `textareaMinLength` | `minLength` |
| textarea | `textareaMaxLength` | `maxLength` |
| range | `rangeMin` | `min` |
| range | `rangeMax` | `max` |
| range | `rangeStep` | `step` |
| range | `rangeDual` | `dual` |
| range | `rangeDefaultValue` | `defaultValue` |
| range | `rangeDefaultMin` | `defaultMin` |
| range | `rangeDefaultMax` | `defaultMax` |
| select | `selectMultiple` | `multiple` |
| select | `selectDisplay` | `display` |
| select | `selectSearchable` | `searchable` |
| select | `selectOptions` | `options` |
| radio | `radioOptions` | `options` |
| checkbox | `checkboxOptions` | `options` |
| button-group | `buttonGroupDisplay` | `display` |
| button-group | `buttonGroupMultiple` | `multiple` |
| button-group | `buttonGroupSvgPath` | `svgPath` |
| button-group | `buttonGroupOptions` | `options` |
| color | `colorSwatchesOnly` | `swatchesOnly` |
| color | `colorFreeform` | `freeform` |
| color | `colorSvgPath` | `svgPath` |
| color | `colorSwatches` | `swatches` |
| calendar | `calendarFormat` | `format` |
| time | `timeFormat` | `format` |
| datetime | `datetimeFormat` | `format` |
| date-range | `dateRangeFormat` | `format` |
| icon | `iconSvgPath` | `svgPath` |
| icon | `iconSearchable` | `searchable` |
| icon | `iconIcons` | `icons` |
| tabs | `tabsShowTitle` | `showTitle` |
| tabs | `tabsFields` | `fields` |
| repeater | `repeaterMaxEntries` | `maxEntries` |
| repeater | `repeaterMinEntries` | `minEntries` |
| repeater | `repeaterCollapsible` | `collapsible` |
| repeater | `repeaterFields` | `fields` |
| block-padding | `blockPaddingBreakpoints` | `breakpoints` |
| block-padding | `blockPaddingPresets` | `presets` |
| block-padding | `blockPaddingDefaults` | `defaults` |
| link | `linkTypes` | `types` |
| link | `linkAnchors` | `anchors` |
| address | `addressPlaceholder` | `placeholder` |
| address | `addressCountries` | `countries` |
| map | `mapDefaultCenterLat` | `defaultCenterLat` |
| map | `mapDefaultCenterLng` | `defaultCenterLng` |
| map | `mapDefaultZoom` | `defaultZoom` |
| map | `mapReverseGeocode` | `reverseGeocode` |
| map | `mapHeight` | `height` |
| location | `locationPlaceholder` | `placeholder` |
| location | `locationCountries` | `countries` |
| location | `locationDefaultCenterLat` | `defaultCenterLat` |
| location | `locationDefaultCenterLng` | `defaultCenterLng` |
| location | `locationDefaultZoom` | `defaultZoom` |
| location | `locationHeight` | `height` |
| gallery | `galleryMax` | `max` |
| post-object | `postObjectPostType` | `post_type` |
| post-object | `postObjectPlaceholder` | `placeholder` |
| taxonomy | `taxonomyTaxonomy` | `taxonomy` |
| taxonomy | `taxonomyMultiple` | `multiple` |
| taxonomy | `taxonomyPlaceholder` | `placeholder` |
| user | `userPlaceholder` | `placeholder` |
| menu | `menuPlaceholder` | `placeholder` |
| oembed | `oembedPlaceholder` | `placeholder` |
| wysiwyg | `wysiwygToolbar` | `toolbar` |

This table has been verified against every field-type YAML as of task authoring. Field types with no type-specific handles (text, email, url, password, switch, image, file) are not listed — they only have common fields. Still read the actual YAMLs during implementation to confirm nothing has changed since authoring.

## Acceptance Criteria

1. `buildTypeOptionsForConfig()` reads direct handles from the editor data for all ~28 field types
2. `unflattenTypeOptionsToEditor()` writes direct handles back to editor data for all ~28 field types
3. `buildNestedFieldsForConfig()` reads `fields` directly (not `tabsFields`/`repeaterFields`)
4. The `type` property is correctly injected during `editorToConfig()` and preserved during `configToEditor()`
5. Common field transformation (showWhen, validation, adornment) remains unchanged
6. The content-type transformer path (`configType = 'content-type'`) is not broken
7. Existing tests may fail (they use old namespace-prefixed handles) — this is expected. Do not modify tests.
8. The docblock comment at the top of the class should be updated to reflect the new direct-handle approach

## Lessons to Apply

### acceptance-criteria

Task acceptance criteria must verify stated goals, not just pass tests. For this task: the goal is that every field type's options round-trip correctly through the transformer with direct handles. Do not consider the task complete until you have mentally walked through every field type's handle mapping in both directions and confirmed the code handles it. The existing tests will fail (they use old handles) — that's expected and handled by cev2-5-2. But the code itself must be correct for all types.

## Boundaries

You do not modify test files — that is cev2-5-2's scope. You do not modify React code. You do not modify AdminPages.php or other PHP files beyond ConfigTransformer.php unless strictly necessary for the transformation to work.

## Output Format

When you finish, write your result to the handoff path provided by the orchestrator, following the generator result handoff format:

1. What was implemented
2. Files changed with descriptions
3. Deviations from plan (if any)
4. Lessons applied

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
