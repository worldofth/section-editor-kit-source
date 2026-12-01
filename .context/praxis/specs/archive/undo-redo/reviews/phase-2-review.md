# Code Review: undo-redo - Phase 2: Compound Field Refactor

## Summary

Phase 2 converts all nine compound field components from JSON-stringified string storage to direct object/array storage. This is the core refactor of the undo-redo spec's data model, transforming compound fields from opaque strings into properly typed runtime values. The refactor touches three task commits (ur-2-1, ur-2-2, ur-2-3) covering LinkField, BlockPaddingField, ImageField, FileField, GalleryField, AddressField, MapField, LocationField, and RepeaterField.

The pattern is consistent and well-executed across all nine components: replace `parseXxx(value: string)` with `toXxx(value: unknown)` using type guards instead of `JSON.parse`; change props from `TextFieldProps` to `CompoundFieldProps`; emit objects/arrays directly via `onChange` instead of `JSON.stringify`; emit `null` for removal. A new `CompoundFieldProps` type alias was added as `BaseFieldProps` to distinguish compound fields from text-string fields. The `CompoundValue` type was widened from `Record<string, unknown>` (Phase 1) to `Record<string, unknown> | Record<string, unknown>[]` to accommodate array-shaped compounds (BlockPaddingField, GalleryField, RepeaterField).

