# Implementation Plan: Layout & Fields Infrastructure

**Spec**: `.claude/specs/layout-and-fields/spec.md`
**Created**: 2026-02-13
**Total Complexity**: ~28 hours estimated across 5 phases

## Approach

This feature adds three architectural capabilities to the component editor: tabbed field layout, conditional field visibility, and a repeater field type. All three build on the existing data layer patterns established in sectionsDataLayer.ts and follow the discriminated union approach for field config types.

The implementation proceeds data-layer-first: expand the type system and update every function that walks the section tree (reconciliation, path navigation, validation, config lookup) before building any UI. This ensures the foundation is solid and testable before visual components are introduced. Phases 2-4 are independent of each other (all depend only on Phase 1), which means they can be built in any order.

We're using the existing patterns because the codebase has a well-established architecture for adding field types (documented in MEMORY.md and visible in the FIELD_COMPONENTS registry at `src/components/fields/FieldRenderer.tsx:34-53`). The tabs field and repeater field follow the same pattern as ChildrenField — they're "structural" field types that need special handling in FieldRenderer before the registry lookup, because they manage their own sub-field iteration rather than delegating through the standard TextFieldProps interface. The showWhen system is orthogonal: it wraps field rendering with a visibility check regardless of field type.

### Alternatives Considered

For conditional fields, the spec prescribes a subscription registry (push-based) where EditorStateContext fires callbacks after updateField. An alternative would be a pull-based approach where ComponentBody reads the watched field's value on every render. The push-based approach was chosen because it avoids re-rendering all sibling fields when one changes — only the fields subscribed to the changed field re-evaluate their visibility. However, the current updateField in EditorStateContext already causes a full re-render of everything below the provider (since sections is top-level state), so the subscription approach's benefit is primarily about avoiding unnecessary useFieldVisibility hook evaluations, not preventing re-renders. The subscription pattern still wins because it makes the dependency explicit and testable.

For the repeater field, an alternative would be to store entries as nested Section[] (like ChildrenField) rather than JSON-stringified strings. This was rejected because repeater entries are flat key-value objects (not full sections with handles, IDs, and lostValues), and the JSON string approach matches the existing pattern where all leaf field values are strings. This keeps the Field type union simpler — TabsValue is the only new non-string, non-Section[] variant.

## Implementation Phases

### Phase 1: Type System & Data Layer

**Goal**: Expand the Field type union, add tabs/tab/repeater to SectionConfigField, and update all data layer functions that walk the section tree to handle the new tab structure. showWhen is added to BaseFieldConfig here but only takes effect in later phases.

**Complexity**: 8hr

**Dependencies**: None

**Tasks**:

1. **phase-1-1**: Expand the type system with TabsValue, showWhen, and new field config variants.

   Add `TabsValue` type (`Record<string, Record<string, Field>>`), expand the Field union to `string | Section[] | TabsValue`, add `showWhen?: { field: string; value: string }` to BaseFieldConfig at `src/types/index.ts:177-194`, add three new SectionConfigField variants (tabs, tab, repeater) to the discriminated union at `src/types/index.ts:207-226`, add `TabsFieldOptions`, `RepeaterFieldOptions`, and `TabFieldConfig` interfaces, and add `'tabs' | 'tab' | 'repeater'` to the FieldType union at `src/types/index.ts:39-43`. Export a `TabsValue` type alias for use in other files.

   Files: `src/types/index.ts`
   Pattern: Follow existing discriminated union pattern at lines 207-226
   Validation: `npm run type-check`

2. **phase-1-2**: Update `createEmptyValues` to handle tabs field configs.

   When the function at `src/lib/sectionsDataLayer.ts:263-288` encounters a field with `type: 'tabs'`, it should create a TabsValue by iterating over the tabs field's `fields` array (which contains tab configs), and for each tab, recursively calling createEmptyValues on the tab's fields to produce `Record<string, Field>`. The result is `Record<string, Record<string, Field>>` keyed by tab handle. Repeater fields get an empty string `''` as their default (the JSON string representation; `'[]'` is also acceptable).

   Files: `src/lib/sectionsDataLayer.ts` (function at line 263)
   Pattern: Follow the existing children field branch at lines 267-281
   Validation: `npm run test -- src/lib/sectionsDataLayer.test.ts`

