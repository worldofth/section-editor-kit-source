# Implementation Plan: Undo/Redo & Change Tracking

**Spec**: `.claude/specs/undo-redo/spec.md`
**Created**: 2026-03-05
**Total Complexity**: ~16hr across 19 tasks in 7 phases

## Approach

The implementation builds on the existing Immer-based data layer, which already uses `produce` for all five mutation operations. The plan proceeds in three logical stages: first refactor the data model so compound fields store real objects instead of JSON strings (Phases 1-3), then layer Immer's `produceWithPatches` on top to capture change history (Phases 4-5), and finally add the UI for undo/redo interaction (Phases 6-7).

We're using Immer patches (not snapshots, not a third-party library) because Immer v11 is already installed, `produceWithPatches` is a drop-in replacement for `produce`, and patch-based tracking uses ~35x less memory than snapshots (0.32MB vs 11.8MB for 100 edits on a 100KB object per the research benchmarks). The `__kind: 'tabs'` tag approach for TabsValue discrimination was chosen over structural checks because it's future-proof against arbitrary compound shapes and explicit rather than relying on absence of keys.

The HistoryProvider will be a separate context (not merged into EditorStateProvider) to maintain clean separation of concerns and support future specs (like live preview) that need to consume history state independently.

### Alternatives Considered

**Snapshot-based undo (storing full state copies)**: Rejected because research confirmed no major application uses pure snapshots. Memory cost is prohibitive at scale, and snapshots don't provide the change-granularity needed for dirty-section tracking.

**Mutative/Travels library**: ~10x faster patch generation than Immer, but would require migrating the entire data layer away from Immer. The performance benefit is irrelevant at our scale (section arrays of 5-15 items).

**Merging history into EditorStateProvider**: Rejected in favor of a separate HistoryProvider because future specs (live preview) need to consume history/watermark state independently, and separation keeps both contexts focused.

## Codebase Patterns Identified

**Data layer mutation pattern**: All five operations in `src/lib/sectionsDataLayer.ts` use `produce(sections, draft => ...)` and return new `Section[]`. EditorStateProvider wraps each in `setSectionsInternal(current => op(current, ...))`. Switching to `produceWithPatches` changes the return to `[nextState, patches, inversePatches]` — EditorStateProvider captures the patches and forwards them to the history manager.

**Compound field JSON pattern**: All 9 compound field components follow an identical structure: `parseFoo(value: string)` on mount with `JSON.parse`, local state via `useState`, an `internalChange` ref to distinguish internal updates from external prop changes, and `onChange(JSON.stringify(next))` to emit changes. After refactoring, components receive objects directly, eliminating the parse/stringify/internalChange dance. See `src/components/fields/LinkField.tsx:59-101` and `src/components/fields/ImageField.tsx:23-71` for representative examples.

**Context provider hierarchy**: `App.tsx:58-69` composes `ConfigProvider > EditorStateProvider > ValidationProvider`. HistoryProvider should sit between EditorStateProvider and ValidationProvider, since it needs access to EditorState and must be available to the toolbar UI which renders inside ValidationProvider.

**Toolbar pattern**: `src/components/EditorToolbar.tsx` is a memo'd component with props for toggle state. Undo/redo buttons and the history panel trigger will be added here, consuming HistoryContext.

**Reconciliation**: `src/lib/sectionsDataLayer.ts:267-270` handles primitive fields with `values[field.handle] = currentValue ?? ''`. This already preserves non-string values as-is, so compound objects will pass through correctly. The Step 2 empty-check at line 289 (`currentValue === ''`) needs attention to avoid treating `{}` or `[]` as non-empty (which it already doesn't — those aren't `=== ''`).

## Implementation Phases

### Phase 1: Data Model Foundation

**Goal**: Expand the Field type union to include CompoundValue, add a `__kind: 'tabs'` tag to TabsValue for positive discrimination, and update reconciliation to handle compound objects correctly.
**Dependencies**: None

**Tasks**:

