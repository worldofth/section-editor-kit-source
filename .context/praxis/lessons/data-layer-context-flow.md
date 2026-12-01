# Data Layer Context Flow

**What we learned**: The data layer reads config shape at load, mutation, and reconciliation — every entry point must thread real context values through, and config-shape changes can cause silent data loss at save time that only browser testing catches. Three surfaces share this invariant:

1. **Reconciliation at load**: `reconcileValues` runs before React mounts and uses config shape to decide what to preserve vs discard. Changing config shapes (field.sections, field.type, new field-type YAML structure) can silently move valid data to `lostValues`. Unit tests pass because they mock configs bypassing reconciliation; only end-to-end PHP→JSON→React→PHP browser testing catches the issue.

2. **Provider mutation wiring**: Mutation entry points (`addSection`, `removeSection`, `duplicateSection`, `moveSection` in `EditorStateProvider`) must thread every context value downstream data-layer functions need — typically by calling `useSectionLists()` / `useConfig()` in the provider and passing values into `*WithPatches` calls. TypeScript permits default `{}` parameters, so missing wiring fails silently in tests and crashes the React root in real data flows.

3. **Compound field transparency**: Compound fields store real objects (`CompoundValue = Record<string, unknown>`) and are transparent to the data layer — no special-casing needed in `updateField`, `reconcileSections`, `useFieldVisibility`, `ValidationContext`. The compound component handles sub-field rendering internally. This transparency is an application of the same principle: the data layer operates on shape, not on type-specific branches.

**The underlying invariant**: *Context must flow through the data layer, at every entry point, in the real shape React emits.* Load-time reconciliation, mutation-time wiring, and compound storage are three expressions of the same rule.

**Decision tree: recovery surfaces vs in-flow mutations.**

Not every mutation needs to flow through `produceWithPatches` + the history pipeline. The invariant applies to mutations the user might naturally undo. A small class of mutations — *recovery surfaces* — sit outside the editing flow and are deliberately exempted. The discipline is to recognise which class a new mutation belongs to before wiring it.

A mutation is a **recovery-surface** (plain `setX` replacer, no patches, no `onMutationRef` notification) when:

- The surface exists because data was already lost or orphaned (reconciliation moved values to `lostValues`; a deprecated field is being archived; a one-time migration writes a tombstone). The user is acting on garbage, not on their own edits.
- The natural recovery from an accidental click is page-reload, not Ctrl-Z. The user discovering the surface typically wants to clear it; if they delete the wrong entry, reloading the page re-reads the post and resurfaces the entry.
- The surface is intentionally non-prominent in the editor UI (collapsed-by-default accordion, "Inactive Fields" muted-text panel, archive drawer) — the user reaches it on purpose, not by accident during normal editing.

A mutation is **in-flow** (requires `*WithPatches` recipe + `setValuesInternal` + `onMutationRef.current?.(patches, inversePatches, description, affectedPath, [buildAffectedPath(path)])`) when:

- The surface is part of normal editing — adding a field value, deleting a section, reordering. Ctrl-Z is the primary recovery and must restore the prior state.
- The mutation might be batched with other mutations in the same history step. Patch capture is required so the inverse-patches restore the entire step atomically.
- The mutation is reachable through a primary control (a delete button on a visible field, a drag handle reorder) where mis-clicks are routine.

**Worked applications** (in chronological order):

- **ifm-1-3** introduced `setLostValues` as a plain `useState` replacer for the *top-level* `lostValues` surface. This is a recovery surface — the panel is collapsed by default in `TopLevelFields.tsx`, the values were already orphaned by reconciliation, and the natural recovery from an accidental delete is page reload. The plain-replace shape was deliberate and is correct.
- **ifm-2-1** introduced `removeSectionLostValue` (context method) + `removeSectionLostValueWithPatches` (data-layer recipe) for the *per-section* `lostValues` surface. This is in-flow — the panel is rendered inside `ComponentBody`, which the user opens to edit section fields. A mis-click on the orphan-delete button could happen during normal editing, so Ctrl-Z must restore the orphan alongside any other mutation in the same history step. The patch-flowing shape is required.

