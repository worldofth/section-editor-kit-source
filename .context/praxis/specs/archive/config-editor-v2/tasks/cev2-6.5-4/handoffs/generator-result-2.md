# Generator Result — cev2-6.5-4: Content-Type Editor Rewrite
## Iteration: 2
## Status: ready-for-eval

---

## Fix Applied

Created `configs/field-types/tab.yaml`.

**Root cause addressed:** The React reconciler matches field entries to field-type configs by handle. When a `tabs` field's children sub-field contained `type: tab` entries, the reconciler could not find a matching config (no `tab.yaml` existed), so entries were silently dropped. On first save the empty `fields: []` was written, destroying the full nested hierarchy.

**Fix:** Added `/site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml` with:
- `label` and `handle` as base properties (with required validation)
- A `fields` children sub-field with `sections: []` so `injectChildrenSections` populates it with the full field-type catalog, enabling recursive field injection within each tab

The structure mirrors `tabs.yaml`'s `Fields` entry and `repeater.yaml`'s `Fields` entry. Tab entries do not need the full shared-field boilerplate (description, showWhen, validation, adornment, triggersPreviewRefresh) because `tab` is not a standalone picker-selectable field type — it is only ever a sub-item within a `tabs` group, so only label, handle, and the recursive fields sub-field are relevant.

---

## Validation Results

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS — 0 errors |
| `npm run lint` | PASS — 0 warnings |
| `npm run test --` | PASS — 91 files, 1516 tests |
| `npm run build` | PASS — clean |
| `make test` (PHPUnit) | PASS — 308 tests, 1137 assertions |

---

## File Changed

- **Created:** `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml`

No other files were modified — the fix is purely additive (a new YAML config file).
