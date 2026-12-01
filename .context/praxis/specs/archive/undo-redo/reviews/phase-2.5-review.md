# Code Review: undo-redo - Phase 2.5: Null Normalization (with cumulative assessment of Phases 1-2.5)

## Summary

Phase 2.5 was created as a direct response to findings from the Phase 2 review. Two tasks addressed three specific issues: ur-2a-1 added a dedicated compound field dispatch path in FieldRenderer and normalized empty defaults in `createEmptyValues` and `reconcileFields` (resolving Phase 2 findings H1 and M1), while ur-2a-2 moved BlockPaddingField's mount-time default initialization into the data layer to prevent spurious history patches (resolving Phase 2 finding L3).

This review covers Phase 2.5 specifically but also provides a cumulative assessment of all completed phases (1, 2, 2.5) to validate the data model foundation before proceeding to Phase 3 (PHP Template Updates).

The changeset spans 9 sessions, 8 tasks (3 in Phase 1, 3 in Phase 2, 2 in Phase 2.5), 2 deviations, across 52 files with +2155/-718 lines changed. Tests grew from 1084 to 1097 (13 new tests). Type-check, lint, and all tests pass.

## Changes Overview (Phase 2.5 only)

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/FieldRenderer.tsx` | +29/-0: Added `COMPOUND_FIELD_TYPES` set and compound dispatch branch | PASS |
| `src/lib/sectionsDataLayer.ts` | +6/-2: Compound-aware defaults in `createEmptyValues` and `reconcileFields` | PASS |
| `src/types/index.ts` | +1/-0: Added `| null` to `Field` type union | PASS |
| `src/components/fields/BlockPaddingField.tsx` | +2/-8: Removed mount-time `onChange` emission | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +53: Two new compound dispatch tests | PASS |
| `src/CompoundFields.integration.test.tsx` | +6/-12: Updated default expectations from `''` to `null`/`[]` | WARN |
| `src/lib/sectionsDataLayer.test.ts` | +5/-2: Updated default value expectations | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: CompoundFields.integration.test.tsx still uses JSON.stringify for ADDRESS_VALUE and MAP_VALUE**

In `src/CompoundFields.integration.test.tsx` at lines 78-89, `ADDRESS_VALUE` and `MAP_VALUE` are still defined as `JSON.stringify({...})`, meaning they are strings rather than objects. This contradicts the Phase 2 conversion where address and map fields now store real objects. The test at line 163 also does `JSON.parse(sections[0].values!.office as string)` to read the address value, which would only work if the value is a string.

These tests pass because the data layer (`updateField`) is storage-format agnostic and stores whatever value it receives. But the test fixtures no longer reflect how the application actually stores address and map data. If someone reads these integration tests to understand the data model, they would conclude that address and map fields still use JSON strings, which is false after Phase 2.

LinkField was correctly updated (line 71-76 shows `LINK_VALUE` as a plain object), and `PADDING_VALUE` was already an array (line 67-69). The inconsistency is that only ADDRESS_VALUE and MAP_VALUE were missed during the Phase 2 test updates.

Additionally, `EMPTY_PADDING`, `EMPTY_LINK`, and `EMPTY_ADDRESS` on lines 91-93 are all still `''` (empty strings), but after Phase 2.5, the data layer initializes these fields with `[]`, `null`, and `null` respectively. The tests pass because the data layer doesn't validate what values it stores, but the fixtures don't match reality.

**M2: Dev harness sampleData.ts still JSON.stringifies compound media field values**

In `src/dev/sampleData.ts` at lines 121-185, all media and WordPress relational field sample values use `JSON.stringify(...)` to produce strings. After Phase 2, image, file, and gallery fields store objects/arrays directly. Loading sample data in the dev harness will produce string values for these fields, which the updated compound field components will handle (the `toXxx(value: unknown)` functions use `typeof value === 'object'` guards, so a string value falls through to the default), but the sample data won't exercise the actual production data shape.

This is not blocking for Phase 2.5 because the WordPress relational fields (post-object, taxonomy, user, menu) were not part of the compound field refactor and still use JSON strings legitimately. But image, file, and gallery should be updated to use plain objects/arrays to match the new storage format.

**M3: WordPress relational fields (PostObjectField, TaxonomyField, UserField, MenuField) still emit JSON.stringify**

Grepping for `JSON.stringify` in the field components reveals that `PostObjectField.tsx` (line 95), `TaxonomyField.tsx` (lines 146, 148, 160), `UserField.tsx` (line 86), and `MenuField.tsx` (line 78) all emit `JSON.stringify(...)` in their `onChange` calls. These were not included in the Phase 2 compound field refactor (they are WordPress-specific fields, not compound fields in the project taxonomy), and they are not in the `COMPOUND_FIELD_TYPES` set, so FieldRenderer passes them through the string dispatch path.

However, these fields conceptually store structured data just like the nine compound fields that were converted. If the goal is to have all structured-data fields store real objects (which would benefit Phase 4 patch tracking), these four fields represent a gap. This is not a Phase 2/2.5 deficiency since the spec explicitly listed only nine compound fields for conversion, but it is worth flagging for the broader undo-redo spec since Phase 4's `produceWithPatches` would generate more useful patches if these fields also stored objects.

This is Medium because it is a known scope boundary, not an oversight.

### Low

**L1: Compound dispatch test relies on error boundary fallback rather than direct rendering**

In `src/components/fields/FieldRenderer.test.tsx` at lines 825-873, the two compound dispatch tests (for link and image fields) verify that the compound dispatch path works by checking that the CmsProvider error boundary catches. This is because these CMS-dependent fields fail to render without a CmsProvider. The test comment explains this reasoning, and it effectively proves the dispatch path was taken (string dispatch would cast the object to string, not trigger the lazy component load). However, it tests a secondary effect rather than directly verifying the compound field received its value unmodified.

A more direct approach would be to test with a non-CMS compound field (like LinkField, which only needs CmsProvider for page search). But given that all compound fields are lazy-loaded and CMS-dependent, this is a pragmatic approach.

**L2: `COMPOUND_FIELD_TYPES` set and `createEmptyValues`/`reconcileFields` type checks are independently maintained lists**

The `COMPOUND_FIELD_TYPES` set in FieldRenderer (line 115-118) lists 9 types. The `createEmptyValues` function in sectionsDataLayer (lines 374-383) has two separate branches listing compound field types by name (one for object types, one for array types). The `reconcileFields` function (lines 259-262) has a matching pair of type-check branches. These three locations must stay in sync: if a new compound field type is added, all three must be updated.

There is no shared constant or type guard that enforces this consistency. Each location independently hardcodes the field type names. This is acceptable for now since the compound field list is stable and the cost of a mismatch is an incorrect empty default (not a crash), but it would be cleaner to have a single source of truth.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | eslint clean |
| Tests | PASS | 1097/1097 passing across 76 files |
| Build | Not run | Not required for this phase |

## What's Good

The FieldRenderer compound dispatch path is clean and well-structured. The `COMPOUND_FIELD_TYPES` set provides O(1) lookup, and the dispatch branch mirrors the existing special cases for `children` and `tabs` without introducing additional complexity. Compound fields now receive their value and onChange handler without any string coercion, which is exactly what was needed.

The normalization of `createEmptyValues` and `reconcileFields` is thorough. Compound object fields (link, image, file, address, map, location) get `null` as their initial value, compound array fields (repeater, block-padding, gallery) get `[]`, and string fields get `''`. This semantic consistency means the data layer's concept of "empty" now matches each field type's native shape, which will be important for Phase 4 patch tracking where the initial value becomes the baseline for change detection.

The BlockPaddingField default initialization fix in ur-2a-2 is a particularly thoughtful change. Moving the default-seeding responsibility from the component's mount-time `useEffect` to `createEmptyValues` in the data layer eliminates a category of problems: the component no longer needs to emit `onChange` during mount, which means the upcoming `produceWithPatches` integration will not generate a spurious "initial defaults" patch entry. The approach of mapping defaults through `({ ...d }) as Record<string, unknown>` to satisfy the `Field` type union while creating fresh copies (avoiding shared references to config data) is careful engineering.

The `Field` type widening to include `| null` is a necessary and correct change that makes the type system honest about the value domain. Compound object fields genuinely can be `null` (the "absent/removed" signal), and this should be represented in the type rather than hidden behind a runtime-only convention.

The retry history on ur-2a-1 (3 attempts) and ur-2a-2 (2 attempts) is instructive. The failures were all type-system and test-expectation issues, not logic bugs. This confirms that the production code changes are sound, and the iteration was about making TypeScript and tests agree with the new data model.

## Cumulative Assessment: Phases 1, 2, and 2.5

Looking at the entire arc from Phase 1 through Phase 2.5, the data model refactor is well-executed and positions the codebase correctly for the remaining phases.

Phase 1 introduced the `__kind: 'tabs'` discriminator, which was the essential prerequisite for storing compound objects alongside tabs values in the `Field` union. The positive discriminator replaced a fragile negative check and has proven robust across 9 compound field conversions with zero false positives.

Phase 2 converted all 9 compound fields from JSON-string storage to direct object/array storage with a consistent `toXxx(value: unknown)` pattern. The conversion was mechanical and predictable after the first task absorbed the type-system uncertainties (CompoundValue needing to include arrays).

Phase 2.5 closed the gaps identified in the Phase 2 review: the FieldRenderer now has a proper compound dispatch path that doesn't coerce values to strings, the data layer initializes compound fields with type-appropriate empty values, and BlockPaddingField no longer emits onChange during mount.

The `internalChange` ref guard pattern survived the entire refactor unchanged across all 9 compound fields, confirming it is storage-format agnostic. This is reassuring for Phase 4 where `produceWithPatches` will intercept these same state transitions.

The data model is now in a clean state for Phase 3 (PHP Template Updates). The serialized JSON that flows through `HiddenInput.tsx` to the hidden input element will contain objects/arrays for compound fields instead of JSON-encoded strings. PHP's `json_decode` on the stored post meta will produce nested associative arrays and objects, which Blade templates can access via array syntax. The PHP side needs verification that `json_decode` handles the new shapes correctly and that any existing `json_decode` calls on compound values (which were double-decoding: once by PHP's meta deserialization, once by template code) are removed or adapted.

## Recommendations

1. Update `ADDRESS_VALUE` and `MAP_VALUE` in `CompoundFields.integration.test.tsx` from `JSON.stringify({...})` to plain objects, and update `EMPTY_PADDING`/`EMPTY_LINK`/`EMPTY_ADDRESS` to `[]`/`null`/`null` respectively. Also update any test assertions that use `JSON.parse` on compound field values. This is a test-hygiene issue that should be addressed before Phase 3 to prevent test fixtures from misleading future developers about the data model.

2. Update `sampleData.ts` to use plain objects/arrays for the fields that were converted in Phase 2 (heroImage, document, photoGallery). Keep JSON.stringify for the WordPress relational fields (relatedPost, primaryCategory, tags, author, navigationMenu) since those were not part of the compound field refactor.

3. Consider extracting a shared constant for compound field type classification (e.g., `COMPOUND_OBJECT_TYPES` and `COMPOUND_ARRAY_TYPES`) that can be imported by both FieldRenderer and sectionsDataLayer, eliminating the maintenance burden of keeping three independent lists in sync. This is low priority but reduces the risk of inconsistency when future compound fields are added.

4. For Phase 3 planning: the WordPress relational fields (post-object, taxonomy, user, menu) still emit `JSON.stringify` in their onChange handlers. If these should eventually be converted to object storage, that work should be scoped separately since it affects the PHP rendering pipeline differently from the nine compound fields already converted.

## Recommendation: APPROVE

Phase 2.5 successfully resolves the three findings from the Phase 2 review (H1: FieldRenderer type cast, M1: reconciliation null normalization, L3: BlockPaddingField mount-time onChange). The compound dispatch path in FieldRenderer is clean and correct. The data layer now initializes compound fields with type-appropriate empty values. The BlockPaddingField default initialization has been moved to the right abstraction layer.

The Medium-severity items identified in this review (stale test fixtures using JSON.stringify, dev harness sample data, WordPress relational fields) are cleanup tasks that do not affect correctness. The stale test fixtures should be fixed soon (recommendation 1) to prevent confusion, but they are not blocking.

The cumulative data model changes across Phases 1, 2, and 2.5 are thorough, consistent, and well-tested. The codebase is ready for Phase 3 (PHP Template Updates), which will need to verify that the PHP rendering pipeline correctly handles the new object/array storage format for compound fields.
