---
id: ur-2a-3
title: Convert relational fields (post-object, taxonomy, user, menu) to object storage
phase: 2.5
status: passed
complexity: 1hr30min
dependencies: [ur-2a-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Phase 2 converted the 9 compound fields from JSON-stringified string storage to direct object/array storage, but the 4 WordPress relational fields were missed. These fields still emit `JSON.stringify(...)` in their onChange handlers and use `parseXxx(value: string)` functions to read stored values. They must be converted to the same `toXxx(value: unknown)` pattern before Phase 4 introduces Immer patch tracking.

### PostObjectField (`src/components/fields/PostObjectField.tsx`)

- **Current**: `parsePostData(value: string)` at ~line 27, `onChange(JSON.stringify(stored))` at ~line 95
- **Change**: Replace `parsePostData` with `toPostData(value: unknown)` using type guards (`typeof value === 'object'`). Replace `JSON.stringify(stored)` with direct object emission. Emit `null` when cleared (instead of `''`).
- **Props**: Change from `TextFieldProps` to `CompoundFieldProps`
- **Shape**: Single object `{ id: number, title: string, type: string, url: string }` or `null`

### TaxonomyField (`src/components/fields/TaxonomyField.tsx`)

- **Current**: `parseSingleTerm()` and `parseMultipleTerms()` at ~lines 29/40, multiple `JSON.stringify` calls at ~lines 146/148/160
- **Change**: Replace parse functions with `toSingleTerm(value: unknown)` and `toMultipleTerms(value: unknown)`. Replace all `JSON.stringify` with direct object/array emission. Single mode emits object or `null`; multiple mode emits array.
- **Props**: Change from `TextFieldProps` to `CompoundFieldProps`
- **Shape**: Single `{ id, name, slug, taxonomy }` or array of same, or `null`/`[]`
- **Note**: The remove path (`line ~160`) currently emits `''` when all items removed — change to `[]` for multiple mode, `null` for single mode.

### UserField (`src/components/fields/UserField.tsx`)

- **Current**: `parseUserData(value: string)` at ~line 26, `onChange(JSON.stringify(stored))` at ~line 86
- **Change**: Replace with `toUserData(value: unknown)` type guard. Direct object emission. Emit `null` when cleared.
- **Props**: Change from `TextFieldProps` to `CompoundFieldProps`
- **Shape**: Single object `{ id: number, name: string, avatar: string }` or `null`

### MenuField (`src/components/fields/MenuField.tsx`)

- **Current**: `parseMenuData(value: string)` at ~line 32, `onChange(JSON.stringify(stored))` at ~line 78
- **Change**: Replace with `toMenuData(value: unknown)` type guard. Direct object emission. Emit `null` when cleared.
- **Props**: Change from `TextFieldProps` to `CompoundFieldProps`
- **Shape**: Single object `{ id: number, name: string, slug: string, locations: string[] }` or `null`

### Infrastructure updates

- **COMPOUND_FIELD_TYPES** in `FieldRenderer.tsx`: Add `post-object`, `taxonomy`, `user`, `menu` to the set
- **sectionsDataLayer.ts reconcileFields**: Add the 4 types to the `currentValue ?? null` branch (single-object fields). For taxonomy in multiple mode, this needs consideration — taxonomy can be either single object or array depending on config. The reconciliation doesn't have access to `options.isMultiple`, so treating all taxonomy fields as object-type (`null` default) is acceptable since the `toMultipleTerms` function handles null gracefully.
- **sectionsDataLayer.ts createEmptyValues**: Add the 4 types to the `null` branch for compound object fields.

### Files to examine
- `src/components/fields/PostObjectField.tsx` (and `.test.tsx`)
- `src/components/fields/TaxonomyField.tsx` (and `.test.tsx`)
- `src/components/fields/UserField.tsx` (and `.test.tsx`)
- `src/components/fields/MenuField.tsx` (and `.test.tsx`)
- `src/components/fields/FieldRenderer.tsx` (COMPOUND_FIELD_TYPES set)
- `src/lib/sectionsDataLayer.ts` (reconcileFields and createEmptyValues)

### Patterns to follow
- The `toXxx(value: unknown)` type-guard pattern established in ur-2-1/ur-2-2/ur-2-3 for compound fields
- `CompoundFieldProps` usage from the 9 existing compound fields
- The compound dispatch path in FieldRenderer added in ur-2a-1

### Testing considerations
- Update test files for all 4 fields: change stored value constants from `JSON.stringify(...)` to direct objects, update onChange assertions to expect objects instead of strings
- Verify each field handles `null` input gracefully (renders empty/placeholder state)
- Verify clear/remove actions emit `null` (single fields) or `[]` (taxonomy multiple)
- FieldRenderer tests may need updates if there are lazy-loading tests for these types