1. **ur-1-1**: Expand Field type and add TabsValue `__kind` discriminator (1hr)
   - Files: `src/types/index.ts:1209-1231` (TabsValue interface, Field type), `src/lib/sectionsDataLayer.ts:1-31` (isTabsValue function), `src/lib/sectionsDataLayer.ts:348-420` (createEmptyValues — builds TabsValue objects for new sections)
   - Add `CompoundValue = Record<string, unknown>` type alias at `src/types/index.ts` near line 1209
   - Expand Field union to `string | Section[] | TaggedTabsValue | CompoundValue`
   - Add `__kind: 'tabs'` property to `TabsValue` interface so it becomes `{ __kind: 'tabs'; [tabHandle: string]: Record<string, Field> }` — use an intersection or branded interface so `__kind` is required
   - Update `isTabsValue` at `sectionsDataLayer.ts:22-31` to a positive check: `return typeof value === 'object' && value !== null && '__kind' in value && value.__kind === 'tabs'`
   - Update `createEmptyValues` (around line 380-400) to add `__kind: 'tabs'` when building empty TabsValue objects
   - Update all locations that construct TabsValue objects to include the `__kind` tag
   - Validation: `npm run type-check && npm run test -- --run`

   Gotchas: The `TabsValue` interface uses an index signature `[tabHandle: string]: Record<string, Field>`, and adding `__kind: 'tabs'` breaks this because `'tabs'` is not `Record<string, Field>`. The fix is to use an intersection type: `type TaggedTabsValue = { __kind: 'tabs' } & { [tabHandle: string]: Record<string, Field> }` or switch to a wrapper like `{ __kind: 'tabs'; tabs: Record<string, Record<string, Field>> }`. The simpler approach that avoids restructuring all tab access is the intersection — TypeScript allows it, and runtime code that iterates tab handles must skip `__kind`. Check every `Object.entries` / `Object.keys` / `for...in` on TabsValue and add a `__kind` filter. Search for these with: `grep -n "Object.entries\|Object.keys\|for.*in" src/lib/sectionsDataLayer.ts` on all files that handle TabsValue.

2. **ur-1-2**: Update reconciliation for compound objects and `__kind` migration (30min)
   - Files: `src/lib/sectionsDataLayer.ts:170-346` (reconcileFields), `src/lib/sectionsDataLayer.ts:213-266` (tabs branch)
   - In the tabs branch (line 215-217): When casting stored value to TabsValue, inject `__kind: 'tabs'` if it's missing (migration for existing stored data that lacks the tag)
   - In Step 2 lost-value reapplication (line 288-296): Verify that compound objects (non-empty objects like `{ lat: 0, lng: 0 }`) are not accidentally treated as "empty" — the existing `=== ''` check already handles this correctly, but add a test to confirm
   - In Step 3 orphaned tracking (line 298-343): Compound objects should be preserved as-is in lostValues (the existing `else` branch at line 316 already does this via `lostValues[key] = value`)
   - Validation: `npm run test -- --run src/lib/sectionsDataLayer.test.ts`

3. **ur-1-3**: Update HiddenInput serialization and verify PHP compatibility (30min)
   - Files: `src/components/HiddenInput.tsx`, `src/main.tsx:74-76` (reconciliation before mount), `src/dev/DevApp.tsx` (dev harness reconciliation)
   - Verify that `JSON.stringify` in HiddenInput correctly serializes the `__kind` property (it will by default)
   - The `__kind` tag will appear in the serialized JSON stored as post meta — PHP's `json_decode` handles it transparently as an extra key in the associative array
   - Add a test in `sectionsDataLayer.test.ts` verifying that round-trip JSON serialize/deserialize of TabsValue with `__kind` tag produces the correct structure
   - Verify that `reconcileSections` in `main.tsx:76` correctly handles stored data both with and without `__kind` (migration path)
   - Validation: `npm run type-check && npm run test -- --run`

   Gotchas: Blade templates that iterate over tab values might encounter `__kind` as an unexpected key. Since tabs are only accessed structurally by the JavaScript side (not iterated in templates), this should not affect PHP rendering. Confirm by checking Blade templates for any tab-related loops.

**Phase 1 Review Trigger**: After all 3 tasks pass, verify the Field type expansion and discriminator change against the full test suite. This is the riskiest phase because it touches foundational types.

---

### Phase 2: Compound Field Refactor

**Goal**: Convert all 9 compound field components from JSON-string storage to real object storage. After this phase, compound fields receive objects via their `value` prop and emit objects via `onChange`, eliminating JSON.parse/stringify at the component level.
**Dependencies**: Phase 1

**Tasks**:

4. **ur-2-1**: Convert LinkField and BlockPaddingField to object storage (1hr)
   - Files: `src/components/fields/LinkField.tsx` (260 lines), `src/components/fields/BlockPaddingField.tsx` (~248 lines)
   - **LinkField** (`LinkField.tsx:59-101`): Remove `parseLinkData` (JSON.parse wrapper), remove `JSON.stringify` calls in `updateField` (line 96), `handlePageSelect` (line 119), `handlePageClear` (line 131). The `value` prop changes from `string` to `CompoundValue`. Local `linkData` state initializes from value directly (`value as LinkData || DEFAULT_LINK`). The `internalChange` ref pattern simplifies — external value changes are detected by reference comparison, not by parsing strings. The `onChange` callback emits the object directly.
   - **BlockPaddingField** (`BlockPaddingField.tsx:24-43`): Remove `parseEntries` (JSON.parse wrapper) and `serializeEntries` (JSON.stringify with `_id` strip). Value is now an array of `BlockPaddingEntry` objects. The `_id` field is still needed for React keys but only lives in local state — strip it before emitting via onChange. Emit the array directly.
   - **TextFieldProps interface** (`src/components/fields/types.ts`): The `value` prop is currently `string`. Since compound fields now receive objects, either widen this to `string | CompoundValue` or create a separate `CompoundFieldProps` interface. Check how FieldRenderer passes value to determine the right approach.
   - Pattern: Follow the current component structure but remove all JSON serialization. Each compound field's `onChange` call changes from `onChange(JSON.stringify(obj))` to `onChange(obj)`.
   - Validation: `npm run type-check && npm run test -- --run src/components/fields/LinkField.test.tsx src/components/fields/BlockPaddingField.test.tsx`

   Gotchas: The `onChange` callback type in `TextFieldProps` is `(value: string) => void`. It needs to widen to `(value: unknown) => void` or similar to accept objects. This change propagates to FieldRenderer which dispatches onChange to field components. Check `src/components/fields/FieldRenderer.tsx` for the onChange wiring — EditorStateProvider's `updateField` already accepts `unknown` as its value parameter (`EditorStateContext.tsx:23`), so the data layer side is already compatible.