The two surfaces look symmetric on the screen but belong to different classes. Recognising the distinction at task-creation time is the discipline — getting it wrong means either (a) shipping a recovery surface that pollutes history with orphan-delete entries, or (b) shipping an in-flow surface whose undo silently misses the orphan delete.

When in doubt, default to in-flow. A history step that records a no-op recovery action is mildly annoying; an in-flow action that does not record is a silent correctness gap.

**Origin stories** (merged from three lessons):

- *Reconciliation*: Phase 6.5 tasks `cev2-6.5-4` and `cev2-6.5-7` both failed multiple iterations because config shape changes caused `reconcileValues` to move valid data to `lostValues`. Unit tests passed because they mock configs with real section arrays, bypassing reconciliation entirely. Specific failure points: `cev2-6.5-4` (3 failures, superseded), `cev2-6.5-7` (2 extra iterations), plus silent-drop surprises in Phase 5 and 6.

- *Mutation wiring*: `cef-5-2` iteration 2 passed all 1540 vitest tests and all mechanical validations but crashed the React root on the first attempt to add a child section. `EditorStateContext.addSection` called `addSectionWithPatches(current, path, config.fields, sectionHandle, afterIndex)` without the 6th argument `sectionLists`, so the default `{}` was used. `findSectionConfigByPath` then invoked `resolveSections('child-section', {})`, which returned `[]`, causing "Section config not found for handle: child-section". Iteration 3 imported `useSectionLists()` into the provider and threaded the value through.

- *Compound storage*: Compound-fields spec (2026-02-24), 23 tasks across 8 phases. Six compound field types (combobox, block-padding, link, address, map, location) all use the same pattern. The 17 cross-field integration tests in `CompoundFields.integration.test.tsx` confirmed compound fields work inside tabs, with showWhen, and through reconciliation without data-layer changes.

**When it applies**:
- Modifying `field.sections`, `field.type`, or the shape of config fields
- Changing how field-type YAMLs define their structure
- Any task where PHP emits config data that React consumes and transforms back
- Any provider component exposing mutation callbacks that call data-layer functions
- Any pure data-layer function that accepts a context value with a default (e.g., `sectionLists: SectionLists = {}`) — the default is a trap
- Tasks that introduce a new `children` or `sections` field with a handle-string `sections:` reference
- Designing new compound/complex field types that store structured data
- Writing integration tests for fields with structured values

**Counter-examples**:
- Pure UI changes that don't affect data shape (styling, layout)
- PHP-only changes that don't affect the React config pipeline
- Mutation callbacks whose downstream function doesn't need the context (e.g., `removeSectionRecipe` only needs array indices)
- Compound fields that need sub-field-level validation (the object approach would need augmentation)

**How to verify**:
- For every `*WithPatches` call in a provider, confirm every parameter with a default receives the real value
- For every pure data-layer function that takes a context map (`sectionLists`, `validationContext`, etc.), grep every call site and confirm none accepts the default by omission
- When adding a new children/sections field with a handle-string `sections:` ref, add an integration test that exercises the full provider hierarchy (`FieldTypesProvider` around `EditorStateProvider`) — see `src/contexts/EditorStateContext.test.tsx` for the pattern
- Config-shape changes must be browser-tested end-to-end through PHP→JSON→React→PHP; unit tests alone will not catch reconciliation drops

**Validation**: Multi-source. Reconciliation invariant: observed across phases 5, 6, 6.5 of config-editor-v2 before codification. Mutation wiring: `cef-5-2` iteration 2→3. Compound storage: compound-fields spec (6 field types, 17 integration tests). Phase 7 of config-editor-fixes repeatedly applied the reconciliation branch (cef-7-3, cef-7-5, cef-7-6, cef-7-8); Phase 8 applied it across cef-8-2, cef-8-3, cef-8-5. Recovery-surface-vs-in-flow decision tree: codified in inactive-fields-and-migrations Phase 2 review (ifm-2-review). Two precedents: ifm-1-3 (`setLostValues` plain replacer for top-level recovery surface) and ifm-2-1 (`removeSectionLostValue` + `removeSectionLostValueWithPatches` for per-section in-flow mutation). Core-weight (5) pattern with three independent surfaces converging on one invariant.
