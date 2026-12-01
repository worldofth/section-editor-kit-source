---
id: ur-2a-1
title: Add compound field dispatch path in FieldRenderer and normalize empty defaults
phase: 2.5
status: passed
complexity: 30min
dependencies: [ur-2-3]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Address review findings H1 and M1 from the Phase 2 review. The codebase still has remnants of the string-era assumption that `''` means "empty/absent" for compound fields, but Phase 2 moved to `null` as the semantic marker for absence. This must be normalized before Phase 4 introduces Immer patch tracking, where the distinction between `null` (explicitly cleared) and `''` (never set / string default) matters.

### FieldRenderer compound dispatch path (H1)

In `src/components/fields/FieldRenderer.tsx` at line 210-217, the `fieldProps` construction casts `value` to `string` and applies `?? ''`, which silently converts `null` (the compound field "removed" signal) to `''`. Add a `COMPOUND_FIELD_TYPES` set containing the 9 compound types: `link`, `block-padding`, `image`, `file`, `gallery`, `address`, `map`, `location`, `repeater`.

Before the `fieldProps` construction, check if `config.type` is in `COMPOUND_FIELD_TYPES`. If so, build a separate `compoundProps` object with `value` passed through as-is (no `as string` cast, no `?? ''` fallback) and `onChange` without the `as (value: string) => void` cast. Render compound fields through the same `LazyComponent` path (they are all lazy-loaded) but with `compoundProps` instead of `fieldProps`.

### createEmptyValues normalization (M1 — initialization)

In `src/lib/sectionsDataLayer.ts`, update `createEmptyValues` to produce type-appropriate empty values for compound fields:
- `null` for compound object fields: `link`, `image`, `file`, `address`, `map`, `location`
- `[]` for compound array fields: `block-padding`, `gallery` (repeater already done in ur-2-3)

The final `else` branch (`values[field.handle] = ''`) should remain for true string fields. Add compound field type checks before it.

### Reconciliation normalization (M1 — reconciliation)

In `src/lib/sectionsDataLayer.ts`, update the reconciliation `else` branch at line 261 (`values[field.handle] = currentValue ?? ''`) to use `currentValue ?? null` for compound field types and `currentValue ?? ''` for string field types. The compound field types set can be shared between FieldRenderer and sectionsDataLayer, or defined locally — whichever is cleaner.

### Files to examine
- `src/components/fields/FieldRenderer.tsx:210-239` (fieldProps construction and lazy rendering)
- `src/lib/sectionsDataLayer.ts:259-262` (reconciliation else branch)
- `src/lib/sectionsDataLayer.ts:370-375` (createEmptyValues else branch)
- `src/types/index.ts` (Field type union — compound field types are known from the `CompoundValue` usage)

### Patterns to follow
- The existing `children` and `tabs` special-case dispatch in FieldRenderer (lines ~170-208)
- The existing `repeater` special-case in createEmptyValues (line 370-372)

### Testing considerations
- Update `sectionsDataLayer.test.ts` assertions for empty values and reconciliation of compound fields (expect `null` instead of `''` for unset compound object fields, `[]` for unset compound array fields)
- Verify compound field `toXxx` functions still handle `null` correctly (they already do — they check `value && typeof value === 'object'`)
- The FieldRenderer compound dispatch should be tested in `FieldRenderer.test.tsx` — verify compound fields receive `value` as-is without string coercion
