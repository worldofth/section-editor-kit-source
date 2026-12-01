# Implementation Plan: Sections Field

**Spec**: `.claude/specs/sections-field/spec.md`
**Created**: 2026-03-11
**Complexity**: 16hr

## Approach

The data model inversion is the central challenge: the editor's root state changes from `Section[]` to `Record<string, Field>`. We follow a bottom-up approach — change types first, then the data layer, then state management, then UI — so each layer builds on a stable foundation beneath it.

We treat the editor shell as structurally equivalent to a section. A section has `SectionConfig.fields` and runtime `values: Record<string, Field>`. After the inversion, a content type has `PageTypeConfig.fields` and runtime `values: Record<string, Field>`. The same field rendering, validation, and reconciliation logic works at both levels, with the `sections` field type bridging the gap — it's a field whose value is `Section[]`, just like `children`, but with root-level UX (full accordions, drag handles, template paths).

We use the existing feature flag infrastructure (`vite-plugins/feature-flags.ts`) to add `__FEATURE_LIVE_PREVIEW__`, following the same group-based pattern used for field flags. The flag gates all preview code so it tree-shakes cleanly from builds that don't need it.

### Alternatives Considered

We considered making root sections literally a `children` field with a `root: true` flag, reusing all existing ChildrenField rendering. Rejected because the UX differences are too substantial: root sections use full accordion cards with drag handles and action buttons (`ComponentCard.tsx`), have template paths for preview, and sit at the editor's top level. Parameterizing ChildrenField to handle both modes would create a complex conditional component. A distinct `SectionsField` is cleaner.

We considered a phased migration where the old `sections` array format is supported alongside the new `fields` format. Rejected because no backwards compatibility is needed (pre-release project) and dual-path code adds complexity per the "Refactors Must Replace, Not Augment" lesson.

## Implementation Phases

### Phase 1: Types & Config

**Goal**: Establish the new type system and config parsing so all downstream phases have a stable foundation.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **sf-1-1**: Add `sections` field type to the type system

   Update the `FieldType` union (`src/types/index.ts:39-59`) to include `'sections'`. Add `SectionsFieldConfig` interface alongside the other field config interfaces. Add the `sections` variant to the `SectionConfigField` discriminated union (`src/types/index.ts:1043-1080`). The new variant needs `type: 'sections'`, `handle`, `label`, `sections: SectionConfig[]`, and optional `showWhen`. No `validation` array since sections fields are containers.

   Add `triggersPreviewRefresh?: boolean` to `BaseFieldConfig` (`src/types/index.ts:986-1007`).

   Change `PageTypeConfig` (`src/types/index.ts:1161-1168`) from `sections: SectionConfig[]` to `fields: SectionConfigField[]`. Keep `preview` and `previewDebounce`.

   Change `PostTypeConfig` (`src/types/index.ts:1191-1199`) from `sections: string[]` to `fields: SectionConfigField[]` — at the YAML level, the post type now defines fields directly (with section handles inside `sections`-type fields resolved by config loading).

   Update `ALL_KNOWN_FIELD_TYPES` set in `src/components/fields/FieldRenderer.tsx:119-131` to include `'sections'`.

   Files: `src/types/index.ts`, `src/components/fields/FieldRenderer.tsx`
   Validation: `npm run type-check`, `npm run test -- src/types`

2. **sf-1-2**: Config loading validation — reject `sections` inside `children`

   Update config validation to walk the field tree and reject any `type: 'sections'` that appears nested inside a `type: 'children'` field. This can be done in the config loading path — `loadDevConfigs()` in `src/dev/loadConfigs.ts:17-22` for dev, and `assemblePostType()` in `ConfigLoader.php:74-97` for WordPress.

   For the JS side, create a `validateFieldTree(fields: SectionConfigField[], insideChildren: boolean)` utility in a new file or alongside the config context that recursively walks fields and throws if `type === 'sections'` when `insideChildren` is true. Call this from `ConfigProvider` or the config loading entry points.

   Files: `src/dev/loadConfigs.ts`, `src/contexts/ConfigContext.tsx`, new validation utility
   Validation: `npm run type-check`, `npm run test -- src/contexts/ConfigContext`

3. **sf-1-3**: Update config lookup functions

   `ConfigContext.tsx` currently provides `getSectionConfig` and `getFieldConfig` that start from `config.sections` (`src/contexts/ConfigContext.tsx:32-38`). After the type change, these need to start from `config.fields`.

   `findSectionConfigByHandle()` (`src/contexts/ConfigContext.tsx:63-84`) currently searches `SectionConfig[]`. It needs to search `SectionConfigField[]` instead — for `type: 'sections'` fields, search their `sections` array; for `type: 'children'` fields, search their `sections` array; for `type: 'tabs'` fields, recurse into tab fields.

   `findFieldConfigByPath()` (`src/contexts/ConfigContext.tsx:95-150`) needs the same treatment — the entry point is now `config.fields` (top-level fields), and it must handle the new `sections` type in its recursive traversal.

   `getSectionConfigAtPath()` (`src/contexts/ConfigContext.tsx:158-200`) needs the same update.

   Files: `src/contexts/ConfigContext.tsx`
   Validation: `npm run type-check`, `npm run test -- src/contexts/ConfigContext`