3. **phase-1-3**: Update `reconcileFields` to handle tab values.

   The function at `src/lib/sectionsDataLayer.ts:143-258` currently has two branches: children fields (lines 159-183) and primitive fields (lines 184-188). Add a third branch for tabs fields that walks each tab handle in the config, reconciles fields within each tab against the stored TabsValue, and tracks lost tab values. The tab reconciliation should mirror the children field approach but operate on Record entries rather than Section arrays. Each tab's fields are reconciled using the existing `reconcileFields` logic recursively.

   Files: `src/lib/sectionsDataLayer.ts` (function at line 143)
   Pattern: Follow children field reconciliation pattern at lines 159-183
   Validation: `npm run test -- src/lib/sectionsDataLayer.test.ts`

4. **phase-1-4**: Update `navigateToPath` and `updateField` to traverse TabsValue structures.

   `navigateToPath` at `src/lib/sectionsDataLayer.ts:441-524` currently handles two patterns: numeric index into Section[] and string handle into a values Record. When encountering a string key that resolves to a TabsValue (a non-array object whose values are also Records), the function needs to navigate into the tab's fields Record rather than throwing. For updateField at line 703-729, the `any`-typed navigation already works for nested objects, but verify with tests that paths like `[0, 'tabs', 'content', 'heading']` correctly update a value inside a tab. Also update `flattenSectionToLostValues` at line 68-103 to handle TabsValue entries (non-array objects where values are Records of primitives).

   Files: `src/lib/sectionsDataLayer.ts`
   Pattern: Follow existing navigation logic at lines 453-521
   Validation: `npm run test -- src/lib/sectionsDataLayer.test.ts`
   Gotcha: The key challenge is distinguishing between a TabsValue `Record<string, Record<string, Field>>` and a Section object `{ values: ..., handle: ... }` at runtime. Use a type guard that checks for the absence of `handle` and `id` properties.

5. **phase-1-5**: Update `findSectionConfigByPath` (both in sectionsDataLayer and ValidationContext) to navigate through tab configs.

   The sectionsDataLayer version at line 339-426 navigates config by path to find section configs for add operations. The ValidationContext version at `src/contexts/ValidationContext.tsx:255-302` navigates to find a field's validation rules. Both need a new branch: when the current field config is `type: 'tabs'`, the next path segment is a tab handle, and the function should look up the matching tab config (from the tabs field's `fields` array), then continue navigating within that tab's fields. This is analogous to how they currently handle `type: 'children'` with `fieldConfig.sections`.

   Files: `src/lib/sectionsDataLayer.ts`, `src/contexts/ValidationContext.tsx`
   Pattern: Follow children field navigation at `ValidationContext.tsx:289-296`
   Validation: `npm run test -- src/lib/sectionsDataLayer.test.ts && npm run test -- src/contexts/ValidationContext.test.tsx`

6. **phase-1-6**: Update `validateSectionsRecursive` to walk into tab values and respect showWhen.

   The function at `src/contexts/ValidationContext.tsx:151-186` iterates over section fields and recurses into children. Add two behaviors: (a) when encountering a tabs field, iterate over each tab in the TabsValue, and for each tab, validate its fields against the tab config's field definitions; (b) before validating any field, check if it has a `showWhen` property, and if so, check whether the watched sibling field's current value matches — if not, skip validation entirely for that field. The sibling field value is available from `section.values[fieldConfig.showWhen.field]`.

   Files: `src/contexts/ValidationContext.tsx` (function at line 151)
   Pattern: Follow children recursion at lines 174-181
   Validation: `npm run test -- src/contexts/ValidationContext.test.tsx`

7. **phase-1-7**: Write comprehensive unit tests for all Phase 1 data layer changes.

   Add test cases to `src/lib/sectionsDataLayer.test.ts` (1346 lines) covering: createEmptyValues with tabs config (produces correct TabsValue structure), reconcileFields with tabs (preserves tab data, tracks lost tab values, handles new tabs in config), updateField through tab paths, navigateToPath through tab structures, and findSectionConfigByPath through tabs. Add test cases to `src/contexts/ValidationContext.test.tsx` covering: validateSectionsRecursive walking into tabs, validation skipping fields where showWhen condition is not met. Include edge cases: empty TabsValue, tabs with no fields, reconciliation when a tab is removed from config.

   Files: `src/lib/sectionsDataLayer.test.ts`, `src/contexts/ValidationContext.test.tsx`
   Pattern: Follow existing test structure in sectionsDataLayer.test.ts (uses TestSection type, nested config fixtures)
   Validation: `npm run test -- src/lib/sectionsDataLayer.test.ts && npm run test -- src/contexts/ValidationContext.test.tsx && npm run type-check`

