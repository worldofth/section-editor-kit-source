# Generator Result — cev2-6.5-4: Content-Type Editor Rewrite
## Iteration: 3

---

## Summary

Single targeted fix: created `configs/field-types/sections.yaml` so the React reconciler can match `sections`-type fields nested inside tabs during a save round-trip.

## Change Made

**Created:** `site/web/app/plugins/wp-component-editor/configs/field-types/sections.yaml`

The `sections` field type is a leaf-level section picker (stores section handles in a `sections` array). The YAML includes:
- `label` (text, required)
- `handle` (text, required)
- Full common fields block: `description`, `showWhenField`, `showWhenValue`, `validation` (repeater), `triggersPreviewRefresh`

It does NOT include a `children` sub-field because `sections` is a leaf-level reference field — it holds handle strings, not nested field configs.

This mirrors the pattern established by `tab.yaml` (iteration 2) which resolved the same class of problem one level up.

## Root Cause Addressed

The React reconciler's `injectChildrenSections` populates a tab's `fields` children sub-field with all known field-type configs. When the editor initializes, it reconciles saved values against this catalog. Any field entry whose `handle` doesn't match a catalog entry is silently dropped.

`sections.yaml` was absent from the catalog, so `{handle: 'sections', values: {...}}` entries inside tab children were dropped on every reconcile cycle, wiping the Page Sections field from `main.yaml` on save.

With `sections.yaml` now present, the reconciler can match the entry and preserve it through the round-trip.

## Validation

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS — 0 errors |
| `npm run lint` | PASS — 0 warnings |
| `npm run test --` | PASS — 91 files, 1516 tests |
| `npm run build` | PASS — clean |
| `make test` (PHPUnit) | PASS — 308 tests, 1147 assertions |