**Gotchas**: The `SectionConfigField` union is already large (35 variants). Adding `sections` makes it 36. The discriminated union pattern handles this fine but ensure the new variant is properly wired into all exhaustive switches/maps. The `FieldType` literal union and `ALL_KNOWN_FIELD_TYPES` set must both be updated — missing either causes runtime "unknown field type" errors.

---

### Phase 2: Data Layer Inversion

**Goal**: Update `sectionsDataLayer.ts` to work with the new root shape — a values record instead of a sections array. This is the highest-risk phase.
**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **sf-2-1**: New top-level reconciliation function

   Create `reconcileValues(initialValues: Record<string, Field>, fieldConfigs: SectionConfigField[], preserveLostValues: boolean): { values: Record<string, Field>, lostValues: Record<string, Field> }` in `src/lib/sectionsDataLayer.ts`.

   This function mirrors what `reconcileFields()` (`src/lib/sectionsDataLayer.ts:177-359`) does for a section's values, but at the top level. For each field config: if `type === 'sections'`, delegate to existing `reconcileSections()` for the field's value; if `type === 'children'`, `type === 'tabs'`, or any other type, use the same reconciliation logic already in `reconcileFields()`. Track orphaned top-level values in a separate `lostValues` record.

   The key insight is that `reconcileFields()` already handles every field type — `reconcileValues` can call it with the top-level field configs and current values, treating the top level as a "virtual section" with no handle.

   Files: `src/lib/sectionsDataLayer.ts`
   Validation: `npm run type-check`, `npm run test -- src/lib/sectionsDataLayer`