**Gotchas**:
- The Field type expanding to include TabsValue means every `Array.isArray(value)` check still correctly excludes TabsValue (objects are not arrays), but `typeof value === 'object'` checks need to be more specific. Existing code at `sectionsDataLayer.ts:80` checks `typeof value === 'object' && 'values' in value` for legacy Section detection — TabsValue objects don't have a `values` property at the top level, so this check remains safe.
- The `updateField` function at `sectionsDataLayer.ts:703-729` uses `any` typing and generic object navigation. It should already handle tabs paths without modification, but needs test coverage to verify.

### Phase 2: Tabs UI

**Goal**: Install shadcn Tabs component, build TabsField, integrate with FieldRenderer and ComponentBody, and verify tabs render correctly inside accordion cards in the dev harness.

**Complexity**: 6hr

**Dependencies**: Phase 1

**Tasks**:

1. **phase-2-1**: Install shadcn Tabs component.

   Run `npx shadcn@latest add tabs` to install the Tabs UI component. Verify the generated file is at `src/components/ui/tabs.tsx`. If the generated import uses `from "@/lib"`, change it to `from "@/lib/utils"` per project convention (see lessons.md barrel imports lesson). The project already has the unified `radix-ui` package (v1.4.3 in package.json line 29), so no additional Radix dependency is needed.

   Files: `src/components/ui/tabs.tsx` (generated)
   Validation: `npm run type-check && npm run build`
   Gotcha: shadcn v4 CLI sometimes generates barrel imports from `@/lib` — must fix to direct `@/lib/utils` import.

2. **phase-2-2**: Build TabsField component.

   Create `src/components/fields/TabsField.tsx` as a structural field component (similar to ChildrenField at `src/components/fields/ChildrenField.tsx`). It receives the full FieldRendererProps (not TextFieldProps) because it manages sub-field iteration. The component reads the TabsValue from the section values via the path, renders shadcn Tabs with a TabsList/TabsTrigger for each tab config, and renders the active tab's fields using the same pattern as ComponentBody (map over tab's field configs, compute paths, render FieldRenderer for each). The path for a field inside a tab is `[...basePath, tabsFieldHandle, tabHandle, fieldHandle]`. The component supports the `showTitle` option (defaults to true) from TabsFieldOptions — when false, the field label is hidden. Track the active tab in local state (defaulting to the first tab handle).

   Files: `src/components/fields/TabsField.tsx` (new), `src/components/fields/types.ts` (add TabsFieldProps if needed)
   Pattern: Follow ChildrenField structure at `src/components/fields/ChildrenField.tsx:25-50` for label/description rendering, and ComponentBody at `src/components/ComponentBody.tsx:26-51` for field iteration
   Validation: `npm run type-check`

3. **phase-2-3**: Integrate TabsField into FieldRenderer.

   Add TabsField as a special case in FieldRenderer at `src/components/fields/FieldRenderer.tsx:84-127`, before the registry lookup (similar to the ChildrenField special case at lines 92-105). When `config.type === 'tabs'`, render TabsField with the full props. The `tab` type should never reach FieldRenderer directly (tabs are consumed by TabsField internally), but add a guard that returns null or an error for `type === 'tab'` to prevent confusion.

   Files: `src/components/fields/FieldRenderer.tsx`
   Pattern: Follow ChildrenField special case at lines 92-105
   Validation: `npm run type-check`

4. **phase-2-4**: Add tabs showcase config and update dev harness.

   Add a tabs field example to the showcase YAML at `src/dev/configs/showcase.yaml` (append after the existing icon fields ending at line 360). The example should demonstrate a tabs field with two tabs (e.g., "Content" with text/textarea fields and "Settings" with color/switch fields), matching the spec's YAML example. Also add a second section config YAML file specifically for testing tabs within nested children, to verify that tabs work at any nesting depth.

   Files: `src/dev/configs/showcase.yaml`
   Pattern: Follow existing field entries in showcase.yaml
   Validation: `npm run dev:harness` — visually verify tabs render inside accordion cards

