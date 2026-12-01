# Evaluator Result: ce-3-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: failed
  overall: failed
```

---

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Sections list page loads"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-01-sections-list.png"

  - description: "Edit page loads with section meta-config"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-02-edit-page-loaded.png"

  - description: "Top-level fields render with existing data (Label, Handle, Template Path, Category, Icon, Image, Description, Fields repeater)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-03-top-level-fields.png"

  - description: "New Fields repeater entry shows base fields (Label, Handle, Type dropdown, Description, Triggers Preview Refresh, showWhen pair, adornment fields, Validation sub-repeater)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-04-repeater-entry-base.png"

  - description: "Type=text: no type-specific options appear (correct)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-05-type-text.png"

  - description: "Type=select: Multiple (switch), Display (dropdown), Searchable (switch), Options (repeater) appear"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-06-type-select.png"
    expected: "selectMultiple, selectDisplay, selectSearchable, selectOptions fields visible after choosing type=select"
    observed: "No type-specific fields rendered. Only base fields visible regardless of Type selection."

  - description: "Type=number: Min, Max, Step fields appear"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-07-type-number.png"
    expected: "numberMin, numberMax, numberStep fields visible after choosing type=number"
    observed: "No type-specific fields rendered."

  - description: "Type=map: Default Center Lat/Lng, Default Zoom, Reverse Geocode, Height fields appear"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-08-type-map.png"
    expected: "mapDefaultCenterLat, mapDefaultCenterLng, mapDefaultZoom, mapReverseGeocode, mapHeight fields visible after choosing type=map"
    observed: "No type-specific fields rendered."

  - description: "Type=radio: Options repeater visible"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-09-type-radio.png"
    expected: "radioOptions repeater visible after choosing type=radio"
    observed: "No type-specific fields rendered."

  - description: "Radio Options repeater: Add entry shows Label and Value fields"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-10-radio-option-entry.png"
    expected: "Could add an entry to the radioOptions repeater"
    observed: "radioOptions repeater is not visible, cannot add entry."

  - description: "Existing config data loads into editor (label, handle, category, icon have values)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-3-1/handoffs/screenshots/checkpoint-11-existing-config-loaded.png"
```

---

## Root Cause Analysis

All `showWhen`-gated type-specific fields inside the `fields` repeater fail to render for **every** type selection. The root cause is a fundamental incompatibility between `showWhen` and repeaters in the `EditorStateContext.getFieldValue` implementation.

**In `src/contexts/EditorStateContext.tsx` (lines 248–262):**

```typescript
const getFieldValue = useCallback((path: Path): unknown => {
  let current: unknown = valuesRef.current
  for (const segment of path) {
    if (current == null) return undefined
    if (typeof segment === 'number') {
      // Numeric index: accessing an element in a Section[] array, then step into .values
      const arr = current as unknown[]
      const section = arr[segment] as Record<string, unknown> | undefined
      current = section?.values  // <-- hardcodes Section array semantics
    } else {
      current = (current as Record<string, unknown>)[segment]
    }
  }
  return current
}, [])
```

When `useFieldVisibility` watches path `["fields", 3, "type"]` for a field inside repeater entry 3:
1. `"fields"` → resolves to the fields array ✓
2. `3` (numeric) → treats as Section array index, does `section?.values` → but repeater entries are plain objects `{label, handle, type, ...}` with no `.values` property → `current = undefined`
3. `"type"` → `undefined["type"]` → returns `undefined`

`undefined !== "select"` so `isVisible` initializes to `false` for all type-specific fields. Since `updateField` is never called for repeater sub-paths (the repeater calls `onChange(wholeArray)`, not per-entry `updateField`), the subscription at `"fields.3.type"` never fires either. Type-specific fields remain permanently invisible.

