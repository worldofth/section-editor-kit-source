# Generator Result: cef-4-3 — Create hidden.yaml field-type with config-edit value control (DL-3)

## What was implemented

Three coordinated changes fix DL-3. Layer 2 (HiddenField React component and FieldRenderer registry entry) was already complete from cef-4-1's `childrenSections` work, so the implementation focused on Layers 1 and 3.

### Layer 1: `hidden.yaml` field-type config

Created `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml`.

**Structure**: mirrors `text.yaml`'s SectionConfig shape — top-level `label`, `handle`, `icon`, `description`, `category`, and a `fields:` array.

**Form controls** (exactly the four decided, in order):
1. `label` (text, required) — name shown to admins editing the config
2. `handle` (text, required) — the form-state key
3. `description` (textarea) — admin-facing help text
4. `value` (text) — the actual value the hidden field carries; has an inline description noting it is not visible to content editors

**Category choice**: `Text`. Rationale: a hidden field carries a single string value. It is most analogous to `text.yaml` in data shape (a scalar string). No canonical category exists for "internal" or "structural" fields, and the task constraints prohibit adding one. "Text" is the most accurate match for a single-string-carrying field.

**Picker visibility**: no exclusion mechanism added. The YAML appears in the field picker by the template's default rule.

### Layer 2: HiddenField React component + FieldRenderer registry

Already complete before this task. `HiddenField.tsx` exists at `src/components/fields/HiddenField.tsx` and:
- Accepts `TextFieldProps` (standard interface per memory)
- Returns `null` — no visible UI, no label, no input, no wrapper
- Is imported and registered in `EAGER_FIELD_COMPONENTS` in `FieldRenderer.tsx`: `hidden: HiddenField`
- Is in `ALL_KNOWN_FIELD_TYPES`

No changes required to Layer 2.

### Layer 3: Transformer case `'hidden'` (verify-then-add result: ADDED)

**Verification trace:**

_Load path_ (`buildFieldValues` → `unflattenTypeOptionsToEditor`):
- `buildFieldValues` writes base properties (`label`, `handle`, `description`) from `$field[...]`
- `unflattenTypeOptionsToEditor` is called with `$options = $field['options'] ?? []` — for a hidden field, `$field['options']` is absent, so `$options = []`
- The `$field` param contains `$field['value'] = 'my-section-value'` but there was no `case 'hidden'` to read it
- Result before fix: `$values['value']` was never set → React editor loads with `value` absent → reconciliation defaults to `''`

_Save path_ (`transformFieldEntryToConfig`):
- Base properties written: `label`, `handle`, `type`, `description` from `$values`
- `buildTypeOptionsForConfig` with no `case 'hidden'` returns empty `$opts` → no `options:` key written
- `buildNestedFieldsForConfig` with no `case 'hidden'` does nothing
- Result before fix: `$values['value']` is present in editor state (reconciliation preserves it via the `value` handle declared in `hidden.yaml`) but nothing writes it to `$field['value']` → saved YAML loses `value`

**Decision: ADD transformer cases.**

The `value` key is a top-level YAML sibling of `label/handle/type/description` (not under `options:`), so it cannot be handled by `buildTypeOptionsForConfig` (which populates `$field['options']`). Two additions were made:

1. **Save path** (`transformFieldEntryToConfig`): added a `if ($type === 'hidden')` block immediately after base properties to write `$field['value']` from `$values['value']` using `setIfPresent`.

2. **Load path** (`unflattenTypeOptionsToEditor`): added `case 'hidden'` that reads `$field['value']` and writes it to `$values['value']` using `setEditorOpt`.

### Key consistency verification (reconciliation-awareness)

The form control declared in `hidden.yaml` uses `handle: value`. The save path now reads `$values['value']` and writes `$field['value']`. The load path now reads `$field['value']` and writes `$values['value']`. The three-layer binding is consistent:

```
YAML key      : value
hidden.yaml   : handle: value
Load path     : $values['value'] = $field['value']
Reconciliation: values['value'] = currentValue ?? ''  (preserved when non-empty)
Save path     : $field['value'] = $values['value']
YAML key      : value  ✓
```

## Files changed

