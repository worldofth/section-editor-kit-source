# DL-3 — verbatim extract from findings.md

This file extracts the finding this task addresses from `.claude/specs/config-editor-fixes/findings.md`.

---

## DL-3: `sectionId` hidden field — label, handle value, and description lost; field type stub only survives

**Pre-save lines:** 645–648

**Before:**
```yaml
- label: Section ID
  handle: sectionId
  type: hidden
  description: Internal identifier passed to the template as a data attribute
```

**After:**
```yaml
- handle: hidden
```

All four meaningful properties (`label: Section ID`, `handle: sectionId`, `type: hidden`, `description: ...`) are lost. The only surviving output is `handle: hidden` — the type name written as the handle.

**Root cause analysis:** No `hidden.yaml` field-type config exists in `site/web/app/plugins/wp-component-editor/configs/field-types/`. When the editor loads `type: hidden`, `transformFieldsToEditor` (line 647) correctly sets the Section handle to `'hidden'` and calls `buildFieldValues`, which populates `$values['label']`, `$values['handle']`, and `$values['description']` (lines 672–674). But because there is no `hidden.yaml`, the React editor renders a field form with zero form controls. With no form controls bound to `label`, `handle`, or `description` keys, React reconciliation discards these values before the form data reaches PHP on save. On save, `transformFieldEntryToConfig` (line 162) extracts `$type = 'hidden'` and `$values = {}` (empty after reconciliation). `setIfPresent` writes nothing for null/missing keys. The type is written as `handle: hidden` (the Section's handle), but `label` and `description` are absent. Additionally, since `hidden` is not handled in `buildTypeOptionsForConfig` or `buildNestedFieldsForConfig`, no supplementary data is written.

**Suspected transformer location:** `ConfigTransformer.php` — save: `transformFieldEntryToConfig` lines 162–221 (the base property extraction at lines 179–183 writes nothing when `$values` is empty). Primary cause is the missing `hidden.yaml` field-type config. Secondary cause: no `case 'hidden'` in `buildTypeOptionsForConfig` (lines 331–562).

**Phase 4 implication:** If `hidden.yaml` is created with the standard label/handle/description form controls, the secondary cause may resolve without transformer changes — verify during Phase 4 fix. Note: a hidden field's value is only meaningful if it is settable during the config-edit flow (it is never visible or editable during content-edit), so the Phase 4 fix must consider whether `hidden.yaml`'s form controls expose the value field for editing during config edit.

---

## Decisions already made (do NOT re-litigate)

The human has already made these design decisions for this task. Do not propose alternatives.

1. **Form-control shape**: `[label, handle, description, value]`. Four controls, in that order. The `value` field is `type: text` (a single text input) — not a select, not a typed value, not a textarea.

2. **Picker visibility**: hidden fields ARE pickable from the field picker. A content author should be able to add a hidden field to a section. No exclusion mechanism is required. Per the `add-field-type-yaml.md` template's rule: "all YAMLs in `configs/field-types/` appear in the picker; there is no filter".

3. **Content-edit visibility**: in CONTENT-edit mode (i.e., when an end-user is editing content using a section that contains a hidden field), the hidden field MUST render nothing visible. No label, no input, no help text, no wrapper element. The field's value MUST still be preserved in form state and in the saved data — the field exists in the data layer; it just contributes zero pixels to the UI. The simplest realisation per the existing `FIELD_COMPONENTS` registry pattern (see `src/components/fields/FieldRenderer.tsx` per memory) is a `HiddenField` React component that returns `null` from render but still binds form state.

4. **Transformer case**: per the L2 implication above, do NOT add a `case 'hidden'` in `buildTypeOptionsForConfig` preemptively. Create `hidden.yaml` and the React component first, run the round-trip, and only add the transformer case if the round-trip still drops data. Verify-then-fix.