5. **phase-2-5**: Write tests for TabsField component and full integration.

   Test that TabsField renders tab triggers for each tab config, switches active tab on click, renders correct fields per tab, and correctly computes paths for updateField calls. Test FieldRenderer integration: passing a tabs config renders TabsField. Test the full data flow: changing a field within a tab calls updateField with the correct path (e.g., `[0, 'tabs', 'content', 'heading']`).

   Files: `src/components/fields/TabsField.test.tsx` (new), `src/components/fields/FieldRenderer.test.tsx`
   Pattern: Follow existing field test patterns (e.g., `src/components/fields/SelectField.test.tsx`)
   Validation: `npm run test -- src/components/fields/TabsField.test.tsx && npm run test -- src/components/fields/FieldRenderer.test.tsx && npm run type-check`

**Gotchas**:
- Assumption A2: Radix Tabs nesting inside Radix Accordion. Both are Radix primitives. Focus management could conflict — verify with browser testing that arrow key navigation within tabs doesn't accidentally trigger accordion expand/collapse.
- The TabsField needs access to the section's values to read tab data, but it receives the TabsValue as `value` prop. It also needs `updateField` from EditorStateContext and `getErrorsForPath` from ValidationContext to render sub-fields, which it can get from hooks (same as ChildrenField).

### Phase 3: Conditional Fields (showWhen)

**Goal**: Build the subscription registry in EditorStateContext, implement the useFieldVisibility hook, integrate showWhen into FieldRenderer, and update validation to skip hidden fields.

**Complexity**: 6hr

**Dependencies**: Phase 1 (showWhen on BaseFieldConfig and validation skip are already in place from phase-1-6)

**Tasks**:

1. **phase-3-1**: Build the subscription registry and integrate into EditorStateContext.

   Add a subscription registry to EditorStateContext at `src/contexts/EditorStateContext.tsx`. The registry is a `useRef<Map<string, Set<(value: unknown) => void>>>` — a ref rather than state, to avoid re-renders when subscriptions change. Expose two new methods on the context value: `subscribe(path: Path, callback: (value: unknown) => void): () => void` (returns unsubscribe function) and `getFieldValue(path: Path): unknown` (reads current value by navigating sections). After the existing `updateFieldOp` call in updateField (line 69), add logic that serializes the path as a string key, checks the registry, and fires any registered callbacks with the new value. The path serialization should use `path.join('.')` to match the existing pathKey convention in ValidationContext (line 32-34).

   Files: `src/contexts/EditorStateContext.tsx`
   Pattern: Follow the existing updateField wrapper at lines 68-70
   Validation: `npm run type-check`
   Gotcha: The subscription callbacks fire after setState, but React batches state updates. The callback fires synchronously after `setSectionsInternal`, which means the new state isn't yet committed to the DOM. This is fine because the callback just triggers a local re-render in the subscribing component via its own setState.

2. **phase-3-2**: Build useFieldVisibility hook.

   Create `src/hooks/useFieldVisibility.ts`. The hook accepts `showWhen: { field: string; value: string } | undefined` and `sectionPath: Path` (the path to the section containing this field, without the field handle). When showWhen is undefined, return `true` (always visible). Otherwise, compute watchPath as `[...sectionPath, showWhen.field]`, subscribe to it on mount using the context's subscribe method, read the initial value using getFieldValue, and maintain a local `isVisible` state that's `true` when the watched field's value equals `showWhen.value`. Return the boolean. Clean up subscription on unmount.

   Files: `src/hooks/useFieldVisibility.ts` (new)
   Pattern: Standard React hook with useEffect for subscription lifecycle
   Validation: `npm run type-check`

