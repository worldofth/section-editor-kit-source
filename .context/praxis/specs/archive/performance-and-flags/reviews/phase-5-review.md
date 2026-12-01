# Code Review: performance-and-flags - Phase 5 (Review Fixes)

## Summary

Phase 5 was created to address two findings from the full-spec review of Phases 1-4. The first task (pf-5-1) moved four heavyweight field components (color, calendar, datetime, date-range) from the eager registry to lazy loading, reducing the main bundle from ~599 kB to ~504 kB. The second task (pf-5-2) added a `HiddenField` component to the eager registry so that configs with `type: hidden` no longer incorrectly trigger the "not available in this build" warning. Both tasks also cleaned up a stale `'date'` entry in the feature flag group definition and updated build profile comments to match the corrected field names.

This phase involved 2 tasks, both passed (pf-5-2 required 3 attempts due to missed downstream obligations for new field types: type union update and schema regeneration). The changes are clean and consistent with the patterns established in Phases 2 and 3.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/FieldRenderer.tsx` | Moved 4 fields eager->lazy, added HiddenField to eager, added 4 flag guards | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | Made 4 test cases async for Suspense | PASS |
| `src/components/fields/HiddenField.tsx` | +8 new (trivial null-render component) | WARN |
| `src/components/fields/HiddenField.test.tsx` | +42 new (2 tests) | PASS |
| `src/types/index.ts` | +2 (`hidden` in FieldType and SectionConfigField unions) | PASS |
| `vite-plugins/feature-flags.ts` | Fixed stale `'date'`, added EAGER_FIELDS deletions | PASS |
| `vite-plugins/feature-flags.d.ts` | +4 new flag declarations | PASS |
| `vite-plugins/feature-flags.test.ts` | +4 assertions for new flag constants | PASS |
| `vite.config.ts` | +4 feature flag defaults | PASS |
| `build-profiles/free.yaml` | Fixed stale comment | PASS |
| `build-profiles/premium.yaml` | Fixed stale comment | PASS |
| `site/.../schemas/component.schema.json` | +82 (hidden field type variant) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Lint failure -- unused parameter in HiddenField.** The `HiddenField` component declares `_props: TextFieldProps` but ESLint reports `'_props' is defined but never used` as an error. The underscore prefix convention suppresses unused-variable warnings in some ESLint configurations but this project's `@typescript-eslint/no-unused-vars` rule does not have the `argsIgnorePattern: "^_"` option enabled. This needs to be fixed before merging.

The simplest fix is to destructure an empty pattern (`{}: TextFieldProps`) or omit the parameter name entirely. Since the props are genuinely unused (the component returns null), either approach is semantically correct.

### Low

**L1: `ALL_KNOWN_FIELD_TYPES` categorization of `hidden`.** The `hidden` type appears in the "special" comment group at line 126, separate from the "eager core fields" group at line 116. Since `hidden` is now in `EAGER_FIELD_COMPONENTS` and behaves like any other eager core field, it would be more consistent to list it alongside the other eager fields (after `time` on line 117). The "special" comment bucket becomes empty after this move and can be removed. This is purely a readability concern.

**L2: Free build retains date/calendar/color lazy chunks despite core-fields being enabled.** The free build now includes lazy chunks for CalendarField (1.59 kB), DateRangeField (1.83 kB), DatetimeField (2.40 kB), ColorField (11.69 kB), and a shared calendar chunk (72.20 kB) because these fields belong to the `core-fields` group which is enabled in the free profile. This is the correct behavior -- these are core fields that happen to be lazy-loaded for performance rather than for feature gating. However, the combined weight of these chunks (89.71 kB) is substantial, dominated by the calendar shared chunk containing react-day-picker and date-fns. If the free tier ever needs to be trimmed further, per-field overrides in `free.yaml` could exclude specific date fields. This is informational, not an action item.

**L3: The main bundle is still 503.81 kB (premium) / 501.73 kB (free), just above the 500 kB warning threshold.** The Phase 5 changes reduced the main bundle by approximately 95 kB compared to the Phase 4 review (from ~599 kB down to ~504 kB) by moving react-colorful, react-day-picker, and date-fns out of the main chunk. This is a meaningful improvement. The remaining size is dominated by the core framework (React, Radix UI, dnd-kit, immer) and the 14 eager field components. Dropping below 500 kB would require either vendor chunk splitting via `manualChunks` or moving additional eager fields to lazy loading. Neither is urgent.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | FAIL | 1 error: `_props` unused in HiddenField.tsx |
| Tests | PASS | 1084/1084 passing (76 test files) |
| Build (premium) | PASS | 29 JS chunks, main at 504 kB |
| Build (free) | PASS | 14 JS chunks, main at 502 kB |

## What's Good

The decision to move color, calendar, datetime, and date-range to lazy loading is well-motivated. These four fields share a common trait: they pull in heavyweight third-party libraries (react-colorful at ~11.7 kB, react-day-picker + date-fns sharing a 72 kB chunk) that most users will not encounter on every page load. Moving them to lazy imports with `React.lazy` + `Suspense` is the correct approach, and the implementation follows the exact same pattern used for all other lazy fields established in Phase 2.

The stale `'date'` bug fix in `FIELD_GROUPS` was a good catch. The entry didn't correspond to any actual field type (the real types are `calendar`, `datetime`, and `date-range`), so it was silently generating an unused `__FEATURE_FIELD_DATE__` constant that was never consumed. Fixing this proactively avoids confusion in future build profile debugging.

The `EAGER_FIELDS.delete()` approach in `feature-flags.ts` (lines 27-31) is a clean pattern. Rather than maintaining a separate list of "core fields that are actually lazy-loaded," the code starts from the `core-fields` group membership and surgically removes the four lazy exceptions. This keeps the canonical group definition (`FIELD_GROUPS`) as the single source of truth for group membership while allowing the lazy/eager distinction to be expressed as a localized override.

The HiddenField implementation is appropriately minimal. A component that returns null with zero dependencies is exactly right for a field that participates in data storage but renders no UI. Placing it in the eager registry (not lazy) avoids unnecessary dynamic import overhead for a component that contributes nothing to bundle size.

The test updates for the four migrated fields correctly switch from synchronous `getByText` to async `findByText` (or `waitFor`) to accommodate the `Suspense` boundary. This matches the pattern used for all other lazy field tests.

The pf-5-2 retry documentation (3 attempts) captures an important lesson about the three-obligation pattern for new field types: component + type union + schema regeneration. This is valuable institutional knowledge.

## Recommendations

1. Fix the lint error in `HiddenField.tsx`. Change `_props: TextFieldProps` to either `{}: TextFieldProps` (empty destructure) or remove the parameter name. The convention of underscore-prefixed names to indicate intentionally unused parameters requires ESLint's `argsIgnorePattern` to be configured, which this project does not have.

2. Consider moving `hidden` from the "special" comment section to the "eager core fields" section in `ALL_KNOWN_FIELD_TYPES` for readability consistency (L1). This is a one-line comment change.

## Recommendation: REQUEST_CHANGES

The lint failure (M1) must be fixed before this phase can be considered clean. It is a trivial one-character fix but the principle of all validation checks passing before approval is important. Once the lint error is resolved, this phase is ready to approve. No other blocking issues were found.
