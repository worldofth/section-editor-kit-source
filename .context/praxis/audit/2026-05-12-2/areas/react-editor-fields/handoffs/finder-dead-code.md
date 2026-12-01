# Finder: react-editor-fields / dead-code

Area: react-editor-fields
Category: dead-code
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Command 1 (ts-prune):** `npx ts-prune --project tsconfig.json`
ts-prune produced no output for `src/components/fields/` — returned zero candidates in this area.

**Command 2 (tsc --noUnusedLocals):** `npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json`
No unused locals or parameters reported in `src/components/fields/` files.

## Judgment pass

The pre-filter produced zero candidates. No barrel index files exist in `src/components/fields/`. The 89 TSX files all export named components that are registered in `FieldRenderer.tsx`'s LAZY_FIELD_COMPONENTS map (verified by reviewing the lazy-import dispatch block). All exported interfaces (`FieldRendererProps`, `SectionPickerFieldProps`, `SectionsFieldProps`, `BaseFieldProps`, `TextFieldProps`, `CompoundFieldProps`, `MultiValueFieldProps`, `ChildrenFieldProps`) have multiple usage sites verified by `rg -n` grep.

```yaml
findings: []
notes: >
  ts-prune returned zero candidates for src/components/fields/.
  tsc --noUnusedLocals returned zero candidates in this area.
  All 89 TSX files have named exports consumed by FieldRenderer.tsx's
  LAZY_FIELD_COMPONENTS dispatch map. No dead exports confirmed.
```