5. **ur-2-2**: Convert ImageField, FileField, and GalleryField to object storage (1.5hr)
   - Files: `src/components/fields/ImageField.tsx` (129 lines), `src/components/fields/FileField.tsx`, `src/components/fields/GalleryField.tsx`
   - **ImageField** (`ImageField.tsx:23-71`): Remove `parseImageData` (JSON.parse wrapper). Value prop becomes `CompoundValue`. `handleSelect` (line 51-73) emits object directly instead of `JSON.stringify(next)`. `handleRemove` (line 75-80) emits `null` or `DEFAULT_IMAGE` object instead of empty string.
   - **FileField**: Same pattern as ImageField — remove JSON.parse, emit object from media picker callback.
   - **GalleryField**: Value is an array of image objects. Remove JSON.parse/stringify. Emit array directly from add/remove/reorder callbacks.
   - The `internalChange` ref pattern used in all three can be simplified — since values are objects, external changes are detected by reference identity, not by comparing parsed JSON.
   - Validation: `npm run type-check && npm run test -- --run src/components/fields/ImageField.test.tsx src/components/fields/FileField.test.tsx src/components/fields/GalleryField.test.tsx`

   Gotchas: ImageField/FileField have an "empty" state check (`imageData.id > 0 && imageData.url` at ImageField.tsx:82). After the refactor, the value could be `undefined`, `null`, or an object with default values. Ensure the empty check handles all cases. GalleryField likely uses `JSON.parse` to get an array — after refactor, it receives an array directly but must handle the case where stored data is still a string (migration from old format).

6. **ur-2-3**: Convert AddressField, MapField, LocationField, and RepeaterField to object storage (1.5hr)
   - Files: `src/components/fields/AddressField.tsx` (~318 lines), `src/components/fields/MapField.tsx` (~150 lines), `src/components/fields/LocationField.tsx` (~100 lines), `src/components/fields/RepeaterField.tsx` (337 lines)
   - **AddressField**: Remove `parseAddressData` (JSON.parse at line 21-30). Value becomes `CompoundValue`. The Google Places API callback emits object directly. The `mountedRef` pattern (line 221) is preserved — it guards async operations, unrelated to serialization.
   - **MapField**: Remove `parseMapData` (line 17-26). Value becomes `{ lat, lng, address? }` object. `updatePosition` (line 101-124) emits object directly.
   - **LocationField**: Combines Address + Map. Both sub-components now work with objects, so the bidirectional sync logic (`sourceRef`) simplifies — no JSON round-trips between the two views.
   - **RepeaterField** (`RepeaterField.tsx:21-38`): Remove `parseEntries` and `serializeEntries`. Value becomes an array of entry objects. The `_id` field is still internal-only for React keys. `handleFieldChange` (line 185-197), `addEntry` (line 201-212), `removeEntry` (line 214-226), `handleDragEnd` (line 240-252) — all change from `onChange(serializeEntries(next))` to `onChange(nextArrayWithout_id)`. FieldRenderer calls inside `buildEntryFields` (line 257-275) pass sub-field values directly from the entry object.
   - Validation: `npm run type-check && npm run test -- --run src/components/fields/AddressField.test.tsx src/components/fields/MapField.test.tsx src/components/fields/LocationField.test.tsx src/components/fields/RepeaterField.test.tsx`

   Gotchas: AddressField and LocationField use Google Maps API with `mountedRef` guards — do not change the `mountedRef.current = true` at effect start (StrictMode compatibility, see lessons.md). RepeaterField's sub-field FieldRenderer calls currently pass `entry[fieldConfig.handle] ?? ''` (line 269) — after refactor, sub-field values may be objects themselves if the repeater contains compound fields (nested compounds). This should work because `updateField` already accepts `unknown`.

**Phase 2 Review Trigger**: After all 3 tasks pass, validate that compound field behavior and data persistence are unchanged. Run the full test suite and verify dev harness field showcase renders all compound fields correctly.

---

### Phase 3: PHP Template Updates

**Goal**: Update Blade templates and SectionRenderer to handle compound values as native PHP arrays instead of JSON strings requiring `json_decode`.
**Dependencies**: Phase 2

**Tasks**:

7. **ur-3-1**: Update Blade templates and helpers for compound values (30min)
   - Files: `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php:17-19` (json_decode for repeater), `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php:24` (wce_image), `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php:20` (wce_image), `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php:14` (wce_image), `site/web/app/themes/sage/app/helpers.php:10-18` (wce_image/wce_image_url helpers), `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php:65-81` (imageTag/imageUrl methods)
   - **content-22.blade.php**: The `json_decode` at line 19 becomes unnecessary — `$data['meta_tags']` will already be a PHP array (from the top-level `json_decode` in SectionRenderer). Add defensive `is_array` check to handle both old string format and new array format during migration: `$metaTags = is_array($rawTags) ? $rawTags : (is_string($rawTags) ? (json_decode($rawTags, true) ?: []) : [])`. Once migration is complete, simplify to just `$metaTags = $data['meta_tags'] ?? []`.
   - **wce_image calls**: Currently `wce_image($data['background_image'] ?? '', ...)` passes a string (attachment ID or JSON). After the refactor, image fields store `{ id, url, alt, thumbnail }` objects, so templates must access `$data['background_image']['id'] ?? ''` to get the attachment ID for `wce_image`. Update all three block templates.
   - **SectionRenderer::imageTag/imageUrl**: These methods accept `string|int|null $attachmentId` — no change needed since templates will now pass the `id` sub-value.
   - Validation: `cd site/web/app/plugins/wp-component-editor && vendor/bin/phpunit`

   Gotchas: The `wce_image` helper currently receives the raw string field value. Some stored data may still be in the old JSON-string format (before the user saves with the new code). Add backward-compatibility in `wce_image`: if the argument is an array, extract `['id']`; if it's a string, try `json_decode` then fall back to treating it as a raw attachment ID. This ensures existing published pages render correctly before the editor re-saves them.

8. **ur-3-2**: Update PHP tests for compound value handling (30min)
   - Files: `site/web/app/plugins/wp-component-editor/tests/SectionRendererTest.php` (221 lines), `site/web/app/plugins/wp-component-editor/tests/PostMetaTest.php` (77 lines)
   - Add test case in SectionRendererTest: section values containing a compound object (e.g., image field as `{ id: 123, url: "...", alt: "" }`) are returned correctly from `getSections()` — the nested object survives the top-level `json_decode` and is available as an associative array.
   - Add test case: `wce_image` helper receives an array `['id' => 123, 'url' => '...']` and correctly extracts the attachment ID.
   - Add backward-compatibility test: `wce_image` still works when receiving a plain string attachment ID (old format).
   - Validation: `cd site/web/app/plugins/wp-component-editor && vendor/bin/phpunit`

---

### Phase 4: Patch Infrastructure

**Goal**: Enable Immer patches, switch mutation operations to `produceWithPatches`, and build the history manager with coalescing and ring buffer.
**Dependencies**: Phase 2 (compound field refactor must be complete so patches capture sub-field-level changes)

**Tasks**:

9. **ur-4-1**: Enable Immer patches and switch to produceWithPatches (1hr)
   - Files: `src/main.tsx:1-7` (imports), `src/dev/DevApp.tsx` (dev entry), `src/lib/sectionsDataLayer.ts:1` (Immer import), `src/lib/sectionsDataLayer.ts` (all 5 mutation functions)
   - Add `import { enablePatches } from 'immer'` and call `enablePatches()` at the top of `src/main.tsx` (before `initSectionEditors`) and `src/dev/DevApp.tsx` (before dev app init)
   - In `sectionsDataLayer.ts`: Change `import { produce }` to `import { produce, produceWithPatches, type Patch }` at line 1. For each of the 5 exported functions, add a `WithPatches` variant that uses `produceWithPatches` and returns `[Section[], Patch[], Patch[]]`. Keep the original `produce` versions as well (used by reconciliation which doesn't need patches). Example for `updateField`: create `updateFieldWithPatches(sections, path, value)` that returns `produceWithPatches(sections, draft => { ... same logic ... })`.
   - Export both variants so EditorStateProvider can switch to the `WithPatches` versions while other callers (reconciliation) continue using the original.
   - Validation: `npm run type-check && npm run test -- --run src/lib/sectionsDataLayer.test.ts`

   Gotchas: `produceWithPatches` returns `[nextState, patches, inversePatches]` — make sure to destructure correctly. The `enablePatches()` call is global and must happen before any `produceWithPatches` call. In tests, call `enablePatches()` in a `beforeAll` or setup file. Check if vitest setup already has a global setup file at `src/test/setup.ts` or similar.

10. **ur-4-2**: Build history manager module (1.5hr)
    - Files: New file `src/lib/historyManager.ts`, new test file `src/lib/historyManager.test.ts`
    - Implement `HistoryManager` class or factory with:
      - `entries: HistoryEntry[]` ring buffer (array with max length, oldest discarded at capacity)
      - `pointer: number` (-1 = no history, increments on push, decrements on undo)
      - `push(patches, inversePatches, description, coalescingKey, affectedSectionIndices)`: Adds entry, applies coalescing (merge into previous if same coalescingKey and within 500ms window), discards forward entries if pointer is not at end (branch discard)
      - `undo()`: Returns inversePatches at pointer, decrements pointer
      - `redo()`: Increments pointer, returns forward patches at new pointer
      - `canUndo` / `canRedo`: Derived from pointer position
      - `getEntries()`: Returns entry list for history panel display
      - `getDirtySectionsSince(watermark: number)`: Returns set of section indices affected since the given pointer position — for future live preview consumption
      - `clear()`: Resets all state (used when setSections replaces everything)
    - Configuration via `HistoryConfig`: `maxEntries` (number), `coalesceWindowMs` (number, default 500)
    - Coalescing rules: Merge when same `coalescingKey` AND timestamp delta < `coalesceWindowMs`. Break coalescing on: different key, window expiry, or section-level operations (description starts with "Added"/"Removed"/"Moved"/"Duplicated")
    - Human-readable description generation: Accept a `descriptionGenerator` callback or build descriptions from the coalescingKey and operation type
    - Pattern: Pure module with no React dependencies — testable without rendering. Follow the pattern of `sectionsDataLayer.ts` (pure functions + Immer).
    - Validation: `npm run test -- --run src/lib/historyManager.test.ts`

    Test cases: coalescing same-path within window, coalescing breaks on path change, coalescing breaks on window expiry, ring buffer evicts oldest at capacity, branch discard on push after undo, undo/redo round-trip produces correct patches, canUndo/canRedo at boundaries, clear resets state, getDirtySectionsSince returns correct indices.

11. **ur-4-3**: Create HistoryProvider and wire into EditorStateProvider (30min)
    - Files: New file `src/contexts/HistoryContext.tsx`, `src/contexts/EditorStateContext.tsx:47-134` (mutation callbacks), `src/App.tsx:58-69` (provider hierarchy)
    - Create `HistoryProvider` context providing: `undo()`, `redo()`, `canUndo`, `canRedo`, `entries` (for history panel), `getDirtySectionsSince(watermark)` (for future live preview)
    - HistoryProvider wraps a `HistoryManager` instance in a `useRef`. It subscribes to EditorStateProvider's mutations by receiving a callback registration prop or by wrapping the mutation operations.
    - In `EditorStateContext.tsx`: Switch the 5 mutation callbacks from using `addSectionOp` etc. to using `addSectionWithPatches` etc. After each mutation, call a `onMutation(patches, inversePatches, description, coalescingKey, affectedSections)` callback provided by HistoryProvider.
    - Wire undo/redo: `undo()` calls `applyPatches` on current sections to produce new state, then calls `setSectionsInternal` without recording a new history entry. Same for `redo()`.
    - In `App.tsx`: Insert `HistoryProvider` between `EditorStateProvider` and `ValidationProvider` in the hierarchy.
    - `setSections` (dev harness bulk replace) calls `historyManager.clear()` to reset history.
    - Validation: `npm run type-check && npm run test -- --run`

    Gotchas: When applying undo/redo patches, the resulting state change must NOT be recorded as a new history entry (infinite loop). Use a ref flag like `isUndoRedo.current = true` that the mutation callbacks check before pushing to history. The `applyPatches` import from Immer must be added. Subscriptions (showWhen) should still fire after undo/redo — ensure the subscription dispatch in `updateField` still runs (or that undo/redo triggers a full re-render which it will via setSectionsInternal).

---

### Phase 5: Undo/Redo Operations

**Goal**: Wire undo/redo through context with applyPatches, implement branch discard, and expose the watermark API.
**Dependencies**: Phase 4

**Tasks**:

12. **ur-5-1**: Implement undo/redo via applyPatches with branch discard (1hr)
    - Files: `src/contexts/HistoryContext.tsx` (from Phase 4), `src/lib/historyManager.ts`
    - `undo()`: Get inversePatches from `historyManager.undo()`. Call `applyPatches(currentSections, inversePatches)` to produce new state. Set the `isUndoRedo` flag, call `setSectionsInternal(newState)`, clear the flag.
    - `redo()`: Get forward patches from `historyManager.redo()`. Same applyPatches flow.
    - Branch discard: Already handled in `historyManager.push()` — when pointer is not at end, forward entries are discarded before pushing.
    - Edge case: Undo when `canUndo` is false should be a no-op. Same for redo.
    - Integration test: Push 3 entries, undo twice, verify state matches entry 1. Redo once, verify state matches entry 2. Push new entry, verify redo is no longer available (branch discard).
    - Validation: `npm run type-check && npm run test -- --run src/contexts/HistoryContext.test.tsx src/lib/historyManager.test.ts`

    Gotchas: `applyPatches` does not preserve structural sharing (Immer docs confirm this). Each undo/redo creates fresh objects, triggering React re-renders for the entire tree. This is acceptable because undo/redo is an infrequent user action, not a hot path. If performance is a concern, the existing subscription registry in EditorStateProvider handles targeted re-renders for field-level changes.

13. **ur-5-2**: Add configurable history limits and watermark API (30min)
    - Files: `src/lib/historyManager.ts`, `src/contexts/HistoryContext.tsx`
    - History limit: Read from `import.meta.env.VITE_HISTORY_LIMIT` with fallback to `import.meta.env.DEV ? 20 : 100`. Pass to HistoryManager constructor.
    - Coalesce window: Read from `import.meta.env.VITE_COALESCE_WINDOW_MS` with fallback to 500. Pass to HistoryManager constructor.
    - Watermark API: `getDirtySectionsSince(watermark: number)` scans entries from watermark position to current pointer and collects unique `affectedSectionIndices`. Returns `Set<number>`. The live preview spec will call this to know which sections need re-rendering.
    - Validation: `npm run test -- --run src/lib/historyManager.test.ts`

---

### Phase 6: UI and Keyboard Shortcuts

**Goal**: Add undo/redo buttons to the toolbar, implement Ctrl+Z/Ctrl+Shift+Z keyboard shortcuts, and build a browsable history dropdown panel.
**Dependencies**: Phase 5

**Tasks**:

14. **ur-6-1**: Add undo/redo toolbar buttons (30min)
    - Files: `src/components/EditorToolbar.tsx:1-41`, `src/lib/iconRegistry.ts` (if RotateCcw/RotateCw not registered)
    - Import `useHistory` from HistoryContext. Add two icon buttons before the source view toggle: Undo (RotateCcw icon) and Redo (RotateCw icon).
    - Button styling: `variant="ghost"` `size="icon-sm"` to match the toolbar's existing compact style. Disabled state via `disabled={!canUndo}` / `disabled={!canRedo}` with reduced opacity when disabled.
    - Buttons call `undo()` / `redo()` on click.
    - Group the undo/redo buttons on the left side of the toolbar (`justify-between` instead of current `justify-end`), keeping source view toggle on the right.
    - Validation: `npm run type-check && npm run test -- --run src/components/EditorToolbar.test.tsx`

15. **ur-6-2**: Implement keyboard shortcuts (Ctrl+Z, Ctrl+Shift+Z) (30min)
    - Files: New file `src/hooks/useUndoRedoShortcuts.ts`, `src/components/EditorToolbar.tsx` or `src/App.tsx` (where to mount the hook)
    - Create `useUndoRedoShortcuts(undo, redo)` hook that adds a `keydown` event listener on `document`.
    - Detect platform: `navigator.platform` or `navigator.userAgentData?.platform` — use `metaKey` for Mac, `ctrlKey` for Windows/Linux.
    - Undo: `(metaKey || ctrlKey) && key === 'z' && !shiftKey` → call `undo()`, `preventDefault()`.
    - Redo: `(metaKey || ctrlKey) && key === 'z' && shiftKey` → call `redo()`, `preventDefault()`. Also support `ctrlKey && key === 'y'` for Windows convention.
    - Mount the hook in AppContent (inside `App.tsx:32`) so it has access to the HistoryContext.
    - Prevent default is critical — without it, the browser's native undo (which operates on input fields) would fire alongside our undo.
    - Validation: `npm run type-check && npm run test -- --run src/hooks/useUndoRedoShortcuts.test.ts`

    Gotchas: When an input field is focused and the user presses Ctrl+Z, we want our custom undo, not the browser's native undo. `preventDefault()` handles this. However, if the user is in a contenteditable/textarea field (like TinyMCE wysiwyg), we should let the editor handle its own undo. Check `document.activeElement` — if it's a TinyMCE iframe or has `contenteditable`, skip our handler. The wysiwyg field uses TinyMCE which manages its own undo stack.

16. **ur-6-3**: Build history dropdown panel (1.5hr)
    - Files: New file `src/components/HistoryPanel.tsx`, `src/components/EditorToolbar.tsx` (add trigger button), `src/components/ui/popover.tsx` (existing Popover primitive)
    - Add a History button (Clock/History icon from lucide) in the toolbar next to undo/redo. This triggers a Popover (using the existing `src/components/ui/popover.tsx` pattern).
    - Panel content: Scrollable list of history entries, most recent at top. Each entry shows:
      - Human-readable description (from HistoryEntry.description)
      - Relative timestamp ("2 min ago", "just now")
      - Visual indicator for current pointer position (highlight or marker)
    - Clicking an entry navigates to that point: Calculate the delta between current pointer and target index, apply patches forward or inverse patches backward as needed. This is a multi-step undo/redo — call `undo()` or `redo()` repeatedly, or implement a `goToEntry(index)` method on HistoryManager that returns the aggregate patches.
    - Empty state: "No changes yet" message when history is empty.
    - Max height with scroll: `max-h-64 overflow-y-auto` on the panel content.
    - Pattern: Follow the Popover usage in existing components. Use `PopoverContent` with `align="end"` to anchor to the right side of the toolbar.
    - Validation: `npm run type-check && npm run test -- --run src/components/HistoryPanel.test.tsx`

---

### Phase 7: Integration Testing and Polish

**Goal**: Comprehensive cross-field integration tests, browser testing, and edge case handling.
**Dependencies**: Phase 6

**Tasks**:

17. **ur-7-1**: Cross-field undo/redo integration tests (1hr)
    - Files: New file `src/integration/UndoRedo.integration.test.tsx`
    - Test scenarios:
      - **Text coalescing**: Simulate typing "hello" character by character with <500ms gaps → produces 1 undo step. Undo restores empty string.
      - **Coalescing break on path change**: Type in field A, then type in field B → 2 separate undo steps.
      - **Selection field discrete steps**: Change a select field 3 times → 3 undo steps (no coalescing for non-text fields — each select change has a different value, breaking coalescing by path match).
      - **Compound field sub-field independence**: Change link label, then change link URL → 2 separate undo steps (different sub-paths).
      - **Section operations round-trip**: Add section → undo (section removed) → redo (section restored with same data). Remove section → undo (section restored). Duplicate → undo. Move → undo (positions restored).
      - **Branch discard**: Push A, push B, undo, push C → redo is unavailable, history is [A, C].
      - **Ring buffer limit**: Push more entries than maxEntries → oldest entries discarded, pointer adjusts correctly.
    - Pattern: Use `renderHook` with EditorStateProvider + HistoryProvider to test the full integration without rendering UI components.
    - Validation: `npm run test -- --run src/integration/UndoRedo.integration.test.tsx`

18. **ur-7-2**: Dev harness validation and browser testing (1hr)
    - Browser test via agent-browser in dev harness (`http://localhost:5173/dev.html`):
      - Load sample data via "Load Sample" button
      - Navigate to a text field, type some text
      - Press Ctrl+Z → verify text is undone
      - Press Ctrl+Shift+Z → verify text is redone
      - Verify undo button in toolbar is enabled after editing, disabled at start
      - Open history panel → verify entries are listed
      - Click an older entry in history panel → verify state navigates to that point
      - Exercise compound fields: edit a link field's label, then URL, undo each separately
      - Add a section, undo the add → section disappears
    - Take screenshots at key checkpoints for verification.
    - Validation: Visual verification via agent-browser screenshots

19. **ur-7-3**: Edge case handling and final polish (30min)
    - Files: Various — address edge cases discovered during integration testing
    - Handle `setSections` (dev harness "Load Sample" / "Reset"): Clear history, reset pointer to -1.
    - Handle rapid undo/redo: Ensure state consistency when undo/redo is called faster than React can re-render (use functional setState pattern).
    - Handle undo of section removal: Restored section should have its original UUID (Immer patches capture the exact data, so this happens automatically via applyPatches).
    - Verify no memory leaks: HistoryManager doesn't hold references to React state, only Immer patches (which are plain objects).
    - Validation: `npm run type-check && npm run test -- --run && npm run lint`

## Diagram Impact

The following existing diagrams will be affected by this implementation:

- **`.claude/diagrams/architecture/crud-operations.md`**: The mutation sequence will change — `produce` becomes `produceWithPatches`, and the EditorStateProvider step gains a patch-forwarding side-effect to HistoryManager. The "Three parallel effects after state change" section gains a fourth parallel path (history recording). Tasks ur-4-1 and ur-4-3 affect this diagram.

- **`.claude/diagrams/architecture/overall-architecture.md`**: The provider hierarchy gains HistoryProvider between EditorStateProvider and ValidationProvider. The data layer box needs to show the `produceWithPatches` variant. A new HistoryManager module appears. Task ur-4-3 affects this diagram.

- **`.claude/diagrams/architecture/reconciliation-flow.md`**: The tabs branch gains a `__kind` migration step (inject tag if missing). The primitive field handling note should mention that compound objects pass through as-is. Task ur-1-2 affects this diagram.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - TabsValue: `src/types/index.ts:1209-1211`, Field: `src/types/index.ts:1231`
  - isTabsValue: `src/lib/sectionsDataLayer.ts:22-31`
  - EditorStateProvider mutations: `src/contexts/EditorStateContext.tsx:54-82`
  - LinkField JSON pattern: `src/components/fields/LinkField.tsx:59-101`
  - Toolbar: `src/components/EditorToolbar.tsx:17-41`
  - Provider hierarchy: `src/App.tsx:58-69`
  - Reconciliation: `src/lib/sectionsDataLayer.ts:170-346`
  - Blade template json_decode: `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php:17-19`

- [x] No placeholders or TODOs in implementation steps

- [x] Every task has executable validation command
  - Per-task: specific test file paths
  - Full suite: `npm run type-check && npm run test -- --run`
  - PHP: `cd site/web/app/plugins/wp-component-editor && vendor/bin/phpunit`

- [x] Integration points mapped to specific files
  - `enablePatches()` in `src/main.tsx` before line 20
  - HistoryProvider in `src/App.tsx:62-68` between EditorStateProvider and ValidationProvider
  - Patch capture in `src/contexts/EditorStateContext.tsx:54-82`
  - Toolbar buttons in `src/components/EditorToolbar.tsx:19`
  - Keyboard shortcuts hook mounted in `src/App.tsx:32` (AppContent)

- [x] Gotchas documented with mitigation strategies
  - TabsValue index signature vs `__kind` property conflict (intersection type solution)
  - `Object.entries` iteration on TabsValue must skip `__kind`
  - `internalChange` ref pattern simplification for compound fields
  - Browser native undo conflict with custom Ctrl+Z (preventDefault + contenteditable check)
  - Undo/redo must not record itself as new history entry (isUndoRedo ref flag)
  - `applyPatches` doesn't preserve structural sharing (acceptable for infrequent operation)
  - Old stored data migration: TabsValue without `__kind`, compound fields as JSON strings

- [x] External dependencies have versions specified
  - No new dependencies. Immer v11.1.3 already installed — `enablePatches` and `produceWithPatches` are built-in.

- [x] Edge cases listed with test approaches
  - Ring buffer overflow (test with maxEntries=3, push 5)
  - Branch discard (undo then push, verify forward entries gone)
  - Rapid text input coalescing (simulate <500ms keystrokes)
  - TinyMCE contenteditable undo conflict (skip handler check)
  - setSections bulk replace clears history
  - Undo section removal preserves UUID

## Deviation Budget

**Expected deviations**: 4-6 across 19 tasks (slightly higher than the standard 2-4 per 10 because this touches foundational types and 9 compound field components)

**Reasoning**: The compound field refactor (Phase 2) is mechanically repetitive but touches many files — the risk is in edge cases around existing compound field tests that may rely on string-typed value assertions. The `__kind` tag on TabsValue requires updating every place that constructs or iterates TabsValue objects, which may reveal more touchpoints than the exploration identified. The coalescing logic (Phase 4) involves timing-dependent behavior that may need window adjustment during manual testing.

## Dependencies & Integration Points

**External dependencies**: None new. Immer v11.1.3 provides `enablePatches`, `produceWithPatches`, `applyPatches`, and `Patch` type.

**Integration points**:
- `src/main.tsx:1-7`: `enablePatches()` call before any Immer usage
- `src/lib/sectionsDataLayer.ts:1`: New `produceWithPatches` import and `WithPatches` function variants
- `src/contexts/EditorStateContext.tsx:54-82`: Mutation callbacks switch to `WithPatches` variants, forward patches to HistoryProvider
- `src/App.tsx:62-68`: HistoryProvider inserted in provider hierarchy
- `src/components/EditorToolbar.tsx:19`: Undo/redo/history UI added
- `src/components/fields/*.tsx` (9 files): JSON.parse/stringify removal, value type widening
- `site/web/app/themes/sage/resources/views/blocks/*.blade.php` (4 files): Compound value access pattern changes
- `site/web/app/themes/sage/app/helpers.php:10`: `wce_image` backward-compatible array handling

## Risk Assessment

**High risk areas**:
- **TabsValue `__kind` tag propagation**: Every place that constructs, reads, or iterates TabsValue must be updated. Missing a spot causes runtime errors or false `isTabsValue` checks. Mitigation: TypeScript will flag mismatches if the interface is correctly typed; grep for `TabsValue` across the codebase.
- **Compound field refactor breadth**: 9 components + their tests. A mistake in one ripples through integration tests. Mitigation: Group into 3 tasks by similarity, run targeted tests after each task.
- **Coalescing timing in real usage**: The 500ms window is an assumption. Mitigation: Make it configurable via env var; validate during dev harness testing in Phase 7.

**Unknown complexity**:
- How many places construct TabsValue beyond `createEmptyValues` and `reconcileFields` — the exploration found these two, but there may be test helpers or dev harness utilities that also build TabsValue objects.
- Whether any compound field tests assert on the specific JSON string format of values (e.g., `expect(onChange).toHaveBeenCalledWith('{"label":"..."}')`) — these would all need updating to assert on objects instead.

## Success Criteria

- [ ] All existing tests continue to pass after Field type expansion and compound field refactoring
- [ ] Undo/redo correctly reverses and reapplies every mutation type (updateField, addSection, removeSection, duplicateSection, moveSection)
- [ ] Text input produces coalesced undo steps — typing a word is one step, not one per character
- [ ] Compound field sub-field changes are individually undoable
- [ ] History respects configured limit, discarding oldest entries when full
- [ ] Branch discard works correctly — edit after undo clears redo entries
- [ ] Keyboard shortcuts work on both Mac (Cmd) and Windows/Linux (Ctrl)
- [ ] History panel shows human-readable descriptions and allows click-navigation
- [ ] Blade templates render compound field values without json_decode
- [ ] Dev harness exercises all field types through undo/redo without errors
- [ ] No regression in existing functionality (full test suite green)
- [ ] Dirty-section watermark API is available for future live preview consumption
