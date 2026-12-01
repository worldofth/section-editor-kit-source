# Phase 5 Integration Notes — cef-5-1 Spike

Produced by the cef-5-1 generator. This document answers Q1, Q2, and Q3 with cited code evidence, and provides a recommendation that cef-5-2 must implement.

---

## Q1. How does `children.yaml → sections` resolution work today?

### Resolution pipeline (numbered end-to-end)

1. **YAML on disk** — A field-type YAML such as `tabs.yaml` declares:
   ```yaml
   - handle: fields
     type: children
     sections: "tab"
   ```
   The string `"tab"` is a handle-reference that resolves to the single `SectionConfig` whose `handle === "tab"`.

2. **PHP collector (`AdminPages::loadFieldTypes`)** — `includes/AdminPages.php:370–406`. The method calls `glob()` on `configs/field-types/*.yaml`, parses each file with Symfony YAML, and returns a flat array of parsed arrays. No filtering or transformation is applied; `sections: "tab"` is preserved as-is.

3. **PHP injector (`AdminPages::renderEditorPage`)** — `includes/AdminPages.php:346`. The field-type array is JSON-encoded as `['fieldTypes' => $fieldTypeConfigs, 'sections' => $themeSections]` and emitted to the DOM as:
   ```html
   <script type="application/json" data-field-types>...</script>
   ```
   This means the client receives `sectionLists = { fieldTypes: [...all field-type configs...], sections: [...theme sections...] }`.

4. **React parse (`main.tsx:78–89`)** — Reads the `data-field-types` script tag and assigns the parsed object to `sectionLists: SectionLists`. `SectionLists` is typed as `Record<string, SectionConfig[]>`.

5. **`FieldTypesProvider` context** — `src/contexts/FieldTypesContext.tsx`. The `sectionLists` value is placed in a React context (`FieldTypesContext`). Components access it via `useSectionLists()`.

6. **`ChildrenField` consumer** — `src/components/fields/ChildrenField.tsx:73,120`. Both `SingleChildrenField` and `MultipleChildrenField` call:
   ```ts
   const availableSectionConfigs = resolveSections(fieldConfig.sections, sectionLists)
   ```
   For `tabs.yaml`'s `fields` entry, `fieldConfig.sections = "tab"`.

7. **`resolveSections` function** — `src/lib/sectionLists.ts:21–38`. Resolution precedence:
   - If `sections` is a `SectionConfig[]` array → return as-is.
   - If `sections` is a string matching a named list key (e.g., `"fieldTypes"`) → return `sectionLists["fieldTypes"]` (the full field-type list).
   - If `sections` is a string NOT matching a named key (e.g., `"tab"`) → search across all named lists for a config whose `handle === sections`, return `[config]`.
   - If `sections` is `undefined`/`null` → return `[]`.

### Type signature

`src/lib/sectionLists.ts:21`:
```ts
export function resolveSections(
  sections: SectionConfig[] | string | undefined,
  sectionLists: SectionLists
): SectionConfig[]
```

`sections` accepts a `SectionConfig[]` inline array **or** a string reference. The string may be:
- A named-list key (`"fieldTypes"`, `"sections"`) — returns the entire list.
- A single-handle string (`"tab"`, `"child-section"`) — returns `[matchingConfig]` found by scanning all lists.

### Shape `child-section` must take for `children.yaml` to reference it

The new `children.yaml` user-facing control for `childrenSections` needs to reference the `child-section` field-type config so the nested form renders. The reference mechanism is a string handle: the `sections` value in the new control should be `"child-section"` (matching the `handle` field in `child-section.yaml`).

When `resolveSections("child-section", sectionLists)` is called at render time:
- Step 2 of resolution: `"child-section"` does not match any named list key.
- Step 3: scan all lists for a config with `handle === "child-section"` → found in `sectionLists.fieldTypes[]` → return `[childSectionConfig]`.

So `children.yaml` would gain a control like:
```yaml
- label: Child Sections
  handle: childrenSections
  type: children
  multiple: true
  sections: "child-section"
```
This replaces (or upgrades) the existing `type: hidden` entry. The `child-section` config must be present in `sectionLists.fieldTypes` at render time — which requires it to be in `configs/field-types/` and loaded by `loadFieldTypes`.

### Assumptions `resolveSections` makes

- The referenced section must be present in at least one list in `sectionLists`. If not found, `resolveSections` returns `[]` — `ChildrenField` then renders the "Further nesting is not available at this depth" message (for `multiple: true`) or `null` (for `multiple: false`). There is no error thrown; absence is silent.
- No type validation — the function does not require the referenced handle to be in `fieldTypes` specifically; it scans all lists (including `sections`).

### Reconciliation (same resolution path)

