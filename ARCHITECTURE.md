# Architecture

This document describes the internal architecture of Section Editor Kit, covering the provider system, recursive component pattern, path-based state navigation, data layer, and WordPress integration.

## Provider Hierarchy

The editor uses three nested React context providers that form a strict hierarchy. Every consumer component sits inside all three, and each provider depends on the one above it.

```
ConfigProvider          (outermost - read-only config)
  EditorStateProvider   (mutable sections state, CRUD operations)
    ValidationProvider  (innermost - error tracking, validation rules)
      AppContent        (toolbar, component list, source view, hidden input)
```

**ConfigProvider** (`src/contexts/ConfigContext.tsx`) holds the `PageTypeConfig` loaded from a `<script type="application/json">` tag (WordPress). The config is read-only after initialization. It exposes `getSectionConfig(handle)` for looking up a section definition anywhere in the config tree, and `getFieldConfig(path)` for resolving a field's metadata given its runtime path. Both helpers search recursively through nested `children` field definitions.

**EditorStateProvider** (`src/contexts/EditorStateContext.tsx`) manages the mutable `sections: Section[]` state using `useState`. It wraps each operation from `sectionsDataLayer` in a `useCallback` so consumers get stable function references. The available operations are `addSection`, `removeSection`, `duplicateSection`, `moveSection`, `updateField`, and `setSections`. Each operation passes the current state through Immer's `produce` and replaces the state with the result.

**ValidationProvider** (`src/contexts/ValidationContext.tsx`) runs validation rules defined in the config against the current sections state. Validation is debounced (100ms default) and re-runs whenever `sections` changes. It exposes `getErrorsForPath(path)` for inline error display, `validateSingleField(path, value)` for on-blur validation of individual fields, and `validateAll()` for full tree validation. Errors are stored as `ValidationError[]` where each error carries the field path, error message, and rule type.

## Recursive Component Pattern

The editor achieves unlimited nesting depth through a circular component dependency that naturally terminates when a section has no children fields.

```
ComponentList
  ComponentCard
    ComponentBody
      FieldRenderer
        ChildrenField        (for type: 'children')
          ComponentList      (recursion point)
```

Each level of this recursion is self-contained. `ComponentList` creates its own `DndContext` and `SortableContext` from dnd-kit, which means drag operations at one nesting level cannot escape to another. A tab being dragged within a tabs container cannot accidentally land at the root level.

The recursion terminates naturally when a section's fields contain no `children` type entries. At that point `FieldRenderer` renders only `TextField` or `EmailField` components, which have no further nesting.

### ChildrenField Modes

The `ChildrenField` component (`src/components/fields/ChildrenField.tsx`) operates in two modes based on the `multiple` property in the field config.

When `multiple` is false, `SingleChildrenField` renders exactly one `ComponentCard` without drag handles or action buttons. If the value is missing, it auto-creates an empty section from the first available config. The visual result is an inline nested section that the user cannot add or remove.

When `multiple` is true, `MultipleChildrenField` renders a full `ComponentList` with its own DnD context, add button, insertion points, and expand/collapse controls. The UI is identical to the root-level editor, just scoped to that field.

### useChildrenFieldValue Hook

The `useChildrenFieldValue` hook (`src/hooks/useChildrenFieldValue.ts`) bridges the gap between the path-based state and the component tree. Given a path like `[0, 'tabs']`, it navigates the sections state tree and returns the `Section[]` at that location. `ChildrenField` uses this hook to read its current value directly from state rather than receiving it as a prop, which simplifies the recursive rendering.

## Path-Based State Navigation

All state operations use a `Path` type (`(string | number)[]`) to address locations within the nested sections tree. Numbers are array indices and strings are field handles. The path encodes the full route from the root sections array to any field at any nesting depth.

```
Path                           Meaning
----                           -------
[]                             root sections array
[0]                            first section at root
[0, 'heading']                 'heading' field in first root section
[0, 'tabs']                    'tabs' children field in first root section
[0, 'tabs', 1]                 second child section within 'tabs'
[0, 'tabs', 1, 'title']       'title' field in that child section
[0, 'tabs', 1, 'buttons', 0]  first item in 'buttons' (deeper nesting)
```

Path construction happens at each component level. `ComponentBody` appends the field handle to its `basePath`. `ComponentList` treats its `path` as the parent and appends the section index. This means each component only needs to know its own base path and the local key (index or handle) to compute its children's paths.

The `navigateToPath` function in `sectionsDataLayer` resolves a path against the sections array, alternating between array index access and `values[handle]` property access. Every CRUD operation (`addSection`, `removeSection`, `duplicateSection`, `moveSection`) uses this function to locate the target array before performing the mutation.

## Data Layer

The core data operations live in `src/lib/sectionsDataLayer.ts`. Every function takes the current `Section[]` state as its first argument and returns a new array via Immer's `produce`. This guarantees immutable updates without deep cloning.

### Section Creation

`addSection` locates the target array via path, finds the appropriate `SectionConfig` by navigating the config tree (using `findSectionConfigByPath`), creates an empty section with `createEmptySection` or `createEmptyNestedSection`, and inserts it at the specified position. Root sections get a `templatePath` from their config; nested sections do not.

### Reconciliation

