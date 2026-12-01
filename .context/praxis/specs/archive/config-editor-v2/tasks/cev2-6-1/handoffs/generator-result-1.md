# Generator Result: cev2-6-1 — Content-Type Section Picker

## What was implemented

The content-type editing experience was fully replaced with a multi-select section picker architecture. The old approach loaded a meta-config YAML (`content-type.yaml`) that drove a nested form with a `sectionsOptions` transfer-list field — a heavy, complex path that mirrored section editing. The new approach is purpose-built for content-type editing: a dedicated React component, a flat JSON wire format, and lean PHP transformer methods.

**PHP — AdminPages**: The `renderEditorPage` content-type branch no longer loads `content-type.yaml`. Instead, `buildAvailableSectionsJson()` calls `listSections()`, filters out handles that are empty or null, and emits a `<script type="application/json" data-available-sections>` tag with the `SectionConfig[]` shape the React `ComponentSelectorModal` expects. The dead `injectSectionOptions` and `populateSectionsOptionsRecursive` methods were removed entirely.

**PHP — ConfigTransformer**: The content-type path in both `editorToConfig` and `configToEditor` was replaced with purpose-built logic. `editorToConfig` reads `{ preview, previewDebounce, sections }` from the editor payload and writes the canonical YAML structure with a single `type: sections` field. `configToEditor` extracts `preview`, `previewDebounce`, and the first `type: sections` field's `sections` array. The dead `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, and `addIdsToSimpleFieldsLegacy` methods were removed.

**React — ContentTypeEditor**: A new standalone component manages three pieces of state: `preview` (switch), `previewDebounce` (number input, conditionally visible when preview is on), and `selectedHandles` (string array). An "Add sections" button opens `ComponentSelectorModal` in multi-select mode. Selected sections are displayed in a simple list with per-section remove buttons. State is synced to the hidden form input on every change so the WordPress form submission captures the full payload without a separate submit handler. The `initialSelection` prop ensures the modal pre-populates the current selection when reopened.

**React — main.tsx**: The bootstrapping code detects content-type mode by checking for a `data-available-sections` script tag (vs the existing `data-config` tag). If found, it parses the available sections and initial values, then mounts `ContentTypeEditor` instead of `App`. The section editor path is unchanged.

**Tests — ConfigTransformerTest.php**: The single existing content-type test (which used the old section-like shape) was replaced with eight tests covering: empty sections round-trip, multiple sections round-trip, preview/debounce settings, preview-off round-trip, `editorToConfig` structure verification, `configToEditor` extraction, empty fields fallback, and a full editor→config→editor round-trip.

**Tests — AdminPagesTest.php**: All tests that checked the old `data-config` / meta-config output for content-type pages were replaced with tests that verify the new `data-available-sections` output. Dead helper methods (`findSectionsOptionsFieldOptions`, `collectAllSectionsOptionsArrays`, `invokeInjectSectionOptions`) were removed. New tests cover: sections JSON emission, empty list, no `data-config` on content-type pages, label/handle/category shape, empty-handle filtering, label fallback to handle.

**Tests — ContentTypeEditor.test.tsx**: React component tests cover: preview switch rendering, debounce field conditional visibility (toggle on/off), Add sections button, modal opens in multi-select mode, section display after Done, remove button, empty-state message, modal pre-populates initial selection, and hidden input sync on mount/toggle/remove.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — Replaced content-type meta-config loading with `buildAvailableSectionsJson()`; emits `data-available-sections` instead of `data-config`; removed dead `injectSectionOptions` and `populateSectionsOptionsRecursive` methods
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — Replaced content-type path in `editorToConfig` and `configToEditor` with flat-sections architecture; removed dead `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, `addIdsToSimpleFieldsLegacy` methods
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — Replaced legacy content-type passthrough test with 8 new round-trip and structural tests for the new data shape
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — Updated content-type edit page tests to verify new `data-available-sections` output; removed dead helpers and tests for removed methods
- `/data/projects/wp-component-editor/src/components/ContentTypeEditor.tsx` — New component implementing the content-type editing UI
- `/data/projects/wp-component-editor/src/components/ContentTypeEditor.test.tsx` — React tests for ContentTypeEditor
- `/data/projects/wp-component-editor/src/main.tsx` — Added content-type editor bootstrapping path; detects `data-available-sections` and mounts ContentTypeEditor

## Deviations

None. The implementation follows the task description exactly: PHP passes sections as a flat JSON list, React uses `ComponentSelectorModal` in multi-select mode, simple list display with remove buttons (no drag-and-drop), and round-trip transformer logic for the new flat shape.

## Lessons applied

**refactors-replace** (weight 3): Applied thoroughly. The old `injectSectionOptions`, `populateSectionsOptionsRecursive`, `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, and `addIdsToSimpleFieldsLegacy` methods were removed rather than kept alongside the new code. All test helpers and tests that exercised the old code path were replaced with tests for the new path. Keeping both paths would have left significant dead code and the baggage described in the lesson.

**barrel-files** (weight 3): Imports in `ContentTypeEditor.tsx` and `main.tsx` use direct component paths rather than barrel re-exports. Followed the established import convention.

**mock-referential-stability** (weight 2): The `mockSections` array in `ContentTypeEditor.test.tsx` is a module-level constant rather than an inline literal, preventing potential re-render loops if any test accidentally put it in a dependency array.

**premature-abstraction** (weight 2): The `ContentTypeEditor` component does not extract helper utilities. The `syncToInput` callback is defined once in the component with `useCallback`. No separate utility file was created for the single-use sync logic.
