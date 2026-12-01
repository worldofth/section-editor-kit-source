# Phase 5 Review: ConfigTransformer Update

**Reviewer**: Phase review agent  
**Date**: 2026-04-14  
**Scope**: Commits `04c4561..01128bf` (3 commits)  
**Status**: First review (no prior phase-5 review exists)

---

## 1. Summary

Phase 5 updated the `ConfigTransformer` to work with the new field-type-as-Section architecture introduced in Phase 4. The core change replaces namespace-prefixed handles (e.g., `numberMin`, `selectOptions`) with direct handles (e.g., `min`, `options`) for the section path, while preserving the legacy content-type path in separate methods. Two tasks were executed: cev2-5-1 (transformer update) and cev2-5-2 (test coverage audit). Both passed validation with 296 tests and 1106 assertions.

The implementation is correct and complete. All ~28 field types with type-specific options have their handles correctly mapped in both `buildTypeOptionsForConfig()` and `unflattenTypeOptionsToEditor()`. Structural transforms (link types, address/location countries, map/location defaultCenter) are preserved. The content-type path is isolated and unaffected. No critical or high-severity issues were found.

---

## 2. Findings

### Critical

None.

### High

None.

### Medium

**M1: Content-type legacy path has minimal test coverage**

The content-type round-trip is tested by a single test (`test_roundTrip_contentType_passthrough`) with only a simple `text` field. The legacy path has its own `unflattenTypeOptionsToEditorLegacy` and `transformFieldsToEditorLegacy` methods with ~230 lines of switch logic, but no test exercises it with type-specific options (e.g., select options, number min/max, tabs with nested fields).

While the legacy switch logic was preserved (not rewritten), the method it calls was renamed (`addIdsToSimpleFields` to `addIdsToSimpleFieldsLegacy`), creating a risk of subtle breakage that tests wouldn't catch. Phase 6 (content-type editing) depends on this path working correctly.

**Recommendation**: Add 2-3 content-type round-trip tests covering option-heavy types (select, tabs with nested fields, link with types) before Phase 6. Can be addressed as part of Phase 6 task design.

**M2: `children` type uses namespace-prefixed handles in the new path**

In `buildNestedFieldsForConfig` and `unflattenTypeOptionsToEditor`, the `children` case still reads/writes `childrenMultiple` and `childrenSections` -- these are namespace-prefixed handles, not direct handles. Every other field type in the new path uses direct handles (`multiple`, not `childrenMultiple`).

This is acceptable because `children` has no field-type YAML (it's an internal meta-type used within tabs/repeater YAMLs), so there's no form that would produce direct-handle values. However, the inconsistency should be documented or normalized when the `children` type gets its own YAML in a future phase.

**Impact**: None currently. The round-trip tests for children pass with the namespace-prefixed handles.

### Low

**L1: Line count increase contradicts simplification assumption narrative**

The ConfigTransformer grew from 1018 to 1354 lines (+336 net, +33%). Session-015 describes this as "successfully bridges" the architecture, but the file is now significantly larger due to dual-path maintenance. The per-path simplification is real (direct handles are cleaner), but the assumption A1 narrative should be updated to reflect that total complexity increased because both paths now coexist. Phase 8 (cleanup) is designed to address this by removing the legacy path.

**L2: Removed `stripId()` call in link types transform**

The old code used `$this->stripId($t)['value']` for link type entries; the new code uses `$t['value']` directly. This is correct -- `stripId` removed `_id` keys from repeater entries, but since we only extract the `value` key and produce a flat string array, the `_id` is harmlessly ignored. No functional difference.

---

## 3. Assumption Validation

### A1: "ConfigTransformer can be simplified with purpose-built forms"

**Verdict: Partially validated -- deferred simplification.**

The assumption is valid in principle: direct handles (`min`, `max`, `options`) are genuinely simpler than namespace-prefixed handles (`numberMin`, `rangeMax`, `selectOptions`). Each switch case is more readable and less error-prone.

However, the assumption predicted simplification, and the transformer actually grew by 33% because:
1. The legacy content-type path was preserved as separate methods (duplicating the full switch logic)
2. The new Section-unwrapping logic added structural complexity (`values` sub-object, `handle` as type)
3. New methods were added: `buildFieldValues`, `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, `addIdsToSimpleFieldsLegacy`

The simplification will be fully realized in Phase 8 when the legacy path is removed, reducing the file by an estimated ~250 lines. Until then, the transformer carries both architectures simultaneously.

**Quantitative summary**:
- Lines added: 502
- Lines removed: 166
- Net change: +336 lines
- New methods: 4 (`buildFieldValues`, `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, `addIdsToSimpleFieldsLegacy`)
- Removed methods: 2 (`transformSimpleFieldsToConfig`, `addIdsToSimpleFields`)
- Dead property removed: `$currentConfigType`