2. **sf-2-2**: Update path navigation for new root shape

   `navigateToPath()` (`src/lib/sectionsDataLayer.ts:572-661`) currently expects `sections: Section[]` as root and paths starting with a numeric index. After the inversion, the root is `Record<string, Field>` and paths start with a string (field handle).

   The function needs a new entry point: `navigateFromValues(values: Record<string, Field>, path: Path)`. The first segment is always a string (field handle), and the value at that key determines the next step: if it's a `Section[]`, the next segment is a numeric index (same as today's logic). If it's a `TaggedTabsValue`, navigate into the tab. If it's a primitive/compound, the path terminates.

   The existing `navigateToPath()` can be preserved as an internal helper for navigating within a sections array (called once we've resolved the top-level field handle to a `Section[]`). The new `navigateFromValues()` is the public entry point.

   All CRUD functions that call `navigateToPath()` need to be updated: `addSectionRecipe` (`src/lib/sectionsDataLayer.ts:673-712`), `removeSectionRecipe` (`src/lib/sectionsDataLayer.ts:732-747`), `duplicateSectionRecipe` (`src/lib/sectionsDataLayer.ts:762-786`), `moveSectionRecipe` (`src/lib/sectionsDataLayer.ts:802-829`), `updateFieldRecipe` (`src/lib/sectionsDataLayer.ts:847-873`).

   Files: `src/lib/sectionsDataLayer.ts`
   Validation: `npm run type-check`, `npm run test -- src/lib/sectionsDataLayer`

3. **sf-2-3**: Update CRUD function signatures

   All exported functions in sectionsDataLayer currently take `sections: Section[]` as their first argument. After the inversion, they take `values: Record<string, Field>` and return the same shape.

   Functions to update: `addSection` (line 714), `removeSection` (line 749), `duplicateSection` (line 788), `moveSection` (line 831), `updateField` (line 875), and all `*WithPatches` variants (lines 887-928).

   The `reconcileSections` export (line 61) is kept as-is for reconciling sections arrays within a `sections` field. The new `reconcileValues` export handles the top level.

   `findSectionConfigByPath()` (`src/lib/sectionsDataLayer.ts:455-557`) also needs updating since it navigates paths to find where sections can be added.

   Files: `src/lib/sectionsDataLayer.ts`
   Validation: `npm run type-check`, `npm run test -- src/lib/sectionsDataLayer`

4. **sf-2-4**: Migrate sectionsDataLayer tests

   The existing test file (`src/lib/sectionsDataLayer.test.ts`) has extensive coverage for CRUD operations, reconciliation, and path navigation — all using the old `Section[]` root shape. Every test needs updating to use the new `Record<string, Field>` root and new path format (field handle prefix).

   This is the reality-test for assumption A1 (path prefix change works cleanly). If tests reveal unexpected issues, this is where we discover them.

   Files: `src/lib/sectionsDataLayer.test.ts`
   Validation: `npm run test -- src/lib/sectionsDataLayer`

**Gotchas**: The `navigateToPath` function is deeply coupled to the `Section[]` root assumption. Changing it affects every CRUD operation. Take care with Immer's draft proxies — `produce()` expects the same root type going in and coming out. The `produceWithPatches` calls in WithPatches variants need their generic types updated.

---

### Phase 3: State Management

**Goal**: Update `EditorStateContext` to manage a top-level values record instead of `Section[]`. Update HistoryContext for the new patch structure.
**Complexity**: 2hr
**Dependencies**: Phase 2

**Tasks**:

1. **sf-3-1**: EditorStateContext root state change

   Change `EditorStateProvider` (`src/contexts/EditorStateContext.tsx:66-243`) from managing `Section[]` to managing `{ values: Record<string, Field>, lostValues: Record<string, Field> }`.

   The `useState<Section[]>(initialSections)` at line 68 becomes `useState<EditorValues>(initialValues)` where `EditorValues` is a new type.

   All mutation functions (`addSection` lines 89-104, `removeSection` lines 106-115, `duplicateSection` lines 117-126, `moveSection` lines 128-137, `updateField` lines 139-155) need updated to call the new sectionsDataLayer function signatures that take `values` instead of `sections`.

   The `getFieldValue()` traversal (`src/contexts/EditorStateContext.tsx:210-221`) currently starts with `sectionsRef.current[segment]` for numeric segments. It needs to start with `valuesRef.current[segment]` for string segments — the first path segment is now always a string (field handle).

   The subscription system (`subscribe` at line 194) uses dotted path keys. These now include the field handle prefix, but the mechanism is the same.

   `_applyPatchesInternal` (line 169) calls `applyPatches(sectionsRef.current, patches)`. This needs to apply against the values record instead. The subscription firing logic (lines 175-191) that walks patches to find affected paths needs the same root change.

   The `sections` property exposed on the context value needs to be replaced with `values` (and `lostValues`). All consumers that read `sections` need updating — this ripples to many components.

   Files: `src/contexts/EditorStateContext.tsx`
   Validation: `npm run type-check`, `npm run test -- src/contexts/EditorStateContext`

2. **sf-3-2**: HistoryContext adaptations

   `HistoryProvider` (`src/contexts/HistoryContext.tsx:27-100`) currently depends on `sections` from EditorStateContext (line 28, line 97). It uses `sections` as the re-render trigger for recalculating `canUndo`/`canRedo`.

   Change to depend on `values` instead. The mutation callback signature (`_onMutationRef`) at line 35 currently includes `affectedSectionIndices: number[]`. This concept needs rethinking — with the new model, dirty tracking for preview needs to know which sections changed by field handle + section index, not just a flat index. Consider changing `affectedSectionIndices` to `affectedPaths: Path[]` or a similar structure that can identify which sections field and which indices within it were affected.

   `getDirtySectionsSince()` in `historyManager.ts:158-193` currently returns `Set<number>` (flat section indices). With multiple sections fields, this needs to return something like `Map<string, Set<number>>` (field handle → section indices) or `Set<string>` (serialized paths). The preview system is the only consumer of this function.

   Files: `src/contexts/HistoryContext.tsx`, `src/lib/historyManager.ts`
   Validation: `npm run type-check`, `npm run test -- src/contexts/HistoryContext`, `npm run test -- src/lib/historyManager`

3. **sf-3-3**: HiddenInput state sync

   `HiddenInput` (`src/components/HiddenInput.tsx`) currently reads `sections` from EditorStateContext (line 100) and serializes it to JSON (line 106). It needs to serialize the full values record instead.

   The `computeDiff()` function (line 18) compares two `Section[]` arrays. It needs to compare two values records — or at minimum, be updated to find and compare sections within the values.

   The dev harness section count display (`DevApp.tsx:59`) parses the hidden input value as an array. This needs updating to parse as a values record and count sections within sections-type fields.

   Files: `src/components/HiddenInput.tsx`, `src/dev/DevApp.tsx`
   Validation: `npm run type-check`, `npm run test -- src/components/HiddenInput`

**Gotchas**: The `affectedSectionIndices` to `affectedPaths` change in HistoryContext ripples into HistoryManager's coalescing logic and the preview system's dirty tracking. Plan the new dirty tracking structure carefully — it's the bridge between undo/redo and live preview, and must support multiple sections fields.

---

### Phase 4: Sections Field Type

**Goal**: Create the `SectionsField` component that renders the root-section-style UI (sortable accordions, add component, section actions).
**Complexity**: 2hr
**Dependencies**: Phase 3

**Tasks**:

1. **sf-4-1**: Create SectionsField component

   New file `src/components/fields/SectionsField.tsx`. This component extracts the section list rendering that currently lives in `ComponentList` (`src/components/ComponentList.tsx:59-229`) and `RootComponentList` (line 237-251), but as a field component that receives its value and config through the field system.

   The component receives `SectionsFieldConfig` as its config, which includes `sections: SectionConfig[]` listing available section types. Its value is `Section[]`. It renders:
   a) `DndContext` + `SortableContext` for drag-and-drop (pattern from `ComponentList.tsx:178-182`)
   b) `Accordion` wrapping `ComponentCard` for each section (pattern from `ComponentList.tsx:184-206`)
   c) `AddComponentButton` at the bottom (pattern from `ComponentList.tsx:223-226`)

   The component uses `useEditorState().addSection`, `removeSection`, `duplicateSection`, `moveSection` with paths that include the field handle prefix — e.g., `[fieldHandle, ...]` instead of `[]`.

   Auto-expand newly added sections (pattern from `ComponentList.tsx:81-88`). Scroll detection for preview (pattern from lines 93-108, adapted for the field-level path).

   Props follow the existing field props pattern (`TextFieldProps` from `src/components/fields/types.ts:33-36`), but with value typed as `Section[]` and onChange typed accordingly.

   Files: new `src/components/fields/SectionsField.tsx`
   Pattern: Follow `ComponentList.tsx:59-229` for structure, `ChildrenField.tsx:114-131` for field integration
   Validation: `npm run type-check`, `npm run test -- src/components/fields/SectionsField`