3. **phase-3-3**: Integrate showWhen visibility check into FieldRenderer and ComponentBody.

   In ComponentBody at `src/components/ComponentBody.tsx:26-51`, the field rendering loop needs to wrap each FieldRenderer in a visibility check. Two approaches: (a) add the check inside FieldRenderer itself, or (b) add it in ComponentBody before rendering FieldRenderer. Approach (a) is cleaner because FieldRenderer already handles special cases. In FieldRenderer at `src/components/fields/FieldRenderer.tsx:84-127`, before the children special case and registry lookup, check `config.showWhen`. If present, call useFieldVisibility. If not visible, return null. The sectionPath is derived from the field's `path` by dropping the last element (the field handle).

   However, hooks cannot be called conditionally. Since useFieldVisibility is called for every field but only active when showWhen is defined (returns true otherwise), this works — the hook is always called, it just returns true when showWhen is undefined.

   Files: `src/components/fields/FieldRenderer.tsx`, possibly `src/components/ComponentBody.tsx`
   Pattern: Add visibility check at top of FieldRenderer function body, before any special cases
   Validation: `npm run type-check`
   Gotcha: React hooks rules — useFieldVisibility must be called unconditionally at the top of the component, before any early returns.

4. **phase-3-4**: Add showWhen showcase config examples.

   Add conditional field examples to the showcase YAML at `src/dev/configs/showcase.yaml`. Create a "Link Type" select field with options "URL" and "Page", a URL field with `showWhen: { field: linkType, value: url }`, and a Page select with `showWhen: { field: linkType, value: page }`. This directly matches the spec example. Place these in a logical position within the showcase (after the tabs fields added in Phase 2).

   Files: `src/dev/configs/showcase.yaml`
   Validation: `npm run dev:harness` — verify toggling the select shows/hides conditional fields

5. **phase-3-5**: Write tests for subscription registry, useFieldVisibility, and showWhen integration.

   Test the subscription registry: subscribing to a path fires the callback when updateField is called for that path, unsubscribing prevents future callbacks, multiple subscribers on the same path all fire. Test useFieldVisibility: returns true when showWhen is undefined, returns true when condition matches, returns false when condition doesn't match, updates when the watched field changes. Test FieldRenderer integration: a field with showWhen that's not met does not render, a field with showWhen that is met renders normally. Test validation integration: hidden fields produce no validation errors (from phase-1-6).

   Files: `src/contexts/EditorStateContext.test.tsx` (new or existing), `src/hooks/useFieldVisibility.test.ts` (new), `src/components/fields/FieldRenderer.test.tsx`
   Validation: `npm run test -- src/contexts && npm run test -- src/hooks && npm run test -- src/components/fields/FieldRenderer.test.tsx && npm run type-check`

**Gotchas**:
- Memory leak risk: if a component subscribes but doesn't clean up on unmount, the registry grows indefinitely. The useFieldVisibility hook's useEffect cleanup must call the unsubscribe function.
- The subscription fires after setState but before React commits. The subscriber's own setState call will be batched with the next render cycle, which is the desired behavior.
- showWhen only supports same-section scope (the watched field is a sibling). Cross-tab and cross-section conditions are out of scope for v1 (spec assumption A4).

### Phase 4: Repeater Field

**Goal**: Build the RepeaterField component with JSON string storage, entry add/remove/reorder, sub-field rendering, and proper integration with the field system.

**Complexity**: 6hr

**Dependencies**: Phase 1

**Tasks**:

1. **phase-4-1**: Build RepeaterField component with JSON parse/serialize and basic entry rendering.

   Create `src/components/fields/RepeaterField.tsx`. The component receives TextFieldProps (string value, string onChange) since the repeater stores its entries as a JSON string. On mount, parse the string value with `JSON.parse` (defaulting to `[]` for empty/invalid strings). Maintain parsed entries in local state as `Record<string, string>[]`. Render each entry as a bordered row containing the schema fields (from `config.fields` when narrowed to the repeater type). Each sub-field renders using the same field component imports used by FieldRenderer (or simpler: render individual field components directly since repeater sub-fields are always string-value types). On any sub-field change, update the local entries array and call `onChange(JSON.stringify(entries))`. Support the `maxEntries` option (hide add button when reached), `minEntries` option (disable remove when at minimum), and an "Add" button that appends a new entry with empty string values.

   Files: `src/components/fields/RepeaterField.tsx` (new)
   Pattern: Follow the JSON parse/serialize pattern used by existing compound fields (e.g., date-range field stores "start|end" string, but repeater uses JSON). For field rendering within entries, follow the pattern in ComponentBody for mapping config to components.
   Validation: `npm run type-check`