Two deviations occurred across the three tasks: ur-2-1 required a retry because the initial `CompoundValue` type was too narrow for array-shaped values; ur-2-3 fixed stale JSDoc and updated `createEmptyValues` to initialize repeaters with `[]` instead of `''`. Both are healthy learning-driven scope adjustments.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/types.ts` | +7: Added `CompoundFieldProps` type alias | PASS |
| `src/types/index.ts` | +38/-8: Widened `CompoundValue`, updated `Field` union JSDoc, fixed stale JSDoc | PASS |
| `src/components/fields/LinkField.tsx` | +11/-14: Removed `parseLinkData`, added `toLinkData`, uses `CompoundFieldProps` | PASS |
| `src/components/fields/BlockPaddingField.tsx` | +14/-20: Replaced `parseEntries`/`serializeEntries` with `toInternalEntries`/`toExternalEntries` | PASS |
| `src/components/fields/ImageField.tsx` | +10/-13: Replaced `parseImageData` with `toImageData`, emits `null` on remove | PASS |
| `src/components/fields/FileField.tsx` | +10/-13: Replaced `parseFileData` with `toFileData`, emits `null` on remove | PASS |
| `src/components/fields/GalleryField.tsx` | +19/-25: Replaced `parseGalleryImages`/`serializeGalleryImages` with `toInternalImages`/`toExternalImages` | PASS |
| `src/components/fields/AddressField.tsx` | +11/-15: Replaced `parseAddressData` with `toAddressData` | PASS |
| `src/components/fields/MapField.tsx` | +13/-16: Replaced `parseMapData` with `toMapData` | PASS |
| `src/components/fields/LocationField.tsx` | +16/-20: Replaced `parseLocationData` with `toLocationData` | PASS |
| `src/components/fields/RepeaterField.tsx` | +20/-26: Replaced `parseEntries`/`serializeEntries` with `toInternalEntries`/`toExternalEntries` | PASS |
| `src/components/fields/FieldRenderer.tsx` | +2/-1: Widened `LAZY_FIELD_COMPONENTS` type to `ComponentType<any>` | WARN |
| `src/lib/sectionsDataLayer.ts` | +16/-23: Updated `createEmptyValues` for repeater, confirmed reconciliation handles objects | PASS |
| `src/hooks/useChildrenFieldValue.ts` | +1/-1: Type assertion for `Array.isArray` narrowing with wider union | PASS |
| `src/contexts/ValidationContext.tsx` | +2/-2: Import cleanup | PASS |
| `site/.../component.schema.json` | +2/-2: JSDoc description updates (JSON-stringified -> object) | PASS |
| `src/CompoundFields.integration.test.tsx` | +44/-45: Updated all test values from JSON strings to objects/arrays | PASS |
| `src/CrossFeature.integration.test.tsx` | +12/-12: Updated compound test values | PASS |
| `src/components/fields/LinkField.test.tsx` | +47/-57: Updated assertions to expect objects | PASS |
| `src/components/fields/BlockPaddingField.test.tsx` | +37/-55: Updated assertions to expect arrays | PASS |
| `src/components/fields/ImageField.test.tsx` | +19/-22: Updated assertions to expect objects/null | PASS |
| `src/components/fields/FileField.test.tsx` | +17/-18: Updated assertions to expect objects/null | PASS |
| `src/components/fields/GalleryField.test.tsx` | +22/-22: Updated assertions to expect arrays/null | PASS |
| `src/components/fields/AddressField.test.tsx` | +14/-15: Updated assertions to expect objects | PASS |
| `src/components/fields/MapField.test.tsx` | +24/-25: Updated assertions to expect objects | PASS |
| `src/components/fields/LocationField.test.tsx` | +33/-36: Updated assertions to expect objects/null | PASS |
| `src/components/fields/RepeaterField.test.tsx` | +56/-57: Updated assertions to expect arrays | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +1/-1: Updated repeater test value from string to array | PASS |
| `src/lib/sectionsDataLayer.test.ts` | +316/-25: Large expansion covering compound object reconciliation | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: FieldRenderer casts compound field values to `string` before passing to lazy components**

In `src/components/fields/FieldRenderer.tsx` at line 213, the props object for lazy-loaded fields contains `value: (value as string) ?? ''`. This casts whatever `value` is received (which could now be an object, array, or null for compound fields) to `string`. This cast does not actually transform the runtime value -- it is a TypeScript-only annotation for satisfying the `TextFieldProps` type on `EAGER_FIELD_COMPONENTS`. At runtime, the object/array passes through unmodified because TypeScript casts have no runtime effect. However, the `?? ''` fallback would replace `null` (the compound field "removed" signal) with an empty string `''` before the compound field component ever sees it.

This works today because all compound field `toXxx(value: unknown)` functions treat both `null` and `''` as "empty" (they check `value && typeof value === 'object'`, and both `null` and `''` are falsy). But the semantic mismatch is a latent issue: a compound field explicitly emits `null` to signal removal, yet `FieldRenderer` silently converts it to `''`. If a future compound field needs to distinguish between "never set" (empty string from initialization) and "explicitly cleared" (null from removal), this conversion would mask the distinction.

Additionally, the `onChange: onChange as (value: string) => void` cast on line 215 is also a TypeScript-only annotation. At runtime, compound fields call `onChange` with objects, which correctly propagate to `updateField`. But the type lie means TypeScript cannot flag accidental misuse.

This is marked High because it represents a type safety gap that could cause a subtle bug in future phases, particularly when Immer's `produceWithPatches` (Phase 4) needs to track the semantic difference between null and empty-string field values for proper patch generation. The fix would be to separate compound field rendering from string field rendering, similar to how `children` and `tabs` are already handled as special cases above the generic `fieldProps` construction.

### Medium

**M1: Reconciliation treats compound field values as "primitive" and defaults to empty string**

In `src/lib/sectionsDataLayer.ts` at line 261, the reconciliation `else` branch handles all non-children, non-tabs fields with `values[field.handle] = currentValue ?? ''`. For compound fields, `currentValue` could be an object (link data), an array (block-padding entries), or `null` (cleared media field). The `??` operator converts `null` to `''`, and `undefined` (new field with no stored value) to `''`.

For object/array values, `currentValue` is truthy, so the `??` never fires and the value passes through correctly. But for the `null` removal case, the reconciliation normalizes it to `''`, which means a round-trip through reconciliation loses the explicit "cleared" semantics. This is functionally harmless today because compound field `toXxx` functions produce default empty objects from both `null` and `''`, but it is an unnecessary normalization that could confuse future patch tracking.

Additionally, `createEmptyValues` at line 374 still defaults all non-children, non-tabs, non-repeater fields to `''`, including compound fields like link, image, file, address, map, and location. This means a newly created section with a link field gets `values.link = ''` rather than `values.link = null` or `values.link = {}`. The compound field component handles this (the `toLinkData('')` produces a DEFAULT_LINK object), but the data layer's concept of "empty" is inconsistent: repeaters get `[]` (their native empty shape), while other compounds get `''` (a string, which is not their native shape).

Phase 3 (PHP Template Updates) will need to address this since PHP will now receive objects instead of strings in the serialized JSON. The inconsistency here means PHP templates would see `''` for unset compound fields and `{...}` for set ones, rather than a consistent `null` or `{}`.

**M2: `LAZY_FIELD_COMPONENTS` typed as `ComponentType<any>` erases all prop type checking**

In `src/components/fields/FieldRenderer.tsx` at line 51, the lazy registry is typed with `ComponentType<any>` to accommodate the heterogeneous prop types. The progress session and JSDoc comment acknowledge this as a pragmatic concession. While each component has its own typed props, the registry provides no compile-time protection against passing wrong props through `<LazyComponent {...fieldProps} />`. This was noted in the Phase 1 review as well and is now concretely manifest since compound fields accept `CompoundFieldProps` (with `value: unknown`) while the `fieldProps` object has `value: string`.

The `any` type here means that if someone accidentally adds a compound field to `EAGER_FIELD_COMPONENTS` (typed as `Record<string, ComponentType<TextFieldProps>>`) TypeScript would catch it, but adding a text-only field to `LAZY_FIELD_COMPONENTS` and passing it compound-shaped data would not be caught.

### Low

**L1: `CompoundFieldProps` is a type alias with no structural difference from `BaseFieldProps`**

In `src/components/fields/types.ts` at line 43, `CompoundFieldProps` is defined as `type CompoundFieldProps = BaseFieldProps`. This provides semantic documentation ("this is a compound field") but no additional type safety. A field component that imports `CompoundFieldProps` and one that imports `BaseFieldProps` are interchangeable. The JSDoc comment explains the rationale, so this is acceptable as documentation, but worth noting that it carries no enforcement weight.

**L2: Pattern inconsistency between compound field "empty" values**

Media fields (image, file, gallery) emit `null` when cleared. Address and location emit `null` when the input is empty. Link field never emits `null` -- it always emits the full `LinkData` object with empty strings. Map field emits objects with `{ lat, lng }` and never emits null (clicking replaces the previous value; there is no "clear" action). Block-padding emits an empty array `[]` when all entries are removed.

This means "no value" is represented differently depending on the compound field type: `null` (media, address, location), `{ label: '', type: 'url', ... }` (link), `[]` (block-padding), no removal path (map). While each field's `toXxx` function handles its own empty shape consistently, the lack of a uniform "empty compound value" convention could complicate the dirty-section watermark API planned in Phase 5+, where determining "has the user changed this field from its initial value" requires knowing what "initial" looks like per field type.

**L3: BlockPaddingField initializes with defaults on first render when value is empty**

In `src/components/fields/BlockPaddingField.tsx` at lines 51-58, the `useEffect` emits `onChange(toExternalEntries(entries))` on first render when `!value && defaults?.length`. This means the data layer receives a value change from the component during mount, which could generate an unwanted initial patch in the upcoming Immer-based change tracking. This existed before the Phase 2 conversion and is not a regression, but it is worth flagging for Phase 4 awareness.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | `eslint .` clean |
| Tests | PASS | 1092/1092 passing across 76 files |
| Build | Not run | Not required for this phase |

## What's Good

The conversion pattern is clean, consistent, and well-structured across all nine compound fields. The `toXxx(value: unknown)` convention using type guards is a clear improvement over `JSON.parse` try/catch blocks. Each field's coercion function is short, readable, and handles the unknown-input case gracefully by producing a sensible default.

The `CompoundFieldProps` type alias is a good documentation choice. Even though it carries no structural enforcement, it makes the import statement an explicit declaration of intent: "this component receives compound data, not strings." Future developers reading the import line can immediately understand the component's data contract.

The `toInternalEntries`/`toExternalEntries` naming convention for fields that maintain enriched internal state (BlockPaddingField, GalleryField, RepeaterField) is a genuine improvement over `parse`/`serialize`. The old names implied a format transformation (JSON), while the new names accurately describe the directional data flow: internal entries have `_id` for React keys, external entries don't.

The deviation in ur-2-3 (fixing `createEmptyValues` for repeaters and cleaning up stale JSDoc) demonstrates healthy scope awareness. The implementer recognized that changing the storage format ripples into initialization code and addressed it within the task rather than leaving it for a later bug report.

The test count remaining stable at 1092 across the entire phase confirms this is a pure refactor: behavior unchanged, data format transformed. Test assertions were updated to match the new format without needing new test cases, which is exactly what you want from a well-scoped refactor.

The `internalChange` ref guard pattern survived the string-to-object transition without modification across all nine components, confirming it is storage-format-agnostic as the pause session hypothesized.

## Recommendations

1. In a future task (possibly Phase 3 or Phase 4), separate compound field rendering from string field rendering in `FieldRenderer.tsx`. The compound field types are a known, finite set. A third dispatch path (alongside the existing `children`/`tabs` special cases and the generic `fieldProps` path) would pass `value: unknown` and `onChange: (value: unknown) => void` without the `as string` cast, eliminating the H1 type safety gap. This could be as simple as a `COMPOUND_FIELD_TYPES` set check before the `fieldProps` construction.

2. Consider whether `createEmptyValues` should produce type-appropriate empty values for compound fields (e.g., `null` or `{}` for link, `[]` for block-padding) rather than `''` for all of them. This would make the data layer's initialization consistent with the runtime value shapes. This becomes more important when Phase 4 introduces patch tracking, since the initial value becomes the baseline against which changes are computed.

3. For Phase 4 planning, the `BlockPaddingField` mount-time `onChange` emission (L3) should be accounted for in the patch tracking design. Either the patch system should have a "suppress patches during initialization" phase, or `BlockPaddingField` should be refactored to handle defaults without triggering onChange during mount.

4. Consider adding the Phase 1 review recommendation L3 (export `isTabsValue`) if it has not been done already. The Phase 1 review recommended this, and it was addressed in the review fixup commit `b31e778`.

## Recommendation: APPROVE

The Phase 2 compound field refactor is thorough, consistent, and well-tested. The conversion pattern (JSON.parse -> type guards, JSON.stringify -> direct objects) is correctly applied across all nine components with no functional regressions. The two deviations were appropriate scope adjustments. All validations pass.

The High-severity issue (H1: FieldRenderer type cast) is a latent concern for future phases rather than a current correctness problem. The compound field `toXxx` functions defensively handle the `''` value that results from the cast's `?? ''` fallback, so there is no runtime breakage today. This should be addressed before Phase 4 (patch tracking) begins, since the semantic difference between `null` and `''` will matter for change detection.

The Medium-severity items (M1: reconciliation empty-string normalization, M2: `any` registry type) are architectural cleanliness concerns that are acceptable for now but should be tracked for Phase 3 or 4 resolution.

Phase 2 is complete. The data model foundation (Phase 1) and compound field refactor (Phase 2) together establish the object-based storage model that the remaining phases (PHP templates, Immer patches, undo/redo operations, UI) will build upon.
