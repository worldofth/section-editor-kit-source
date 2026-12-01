# Fix: sections.yaml sections handle needs section picker UI

## Review Finding

**Critical finding (missed by Phase 6.5 review)**: The `sections.yaml` field-type definition at `site/web/app/plugins/wp-component-editor/configs/field-types/sections.yaml` declares its `sections` handle as `type: hidden`. This means in the config editor (where you edit section configurations), the sections field has no UI — users cannot pick which sections are allowed.

The hidden field was added as a minimal fix during cev2-6.5-7 to ensure the constraint list survives reconciliation. While it preserves data, it provides no way for users to edit the constraint list through the config editor UI.

## Analysis

The multi-select modal from Phase 3 (`ComponentSelectorModal`) already supports multi-select mode with `mode: 'multi-select'`, `onDone` callback, and `initialSelection` props. The runtime `SectionsField` component at `src/components/fields/SectionsField.tsx` already renders sections correctly and demonstrates the pattern for resolving section lists via `useSectionLists()`.

The gap is specifically about the **config editing experience**: when editing a section's configuration YAML through the config editor, users need a UI to pick which sections are allowed in that section's constraint list.

## Approach

Create a new `section-picker` field type:
1. New React component `SectionPickerField.tsx` that renders selected handles and opens `ComponentSelectorModal` in multi-select mode
2. Register in `FieldRenderer` component registries
3. Update `sections.yaml` to use `type: section-picker` instead of `type: hidden`
4. Add tests

## Files to Examine

- `src/components/ComponentSelectorModal.tsx` — multi-select API
- `src/components/fields/SectionsField.tsx` — section list resolution pattern
- `src/contexts/FieldTypesContext.tsx` — `useSectionLists` and `resolveSections`
- `src/components/fields/FieldRenderer.tsx` — field type registration
- `site/web/app/plugins/wp-component-editor/configs/field-types/sections.yaml` — the YAML to update

## Human Instructions

This is a review-fix task addressing a critical finding. The fix should use the existing `ComponentSelectorModal` multi-select mode rather than building a new selection UI from scratch.