2. **sf-4-2**: Register SectionsField in the field component system

   Add `SectionsField` to `EAGER_FIELD_COMPONENTS` in `FieldRenderer.tsx:28-43` (eager, since it's a layout component like `children` and `tabs`).

   Add special-case dispatch in the FieldRenderer switch logic, similar to how `children` is handled at lines 198-212 — the `sections` type needs similar treatment since it has a different prop interface than standard fields.

   Files: `src/components/fields/FieldRenderer.tsx`
   Validation: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

**Gotchas**: The existing `ComponentList` handles both root and nested section lists via the `path` prop. SectionsField will take over the root-level use case. Be careful not to break the nested use case in `ChildrenField` — both should work independently. The expand/collapse all feature in `ComponentList` (lines 137-175) only shows for root level (`isRootLevel`); decide whether SectionsField always shows this.

---

### Phase 5: Editor Shell & Top-Level Rendering

**Goal**: Replace the current editor shell (which renders a section list) with a top-level field layout that renders the content type's fields.
**Complexity**: 1hr
**Dependencies**: Phase 4

**Tasks**:

1. **sf-5-1**: Replace RootComponentList with top-level field rendering

   `AppContent` (`src/App.tsx:37-93`) currently renders `RootComponentList` with `availableSections={config.sections}` at line 67. Replace this with a new `TopLevelFields` component (or inline rendering) that iterates `config.fields` and renders each through `FieldRenderer`, following the same pattern as `ComponentBody` (`src/components/ComponentBody.tsx:26-51`).

   The top-level rendering is structurally identical to how `ComponentBody` renders fields inside a section: iterate configs, build paths, look up values, render `FieldRenderer`. The difference is that the values come from the editor's root values record instead of a section's values.

   Path construction: for each top-level field, `fieldPath = [fieldConfig.handle]`. Value lookup: `values[fieldConfig.handle]`. onChange: `updateField([fieldConfig.handle], newValue)`.

   `RootComponentList` (lines 237-251 in `ComponentList.tsx`) can be removed since its role is taken over by the `SectionsField` component within the top-level field layout.

   Files: `src/App.tsx`, `src/components/ComponentList.tsx`, possibly new `src/components/TopLevelFields.tsx`
   Pattern: Follow `ComponentBody.tsx:26-51` for field iteration
   Validation: `npm run type-check`, `npm run test -- src/App`, `npm run test -- src/components/ComponentList`

2. **sf-5-2**: Update App provider props and entry points

   `App` component (`src/App.tsx:99-127`) receives `initialSections: Section[]` and passes it to `EditorStateProvider`. Change to receive `initialValues: Record<string, Field>` (and `initialLostValues`).

   `main.tsx` (`src/main.tsx:23-92`) currently parses the hidden input as `Section[]` (line 52-53) and calls `reconcileSections` (line 79). Change to parse as a values record and call the new `reconcileValues`. If the stored data is still a `Section[]` (old format), skip reconciliation and start fresh (no backwards compat needed).

   `DevApp.tsx` (`src/dev/DevApp.tsx:37-169`) does the same: loads sample data as `Section[]`, reconciles, passes to App. Update to use the new values-based flow.

   `loadConfigs.ts` (`src/dev/loadConfigs.ts:17-22`) currently returns `PageTypeConfig` with `sections`. Update to return with `fields` instead. The dev harness YAML configs need a post-type wrapper that defines fields including a `sections` field.

   Files: `src/App.tsx`, `src/main.tsx`, `src/dev/DevApp.tsx`, `src/dev/loadConfigs.ts`
   Validation: `npm run type-check`, `npm run build`

**Gotchas**: The `MetaBox.php` renders a `<script data-config>` tag with the config JSON. The JS in `main.tsx` parses this. After the type change, the PHP needs to emit the new format and the JS needs to parse it. Coordinate Phase 5 JS changes with Phase 8 PHP changes — in the interim, the dev harness is the primary testing surface.

---

### Phase 6: Validation & showWhen

**Goal**: Validation and conditional field visibility work with the new path structure at both levels.
**Complexity**: 1hr
**Dependencies**: Phase 5

**Tasks**:

1. **sf-6-1**: Update validation for new root shape

   `ValidationProvider` (`src/contexts/ValidationContext.tsx:53-228`) currently calls `validateSectionsRecursive(sections, config.sections, [])` at line 60. This needs to change to validate top-level fields first (their own validation rules), then recurse into sections fields to validate their sections.

   Create a new `validateTopLevelFields()` function that iterates `config.fields`, validates each field's value against its validation rules, handles `showWhen` at the top level (check sibling values), and for `sections` type fields, delegates to existing `validateSectionsRecursive()`.

   The existing `validateSectionsRecursive()` (line 151-228) should work as-is for validating sections within a sections field — it takes `sections`, `availableSections`, and `basePath`, which are all unchanged conceptually.

   The `validateSingleField` callback needs path-aware logic to find the right validation rules from `config.fields` (for top-level fields) or from section configs (for fields within sections).

   The `useEditorState()` call at line 55 currently reads `sections`. Update to read `values`.

   Files: `src/contexts/ValidationContext.tsx`
   Validation: `npm run type-check`, `npm run test -- src/contexts/ValidationContext`

2. **sf-6-2**: Update useFieldVisibility for top-level showWhen

   `useFieldVisibility` (`src/hooks/useFieldVisibility.ts`) subscribes to sibling field values using `subscribe(watchPath, callback)`. The subscription path is `[...sectionPath, showWhen.field]`. At the top level, `sectionPath` would be empty (or not apply), and the watch path would be `[showWhen.field]` — the sibling's field handle at the root level.

   This may already work if the subscription system handles single-segment paths correctly. Verify and test.

   Files: `src/hooks/useFieldVisibility.ts`
   Validation: `npm run type-check`, `npm run test -- src/hooks/__tests__/useFieldVisibility`

**Gotchas**: The `validateSectionsRecursive` function has a `showWhen` check at line 166-168 that looks up `section.values?.[fieldConfig.showWhen.field]`. At the top level, there's no "section" — the lookup is against the root values record. Make sure the new top-level validation handles this correctly.

---

### Phase 7: Live Preview

**Goal**: Add `__FEATURE_LIVE_PREVIEW__` feature flag. Update preview to find sections across all sections-type fields. Add `triggersPreviewRefresh` handling.
**Complexity**: 2hr
**Dependencies**: Phase 6

**Tasks**:

1. **sf-7-1**: Add `__FEATURE_LIVE_PREVIEW__` feature flag

   Add a new group `'live-preview'` to `FIELD_GROUPS` in `vite-plugins/feature-flags.ts:6-19` (or a separate non-field flag mechanism). Since this isn't a field flag, consider adding it to the build profiles as a top-level boolean alongside `groups` — e.g., `features: { live-preview: true }`. The plugin resolves it to `__FEATURE_LIVE_PREVIEW__` define constant.

   Add to type declarations so TypeScript knows about the global constant (`src/types/feature-flags.d.ts` or equivalent).

   Update `build-profiles/premium.yaml` and `build-profiles/free.yaml` to include the new flag (enabled in premium, could be either in free).

   Gate the preview imports and rendering in `AppContent` (`src/App.tsx:43-52`): wrap `usePreview()`, `PreviewPanel`, and the split layout in `if (__FEATURE_LIVE_PREVIEW__)` blocks.

   Files: `vite-plugins/feature-flags.ts`, `build-profiles/premium.yaml`, `build-profiles/free.yaml`, `src/App.tsx`, feature flag type declarations
   Pattern: Follow existing `__FEATURE_FIELD_*__` pattern in `FieldRenderer.tsx:52-113`
   Validation: `npm run type-check`, `npm run build`, `npm run build:free`

2. **sf-7-2**: Update preview dirty tracking for multiple sections fields

   `usePreview` (`src/hooks/usePreview.ts:28-142`) currently reads `sections` from EditorStateContext (line 29) and iterates dirty section indices to build `PreviewSectionData[]` (lines 49-59). With the new model, it needs to:

   a) Find all `sections`-type fields in the config
   b) For each, extract the `Section[]` value from the editor's values record
   c) Use the updated dirty tracking (from Phase 3's `affectedPaths` change) to determine which sections in which fields changed
   d) Build `PreviewSectionData[]` from the dirty sections across all fields

   The `allSectionIds` array (line 66) currently comes from the flat `sections` array. With multiple sections fields, it should be the union of all section IDs across all sections fields.

   Files: `src/hooks/usePreview.ts`
   Validation: `npm run type-check`, `npm run test -- src/hooks/usePreview`