`src/lib/sectionsDataLayer.ts:226–251` applies the same `resolveSections` call for `children` fields during reconciliation (before React mounts). This means `child-section` must be present in `sectionLists` at reconciliation time as well, not just at render time.

---

## Q2. Where should picker exclusion live?

### All picker surfaces enumerated

Applying the `spec-category-assumption-verification` lesson: every picker surface must be identified before a location is chosen.

**Surface 1 — `AddComponentButton` (`src/components/AddComponentButton.tsx`)**: Receives `availableSections: SectionConfig[]` as a prop. When length === 1, auto-adds; when > 1, opens `ComponentSelectorModal`. Does not filter internally — it shows whatever it receives.

**Surface 2 — `InsertionPoint` (`src/components/InsertionPoint.tsx`)**: Receives the same `availableSections: SectionConfig[]` prop. Identical behaviour to `AddComponentButton` — opens `ComponentSelectorModal`. Does not filter internally.

**Surface 3 — `ComponentSelectorModal` (`src/components/ComponentSelectorModal.tsx`)**: Receives `availableSections` and renders every entry (with optional search and category filter by `section.category`). No internal exclusion by handle or flag.

**Surface 4 — `ComponentList` (`src/components/ComponentList.tsx`)**: Passes its own `availableSections` prop down to both `InsertionPoint` and `AddComponentButton`. It does not filter — it passes through whatever it received.

**Surface 5 — `ChildrenField` (`src/components/fields/ChildrenField.tsx`)**: `MultipleChildrenField` resolves `availableSectionConfigs` via `resolveSections(fieldConfig.sections, sectionLists)`, then passes that array to `ComponentList`. This is the nested picker (e.g., inside a Tabs or Repeater card in the config editor). Crucially, the sections passed here come from the *specific `sections:` reference on the field config*, not from the full `sectionLists.fieldTypes`. So if `childrenSections` declares `sections: "child-section"`, the nested picker only shows `child-section` — not the full field-type list — and no separate exclusion is needed at this surface.

**Surface 6 — Root-level `sections` field** (`src/lib/sectionsDataLayer.ts:215–225`, `adminPages.php:308–316`): The root "Fields" control in the config editor has `sections: "fieldTypes"`, which resolves to the full field-type list. This is the primary picker where authors add top-level field-types to a section config. `child-section` must NOT appear here. This is the critical surface that needs the exclusion.

**Data flow summary**: Every surface eventually receives its `availableSections` array from one of two origins:
- `sections: "fieldTypes"` → the full field-type list from `sectionLists.fieldTypes` (primary picker, root level).
- `sections: "child-section"` (or another specific ref) → a single-item list (nested picker, `childrenSections` control).

The primary picker (Surface 6, root level) is the only place where `child-section` must be absent. The nested `childrenSections` picker should show only `child-section` — that's how the author defines inline child sections.

### Candidate locations evaluated

**Candidate A — PHP-side filter in `AdminPages::loadFieldTypes`**

- What change: add a `hiddenFromPicker: true` flag to `child-section.yaml`, read it in `loadFieldTypes`, and either: (a) strip flagged entries from the returned array entirely, or (b) return them in a separate key alongside `fieldTypes`.
- Blast radius: `AdminPages.php` (1 file), `child-section.yaml` (1 file). No React changes.
- Risk: If the config is stripped from `$fieldTypeConfigs` entirely before JSON-encoding, then `sectionLists.fieldTypes` on the client will not contain `child-section`. This breaks `resolveSections("child-section", sectionLists)` — the config will not be found and the nested `childrenSections` picker will render an empty list (silent failure). To avoid this, the PHP would need to split the array: one key for picker-visible configs and another for resolution-only configs. That adds complexity to both PHP and the client parse in `main.tsx`.
- Round-trip fidelity: preserved (the YAML exists on disk; only the JavaScript-visible key changes).
- Verdict: viable but structurally awkward. Requires a new named list key (e.g., `hiddenFieldTypes`) and client-side update to `main.tsx` to pass both keys into `sectionLists`.

**Candidate B — React-side filter in the field-type picker**

