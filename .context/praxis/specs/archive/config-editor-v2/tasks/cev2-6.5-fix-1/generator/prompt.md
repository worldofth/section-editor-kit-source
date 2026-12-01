# Generator: Fix sections.yaml sections handle — section picker UI

Read the generator template at `.claude/templates/generator/react-component.md` and follow its instructions.

## Task Context

Read `.claude/specs/config-editor-v2/tasks/cev2-6.5-fix-1.md` for full context on this fix.

## What to Fix

**Review finding**: The `sections.yaml` field-type YAML at `site/web/app/plugins/wp-component-editor/configs/field-types/sections.yaml` declares its `sections` handle as `type: hidden`. This means when editing a section's configuration in the config editor, users cannot pick which sections are allowed — the field has no UI. The constraint list (an array of section handles like `[hero, cta]`) is preserved through reconciliation but is invisible and uneditable.

The multi-select modal (`ComponentSelectorModal` at `src/components/ComponentSelectorModal.tsx`) already supports `mode: 'multi-select'` with `onDone` callback returning selected handles. The runtime `SectionsField` (`src/components/fields/SectionsField.tsx`) already renders sections correctly. The gap is specifically in the **config editing** experience.

## Approach

Create a new field type `section-picker` (or similar name) that:

1. **Renders a multi-select UI** showing which sections are currently selected, with an "Edit" button that opens the `ComponentSelectorModal` in multi-select mode.
2. **Stores the value as a string array** of section handles (e.g., `["hero", "cta", "content"]`).
3. **Uses `FieldTypesContext`** (`useSectionLists`) to get the list of available sections to pass to the modal.

### Files to examine for patterns

- `src/components/ComponentSelectorModal.tsx` — multi-select mode API (`mode`, `onDone`, `initialSelection`)
- `src/components/fields/SectionsField.tsx` — how it resolves section lists via `useSectionLists`
- `src/contexts/FieldTypesContext.tsx` — `useSectionLists` hook and `resolveSections`
- `src/components/fields/FieldRenderer.tsx` — `FIELD_COMPONENTS` registry for adding new field types
- `src/components/fields/CheckboxField.tsx` or `src/components/fields/SelectField.tsx` — patterns for field components with selection UI

### Implementation steps

1. **Create `SectionPickerField.tsx`** in `src/components/fields/`:
   - Accept standard field props (`config`, `path`, `value`, `errors`, `onChange`, `onBlur`)
   - Value is a `string[]` (array of section handles)
   - Render: show selected section handles as pills/chips/badges, with an "Edit" button
   - On "Edit" click: open `ComponentSelectorModal` in `multi-select` mode
   - On `onDone`: call `onChange` with the new handles array
   - Get available sections from `useSectionLists()` and `resolveSections(config.sections ?? 'fieldTypes', sectionLists)`

2. **Register in FieldRenderer**: Add `section-picker` to the `EAGER_FIELD_COMPONENTS` or `LAZY_FIELD_COMPONENTS` registry and the `ALL_KNOWN_FIELD_TYPES` set.

3. **Update `sections.yaml`**: Change the `sections` handle from `type: hidden` to `type: section-picker`. Add appropriate config fields (e.g., `sections: "fieldTypes"` to tell the picker which section list to use as options).

4. **Write tests**: Create `SectionPickerField.test.tsx` alongside the component. Test:
   - Renders selected handles as visible text
   - Opens modal on edit button click
   - Calls onChange with updated handles when done
   - Handles empty initial selection

5. **Reconciliation**: Since the value changes from being hidden (passthrough) to being actively edited, ensure `reconcileValues` still handles the `string[]` value correctly. The `section-picker` type should be added to the compound array types if needed.

### Key constraint

The `ComponentSelectorModal` needs an `availableSections: SectionConfig[]` prop. The section picker field must resolve the available sections from `sectionLists` context, similar to how `SectionsField` does it. The `config.sections` property on the field config tells the picker which named list to resolve from.

## Validation

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`