2. **phase-4-2**: Add drag-to-reorder for repeater entries using dnd-kit.

   Integrate dnd-kit into RepeaterField for entry reordering. Follow the existing pattern in `src/components/ComponentList.tsx` which uses `DndContext`, `SortableContext`, and `useSortable`. Each repeater entry needs a stable ID (use array index or generate IDs on parse). On drag end, update the entries array order and serialize to JSON string. Add a drag handle (GripVertical icon) to each entry row, following the pattern in ComponentCard at `src/components/ComponentCard.tsx:4` which imports GripVertical from lucide-react.

   Files: `src/components/fields/RepeaterField.tsx`
   Pattern: Follow DndContext/SortableContext usage in `src/components/ComponentList.tsx`, drag handle pattern in `src/components/ComponentCard.tsx`
   Validation: `npm run type-check`

3. **phase-4-3**: Add remove button and collapsible option for repeater entries.

   Add a remove button (Trash2 icon) to each entry row that removes the entry from the array (respecting minEntries). Add the `collapsible` option support: when true, each entry renders as a mini-accordion that can be collapsed/expanded, showing only a summary line when collapsed (e.g., entry index or first field value). When false (default), entries are always expanded.

   Files: `src/components/fields/RepeaterField.tsx`
   Pattern: Follow the delete confirmation pattern in ComponentCard at `src/components/ComponentCard.tsx:56` for the remove button
   Validation: `npm run type-check`

4. **phase-4-4**: Integrate RepeaterField into FieldRenderer and add to FIELD_COMPONENTS registry.

   The repeater field uses TextFieldProps (string value/onChange) like other standard fields, so it can be registered in the FIELD_COMPONENTS map at `src/components/fields/FieldRenderer.tsx:34-53` rather than being a special case. Add `repeater: RepeaterField` to the registry. Import RepeaterField at the top of the file.

   Files: `src/components/fields/FieldRenderer.tsx`
   Pattern: Follow the existing registry entry pattern (one import + one map entry, per MEMORY.md)
   Validation: `npm run type-check`

5. **phase-4-5**: Add repeater showcase config and write tests.

   Add a repeater field example to the showcase YAML, matching the spec's "Social Links" example with platform select and URL fields, maxEntries: 5. Write tests for RepeaterField: JSON parse/serialize round-trip, adding entries, removing entries (respecting minEntries), maxEntries enforcement hiding the add button, drag reorder updating the array order, collapsible mode toggle. Test FieldRenderer integration: passing a repeater config renders RepeaterField.

   Files: `src/dev/configs/showcase.yaml`, `src/components/fields/RepeaterField.test.tsx` (new), `src/components/fields/FieldRenderer.test.tsx`
   Pattern: Follow existing field test patterns
   Validation: `npm run test -- src/components/fields/RepeaterField.test.tsx && npm run test -- src/components/fields/FieldRenderer.test.tsx && npm run type-check`