- What change: in `ComponentSelectorModal.tsx` or `ComponentList.tsx`, filter `availableSections` to exclude entries where `section.handle === "child-section"` (or where `section.hiddenFromPicker === true`). Alternatively, filter at the point where `resolveSections("fieldTypes", sectionLists)` produces the root-level `availableSections` array.
- Blast radius: 1 React component. `child-section` remains fully present in `sectionLists` (available for handle-ref resolution).
- Risk: the filter must not apply to the nested `childrenSections` picker — but it won't, because that picker receives `sections: "child-section"` (a single-item list), not the full `"fieldTypes"` list. However, filtering at `ComponentSelectorModal` or `ComponentList` applies globally to every instance, including nested pickers. If filtered by handle, a nested picker that legitimately includes `child-section` would also be filtered. Therefore the filter must be applied at the data-origin level: at the point where the root "Fields" control resolves `"fieldTypes"` to its `availableSections`.
- The cleanest point: the root "Fields" control is a `type: sections` field (not `type: children`), rendered by the sections-field path in `src/lib/sectionsDataLayer.ts:215` and ultimately by `TopLevelFields`. The filter could be applied in the PHP `$editorConfigData` construction (use a sub-list instead of `"fieldTypes"`) or in a dedicated `pickerFieldTypes` key that excludes `child-section`.
- Round-trip fidelity: fully preserved — `sectionLists.fieldTypes` still contains `child-section`, so resolution of `sections: "child-section"` continues to work.

**Candidate C — Config-driven allow-list (`configs/field-type-picker.yaml`)**

- What change: add a separate YAML listing picker-visible handles; PHP loads it and passes as a filtered list.
- Blast radius: 2 new files, `AdminPages.php`, possibly `main.tsx`.
- Risk: creates a third source of truth (YAML + picker YAML + sectionLists). Any new field-type requires updating two files. Over-engineered for one exclusion.

**Candidate D — Category-based (`category: internal`)**

- What change: assign `category: internal` to `child-section.yaml` (and `hidden.yaml`); filter by category in the picker modal or at the data origin.
- Blast radius: `ComponentSelectorModal.tsx` or data-origin, plus the YAML files.
- Risk: `category` is already used for visual grouping in the picker (tabs in `CategoryFilter`). A `category: internal` would appear as a filterable category in the UI unless explicitly suppressed. Also, `hidden.yaml` already has `category: Text` — changing it would be a separate side-effect. The `spec-category-assumption-verification` lesson warns directly against this: a category named "internal" would hide tools that authors might legitimately need. Applied here: `hidden.yaml` is genuinely user-selectable (authors add hidden fields to carry fixed values); only `child-section` is non-user-selectable. Category is an editorial grouping, not an exclusion mechanism. Mixing the two semantics invites the same failure mode documented in the lesson.

### Recommendation

**Implement picker exclusion via a `hiddenFromPicker: true` YAML flag, read server-side in `AdminPages::loadFieldTypes` to build a second `pickerFieldTypes` key, while keeping `fieldTypes` as the resolution-complete list.**

Justification: The root constraint is that `child-section` must be absent from the primary picker (`sections: "fieldTypes"` resolution) but present for handle-ref resolution (`sections: "child-section"`). The cleanest structural solution is to maintain two arrays in `sectionLists`:
- `fieldTypes` — every field-type config, including `child-section` (used by `resolveSections` for handle lookups).
- `pickerFieldTypes` — the same list minus configs flagged `hiddenFromPicker: true` (used by the root-level "Fields" control picker).

The PHP change (`AdminPages.php:346`) emits the split: `['fieldTypes' => $all, 'pickerFieldTypes' => $pickerOnly, 'sections' => $themeSections]`. The config editor's "Fields" control changes from `sections: "fieldTypes"` to `sections: "pickerFieldTypes"` — this is the single caller in `AdminPages::renderEditorPage` at lines 307–316 (section) and 312–313 (content-type). No React component requires logic changes; the filter lives entirely in the data, not in component code. `ComponentSelectorModal`, `ComponentList`, `InsertionPoint`, and `AddComponentButton` are untouched.

This approach also cleanly handles `hidden.yaml` — if `hidden` should also be excluded from the picker in future (it currently appears in the picker with `category: Text`), adding `hiddenFromPicker: true` to `hidden.yaml` is a one-line YAML change. The mechanism scales without touching component code.

### Specific call sites cef-5-2 must update

| Location | Change |
|---|---|
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:346` | Split the JSON from `['fieldTypes' => $all]` to `['fieldTypes' => $all, 'pickerFieldTypes' => $pickerOnly]`. Build `$pickerOnly` by filtering `$fieldTypeConfigs` to exclude entries where `$config['hiddenFromPicker'] ?? false === true`. |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:308–313` (section editor `Fields` control) | Change `'sections' => 'fieldTypes'` to `'sections' => 'pickerFieldTypes'`. |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:312` (content-type editor `Fields` control) | Same change: `'sections' => 'pickerFieldTypes'`. |
| `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml` | Add `hiddenFromPicker: true` at the top level. |

No React source files need modification. The filter lives entirely in PHP-produced data.

### `hidden.yaml` and the picker — out-of-scope observation

Currently `hidden.yaml` (category: Text) appears in the primary picker. Authors can add it to any section. This is arguably correct: it is a legitimate user-selectable field-type for storing fixed values. The spike does not recommend excluding it. If a future decision is made to exclude it, the `hiddenFromPicker` mechanism extends to it with a single YAML-line addition.

---

## Q3. Back-compatibility

### Existing `childrenSections` hidden entry — upgrade or remove?

Current `children.yaml` has:
```yaml
- label: Children Sections Data
  handle: childrenSections
  type: hidden
