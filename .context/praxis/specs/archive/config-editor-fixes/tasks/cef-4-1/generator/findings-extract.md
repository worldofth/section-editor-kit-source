# DL-1 and DL-4 — verbatim extract from findings.md

This file extracts the two findings this task addresses from `.claude/specs/config-editor-fixes/findings.md` so the generator does not need to re-read the entire audit.

---

## DL-1: `featureList.sections` — inline section objects entirely dropped

**Pre-save lines:** 631–648 (in showcase.yaml)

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

## DL-4: `socialLinks` repeater — all nested `fields` dropped; replaced with empty `fields: {  }`

**Pre-save lines:** 443–462 (in showcase.yaml)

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

## Why these two findings share a fix

Both findings are root-caused at the **React reconciliation layer's handling of children-shaped data**. DL-1 manifests directly when an inline-object `sections` array is loaded from a top-level config (showcase.yaml's `featureList`). DL-4 manifests indirectly via repeater.yaml declaring its inner `fields` control as type `children` with `sections: []` — same children mechanism, same drop.

Fixing only one without the other will leave half the regression. The `fix-all-errors` lesson is prescribed exactly for this case: do not stop at the targeted finding when neighbouring code reveals the same root cause.

---

## Files that need attention (per findings.md)

- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — load path lines 877–888, save path lines 614–625, repeater case lines 585–592 + 855–858
- `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — line 122 (`sections: []` declaration)
- React reconciliation logic — generator must locate via grep. Search for `reconcile` or `reconcileValues` or `reconcileSections` under `src/`. The issue per findings.md is that "the loaded Section entries (each with a handle = field type) do not match any declared section handle and are discarded by reconciliation". Once located, the fix must allow children-shaped Section entries to survive reconciliation when `sections` is empty/declared empty.

## Out-of-scope reminders

- DL-2 (`childrenMultiple` storage-key mismatch) is a separate task (cef-4-2). Do not fix it here.
- DL-3 (hidden field) is a separate task (cef-4-3). Do not fix it here.
- SD-1 (select.options key reordering) is cef-4-4. Do not fix.
- SD-2b (empty-array serialisation) is cef-4-5. Do not pre-empt the design choice; if your repeater fix happens to also produce `fields: []` instead of `fields: {  }` for a non-empty case, that is fine — but do NOT add a guard for the empty case.
- SD-2a (`fields: {  }` consequence of DL-4) should dissolve once DL-4 is fixed. Verify in the round-trip that `socialLinks` now writes a populated sequence.
