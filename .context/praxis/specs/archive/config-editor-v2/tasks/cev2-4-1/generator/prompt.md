# Generator: Wire up section config editing with field-type section list

You are a generator implementing the section config editing experience for the config editor v2. Your task is to make the config editor's section editing mode use field-type YAML configs as available sections, so users can add field types via the ComponentSelectorModal and edit their configuration in accordion cards.

## Predecessor Output

### Phase 2: AdminPages field-type loading (cev2-2-1)

`AdminPages.php` now has a private `loadFieldTypes()` method that:
- Discovers all `.yaml` and `.yml` files from the plugin's `configs/field-types/` directory using flat glob (non-recursive)
- Parses each via Symfony Yaml, silently skips unparseable files
- Returns an array of parsed configs

A protected `getFieldTypesDirectory()` method returns the directory path (extracted during Phase 2 review for testability).

The section branch of `renderEditorPage()` already wraps field-type configs in a PageTypeConfig-compatible shape:
```php
['fields' => [['label' => 'Fields', 'handle' => 'content', 'type' => 'sections', 'sections' => $fieldTypeConfigs]]]
```

This means the React editor already receives field-type configs as `availableSections` in the config it parses from the `<script data-config>` tag. **Read the current state of `AdminPages.php` before making changes — the wrapping may already be sufficient, or it may need adjustment.** Success condition: Phase 2's AdminPages should pass field-type configs as the `sections` array within a PageTypeConfig structure (a `fields` array containing a single `sections`-type field). If this is already in place, ConfigProvider should consume it without React-side changes.

### Phase 3: Multi-select modal (cev2-3-1)

`ComponentSelectorModal` now supports:
- `mode?: 'single-select' | 'multi-select'` prop (default `'single-select'`)
- `onDone?: (handles: string[]) => void` callback for multi-select completion
- `initialSelection?: string[]` for pre-selecting when reopening
- `isSelected` prop on `ComponentGridItem` and `ComponentListItem` with ring highlight styling

For this task, you use **single-select mode** (the default) — the field-type picker is a single-select experience where clicking a field type adds it immediately. Multi-select is used in Phase 6 for content-type section picking.

## What to Implement

### 1. Verify and adjust PHP data flow

Read `AdminPages.php` to understand the current `renderEditorPage()` method. The section editing branch should:

- Load field-type configs via `loadFieldTypes()`
- Wrap them in a PageTypeConfig structure that the React editor can consume
- Pass this as the `data-config` JSON in the script tag

The Phase 2 implementation already does this. Verify it works correctly. If adjustments are needed for the React side to consume the data properly, make them.

For **editing an existing section config** (not creating a new one), `renderEditorPage()` currently calls `ConfigTransformer::configToEditor()` to convert the saved YAML back to editor JSON for the initial values. This transformer hasn't been updated yet (Phase 5), so initial value loading for existing configs will be incomplete. **Do not attempt to fix the transformer.** The initial values for existing configs may render partially or incorrectly — this is expected and will be resolved in Phase 5.

### 2. Wire React data flow for section config editing

The existing content editor flow is:
1. `main.tsx` reads `data-config` script tag → parses PageTypeConfig
2. `ConfigProvider` wraps the editor with config context
3. `EditorStateProvider` manages field values
4. For `sections`-type fields: `SectionsField` → `ComponentList` → accordion cards
5. `AddComponentButton` opens `ComponentSelectorModal` for adding sections
6. Each accordion card renders `FieldRenderer` for its fields

This same flow should work for section config editing because field-type configs follow the SectionConfig shape. The key files to read and understand:

- `src/main.tsx` — production entry point, `initSectionEditors()` function
- `src/contexts/ConfigContext.tsx` — `ConfigProvider`, `useConfig()`, `getSectionConfig()`, `extractSectionConfigs()`
- `src/components/ComponentList.tsx` — renders sections as accordion items with DnD
- `src/components/fields/SectionsField.tsx` — wraps ComponentList, receives `SectionsConfig` with `sections: SectionConfig[]`
- `src/components/AddComponentButton.tsx` — opens modal when multiple sections available, adds directly when only one

**Read each of these files before making changes.** The field-type configs from AdminPages should flow through this pipeline naturally. If they don't, identify what's blocking and make targeted fixes.

### 3. Potential areas needing changes

Based on the plan, these are areas that **may** need modification. Read the code first and only change what's actually necessary:

- **AdminPages.php**: The PageTypeConfig wrapper may need adjustment. The content-type branch vs section branch distinction matters — section editing passes field-type configs, content-type editing passes section configs.
- **main.tsx**: The mount/init flow may need adjustment if the config editor's DOM structure differs from the content editor's expectations.
- **ConfigContext.tsx**: If `extractSectionConfigs()` or `getSectionConfig()` don't handle the field-type config shape correctly, adjust them.
- **Test files**: Add or update tests for any components you modify. Follow existing test patterns in the same directory.

### 4. What NOT to change

- Do not modify `ComponentSelectorModal` — it already works for single-select field-type picking
- Do not modify `ComponentGridItem` or `ComponentListItem` — they already render SectionConfig entries
- Do not modify `ConfigTransformer.php` — that's Phase 5
- Do not attempt to make save/load round-trip work — the transformer handles that in Phase 5
- Do not add new components unless absolutely necessary — the existing component pipeline should handle this

## Acceptance Criteria

The acceptance-criteria lesson applies to this task. The criteria below must actually be verified by the evaluator, not just assumed:

1. Navigating to a section config edit page in the WordPress admin shows the React editor mounted
2. The "Add Field" button (or equivalent) opens the ComponentSelectorModal showing field types with their icons, descriptions, categories, and search
3. Selecting a field type (e.g., "text") adds a new accordion card with that field type's configuration form
4. The accordion card renders the field type's fields (label, handle, description, type-specific options) correctly via FieldRenderer
5. Multiple field types can be added, reordered via drag-and-drop, and removed

**Explicitly out of scope**: Save/load round-trip. The form can be filled but saving will not produce correct YAML until Phase 5 updates the ConfigTransformer.

## Lessons

### acceptance-criteria (weight: 3)

Task acceptance criteria must verify stated goals — otherwise tasks "pass" while problems remain. For this task, the stated goal is "section config editing works via field-type section list." The evaluator must verify that field types actually appear in the modal, can be added, and render their forms. "Tests pass" alone is not sufficient — browser testing must confirm the UI works.

The round-trip gap is explicitly expected and documented. Do not try to solve it.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `handoff/process-reflection.md`.

## Output Format

When you finish, write your result to the handoff file path provided by the orchestrator, following the generator result format in `templates/handoff/generator-result.md`.