3. **sf-7-3**: Implement `triggersPreviewRefresh` handling

   When a field with `triggersPreviewRefresh: true` changes and preview is active, trigger a full iframe reload instead of a targeted fragment update. This requires:

   a) Detecting which field changed — the `updateField` mutation provides the path, and the first segment identifies the top-level field. Look up its config to check `triggersPreviewRefresh`.
   b) If the flag is set, call `previewRef.current?.reload()` (or equivalent) on the PreviewPanel to force a full page reload of the iframe.
   c) Add a `reload()` method to `PreviewPanelHandle` (`src/components/PreviewPanel.tsx`) that resets the iframe src.

   The debounce from `usePreview` should still apply — don't reload on every keystroke, only after the debounce window.

   Files: `src/hooks/usePreview.ts`, `src/components/PreviewPanel.tsx`, `src/contexts/EditorStateContext.tsx`
   Validation: `npm run type-check`, `npm run test -- src/hooks/usePreview`

**Gotchas**: The `__FEATURE_LIVE_PREVIEW__` flag needs to gate code at the build level (dead code elimination) not just at runtime. Follow the pattern of wrapping imports and component references in `if (__FEATURE_LIVE_PREVIEW__)` blocks so the bundler can tree-shake. The `usePreview` hook and `PreviewPanel` component should only be imported inside these guarded blocks.

