# Generator: Content-Type Editor Rewrite — Full Field Hierarchy

You are a generator rewriting the content-type editor to support full field hierarchies instead of a flat section picker. This is the largest task in Phase 6.5.

## Problem

The current `ContentTypeEditor.tsx` treats content types as a flat list of section handles (preview toggle + debounce + section picker). But real content-type YAMLs like `main.yaml` have complex field hierarchies:

```yaml
preview: true
previewDebounce: 500
fields:
  - label: Page Layout
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
        fields:
          - label: Page Sections
            handle: content
            type: sections
            sections: [hero, tabs_container, cta, ...]
      - label: Settings
        handle: settings_tab
        type: tab
        fields:
          - label: Background Color
            handle: bg_color
            type: select
            ...
```

The content-type editor needs the same full field editing experience as sections — using the `App` → `TopLevelFields` → `FieldRenderer` pipeline — not a custom flat component.

## Predecessor Output

### cev2-6.5-1 (section metadata editing)
After cev2-6.5-1 completes (it is a dependency of this task), metadata fields (label, handle, templatePath, category, icon) have been added to the section editor by modifying the PHP meta-config. Read the current state of `AdminPages.php` `renderEditorPage()` to see the actual meta-config structure — the content-type editor should follow the same pattern with metadata fields at the top of the form.

### cev2-6.5-2 (filename/path editing)
After cev2-6.5-2 completes (also a dependency), path editing has been added to both editors. Read the current state of the code to understand the approach taken — the content-type editor's path input should already exist from this predecessor.

### Current content-type editor architecture (to be replaced)
- `src/components/ContentTypeEditor.tsx` — flat section picker with preview/debounce/sections state
- `src/components/ContentTypeEditor.test.tsx` — tests for the flat component
- `src/components/SectionCardList.tsx` — drag-and-drop removable card list for selected sections
- `src/components/SectionCardList.test.tsx` — tests for the card list
- `AdminPages.php` `buildAvailableSectionsJson()` — builds flat section list for the picker
- `AdminPages.php` `renderEditorPage()` content-type branch (line ~231) — emits `data-available-sections` script tag
- `ConfigTransformer.php` content-type `editorToConfig()` (line ~48) — wraps flat sections array in a `type: sections` field
- `ConfigTransformer.php` content-type `configToEditor()` (line ~120) — extracts sections from first `type: sections` field (only scans top level)
- `src/main.tsx` content-type detection (line ~43) — checks for `data-available-sections` script to decide which editor to mount

### Current section editor architecture (the pattern to reuse)
- `AdminPages.php` `renderEditorPage()` section branch (line ~236) — constructs meta-config with field-type configs, emits as `data-config` script tag
- `src/main.tsx` section detection (line ~78) — checks for `data-config` script, mounts `App` component
- `App.tsx` → `TopLevelFields` → `FieldRenderer` — generic field rendering pipeline
- `ConfigTransformer.php` section path — handles full field hierarchy recursively

## What to Implement

### 1. PHP: Unify content-type rendering with section rendering

In `AdminPages.php` `renderEditorPage()`, change the content-type branch to use the same rendering approach as sections:

- Remove the `data-available-sections` script tag emission and `buildAvailableSectionsJson()` call
- Instead, construct a meta-config for content types, similar to sections. The meta-config should include:
  - Content-type-specific metadata fields (preview, previewDebounce) as form fields at the top
  - The standard field-type picker (sections field) for building the field hierarchy
- Emit the meta-config as a `data-config` script tag (same as sections)
- The content-type editor should now mount via the same `App` component path as sections

### 2. PHP: Update ConfigTransformer content-type paths

Update `configToEditor()` content-type path to pass through the full field hierarchy (like the section path does) instead of extracting a flat sections list. The content-type-specific properties (`preview`, `previewDebounce`) should be included as top-level values in the editor JSON.

Update `editorToConfig()` content-type path to reconstruct the full field hierarchy from the editor JSON (like the section path does) instead of wrapping a flat sections array.

The key insight: content types and sections have the same field structure — an array of field configs. The only difference is that content types have additional top-level scalars (`preview`, `previewDebounce`). The transformer should handle these scalars and then delegate the fields array to the same recursive transformation used for sections.

### 3. React: Remove flat content-type editor

- Delete `src/components/ContentTypeEditor.tsx` and `src/components/ContentTypeEditor.test.tsx`
- Delete `src/components/SectionCardList.tsx` and `src/components/SectionCardList.test.tsx`
- Update `src/main.tsx`: Remove the `data-available-sections` detection branch. Content types should now go through the same `data-config` → `App` mounting path as sections. The only difference may be that content types include `preview` and `previewDebounce` in their initial values.
- Clean up any imports of the deleted components

### 4. PHP: Handle preview/previewDebounce in the meta-config

Content types need `preview` (switch) and `previewDebounce` (number) fields in their meta-config, just like cev2-6.5-1 added metadata fields. Add these to the content-type meta-config:

```php
['label' => 'Enable Preview', 'handle' => 'preview', 'type' => 'switch'],
['label' => 'Preview Debounce (ms)', 'handle' => 'previewDebounce', 'type' => 'number'],
```

The ConfigTransformer already handles these properties — `configToEditor()` passes them through and `editorToConfig()` reads them back.

### 5. PHP: Remove dead code

- Remove `buildAvailableSectionsJson()` from `AdminPages.php`
- Remove `listSections()` related code that was only used for the flat picker (if any)
- Remove any content-type-specific test helpers that test the flat architecture

### 6. Tests

- Update `ConfigTransformerTest.php` content-type tests to verify full hierarchy round-trip (not flat sections)
- Update `AdminPagesTest.php` content-type tests to verify `data-config` emission (not `data-available-sections`)
- Write React tests if needed for content-type editing through the App component
- Browser test: Open `main.yaml` content type, verify tabs structure renders, edit a field within a tab, save, verify the YAML preserves the full hierarchy

### Key Constraints

- **refactors-replace**: This is a replacement, not an augmentation. Delete the old flat content-type editor entirely. Do not keep both paths.
- **portal-container-radix**: The App component already has PortalContainerProvider. Since content types now mount through App, this is handled automatically.
- **acceptance-criteria**: The browser test must verify the full round-trip of a hierarchical content type (tabs, nested sections, settings fields), not just that the editor renders.

### Acceptance Criteria

- Content-type editing uses the same App/TopLevelFields/FieldRenderer pipeline as sections
- `main.yaml`'s tabs structure (Content tab with sections, Settings tab with select field) renders correctly in the editor
- Editing a field within a tab and saving preserves the full hierarchy in YAML
- Preview/previewDebounce settings are editable and round-trip correctly
- `ContentTypeEditor.tsx`, `ContentTypeEditor.test.tsx`, `SectionCardList.tsx`, `SectionCardList.test.tsx` are deleted
- `buildAvailableSectionsJson()` is removed from AdminPages
- No references to the old flat content-type architecture remain

## Lessons

Read these lesson files and apply them:
- `.claude/lessons/acceptance-criteria.md` — verify stated goals, not just test pass
- `.claude/lessons/refactors-replace.md` — delete old approach entirely
- `.claude/lessons/portal-container-radix.md` — PortalContainerProvider for Radix overlays (handled by App.tsx reuse)

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