`reconcileSections` runs once at initialization, before React mounts. It takes the stored `Section[]` data and the current `SectionConfig[]` and produces a reconciled result.

For each stored section that matches a config handle, `reconcileSection` rebuilds the `values` object from the config's field list. Fields present in both the config and the stored data keep their values. Fields in the config but not in the data get default values (empty string for primitives, empty array for children). Fields in the data but not in the config are moved to `lostValues` so they can be recovered if the config changes again.

Children fields are reconciled recursively. Each child section is matched to its config by handle and reconciled independently. Lost sections (those whose handle no longer exists in any config) are preserved with their entire value tree flattened into `lostValues`.

The reconciliation also handles template path updates: if a config's `templatePath` changed for a given handle, the reconciled section gets the new path.

### Field Updates

`updateField` navigates the path alternating between numeric index access and `values[handle]` access. At the final path segment it sets the new value. Because Immer wraps the entire operation, only the affected branch of the state tree is copied.

## Component Architecture

### ComponentCard

`ComponentCard` (`src/components/ComponentCard.tsx`) represents a single section as a Radix Accordion item. It integrates with dnd-kit via `useSortable` for drag-and-drop. The drag handle receives the sortable activator ref and listeners so that only dragging from the grip icon initiates reordering. Action buttons (duplicate, remove) are rendered as siblings to the accordion trigger, not nested inside it, to avoid Radix accessibility warnings. The remove button uses a two-step inline confirmation pattern (click trash, then confirm or cancel).

### ComponentList

`ComponentList` (`src/components/ComponentList.tsx`) renders the accordion container, DnD context, insertion points between cards, expand/collapse controls, and the add component button. It auto-expands newly added sections by tracking section IDs in a ref and detecting new ones via `useEffect`.

`TopLevelFields` iterates `config.fields` and renders each through `FieldRenderer`. A `type: 'sections'` field dispatches to `SectionsField`, which wraps `ComponentList`.

### FieldRenderer

`FieldRenderer` (`src/components/fields/FieldRenderer.tsx`) dispatches to the correct field component based on `config.type`. It uses TypeScript's exhaustive switch with a `never` check to ensure every field type is handled. Unknown types render an error message.

### HiddenInput

`HiddenInput` (`src/components/HiddenInput.tsx`) is a renderless component that syncs the sections state to an external `<input type="hidden">` element on every state change. The input element is owned by the page HTML, not created by React. In dev mode, it logs a structural diff showing which sections were added, removed, reordered, or had field values change, along with the current validation error count and lost values summary.

## WordPress Integration

The production entry point (`src/main.tsx`) scans the DOM for `.sek-editor` containers. Each container must include three elements: a `<script type="application/json" data-config>` tag with the `PageTypeConfig`, a `<input type="hidden">` for the sections data, and a `.sek-editor__root` div where React mounts.

```html
<div class="sek-editor" data-post-type="page" data-field-id="sections">
  <script type="application/json" data-config>{"sections": [...]}</script>
  <input name="sections" type="hidden" value="[]">
  <div class="sek-editor__root"></div>
</div>
```

On load, `initSectionEditors` parses the config and initial sections, runs `reconcileSections` before mounting React, and renders an `App` instance into each root element. The reconciliation happens pre-mount to avoid an extra render cycle. Every state change writes the serialized JSON back to the hidden input, which WordPress autosave detects automatically.

## Type System

The type definitions in `src/types/index.ts` separate config-time types from runtime types.

Config types (`SectionConfig`, `SectionConfigField`, `PageTypeConfig`) describe the structure defined in YAML. A `SectionConfigField` with `type: 'children'` carries `sections?: SectionConfig[]` defining available nested section types and `multiple?: boolean` controlling single vs. array mode.

Runtime types (`Section`, `Field`) describe the data stored as JSON. A `Section` has `values: Record<string, Field>` where `Field` is `string | Section[]`. Children field values are always `Section[]` regardless of the `multiple` setting; the UI enforces the single-item constraint, not the data model.

`ValidationError` carries a `fieldPath: Path` matching the path convention used by all state operations, making it straightforward to query errors for any field at any depth.

`Path` is `(string | number)[]`, used consistently across state operations, validation, config lookup, and component rendering.

## Data Flow Diagram

```
                    YAML files (dev)
                         |
                    loadConfigs()
                         |                    <script data-config> (WordPress)
                         v                             |
                    PageTypeConfig  <-------------------+
                         |
                    ConfigProvider  (read-only)
                         |
                         v
   initial JSON --> reconcileSections() --> Section[]
                                              |
                                     EditorStateProvider
                                              |
                          +-------------------+-------------------+
                          |                   |                   |
                    ValidationProvider    ComponentList      HiddenInput
                          |                   |                   |
                    ValidationError[]    ComponentCard      <input hidden>
                                              |                   |
                                        ComponentBody      WordPress autosave
                                              |
                                        FieldRenderer
                                         /    |    \
                                   Text  Email  ChildrenField
                                                     |
                                               ComponentList  (recurse)
```

User interactions flow through `EditorStateProvider` operations, which produce new state via Immer. React re-renders the affected subtree. `ValidationProvider` recalculates errors (debounced). `HiddenInput` serializes the new state to the hidden input. The cycle completes without any explicit pub/sub or event bus; React's context propagation handles everything.