---

## 4. Task Design Assessment

### cev2-5-1: Update ConfigTransformer

**Prompt effectiveness**: Strong. The handle mapping reference table in the generator prompt was well-designed -- it gave the generator a concrete reference without being brittle. The instruction to "read all field-type YAMLs" as verification was applied (session-015 confirms all ~28 types were cross-referenced).

**Evaluator design**: The "expected test failures" distinction was the key innovation. The evaluator correctly classified the two test failures as genuine PHP runtime errors (not expected assertion mismatches from handle renames), triggering a second iteration that fixed both tests. This was well-calibrated.

**Deviation**: The generator discovered the `countryCode` to `value` key change by reading actual YAMLs rather than relying on the prompt's handle mapping table. This validates the "read actual state" instruction.

**Lessons applied**: Both `acceptance-criteria` and `refactors-replace` were applied. The acceptance-criteria lesson drove the comprehensive field-type walk-through. The refactors-replace lesson led to removing the dead `$currentConfigType` property rather than commenting it out.

### cev2-5-2: Update round-trip tests

**Prompt effectiveness**: Adequate but the task turned out to be a no-op. The generator found that cev2-5-1 had already updated the two failing tests, and the full test suite was already passing. The task became a documentation/audit exercise rather than a coding task.

**Task design concern**: The cev2-5-1 evaluator's "expected test failures" logic allowed the generator to fix tests as part of iteration 2, which consumed cev2-5-2's work. The task split assumed cev2-5-1 would leave tests broken (as instructed by its "do not modify tests" boundary), but the evaluator overrode this by classifying test failures as genuine errors requiring fixes. This is the correct outcome (tests should pass after each task), but it made cev2-5-2 redundant as a coding task.

**Lesson**: When a task's evaluator can trigger test fixes in scope, the subsequent test-fix task should be designed with a fallback mode (audit + gap-fill) rather than assuming broken tests. The cev2-5-2 prompt's instruction to "read actual state" saved it from trying to fix already-fixed tests.

---

## 5. Test Coverage Analysis

### Field-Type Coverage Matrix