**This is a pre-existing infrastructure limitation that needs to be fixed in `EditorStateContext.getFieldValue`** — it needs to distinguish between Section array numeric indices (which require `.values`) and repeater entry array indices (which do not).

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "showWhen inside repeaters is broken — getFieldValue hardcodes Section array semantics for all numeric path segments"
    why: >
      The entire type-conditional field cascade — 69 of 81 inner fields — relies on showWhen with field: "type".
      None of these fields render because getFieldValue(["fields", N, "type"]) walks through section?.values
      at the numeric segment, returning undefined instead of the repeater entry's type value. This makes
      the meta-config non-functional as a section editor: no type-specific options are ever visible.
    suggestion: >
      In EditorStateContext.getFieldValue, the numeric-segment handler must distinguish Section arrays
      (where step into .values is correct) from plain-object arrays (repeater entries, where direct index
      access is correct). One approach: check if arr[segment] has a .values property before applying
      the indirection. If section.values is undefined, fall through to direct property access:

        if (typeof segment === 'number') {
          const arr = current as unknown[]
          const element = arr[segment] as Record<string, unknown> | undefined
          // Section arrays store data in .values; repeater arrays store data directly
          current = (element?.values !== undefined) ? element.values : element
        }

      Additionally, the subscribe mechanism in updateField only fires for the exact path passed to
      updateField. Repeater changes call onChange(wholeArray) which triggers updateField(["fields"], newArray)
      — not updateField(["fields", N, "type"], value). So even after fixing getFieldValue for initial
      render, subscription updates won't fire when the user changes the Type select inside a repeater entry.
      The RepeaterField.handleFieldChange needs to also notify subscriptions at the sub-entry path level,
      or useFieldVisibility needs to walk up the path tree to find the nearest ancestor subscription.
    files:
      - "src/contexts/EditorStateContext.tsx"
      - "src/components/fields/RepeaterField.tsx"
      - "src/hooks/useFieldVisibility.ts"

  - issue: "The showWhen subscription is never triggered for repeater entry field changes"
    why: >
      Even if getFieldValue is fixed for initial render, the subscription mechanism won't work for dynamic
      changes. When the user picks a new Type in a repeater entry, RepeaterField calls
      onChange(toExternalEntries(next)) which propagates up to updateField(["fields"], newEntriesArray).
      The subscription registered by useFieldVisibility at "fields.N.type" never receives a notification.
      So changing Type in a repeater entry will not toggle visibility of type-specific fields even after
      the initial render fix.
    suggestion: >
      In RepeaterField.handleFieldChange, after the main onChange call, fire the EditorStateContext
      subscriptions for the changed sub-path. This requires passing updateField (or a notify callback)
      from EditorStateContext into RepeaterField, or having RepeaterField call updateField directly
      for each changed key at the repeater sub-path level so the subscription system can route
      notifications to the correct watchers. Alternatively, extend useFieldVisibility to watch
      at the parent (repeater) level and extract the relevant sub-field value.
    files:
      - "src/components/fields/RepeaterField.tsx"
      - "src/contexts/EditorStateContext.tsx"
      - "src/hooks/useFieldVisibility.ts"
```

---

## Verdict

```yaml
verdict: iterate
iteration: 1
next_step: generator
```

---

## Notes for Generator

The meta-config YAML authorship is semantically correct — the showWhen conditions, handle naming convention, type coverage, and PHP glue are all properly implemented. The failure is in the runtime infrastructure (`EditorStateContext.getFieldValue` + subscription dispatch for repeater sub-paths).

The generator needs to fix two issues in the infrastructure layer:

1. **`getFieldValue` in `src/contexts/EditorStateContext.tsx`**: Distinguish between Section arrays (step into `.values`) and repeater entry arrays (direct element access). Check `element?.values !== undefined` to decide which path to take.

2. **Subscription notification in `src/components/fields/RepeaterField.tsx`**: When `handleFieldChange` fires, the change at `[...path, entryIndex, fieldHandle]` needs to reach any `subscribe` watchers at that path. Currently only the outer `updateField(path, newArray)` fires, which notifies watchers of the repeater's own path, not sub-entry paths.

The YAML file (`configs/meta/section.yaml`) and PHP changes (`AdminPages.php`) do not need modification — they are correct.
