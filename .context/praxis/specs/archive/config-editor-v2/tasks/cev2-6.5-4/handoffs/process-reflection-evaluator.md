# Process Reflection — Evaluator, cev2-6.5-4 (Iterations 1 & 2)

## What Worked Well

- All mechanical checks passed cleanly without any issues: type-check (0 errors), lint (0 warnings), 91 test files / 1516 tests all passing, build clean, PHPUnit 308 tests / 1127 assertions all passing.
- The PHP transformer correctly handles nested tabs hierarchy in unit tests (verified by direct docker exec test).
- The architectural cleanup (deleting four files, removing data-available-sections branch) is complete and no dead code remains.

## The Critical Bug Found

The save round-trip drops nested tab hierarchy. Root cause identified during browser testing:

**The `tab` field type does not exist as a standalone config file** (`tab.yaml` is absent from `configs/field-types/`). Only `tabs.yaml` exists.

Flow of the bug:
1. PHP `configToEditor()` correctly produces `fields: [{id, handle:'tab', values:{...}}]` for the tabs field's nested tab entries.
2. The initial `wce_config_data` is set correctly by PHP (verified by docker exec test).
3. React mounts and reconciles the initial values against the meta-config.
4. During `reconcileFields()`, the `tabs` section's `fields` child (type `children`) tries to match each child's handle (`'tab'`) against the injected section configs (field type catalog).
5. Since there is no `tab.yaml` in the field types directory, no match is found → the tab entries are silently dropped → `fields: []`.
6. On save, the hidden input reflects the React state with `fields: []`, so PHP `editorToConfig()` produces `fields: { }` (empty object in YAML).

The PHP transformer tests do NOT catch this because they test the PHP transformation in isolation, not the end-to-end round-trip through the React editor (which requires the `tab` field type to exist in the catalog).

## What the Generator Could Have Done Differently

The generator added a `tab` case to PHP's `buildNestedFieldsForConfig` and `unflattenTypeOptionsToEditor` — correct. But it missed the symmetrical React requirement: for the editor to accept `tab`-type Section objects as values for the `fields` children field inside a `tabs` section card, there must be a `tab.yaml` field type config in the catalog.

## Lesson for Future Generators

When a field type uses nested sub-field types (e.g., `tabs` → `tab`), AND those sub-fields need to round-trip through the editor as Section objects in a children field, BOTH halves must be present:
1. PHP transformer: handle the type in both `configToEditor` and `editorToConfig` directions.
2. React/catalog: the sub-field type must exist as a YAML config file in the field-types directory so the reconciler can match it.

---

## Iteration 2 Findings

### What the Generator Fixed

The generator correctly added `tab.yaml` to resolve the iteration 1 bug. Tab-type entries are now matched by the reconciler at the first nesting level (within the `tabs` field's `fields` children). The UI now correctly renders two "Tab" cards inside the expanded Tabs section.

### What Still Fails

The save round-trip still drops content. Progress was made: tab entries now survive (content_tab and settings_tab appear in the saved YAML), but their nested `fields` are still empty.

**Root cause of remaining failure:**

The tab entries contain `sections`-type children (e.g., the "Page Sections" field with `type: sections`). When the React reconciler processes the tab's `fields` children sub-field, it tries to match each entry's handle against the injected field-type catalog. The `sections` field type does not have a corresponding `sections.yaml` in `configs/field-types/`.

The reconciler silently drops any entry whose handle doesn't match a catalog entry. Since `sections.yaml` is absent, the `{handle:'sections', values:{...}}` entry is dropped.

**Investigation findings:**
1. PHP `configToEditor` output was verified correct via direct docker exec — the full hierarchy is produced.
2. The server-rendered `wce_config_data` hidden input was confirmed to contain the full hierarchy via curl + HTML parsing.
3. The React reconciler drops the `sections` entries because no `sections.yaml` exists in the catalog.

### What the Generator Must Do Next

Create `configs/field-types/sections.yaml`. This file enables the reconciler to match `sections`-type entries within tab and repeater children fields. It should define the form for configuring a `sections`-type field: label, handle, and a way to specify which section handles are allowed.

### Pattern Recognition

This is the same class of bug as iteration 1, extended to the second level of nesting:
- Iteration 1: `tab` type had no YAML → tab entries dropped
- Iteration 2: `sections` type has no YAML → sections entries inside tabs dropped
- The `select`-type entry (Background Color) theoretically has `select.yaml` and should survive — if it is also being dropped, there may be a deeper issue in how the reconciler is invoked at the second nesting depth.

### Improved Debugging Approach

In iteration 2, the evaluation more precisely traced the data through:
1. PHP configToEditor (verified complete via docker exec)
2. Server HTML wce_config_data (verified complete via curl)
3. Browser wce_config_data (confirmed fields:[] — React has dropped them)
4. data-config injected sections for tab.yaml (confirmed tab.yaml's fields has the full catalog injected)

This confirmed the bug is in React reconciliation at the second level, not in PHP generation.

---

## Iteration 3 Findings (FINAL)

### What the Generator Fixed

The generator created `sections.yaml` — correctly identifying that a missing catalog entry was the issue. The file is structurally sound and `sections.yaml` is now present in the field-types directory.

### What Still Fails (Definitive Root Cause)

The save round-trip STILL drops all nested fields within tabs. Iteration 3 produced the same broken output as iteration 2 — tab entries survive, but their inner `fields` are empty.

**The real bug**: `injectChildrenSections` stops recursing after it fills a `type: children` node. So when it fills `tabs.yaml`'s `fields` children with the full field-type catalog, the `tab.yaml` objects within that catalog still have their own inner `fields` children unpopulated (`sections: []`).

This was proved definitively with a direct PHP test:

```
tabs.yaml 'fields' children populated: 37 types       ← Works (level 1)
tab.yaml found in tabs.yaml's fields.sections
tab.yaml's inner 'fields' children populated: 0 types  ← BUG (level 2)
sections.yaml NOT found in tab.yaml's inner fields.sections
```

`sections.yaml` can only help if `tab.yaml`'s inner `fields.sections` actually contains it. Since that array is always empty (due to the early return in `injectChildrenSections`), adding `sections.yaml` to the catalog has no effect on the reconciler's ability to match entries within a tab.

### What Must Be Fixed

The fix must address `injectChildrenSections`. Specifically, pre-process field-type configs before they are ever injected so that each config already has its own inner children fields populated:

```php
// In loadFieldTypes() or before building metaConfigData:
foreach ($fieldTypeConfigs as &$config) {
    $this->injectChildrenSections($config, $fieldTypeConfigs);
}
unset($config);
```

This way, when `tab.yaml` is injected into `tabs.yaml`'s `fields.sections`, its own inner `fields.sections` is already populated with the full catalog (including `sections.yaml`).

### Evaluation of Generator's Diagnosis

The generator's iteration 3 diagnosis correctly identified that `sections.yaml` was missing AND correctly explained the reconciler's `sections.find()` mechanism. However, it missed that the catalog entry alone cannot help if the `tab.yaml` inner `fields.sections` array is never populated in the first place — which requires an `injectChildrenSections` fix, not just a new YAML file.

### Process Lesson

When a bug involves multi-level nesting in a catalog-injection system, verify EACH LEVEL of the injection independently via direct code execution, not just by checking catalog membership. A PHP script that walks the meta-config after injection and checks population at each depth would have caught this in iteration 2.