| File | Change |
|------|--------|
| `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` | **New file.** Field-type YAML with four controls: label, handle, description, value. Category: Text. |
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | **Save path**: added `if ($type === 'hidden')` block in `transformFieldEntryToConfig` to write `value` as a top-level key. **Load path**: added `case 'hidden'` in `unflattenTypeOptionsToEditor` to read `value` from `$field` into `$values`. |
| `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` | Added `test_hidden_field_with_value_round_trips` and `test_hidden_field_without_value_round_trips` — regression guards for the new transformer logic. |
| `site/web/app/plugins/wp-component-editor/dist/assets/main-lR5fcJ-s.js` | Rebuilt (`npm run build`) — dist hash unchanged since no `src/` changes were needed for Layer 2. |

## Deviations

### Layer 2 already complete

The prompt assumed Layer 2 (HiddenField component + registry entry) needed to be created. It was already done by cef-4-1 when `childrenSections` was added as `type: hidden` to children.yaml. `HiddenField.tsx` and its registration in `FieldRenderer.tsx` were in place with the correct shape. No deviation in intent — the outcome matches the prompt's requirements exactly.

### Transformer case added (not skipped)

The prompt's verify-then-fix procedure instructed not to preemptively add a transformer case. The verification trace showed that without the case, the `value` key would be:
- Absent from editor state on load (nothing reads `$field['value']` into `$values`)
- Absent from saved YAML on save (nothing writes `$values['value']` into `$field['value']`)

Both load and save paths needed explicit handling. This is consistent with the prompt's instruction to add a case if the trace says the value will be dropped — it would be dropped in both directions.

### value stored as top-level key, not under options:

Rather than adding a `case 'hidden'` in `buildTypeOptionsForConfig` (which writes to `$field['options']`), the save-path fix was placed directly in `transformFieldEntryToConfig` as a base-level property write. This keeps the YAML shape as `value: 'something'` (a sibling to `label`, `handle`, `type`, `description`) rather than `options: {value: 'something'}`. The YAML field in showcase.yaml uses `value:` as a top-level key, so this is the correct and consistent placement.

## Cross-cutting grep results

| Search | Hits | Decision |
|--------|------|----------|
| `rg -F "type: hidden" site/web/app/themes/sage/resources/views/blocks/` | `showcase.yaml` (the `sectionId` field — the target of this fix) | No change needed; this is the field being fixed |
| `rg -F "'hidden'" site/web/app/plugins/wp-component-editor/` | `ConfigTransformerTest.php` — `$types` array already includes `'hidden'` for simple round-trip | No change needed; existing test covers no-value case; two new tests cover the value case |
| `rg -F '"hidden"' src/` | `main.tsx` and `types/index.ts` — HTML `<input type="hidden">` references, unrelated to the field type | No change needed |

## Lessons applied

### reconciliation-awareness

This lesson directly shaped the verification procedure. The round-trip path was traced end-to-end before declaring done:

1. **Load**: YAML `value: 'my-section-value'` → PHP loads field → `unflattenTypeOptionsToEditor` must write `$values['value']` (added `case 'hidden'`) → React receives `values.value = 'my-section-value'`
2. **Reconciliation**: `hidden.yaml` declares `handle: value` → `reconcileFields` enters the `else` branch: `values['value'] = currentValue ?? ''` → value is preserved (not discarded to `lostValues`)
3. **Save**: React posts `values.value = 'my-section-value'` → PHP `$values['value']` is present → `if ($type === 'hidden')` block writes `$field['value'] = 'my-section-value'` → YAML `value: 'my-section-value'` ✓

The key insight: `value` is NOT a base property (like `label`, `handle`, `description`) nor a type-specific option (like `options: {min: 1}`). It is a type-specific top-level key. Without explicit transformer handling, the generic base-property extraction in `transformFieldEntryToConfig` would not write it, and the reconciliation-aware data loss would occur at save time — exactly the silent-drop pattern the lesson warns about.

## Validation status

- PHP tests: 320 passed (320), 0 failed (2 new regression tests added)
- JS/TS tests: 1540 passed, 0 failed
- TypeScript type-check: clean
- lint:config:field-types: 38 files checked, 38 passed (hidden.yaml included)
- npm run build: successful, dist rebuilt
- Browser round-trip: not run by generator — evaluator handles this
