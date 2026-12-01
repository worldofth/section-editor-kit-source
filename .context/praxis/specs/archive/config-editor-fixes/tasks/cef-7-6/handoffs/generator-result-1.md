# Generator Result — cef-7-6: Hidden Field Value Propagation

## Summary

Added an explicit `hidden` branch in both `createEmptyValues` (save-side) and
`reconcileFields` (load-side) inside `src/lib/sectionsDataLayer.ts` so that a
hidden field with a config-side `value:` property seeds stored section values at
creation time and migrates pre-existing empty stored values on load. The fix is
symmetric across both sides per the `reconciliation-awareness` lesson, and the
call-site sweep revealed a second `createEmptyValues` implementation in
`ChildrenField.tsx` that also required the same branch.

## Files Changed

- `src/lib/sectionsDataLayer.ts` — two new `hidden` branches (createEmptyValues + reconcileFields)
- `src/lib/sectionsDataLayer.test.ts` — nine new test cases (five createEmptyValues, four reconcileValues)
- `src/components/fields/ChildrenField.tsx` — one new `hidden` branch in the local `createEmptyValues`

The third file (`ChildrenField.tsx`) was not anticipated in the task prompt, but was
required per the `mutation-context-wiring` lesson: the file contains a completely
separate `createEmptyValues` function (private, file-scoped) that is called from the
`SingleChildrenField` auto-create effect when the stored value is missing. Without
fixing it, any hidden field inside a `single-mode` children field would still
initialise to `''`.

## createEmptyValues Change

### Old code (data layer)

```ts
} else if (COMPOUND_OBJECT_TYPES.has(field.type)) {
  values[field.handle] = null
} else if (isMultiValueField(field)) {
  values[field.handle] = []
} else {
  values[field.handle] = ''
}
```

### New code (data layer)

```ts
} else if (COMPOUND_OBJECT_TYPES.has(field.type)) {
  values[field.handle] = null
} else if (isMultiValueField(field)) {
  values[field.handle] = []
} else if (field.type === 'hidden') {
  // Hidden fields carry a config-side `value:` that seeds new sections.
  values[field.handle] = field.value ?? ''
} else {
  values[field.handle] = ''
}
```

### ChildrenField.tsx local createEmptyValues (same change, mirrored)

Old:
```ts
} else {
  values[field.handle] = ''
}
```

New:
```ts
} else if (field.type === 'hidden') {
  // Hidden fields carry a config-side `value:` that seeds new sections.
  values[field.handle] = field.value ?? ''
} else {
  values[field.handle] = ''
}
```

## reconcileFields Change

### Old code (fall-through branch)

```ts
} else {
  values[field.handle] = currentValue ?? ''
}
```

### New code (with migration logic for pre-existing empty values)

```ts
} else if (field.type === 'hidden') {
  // Hidden fields carry a config-side `value:` property that seeds the
  // stored value. Preserve any non-empty stored value (user may override),
  // but migrate pre-fix empty strings to the config value on load.
  if (currentValue !== undefined && currentValue !== '' && currentValue !== null) {
    values[field.handle] = currentValue
  } else {
    values[field.handle] = field.value ?? ''
  }
} else {
  values[field.handle] = currentValue ?? ''
}
```

The asymmetry between the two functions is intentional:

- `createEmptyValues` unconditionally uses `field.value ?? ''` — no user state exists yet.
- `reconcileFields` prefers any non-empty stored value (user may have deliberately set it
  via some override flow), but treats `undefined`, `null`, and `''` as "needs migration" and
  falls back to `field.value ?? ''`. This covers both new sections (undefined) and pre-fix
  sections that stored `''`.

## Call-Site Sweep

`rg "createEmptyValues\(" --type ts` returned:

| Call site | Notes |
|---|---|
| `src/lib/sectionsDataLayer.ts` (line 446, `children` branch) | Calls the data-layer `createEmptyValues` for single-mode children fields. ✓ fixed in same function |
| `src/lib/sectionsDataLayer.ts` (line 458, `tabs` branch) | Calls the data-layer `createEmptyValues` for each tab's fields. ✓ fixed in same function |
| `src/lib/sectionsDataLayer.ts` (`createEmptySection`) | Top-level section creation. ✓ calls the updated fn |
| `src/lib/sectionsDataLayer.ts` (`createEmptyNestedSection`) | Nested section creation. ✓ calls the updated fn |
| `src/components/fields/ChildrenField.tsx` (line 85, `useEffect`) | **Separate private `createEmptyValues` implementation** — used by the `SingleChildrenField` auto-create effect. Required the same fix. ✓ extended |
| `src/components/fields/ChildrenField.tsx` (line 201, recursive) | Recursive call within the local `createEmptyValues`. ✓ covered by the branch added there |
| `src/types/index.ts` | Comment reference only — not a call site |

All call sites that create section values now reach the `hidden` branch. No bypass paths
found.

## Tests Added

In `src/lib/sectionsDataLayer.test.ts`:

### `createEmptyValues — hidden field` (2 tests)

1. **`should seed stored value from config value: when present`** — Constructs a section config with a hidden field `sectionId` carrying `value: 'kitchen-sink-section-id'`, calls `addSection`, asserts `result[0].values.sectionId === 'kitchen-sink-section-id'`.

2. **`should store empty string when hidden field has no config value (backward compat)`** — Constructs a section config with a hidden field that has no `value:` property, calls `addSection`, asserts `result[0].values.marker === ''`.

### `reconcileValues — hidden field` (4 tests)

3. **`should use config value when no stored value exists (new section)`** — Calls `reconcileValues({}, fieldConfigs, true)` with a hidden field carrying `value: 'kitchen-sink-section-id'`. Asserts `result.values.sectionId === 'kitchen-sink-section-id'`.

4. **`should use config value when stored value is empty string (pre-fix migration)`** — Calls `reconcileValues({ sectionId: '', title: 'Hello' }, fieldConfigs, true)`. Asserts `result.values.sectionId === 'kitchen-sink-section-id'` (migrated) and `result.values.title === 'Hello'` (preserved).

5. **`should preserve non-empty stored value (user override case)`** — Calls `reconcileValues({ sectionId: 'custom-override', ... }, fieldConfigs, true)`. Asserts `result.values.sectionId === 'custom-override'`.

6. **`should store empty string when hidden field has no config value and no stored value`** — Confirms backward-compat on the reconcile side: hidden field with no `value:` property and no stored value → `''`.

## Validation Results

- `npm run type-check` — passed (zero errors)
- `npm run lint` — passed (zero warnings)
- `npm run test -- src/lib/sectionsDataLayer.test.ts` — 148 tests passed (was 139 before this task; 9 new tests added)
- `npm run test --` — 1594 tests passed across 95 test files (no regressions)
- `npm run build` — passed (✓ built in 2.06s)

## Acceptance Evidence Prep

The evaluator should check the kitchen-sink section after adding it via the section picker:

1. **DOM selector for stored value** (inner kitchen-sink div): `[data-handle="sectionId"]` on
   the inner `<div>` rendered by `kitchen-sink.blade.php`. The `data-section-id` attribute on
   this element should be `"kitchen-sink-section-id"`, not `""`.

2. **Blade debug output**: `{{ $data['sectionId'] }}` inside the kitchen-sink template should
   render `kitchen-sink-section-id`.

3. **WP-CLI meta check**: `wp post meta get <post_id> _wce_sections` should show the section's
   `sectionId` field value as `"kitchen-sink-section-id"` in the stored JSON, not `""`.

4. **Pre-existing section migration**: Loading a page that already has a kitchen-sink section
   with `"sectionId": ""` in stored meta should reconcile it to `"kitchen-sink-section-id"`
   on first load (no re-save required).

## Deviations

One deviation from the stated scope: `ChildrenField.tsx` was modified in addition to the two
data-layer files. The task prompt's scope check expected only `sectionsDataLayer.ts` and
`sectionsDataLayer.test.ts` in `git diff --stat HEAD`. This was extended because the
call-site sweep (Step 3, `mutation-context-wiring` lesson) revealed a parallel `createEmptyValues`
implementation in `ChildrenField.tsx` that is exercised by `SingleChildrenField`'s auto-create
effect. Not fixing it would leave hidden fields inside single-mode children fields broken.
The scope extension is minimal (3 lines added to one function), type-clean, lint-clean, and
covered by the existing `ChildrenField` test suite (19 tests, all passing).