```
This entry was added by cef-4-1 to preserve the `childrenSections` value through reconciliation (the `reconciliation-awareness` lesson). The `type: hidden` means `HiddenField` renders null — no UI.

Phase 5 intends to replace this with a user-facing `type: children` control using `sections: "child-section"`. The handle remains `childrenSections`. This is an in-place upgrade:
- The storage key does not change (`childrenSections` in both saved YAML and editor state).
- The hidden entry must be **removed** and **replaced** by the user-facing control. Keeping both would create two form fields with the same handle, causing reconciliation and save-path conflicts.
- The transformer's `case 'children':` save-path (`ConfigTransformer.php:620–649`) already handles `childrenSections` correctly — it reads `$values['childrenSections']` and writes it as `$field['sections']`. No transformer change is needed for Phase 5.

### What the transformer does with non-empty `childrenSections` in saved data

Load path (`unflattenTypeOptionsToEditor`, `ConfigTransformer.php:900–921`): when a saved YAML has `sections: [...]` under a `children`-type field, the transformer reads `$field['sections']` and maps each entry to either `{_id, sectionHandle}` (bare string) or `{_id, ...inlineObject}` (full object). This is written to `$values['childrenSections']`.

Save path (`ConfigTransformer.php:620–649`): reads `$values['childrenSections']`, maps back to strings or inline objects, writes `$field['sections']`.

**Round-trip for pre-Phase-5 configs post-Phase-5**: If a saved config has `children` fields with a `sections` list of handle strings (e.g., `sections: [hero]`), the load path maps them to `childrenSections: [{_id, sectionHandle: 'hero'}]`. The new user-facing control (`type: children, sections: "child-section"`) displays these as section cards in the nested picker. The round-trip is preserved: the save path writes them back as `sections: ['hero']`. No data loss.

**Inline section objects**: if the saved config has inline section objects (shape b), they are loaded as full inline objects and displayed as nested section cards. The save path preserves them as-is. Round-trip is preserved.

The only change in Phase 5 is the UI presentation: `childrenSections` transitions from invisible (hidden field) to user-facing (nested children picker). The data contract is unchanged.

### Schema / lint-config checks that could flag `child-section.yaml`

The `child-section.yaml` YAML will be validated by `lint-config` against the field-type schema. Key checks to anticipate:
- `handle` must be present and non-empty — satisfied.
- `label` must be present — satisfied.
- `category` must be present — `child-section.yaml` must include a `category` field. The most appropriate category is `Layout` (matching `children.yaml`, `tabs.yaml`, `tab.yaml`, `repeater.yaml`).
- `fields` must be an array — satisfied (the inline nested section fields array).
- `hiddenFromPicker: true` is a new top-level key — the lint-config schema may flag it as an unknown key depending on whether the schema is strict or permissive. cef-5-2 must verify lint-config passes with the new key or extend the schema to recognise it.

**Out-of-scope observation**: The lint-config schema for field-type YAMLs should be inspected before cef-5-2 proceeds to determine whether `hiddenFromPicker` needs to be added to the schema definition. This spike does not fix it; recording it here for cef-5-2 awareness.

### Storage key collision risk: `childrenSections` vs `child-section`

These are different things:
- `childrenSections` — the form-state key for the children field's section array. Lives as a field handle in `children.yaml`.
- `child-section` — the handle of the new field-type config. Lives as a YAML `handle` in `child-section.yaml`.

No collision. They operate in different namespaces (field state key vs. section-config handle).

---

## Summary for cef-5-2

**Q1 answer**: `sections: "child-section"` resolves via the handle-fallback path in `resolveSections` — it finds the config whose `handle === "child-section"` by scanning all lists. `child-section.yaml` must be present in `configs/field-types/` and loaded into `sectionLists.fieldTypes` (which is automatic given the flat-glob in `loadFieldTypes`).

**Q2 recommendation**: React-side filter via a `pickerFieldTypes` named list in `sectionLists`. PHP splits the field-type list at output time using a `hiddenFromPicker: true` YAML flag. Root "Fields" controls switch from `sections: "fieldTypes"` to `sections: "pickerFieldTypes"`. No React component code changes needed.

**Q3 answer**: The existing hidden `childrenSections` entry must be replaced (not kept alongside) by the new user-facing `children` control. The transformer already handles the load/save round-trip correctly. No transformer changes needed. The only risk is the lint-config schema for `hiddenFromPicker`.