---

### Phase 8: WordPress PHP

**Goal**: Update all PHP files to work with the new data format.
**Complexity**: 2hr
**Dependencies**: Phase 7

**Tasks**:

1. **sf-8-1**: Update ConfigLoader for new YAML structure

   `ConfigLoader::assemblePostType()` (`ConfigLoader.php:74-97`) currently reads `$postTypeConfig['sections']` as an array of section handles and resolves each to a section config, producing `['sections' => $sections]`. After the change, it reads `$postTypeConfig['fields']` which contains the full field definitions. For `type: 'sections'` fields, it resolves the section handles to full section configs (same resolution as today, but within the field definition).

   The output format changes from `{ sections: [...], preview: ..., previewDebounce: ... }` to `{ fields: [...], preview: ..., previewDebounce: ... }`.

   `loadPostTypes()` (line 139) and `loadSections()` (line 99) remain the same — sections are still separate YAML files loaded by handle. The change is in how the post-type config references them.

   Files: `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`
   Validation: `make test`

2. **sf-8-2**: Update PostMeta for new data format

   `PostMeta` (`PostMeta.php`) currently registers `_cf_sections` meta and stores/loads `Section[]` JSON. Change the meta key to `_wce_data` and store the full values record JSON. The `load()` method (line 50-55) returns `'[]'` as default — change to `'{}'` since the new root is an object.

   Update `MetaBox::render()` (`MetaBox.php:22-59`) — the hidden input name changes from `cf_sections` to `wce_data`, the nonce field name and action change accordingly, and the saved value format is now a JSON object.

   Files: `site/web/app/plugins/wp-component-editor/includes/PostMeta.php`, `site/web/app/plugins/wp-component-editor/includes/MetaBox.php`
   Validation: `make test`

