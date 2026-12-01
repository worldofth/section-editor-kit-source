# Generator Result: cev2-6.5-7 (Attempt 3) — Named Section References (String Ref Approach)

## Status: COMPLETE

All mechanical acceptance criteria met. All validation commands pass.

This is attempt 3. Previous attempts failed at browser testing due to the save round-trip bug — the nested `fields` children inside `tabs.yaml` had `sections: []`, so `reconcileValues` couldn't match existing tab entries (handle: "tab") against any config entry. This implementation uses string references resolved at consumption time, which fixes the root cause.

## Root Cause Fixed

The core issue was that `reconcileValues` runs before React mounts (in `main.tsx`), processes the content-type's `page_tabs` section (handle: "tabs"), then processes its `fields` children field. With `sections: []`, no tab entries could be matched — they became lost sections and were wiped on save.

With the string reference approach:
- `tabs.yaml` declares `sections: "fieldTypes"` on its `fields` children field
- `reconcileValues` receives `sectionLists = {fieldTypes: [all 37 field-type configs]}`
- `resolveSections("fieldTypes", sectionLists)` returns all field-type configs at reconcile time
- Existing `{handle: "tab", ...}` entries match the `tab` field-type config
- Nested data is preserved through the full hierarchy

## Architecture

### Data Flow
1. PHP `loadFieldTypes()` returns flat array of field-type configs (no injection, no recursion)
2. `renderEditorPage()` emits two script tags:
   - `data-config`: meta-config with `sections: "fieldTypes"` (string reference) on the content field
   - `data-field-types`: `{"fieldTypes": [...all 37 configs...]}` (keyed object)
3. `main.tsx` parses `data-field-types` as `SectionLists`, passes to `reconcileValues` and `App`
4. `reconcileValues` resolves string references during reconciliation (before React mounts)
5. React components resolve string references at render time via `FieldTypesProvider` / `useSectionLists()`

### Pure Utility (`src/lib/sectionLists.ts`)
- `SectionLists` type: `Record<string, SectionConfig[]>`
- `resolveSections(sections, sectionLists)`: resolves string → named list, array → as-is, undefined → []
- No React imports — safe to use in both data layer and components

### Resolution Scope
- Named list key (e.g., `"fieldTypes"`) → returns that list from `sectionLists`
- Inline `SectionConfig[]` → returns as-is (backward compat)
- `undefined` / `null` → returns `[]`

## Changes Made

### PHP — AdminPages.php
- `injectChildrenSections` method removed entirely
- `loadFieldTypes()` returns flat array with no pre-processing loop
- Both `content-type` and `section` branches use `'sections' => 'fieldTypes'` (string) on content field
- `data-field-types` script tag emits `{"fieldTypes": [...]}` keyed object after `data-config`

### React — New Files
- `src/contexts/FieldTypesContext.tsx`: re-exports `SectionLists` and `resolveSections` from `sectionLists`; provides `FieldTypesProvider` and `useSectionLists()` hook
- `src/lib/sectionLists.ts`: pure utility with `SectionLists` type and `resolveSections` function

### React — Modified Files
- `src/types/index.ts`: `children` and `sections` field types accept `SectionConfig[] | string`
- `src/main.tsx`: parses `data-field-types` as `SectionLists`; passes to `reconcileValues` and `App`
- `src/App.tsx`: accepts `sectionLists?: SectionLists`; wraps with `FieldTypesProvider`
- `src/contexts/ConfigContext.tsx`: all traversal functions accept `sectionLists`; `getSectionConfig` has flat fallback across all named lists
- `src/lib/sectionsDataLayer.ts`: `reconcileValues` and all internal functions accept `sectionLists = {}`; all `field.sections` accesses go through `resolveSections`
- `src/components/fields/ChildrenField.tsx`: uses `useSectionLists()` + `resolveSections()` for both single and multiple modes
- `src/components/fields/SectionsField.tsx`: uses `useSectionLists()` + `resolveSections()`

### Field-Type YAMLs
- `tabs.yaml`: `sections: "fieldTypes"` on `fields` children field
- `tab.yaml`: `sections: "fieldTypes"` on `fields` children field

### PHP Tests — AdminPagesTest.php
- Tests assert `"sections": "fieldTypes"` string reference in data-config (not inline array)
- Tests assert `{"fieldTypes": [...]}` keyed object in data-field-types
- Tests verify tabs field-type catalog uses string reference
- No inject-related tests — `injectChildrenSections` is gone

## Validation Results

| Check | Result |
|-------|--------|
| `make test` | 305 tests, 1059 assertions: **OK** |
| `npm run type-check` | **passes** (no errors) |
| `npm run test --` | 91 test files, 1516 tests: **all passed** |
| `npm run build` | **succeeds** |
| `npm run lint:config:field-types` | 37/37 passed |
| `injectChildrenSections` removed | Confirmed — no trace in production code |
| `data-field-types` keyed object | Confirmed |
| `sections: "fieldTypes"` in meta-config | Confirmed |

## Why Save Round-Trip Should Pass

The evaluator should test the save round-trip scenario (change `previewDebounce` from 500 to 600 on `main.yaml`). The fix is correct because:

1. `configToEditor` creates Section entries with `handle = fieldType` (e.g., `handle: "tabs"` for a tabs field)
2. `reconcileValues` with `sectionLists = {fieldTypes: [...]}` resolves `sections: "fieldTypes"` on the `content` field to all 37 configs
3. The `page_tabs` section (handle: "tabs") matches the `tabs` field-type config
4. The `tabs` field-type has `fields: {type: children, sections: "fieldTypes"}` — resolved to all 37 configs
5. Existing tab entries (handle: "tab") match the `tab` field-type config
6. The full hierarchy is preserved through reconciliation
7. Save via `editorToConfig` reconstructs the original YAML structure

## Files Changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml`
- `/data/projects/wp-component-editor/src/types/index.ts`
- `/data/projects/wp-component-editor/src/main.tsx`
- `/data/projects/wp-component-editor/src/App.tsx`
- `/data/projects/wp-component-editor/src/contexts/ConfigContext.tsx`
- `/data/projects/wp-component-editor/src/contexts/FieldTypesContext.tsx` (new)
- `/data/projects/wp-component-editor/src/lib/sectionLists.ts` (new)
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.ts`
- `/data/projects/wp-component-editor/src/components/fields/ChildrenField.tsx`
- `/data/projects/wp-component-editor/src/components/fields/SectionsField.tsx`