**Gotchas**:
- JSON.parse can throw on invalid input. Use a try/catch with fallback to `[]`.
- Repeater sub-fields are string-value types only (no nested children, tabs, or repeaters). This is enforced by convention, not by TypeScript. Document this constraint.
- The dnd-kit sortable needs stable IDs. Array indices shift on reorder, so generate UUIDs for each entry on parse and maintain them in local state (don't serialize them to JSON).

### Phase 5: Final Testing & Validation

**Goal**: Full test suite, type-check, lint, build, and comprehensive browser audit of all three features in the dev harness.

**Complexity**: 2hr

**Dependencies**: Phases 2, 3, 4

**Tasks**:

1. **phase-5-1**: Run full validation suite and fix any issues.

   Execute all four validation commands: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build`. Fix any failures. Verify all 597+ existing tests still pass (the 2 pre-existing IconField failures at baseline are acceptable). Verify no new lint warnings or type errors.

   Files: Any files that need fixing
   Validation: `npm run type-check && npm run lint && npm run test -- --run && npm run build`

2. **phase-5-2**: Browser audit of all three features in dev harness.

   Use `npm run dev:harness`, load the sample data, and take screenshots verifying: tabs render correctly inside accordion cards with tab switching, conditional fields show/hide based on select value, repeater field supports add/remove/reorder of entries. Verify keyboard navigation works for tabs (arrow keys between tabs). Check that the three features work together (e.g., conditional fields inside tabs, tabs inside nested children).

   Files: Screenshots only (no code changes expected)
   Validation: Browser screenshots via agent-browser

3. **phase-5-3**: Cross-feature integration verification.

   Write integration tests or manual verification for cross-feature scenarios: a showWhen field inside a tab (conditional visibility scoped to tab siblings), validation of required fields inside tabs (errors shown correctly per tab), repeater field inside a tab (JSON string stored in the correct tab path). These scenarios verify the three features compose correctly.

   Files: Test files as needed
   Validation: `npm run test -- --run`

## Diagram Impact

The following existing diagrams will need updates as the implementation adds new field types and data flow patterns:

- **`.claude/diagrams/architecture/reconciliation-flow.md`** (status: implemented): Needs a new branch showing how TabsValue fields are reconciled (tab-by-tab field matching). Affected by Phase 1 tasks (phase-1-3 reconcileFields changes).

- **`.claude/diagrams/architecture/validation-flow.md`** (status: implemented): Needs updates showing the showWhen skip logic and tabs recursion in validateSectionsRecursive. Affected by Phase 1 (phase-1-6) and Phase 3.

- **`.claude/diagrams/architecture/recursive-nesting.md`** (status: outdated): Already outdated from field-refinements. Should be updated to include the TabsField recursion path (TabsField -> FieldRenderer -> any field type) and the RepeaterField internal field rendering. Affected by Phases 2 and 4.

- **`.claude/diagrams/architecture/overall-architecture.md`** (status: implemented): May need a minor update to show the subscription registry in EditorStateContext. Affected by Phase 3 (phase-3-1).

- **`.claude/diagrams/architecture/crud-operations.md`** (status: implemented): The updateField sequence gains a new step (fire subscription callbacks). Affected by Phase 3 (phase-3-1).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

Verify this plan could be executed by an agent unfamiliar with this codebase:

- [x] All patterns have file:line references from actual codebase (not invented)
  - Field type union at `src/types/index.ts:207-226`, BaseFieldConfig at lines 177-194
  - FIELD_COMPONENTS registry at `src/components/fields/FieldRenderer.tsx:34-53`
  - ChildrenField special case at `src/components/fields/FieldRenderer.tsx:92-105`
  - createEmptyValues at `src/lib/sectionsDataLayer.ts:263-288`
  - reconcileFields at `src/lib/sectionsDataLayer.ts:143-258`
  - navigateToPath at `src/lib/sectionsDataLayer.ts:441-524`
  - updateField at `src/lib/sectionsDataLayer.ts:703-729`
  - validateSectionsRecursive at `src/contexts/ValidationContext.tsx:151-186`
  - findFieldConfigByPath at `src/contexts/ValidationContext.tsx:255-302`
  - EditorStateContext updateField wrapper at `src/contexts/EditorStateContext.tsx:68-70`
  - ComponentBody field iteration at `src/components/ComponentBody.tsx:26-51`

- [x] No placeholders or TODOs in implementation steps

- [x] Every task has executable validation command (not generic)
  - Tasks specify exact test file paths: `npm run test -- src/lib/sectionsDataLayer.test.ts`
  - Build validation: `npm run type-check && npm run build`
  - Browser: `npm run dev:harness`

- [x] Integration points mapped to specific files
  - FieldRenderer dispatch: `src/components/fields/FieldRenderer.tsx:84-127`
  - EditorStateContext subscription: `src/contexts/EditorStateContext.tsx:68-70`
  - Validation recursion: `src/contexts/ValidationContext.tsx:151-186`
  - Showcase config: `src/dev/configs/showcase.yaml`

- [x] Gotchas documented with mitigation strategies
  - TabsValue vs Section object discrimination
  - React hooks unconditional call rule for useFieldVisibility
  - Memory leak in subscription cleanup
  - JSON.parse error handling in repeater
  - shadcn barrel import convention

- [x] External dependencies have versions specified
  - shadcn Tabs component (uses existing radix-ui@1.4.3, no new packages)
  - dnd-kit already installed (@dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0)

- [x] Edge cases listed with test approaches
  - Empty TabsValue, tabs with no fields
  - showWhen with non-existent sibling field
  - Repeater with invalid JSON string
  - Conditional fields inside tabs (cross-feature)

## Codebase Patterns Identified

- **Field type dispatch**: Registry map at FieldRenderer.tsx:34-53 for standard fields, special-case blocks before the lookup for structural fields (ChildrenField). New structural fields (TabsField) follow the special-case pattern. New standard fields (RepeaterField) follow the registry pattern.

- **Data layer pure functions**: All state mutations in sectionsDataLayer.ts use Immer's `produce()` for immutable updates. The context wraps these in `setSectionsInternal(current => op(current, ...))` for stale-closure safety.

- **Path convention**: Alternating `[sectionIndex, fieldHandle, ...]`. Tabs add a new segment pattern: `[sectionIndex, tabsHandle, tabHandle, fieldHandle]` where both tabsHandle and tabHandle are strings.

- **Reconciliation pattern**: Config-driven rebuild (iterate config fields, look up stored values, track orphaned values as lostValues). Recursive for children fields, will be recursive for tabs fields.

- **Test fixtures**: Use `TestSection` type alias (`any`) to avoid requiring IDs in test inputs. Nested config objects defined as reusable constants.

## Deviation Budget

**Expected deviations**: 3-5 across the ~20 tasks (slightly above the 2-4 per 10 norm)

**Reasoning**: The tabs data layer changes touch multiple interconnected functions that have subtle type discrimination logic. The subscription registry is a new architectural pattern not previously used in this codebase. The repeater's dnd-kit integration may surface edge cases with the existing dnd-kit configuration. These unknowns may require approach adjustments during implementation.

## Dependencies & Integration Points

**External dependencies**:
- shadcn Tabs component: Already have radix-ui@1.4.3, just need to run the shadcn CLI to generate the UI wrapper
- dnd-kit: Already installed (@dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0), used in ComponentList/ComponentCard

**Integration points**:
- `src/types/index.ts:207-226`: SectionConfigField union (add 3 variants)
- `src/types/index.ts:309`: Field type union (add TabsValue)
- `src/lib/sectionsDataLayer.ts:143-288`: reconcileFields + createEmptyValues (tabs branch)
- `src/lib/sectionsDataLayer.ts:441-524`: navigateToPath (tabs navigation)
- `src/contexts/EditorStateContext.tsx:68-70`: updateField (subscription dispatch)
- `src/contexts/ValidationContext.tsx:151-186`: validateSectionsRecursive (tabs + showWhen)
- `src/contexts/ValidationContext.tsx:255-302`: findFieldConfigByPath (tabs navigation)
- `src/components/fields/FieldRenderer.tsx:84-127`: dispatch (tabs special case + repeater registry + showWhen check)
- `src/dev/configs/showcase.yaml`: showcase examples for all three features

## Risk Assessment

**High risk areas**:
- Reconciliation changes (Phase 1): The reconcileFields function is complex and handles edge cases around lost values. Adding tabs reconciliation must not break existing children field reconciliation. Mitigation: extensive test coverage for both tabs and children scenarios after the change.
- Subscription lifecycle (Phase 3): Memory leaks from orphaned subscriptions. Mitigation: useEffect cleanup, tests that verify unsubscribe on unmount.

**Unknown complexity**:
- Radix Tabs inside Radix Accordion (Assumption A2): Focus management interaction between the two Radix primitives. Will validate with browser testing in Phase 2.
- Repeater dnd-kit integration: The existing dnd-kit setup uses independent DndContext per nesting level. Repeater entries need their own DndContext to prevent drag operations from escaping. Will reference the ComponentList pattern.

## Success Criteria

- [ ] All 597+ existing tests continue to pass (pre-existing IconField failures acceptable)
- [ ] Field type union includes TabsValue: `string | Section[] | TabsValue`
- [ ] Tabs render as horizontal tab navigation within accordion cards
- [ ] Tab keyboard navigation (arrow keys) works correctly
- [ ] Each tab's fields read from and write to scoped paths
- [ ] Path system navigates through tab structures for updates, validation, and config lookup
- [ ] showWhen conditionally hides fields based on sibling field value
- [ ] Hidden fields produce no validation errors
- [ ] Toggling showWhen condition back restores previous values
- [ ] Repeater field stores JSON-stringified array
- [ ] Repeater supports add/remove/reorder of entries
- [ ] Each repeater entry renders its schema fields
- [ ] Browser screenshots verify tabs, conditional visibility, and repeater in dev harness
- [ ] `npm run type-check`, `npm run lint`, and `npm run build` all pass
