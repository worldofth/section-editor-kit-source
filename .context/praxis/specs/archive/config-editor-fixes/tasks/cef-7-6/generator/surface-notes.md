# Surface Notes — cef-7-6 Hidden Field Value Propagation

Concrete file references with line numbers read at task-authoring time.
Re-read each file at runtime before editing — downstream commits may have
shifted layout.

## The two insertion points

### 1. createEmptyValues — save-side empty-value construction

File: `src/lib/sectionsDataLayer.ts`

Function: `createEmptyValues(fields, sectionLists = {})` at ~line 391.

Walks every field config in a section and produces a default value per
handle. Current structure (paraphrased):

```ts
for (const field of fields) {
  if (field.type === 'children') { /* nested section logic */ }
  else if (field.type === 'sections') { /* empty array */ }
  else if (field.type === 'tabs' && field.fields?.length) { /* tabs */ }
  else if (field.type === 'block-padding') { /* defaults */ }
  else if (field.type === 'repeater' || field.type === 'gallery') { values[field.handle] = [] }
  else if (COMPOUND_OBJECT_TYPES.has(field.type)) { values[field.handle] = null }
  else {
    values[field.handle] = ''   // ← line ~426: the fallthrough branch
  }
}
```

The `hidden` field type currently falls through to the last branch and
defaults to `''`. The fix here is:

```ts
else if (field.type === 'hidden') {
  values[field.handle] = field.value ?? ''
}
else {
  values[field.handle] = ''
}
```

Or equivalent. Keep the existing `else` branch unchanged for every other
unhandled type.

### 2. reconcileFields — load-side value reconciliation

File: `src/lib/sectionsDataLayer.ts`

Function: `reconcileFields(currentValues, currentLostValues, configFields, preserveLostValues, sectionLists = {})` at ~line 196.

The load-side counterpart. Walks config fields and merges currentValues
(from storage) against the config shape, tracking lost values. Current
structure around line 309 onwards:

```ts
else if (COMPOUND_OBJECT_TYPES.has(field.type)) {
  values[field.handle] = currentValue ?? null
} else if (COMPOUND_ARRAY_TYPES.has(field.type)) {
  values[field.handle] = currentValue ?? []
} else {
  values[field.handle] = currentValue ?? ''  // ← line ~314
}
```

The fix here handles BOTH the new-section case (currentValue undefined) AND
the pre-existing-data case (currentValue is `""` because it was stored
before the fix):

```ts
else if (field.type === 'hidden') {
  // Use config value for new sections and for pre-existing sections that
  // stored empty; otherwise keep the stored value (users can override)
  const storedValue = currentValue
  if (storedValue === undefined || storedValue === '' || storedValue === null) {
    values[field.handle] = field.value ?? ''
  } else {
    values[field.handle] = storedValue
  }
}
else {
  values[field.handle] = currentValue ?? ''
}
```

Note the asymmetry: createEmptyValues unconditionally uses `field.value ??
''` (no user state yet). reconcileFields prefers stored values UNLESS empty,
because a user MAY override a hidden field via some flow we haven't seen.
The migration path (stored `""` → config value) is the backward-compat
lesson.

## Why both sides must change

From `reconciliation-awareness` lesson: reconcileValues runs before React
mounts, using the config shape to decide what to preserve vs discard.
Changing the empty-value contract on one side without the other silently
corrupts data. Here: if createEmptyValues seeds `kitchen-sink-section-id`
but reconcileFields drops it on load (or reseeds as `""`), the value
appears at creation time but vanishes the next time the page loads.

The `mutation-context-wiring` lesson also applies: createEmptyValues is
called from multiple section-add paths. Ensure every path that creates a
new section reaches the updated fn — grep for `createEmptyValues(` call
sites and confirm none bypass it.

## The HiddenField component (don't touch)

File: `src/components/fields/HiddenField.tsx`.

Renders nothing. Accepts standard TextFieldProps. Does not read
`field.value` directly. The component works correctly once the stored
value is seeded upstream — do not add value-reading logic to the component.

## Types

File: `src/types/index.ts`.

cef-7-2's commit added `value?: string` to the hidden field union at
~line 1085:

```ts
| BaseFieldConfig & { type: 'hidden'; value?: string }
```

The type contract already supports the feature. No type changes expected.

## Tests

File: `src/lib/sectionsDataLayer.test.ts` is the home for data-layer unit
tests. Add at minimum:

- createEmptyValues with a hidden field that has a `value:` → stored value
  matches
- createEmptyValues with a hidden field that lacks `value:` → stored value
  is `''` (backward compat)
- reconcileFields with a hidden field and no stored value → uses config
  value
- reconcileFields with a hidden field and an empty stored value (pre-fix
  migration) → uses config value
- reconcileFields with a hidden field and a populated stored value →
  preserves stored value (user override case)

## Integration tests / browser

The evaluator handles browser validation. Your own smoke test can be:

1. Make changes, run `npm run test -- src/lib/sectionsDataLayer.test.ts`
2. Type-check + lint + full test suite
3. `npm run build`

If the evaluator's browser phase still shows `sectionId: ""` in stored
WP-CLI meta, the likely culprit is a section-add code path that does NOT
call createEmptyValues. Grep for every section-add-related call site in
the React tree.