3. **sf-8-3**: Update SectionRenderer for new data structure

   `SectionRenderer::getSections()` (`SectionRenderer.php:42-65`) currently reads `_cf_sections` meta and expects a flat `Section[]`. It needs to read `_wce_data`, parse the values record, find all fields of type `sections` in the config, and extract their section arrays. This requires the `SectionRenderer` to be config-aware (it currently isn't — it just reads the meta directly).

   Option: `SectionRenderer` receives the config and uses it to find sections fields. Or: keep `getSections()` simple by having it accept a field handle and return sections for that specific field.

   `PreviewController::renderFragments()` (`PreviewController.php:198-237`) receives sections directly in the POST body, so it doesn't need to know about the new storage format. But `renderFullPage()` (line 91) uses `SectionRenderer::setOverride()` which expects `Section[]` — this needs to be updated to accept the full values record or to set overrides per-field.

   Files: `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php`, `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`
   Validation: `make test`

4. **sf-8-4**: Update preview controller for full refresh

   `PreviewController` needs a mechanism for `triggersPreviewRefresh` — when the editor sends a "full refresh" request instead of a fragments request, the controller renders the full page with the updated values (including non-section field values that affect the page).

   The full-page render endpoint already exists (`renderFullPage` at line 91). The editor just needs to POST the full values record (not just sections) when doing a full refresh, and the controller passes those values through to the template.

   The fragment endpoint remains unchanged for targeted section updates.

   Files: `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`
   Validation: `make test`

**Gotchas**: The PHP meta key change means any existing WordPress posts with saved data under `_cf_sections` will lose their content. Since no backwards compatibility is needed, this is acceptable, but note it. The nonce field names change in PostMeta and MetaBox — make sure they're consistent.

---

### Phase 9: Dev Harness & Config Migration

**Goal**: Update all YAML configs, sample data, dev harness, and remaining tests to work with the new format. Browser testing validates the full flow.
**Complexity**: 2hr
**Dependencies**: Phase 5 (can run partially in parallel with Phases 6-8)

**Tasks**:

1. **sf-9-1**: Update dev harness YAML configs and loadConfigs

   `loadDevConfigs()` (`src/dev/loadConfigs.ts:17-22`) currently loads section YAML files and returns `{ sections: [...] }`. Update to return `{ fields: [...] }` where the fields array includes a `sections`-type field referencing the available sections.

   Create a new post-type config format for the dev harness that demonstrates the full capability: a `tabs` field at the top level with a "Content" tab containing the `sections` field and a "Settings" tab containing page-level fields (background color with `triggersPreviewRefresh`, SEO title).

   Update sample data (`src/dev/sampleData.ts`) to use the values record format instead of a flat sections array.

   Files: `src/dev/loadConfigs.ts`, `src/dev/sampleData.ts`, dev YAML configs
   Validation: `npm run dev:harness` (visual verification), `npm run lint:config:dev`

2. **sf-9-2**: Update WordPress theme YAML configs

   Update `site/web/app/themes/sage/config/post-types/main.yaml` from the old format (`sections: [hero, cta, ...]`) to the new format (`fields: [...]` with a sections-type field). This is a straightforward rewrite of the YAML structure.

   Files: `site/web/app/themes/sage/config/post-types/main.yaml`
   Validation: `npm run lint:config`

3. **sf-9-3**: Regenerate JSON schemas

   Run `npm run generate:schema` to regenerate `component.schema.json` and `post-type.schema.json` from the updated TypeScript types. The `PostTypeConfig` schema will now include `fields` instead of `sections`. Verify the schema linter passes with updated configs.

   Update `scripts/generate-schema.js` if the type name or path changed (it currently generates from `PostTypeConfig` at line 10 — if this type was renamed, update the reference).

   Files: `scripts/generate-schema.js`, generated schema files
   Validation: `npm run generate:schema`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:dev`

4. **sf-9-4**: Migrate remaining test files

   Any test files not already updated in earlier phases need migration to the new values-record root and path format. Key files:

   `src/contexts/EditorStateContext.test.tsx` — mock data and assertions use Section[] root
   `src/contexts/ValidationContext.test.tsx` — path assertions
   `src/components/ComponentBody.test.tsx` — renders fields within a section (may not need changes)
   `src/components/ComponentList.test.tsx` — tests the section list rendering
   `src/components/AddComponentButton.test.tsx` — section addition flow
   `src/components/ComponentSelectorModal.test.tsx` — modal rendering
   `src/components/ComponentCard.test.tsx` — section card rendering
   `src/components/HiddenInput.test.tsx` — JSON serialization assertions
   `src/components/Reconciliation.integration.test.tsx` — reconciliation flow
   `src/components/RecursiveNesting.integration.test.tsx` — nested sections
   `src/integration/UndoRedo.integration.test.tsx` — undo/redo with patches
   `src/hooks/usePreview.test.ts` — preview dirty tracking
   `src/CrossFeature.integration.test.tsx` — cross-feature interactions

   Files: multiple test files as listed
   Validation: `npm run test --`

5. **sf-9-5**: Browser testing — full editing flow

   Use `agent-browser` to validate the complete editing experience in the dev harness:
   a) Load the dev harness, click Load Sample
   b) Verify tabs appear at top level (if configured)
   c) Switch to Content tab, verify section list renders
   d) Add a section, edit a field, verify it appears
   e) Switch to Settings tab, verify page-level fields render
   f) Edit a `triggersPreviewRefresh` field (if preview is active)
   g) Undo/redo across both top-level fields and section edits
   h) Verify source view shows the new values record format

   Files: none (testing only)
   Validation: `agent-browser` screenshots and assertions

**Gotchas**: The dev harness `showcase.yaml` config (`src/dev/configs/showcase.yaml`) is a section config demonstrating all field types. It doesn't need structural changes (it's a section, not a post type). But if it's referenced in the post-type config, the reference format changes. The `DevApp` section count display (line 149-151) needs to count sections within the values record, not the root array.

---

## Diagram Impact

These existing diagrams will need updating as tasks modify the systems they document:

- `.claude/diagrams/architecture/overall-architecture.md` — The top-level component hierarchy changes (RootComponentList → TopLevelFields → SectionsField). Provider hierarchy unchanged but state shape changes. Tasks sf-5-1, sf-5-2 touch this.
- `.claude/diagrams/architecture/reconciliation-flow.md` — Reconciliation gains a new top-level pass (reconcileValues) that wraps the existing section reconciliation. Task sf-2-1 introduces this.
- `.claude/diagrams/architecture/crud-operations.md` — CRUD path navigation starts from values record, not sections array. Tasks sf-2-2, sf-2-3 change this.
- `.claude/diagrams/architecture/validation-flow.md` — Validation gains a top-level field pass before recursing into sections. Task sf-6-1 changes this.
- `.claude/diagrams/preview/live-update-cycle.md` — Preview dirty tracking changes to support multiple sections fields and triggersPreviewRefresh. Tasks sf-7-2, sf-7-3 change this.
- `.claude/diagrams/architecture/recursive-nesting.md` — The top of the recursion changes: TopLevelFields → SectionsField → ComponentCard → ComponentBody → FieldRenderer → ChildrenField → ComponentList → ... Task sf-5-1 changes this.

The `.claude/diagrams/preview/initial-load-sequence.md` is unlikely to need changes — the initial load sequence is the same, just the data shape being loaded differs.

---

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Every task references specific files and line numbers for patterns to follow
- [x] No placeholders or TODOs in implementation steps
  - All tasks describe concrete work with specific functions and types
- [x] Every task has executable validation command
  - Each task lists specific `npm run test --`, `npm run type-check`, `npm run build`, or `make test` commands
- [x] Integration points mapped to specific files
  - Provider hierarchy in `App.tsx:99-127`, config loading in `main.tsx:23-92`, PHP in `MetaBox.php:22-59`
- [x] Gotchas documented with mitigation strategies
  - Path navigation coupling, Immer draft types, meta key migration, feature flag tree-shaking
- [x] External dependencies have versions specified
  - No new external dependencies; all changes use existing packages
- [x] Edge cases listed with test approaches
  - Multiple sections fields, sections inside tabs, triggersPreviewRefresh debouncing, empty/missing values

## Codebase Patterns Identified

The field component registry (`FieldRenderer.tsx:28-113`) uses two maps: eager and lazy. Layout fields (children, tabs) are eager. The `sections` field type should be eager since it's a layout component. Registration follows the pattern of adding to the map and to `ALL_KNOWN_FIELD_TYPES`.

Reconciliation (`sectionsDataLayer.ts:177-359`) handles every field type with a switch on type. The `reconcileValues` function can delegate to the same logic since the top-level values record is structurally identical to a section's values.

Feature flags (`vite-plugins/feature-flags.ts:69-127`) resolve per-field flags from group membership and per-field overrides. The `__FEATURE_LIVE_PREVIEW__` flag is conceptually different (not a field) so it needs a separate resolution path — likely a top-level `features` key in build profiles alongside `groups`.

Path navigation (`sectionsDataLayer.ts:572-661`) alternates between numeric (section index) and string (field handle) segments. The inversion adds one more string segment at the start (the top-level field handle), preserving the alternating pattern within sections.

## Deviation Budget

**Expected deviations**: 3-4 per 22 tasks

This feature touches nearly every system in the editor, which increases deviation risk. The path navigation change (Phase 2) is the most likely source of unexpected issues — it's pervasive and hard to predict all edge cases. The dirty tracking change for preview (Phase 3/7) is another candidate for deviation since it changes a core data structure (affectedSectionIndices → affectedPaths).

Deviations are most likely in Phases 2, 3, and 7 where the changes are deepest. Phases 1, 4, 5, and 9 are more mechanical.

## Dependencies & Integration Points

No new external dependencies.

Integration points:
- `src/main.tsx:79`: reconcileSections call becomes reconcileValues
- `src/App.tsx:99-112`: Provider hierarchy unchanged but props change (initialSections → initialValues)
- `src/App.tsx:67`: RootComponentList → TopLevelFields rendering
- `site/web/app/plugins/wp-component-editor/includes/MetaBox.php:41-57`: config JSON and hidden input format
- `scripts/generate-schema.js:9-10`: PostTypeConfig schema generation
- `scripts/lint-config.js`: Schema validation of YAML configs

## Risk Assessment

High risk: Phase 2 (data layer inversion) changes the fundamental data structure that every other system depends on. The path navigation change is especially risky because it's used by CRUD, validation, subscriptions, and preview. Mitigation: comprehensive test migration in sf-2-4 serves as the reality test.

Medium risk: Phase 3 (state management) changes the dirty tracking structure, which is the bridge between undo/redo and preview. The `affectedSectionIndices` → `affectedPaths` change needs careful design. Mitigation: the preview system is the only consumer, so the interface can be designed to fit its needs.

Low risk: Phases 4, 5, 6, 8, 9 are more mechanical — creating new components, updating rendering, migrating configs. They build on the stable foundation established in Phases 1-3.

## Success Criteria

- [ ] Content type YAML with `fields` array loads correctly, renders top-level fields and sections field
- [ ] Multiple sections fields per content type work independently
- [ ] Sections field inside a top-level tabs field renders in its tab
- [ ] `sections` type inside `children` rejected at config load with clear error
- [ ] Undo/redo works across top-level field edits and section edits
- [ ] Validation runs at both levels, showWhen works between top-level siblings
- [ ] `triggersPreviewRefresh` causes full preview iframe reload
- [ ] `__FEATURE_LIVE_PREVIEW__` flag disables and tree-shakes all preview code
- [ ] WordPress PHP loads new config format, persists values record, renders sections from fields
- [ ] All existing tests pass after migration
- [ ] Dev harness demonstrates tabs with sections field and page settings
- [ ] No regression in existing functionality
