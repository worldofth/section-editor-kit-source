# Round-Trip Audit: showcase.yaml — findings

## Summary

The round-trip audit surfaced **4 data-loss** findings and **3 shape-drift** findings (one of which is a consequence of a data-loss finding rather than an independent issue), plus a grouped set of cosmetic changes. The four data-loss items are blockers: (1) inline section objects on the `featureList` children field are entirely dropped and replaced with nothing, (2) the `multiple: true` property on `featureList` is silently dropped, (3) the `sectionId` hidden field loses all its named properties (label, handle value, description) because no `hidden.yaml` field-type config exists, and (4) the `socialLinks` repeater loses all its nested sub-fields, replaced with an empty `fields: {  }`. The shape-drift items: SD-1 is a key-ordering change within a map, SD-2a is the `fields: {  }` mapping that dissolves once DL-4 is fixed (no Phase 4 task required), and SD-2b is the independent serialiser edge case for genuinely-empty arrays that Phase 4 must explicitly resolve. Cosmetic differences are pervasive but informationally lossless.

## Method

Pre-audit working tree was clean (no uncommitted changes to showcase.yaml or transformer source). Pre-save snapshot: `/tmp/showcase-pre.yaml` (648 lines), SHA recorded in `/tmp/showcase-pre.sha256`. The admin URL used for the save was `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`. No edits were made in the editor — Save Config was clicked on the fully-loaded, unmodified form. After confirming the save succeeded (URL redirected to `?page=wce-config&notice=saved`), the diff was captured via `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff.patch`. Post-save SHA recorded in `/tmp/showcase-post.sha256`. The file was then restored with `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`.

---

## Data Loss

### DL-1: `featureList.sections` — inline section objects entirely dropped

**Pre-save lines:** 631–648

**Before:**
```yaml
sections:
  - label: Feature
    handle: feature
    category: content
    fields:
      - label: Title
        handle: title
        type: text
        description: Short name for this feature
      - label: Description
        handle: description
        type: textarea
        description: Brief explanation of what this feature does
```

**After:** The `sections` key is absent entirely. The post-save `featureList` entry ends at `triggersPreviewRefresh: true` with no `sections` key.

**Root cause analysis:** On load, `unflattenTypeOptionsToEditor` case `'children'` (ConfigTransformer.php lines 877–888) reads `$field['sections']` and maps each element with `['_id' => ..., 'sectionHandle' => $handle]`, treating each element as a bare handle string. But `showcase.yaml` stores full inline section objects (`{label, handle, category, fields: [...]}`), not strings. So `$handle` is an array, and `$s['sectionHandle']` resolves to null for every entry. On save, `buildNestedFieldsForConfig` case `'children'` (lines 620–625) extracts `$s['sectionHandle'] ?? null` from each entry — all null — `array_filter` removes all of them — the `sections` key is not written.

**Suspected transformer location:** `ConfigTransformer.php` — load path: lines 883–888 (`unflattenTypeOptionsToEditor`, `case 'children'`); save path: lines 620–625 (`buildNestedFieldsForConfig`, `case 'children'`).

---

### DL-2: `featureList.multiple` — top-level `multiple: true` silently dropped

**Pre-save line:** 628 (`multiple: true`)

**Before:** `multiple: true` present as a top-level property on the `featureList` field.

**After:** `multiple` key absent from the saved `featureList` output.

**Root cause analysis:** On load, `unflattenTypeOptionsToEditor` case `'children'` (lines 879–881) reads `$field['multiple']` and stores it as `$values['childrenMultiple']`. However, `children.yaml` declares the Multiple switch field with `handle: multiple` (not `handle: childrenMultiple`). The React editor binds the switch to key `multiple` in the form values object — not `childrenMultiple`. The loaded `childrenMultiple` value is never wired to the switch control; the `multiple` key in form state is never populated. On save, `buildNestedFieldsForConfig` case `'children'` (lines 614–616) reads `$values['childrenMultiple']` — absent in editor state — and writes nothing.

**Suspected transformer location:** `ConfigTransformer.php` — load: lines 879–881 (`unflattenTypeOptionsToEditor`, `case 'children'`); save: lines 614–616 (`buildNestedFieldsForConfig`, `case 'children'`). The mismatch is between the transformer's storage key `childrenMultiple` and the form field's declared handle `multiple` in `children.yaml` line 106.