| Field Type | Has YAML | Switch Case | Round-Trip Test | Type-Specific Options Tested |
|------------|----------|-------------|-----------------|------------------------------|
| text | Yes | No (simple) | Yes (batch) | N/A |
| email | Yes | No (simple) | Yes (batch) | N/A |
| url | Yes | No (simple) | Yes (batch) | N/A |
| password | Yes | No (simple) | Yes (batch) | N/A |
| switch | Yes | No (simple) | Yes (batch) | N/A |
| image | Yes | No (simple) | Yes (batch) | N/A |
| file | Yes | No (simple) | Yes (batch) | N/A |
| hidden | No | No (simple) | Yes (batch) | N/A |
| number | Yes | Yes | Yes (dedicated) | min, max, step |
| textarea | Yes | Yes | Yes (dedicated) | minLength, maxLength |
| range | Yes | Yes | Yes (3 tests) | min, max, step, dual, defaults |
| select | Yes | Yes | Yes (3 tests) | multiple, display, searchable, options |
| radio | Yes | Yes | Yes (dedicated) | options |
| checkbox | Yes | Yes | Yes (dedicated) | options |
| button-group | Yes | Yes | Yes (2 tests) | display, multiple, svgPath, options |
| color | Yes | Yes | Yes (2 tests) | swatchesOnly, freeform, svgPath, swatches |
| calendar | Yes | Yes | Yes (dedicated) | format |
| time | Yes | Yes | Yes (dedicated) | format |
| datetime | Yes | Yes | Yes (dedicated) | format |
| date-range | Yes | Yes | Yes (dedicated) | format |
| icon | Yes | Yes | Yes (dedicated) | svgPath, searchable, icons |
| tabs | Yes | Yes | Yes (2 tests) | showTitle, nested fields |
| repeater | Yes | Yes | Yes (dedicated) | maxEntries, minEntries, collapsible, nested fields |
| children | No | Yes (nested) | Yes (2 tests) | multiple, sections |
| sections | No | No (simple) | Yes (dedicated) | N/A |
| block-padding | Yes | Yes | Yes (dedicated) | breakpoints, presets, defaults |
| link | Yes | Yes | Yes (dedicated) | types (structural), anchors |
| address | Yes | Yes | Yes (2 tests) | placeholder, countries (structural) |
| map | Yes | Yes | Yes (dedicated) | defaultCenter (structural), defaultZoom, reverseGeocode, height |
| location | Yes | Yes | Yes (2 tests) | placeholder, countries (structural), defaultCenter (structural), defaultZoom, height |
| gallery | Yes | Yes | Yes (dedicated) | max |
| post-object | Yes | Yes | Yes (dedicated) | post_type, placeholder |
| taxonomy | Yes | Yes | Yes (dedicated) | taxonomy, multiple, placeholder |
| user | Yes | Yes | Yes (dedicated) | placeholder |
| menu | Yes | Yes | Yes (dedicated) | placeholder |
| oembed | Yes | Yes | Yes (dedicated) | placeholder |
| wysiwyg | Yes | Yes | Yes (dedicated) | toolbar |

**Coverage assessment**: Complete. Every field type with type-specific options has dedicated round-trip tests that exercise those options. Structural transforms (link types, address/location countries, map/location defaultCenter) are all tested. Edge cases (partial options, dual range, minimal address) are covered.

**Gap**: Content-type path has only 1 test with a simple text field (see M1).

---

## 6. Lesson Recommendations

### Weight Adjustments

- **acceptance-criteria** (currently weight 3): No change. Applied correctly in both tasks. The lesson drove comprehensive verification in cev2-5-1 and thorough audit in cev2-5-2.

### New Lessons

None recommended. The task design issue with cev2-5-2 becoming a no-op is a minor process observation, not a recurring pattern worth capturing as a lesson.

### Deprecations

None.

---

## 7. Template Catalogue Recommendations

### Evaluator template adaptation: expected-failure logic

The cev2-5-1 evaluator's "expected test failures" pattern should be catalogued as a reusable adaptation for tasks that change interfaces consumed by existing tests. Key elements:
- Distinguish expected assertion mismatches (pass) from genuine runtime errors (iterate)
- Allow test fixes within scope when failures are genuine, even if "do not modify tests" boundary exists
- Document that downstream test-fix tasks may become no-ops as a result

### Task splitting near test boundaries

When splitting transformer-update and test-update into separate tasks, consider:
- If the evaluator allows test fixes in the first task, make the second task an audit task by default
- Add explicit "verify no gaps" acceptance criteria to the audit task rather than assuming tests need writing

---

## 8. Overall Verdict

**APPROVE**

Phase 5 is well-executed. The handle mapping is complete and correct for all ~28 field types. Structural transforms are preserved. The content-type path is isolated. Test coverage is comprehensive for the section path. The two medium findings (M1: thin content-type test coverage, M2: children namespace inconsistency) are neither blocking nor requiring immediate remediation -- M1 should be addressed in Phase 6 task design, and M2 is a cosmetic inconsistency with no functional impact.

The assumption A1 is partially validated: the per-path simplification is real, but full simplification is deferred to Phase 8 cleanup. The code is correct and the test suite provides high confidence in round-trip fidelity.