---

### DL-3: `sectionId` hidden field — label, handle value, and description lost; field type stub only survives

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

### DL-4: `socialLinks` repeater — all nested `fields` dropped; replaced with empty `fields: {  }`

**Pre-save lines:** 443–462

**Before:**
```yaml
fields:
  - label: Platform
    handle: platform
    type: select
    options:
      options:
        - label: Twitter
          value: twitter
        - label: GitHub
          value: github
        - label: LinkedIn
          value: linkedin
  - label: URL
    handle: url
    type: url
    description: Full URL to your social profile
```

**After:** `fields: {  }` (empty YAML inline mapping — the Symfony YAML serialiser's representation of an empty PHP array `[]`).

**Root cause analysis:** On load, `unflattenTypeOptionsToEditor` case `'repeater'` (lines 855–858) correctly calls `$this->transformFieldsToEditor($repFields)` and writes the resulting Section array to `$values['fields']`. The `repeater.yaml` field-type config declares its `fields` child as type `children` with `sections: []` (repeater.yaml line 122). During React reconciliation, the `children` control for `fields` uses the field-type config's `sections: []` to determine valid child sections. Because `sections: []` declares no known section handles, the loaded Section entries (each with a `handle` = field type) do not match any declared section handle and are discarded by reconciliation before the save request is made. On save, `buildNestedFieldsForConfig` case `'repeater'` (lines 585–592) reads `$values['fields']` = `[]` (post-reconciliation empty array) and writes `$field['fields'] = []`, serialised by Symfony YAML as `{  }`.

**Suspected transformer location:** `ConfigTransformer.php` — save: lines 585–592 (`buildNestedFieldsForConfig`, `case 'repeater'`); load: lines 855–858 (`unflattenTypeOptionsToEditor`, `case 'repeater'`). The root cause is in React reconciliation driven by `sections: []` in `repeater.yaml` — the PHP transformer faithfully serialises what reconciliation left. Phase 4 must fix the `sections: []` in `repeater.yaml` and the `children` sections-preservation mechanism (same root fix as DL-1) so that field-type-keyed Section entries survive reconciliation.

---

## Shape Drift

### SD-1: `fontSize` select — `display` and `options` keys reordered within `options` map

**Pre-save lines:** 128–136

**Before:** `options` list key appears first, `display: combobox` appears last inside the `options` map.

**After:** `display: combobox` appears first, `options` list appears second.

**What changed:** Key ordering within the `options` map changed. YAML maps are semantically unordered, but key order has authoring significance for readability.

**Suspected transformer location:** `ConfigTransformer.php` — save: `buildTypeOptionsForConfig` case `'select'` (lines 357–365). The function appends `multiple`, `display`, `searchable` via `setStringOpt/setBoolOpt` before appending `options` via `stripIds`. This PHP array-append order is fixed regardless of source ordering, causing `display` to always precede `options` in the output.

---

### SD-2a: Empty repeater `fields` mapping is a consequence of DL-4

**Pre-save:** `socialLinks` repeater had a populated `fields` array (sub-fields present — see DL-4).

**Post-save:** `fields: {  }` — an empty YAML inline mapping literal.

**What changed:** An empty PHP array `[]` returned by `transformFieldsToConfig([])` is serialised as `{  }` (empty inline mapping) rather than `[]` (empty sequence). In this specific occurrence, the empty array is itself a downstream effect of the reconciliation drop documented in DL-4 — the nested fields are dropped first, leaving `[]` for the serialiser to render.

**Phase 4 implication:** No Phase 4 task is required for SD-2a if DL-4 is fixed. Once the nested fields survive reconciliation, the serialiser will render a populated sequence and `{  }` will not appear in this code path.

**Suspected transformer location:** Same as DL-4 — see `ConfigTransformer.php` save: lines 585–592 (`buildNestedFieldsForConfig`, `case 'repeater'`).

---

### SD-2b: Serialiser emits `{  }` for genuinely-empty arrays (independent edge case)

**Pre-save:** N/A — not observed in the showcase fixture, but inferable from the serialiser behaviour exhibited in SD-2a.

**Post-save:** A repeater with genuinely zero nested fields would still serialise its `fields` key as `{  }` (empty inline mapping) rather than `[]` (empty sequence) or having the key omitted entirely.

**What changed:** YAML distinguishes between an empty sequence and an empty mapping. A `fields` key that should hold a sequence of field objects must never serialise as a mapping, even when empty. This is the Symfony YAML serialiser's default rendering for empty PHP arrays.

**Phase 4 implication:** Independent of DL-4. Phase 4 must decide between three remediation shapes — (a) emit `[]` (empty sequence literal), (b) omit the `fields` key entirely when empty, or (c) guard at the call site so `transformFieldsToConfig([])` returns a value the serialiser renders as a sequence. The choice affects round-trip stability for any repeater that legitimately has no nested fields.

**Suspected transformer location:** `ConfigTransformer.php` — save: `buildNestedFieldsForConfig` case `'repeater'` line 591 — the Symfony YAML serialiser renders PHP `[]` as `{  }` for empty arrays. The fix location is either the serialisation call or a guard to omit the key when empty.

---

## Cosmetic

The following categories of cosmetic change were observed across the entire file (648 lines pre-save → 520 lines post-save). No information is lost in any of these categories.

- **Quote style normalisation (pervasive, ~120+ occurrences, lines 1–520 post-save):** All previously-unquoted string scalars (labels, descriptions, placeholder values) are now single-quoted. Previously double-quoted hex colour values (pre-save lines 273–303) are changed to single-quoted. The YAML serialiser applies consistent single-quoting to all strings that are not bare safe scalars.

- **Comment loss (all section-banner comments, ~20 occurrences):** All `# ── … ──` banner comments (e.g., `# ── Text-like Fields ──`, `# ── Select ──`, `# ── Structural Fields ──`) are absent in the post-save output. YAML serialisers do not preserve comments. This is expected and noted once here.

- **Blank-line removal (pervasive, ~80+ blank lines removed):** Inter-field blank lines that separated field entries in the pre-save YAML are removed. Fields are now directly adjacent. This is the dominant contributor to the line-count reduction (648 → 520 lines).

- **`_id` fields stripped (all option/validation sub-repeater entries):** No `_id` entries appear in the post-save output. The transformer's `stripIds` helper (called in the save path for all repeater/option arrays) removes `_id` keys before serialisation. This is correct and expected behaviour — `_id` keys are editor-internal and must not round-trip to disk.

- **`description` key position on `featureList` (1 occurrence, cosmetic key reorder):** In the pre-save output the field properties appeared in the order `multiple`, `triggersPreviewRefresh`, `description`. In the post-save (with `multiple` dropped by DL-2), the order is `description`, `triggersPreviewRefresh`. This ordering difference is a cosmetic consequence of `transformFieldEntryToConfig` writing base properties (including `description`) before `triggersPreviewRefresh`.

---

## Out-of-scope observations

1. **`tabs` / `tab` nested field tree round-tripped correctly.** The Tabs field with Content and Settings tabs, each containing sub-fields, preserved structure through the round-trip. The `tabs`/`tab` save path in `buildNestedFieldsForConfig` (lines 573–601) works correctly. Labels of sub-fields were quoted (cosmetic only).

2. **`showWhen` survived intact for both conditional fields.** `linkUrl` and `linkPage` both retain their `showWhen.field` and `showWhen.value` correctly. The `showWhenField`/`showWhenValue` flattening (load: lines 681–684; save: lines 190–197) is functioning correctly.

3. **`post_type` array round-tripped correctly.** The `relatedPost` post-object field's `post_type: [posts, pages]` survived the round-trip without change. This confirms Phase 1's fix (cef-1-2) is working correctly.

4. **`triggersPreviewRefresh: true` on `featureList` survived.** The property round-tripped correctly despite surrounding data loss (DL-1, DL-2). It is declared as a `switch` field in `children.yaml` (line 100) with handle `triggersPreviewRefresh`, which matches the save path at `transformFieldEntryToConfig` lines 185–187. This control is correctly bound.

5. **No `hidden.yaml` field-type config exists (pre-existing gap, not a round-trip regression).** The absence of `hidden.yaml` is a pre-existing gap in the field-type config set, not introduced by the round-trip. This was not detectable as a problem until the audit fixture included a `hidden`-type field (added in cef-2-1). Phase 4 must either create `hidden.yaml` or handle the type as a special case in the transformer.
