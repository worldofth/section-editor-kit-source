# Code Review: compound-fields - Phase 6: Map Pin Picker Field

## Summary

Phase 6 implements the MapField compound field, which renders an interactive Google Map where users click to place a pin and optionally receive a reverse-geocoded address. The implementation spans three tasks: type definitions and registration (cf-6-1), the core component with click-to-place, draggable marker, and reverse geocoding (cf-6-2), and the dev harness showcase entry with browser verification (cf-6-3). An incidental improvement adds a `dev` section to `commands.json` with the canonical harness URL, and a documentation addition to the browser-testing-agent points it to that config for port/path resolution.

The changes total +517/-15 lines across 13 files. The implementation follows the established compound field pattern from earlier phases: JSON-stringified string value, parse/serialize at the component boundary, `GoogleMapsProvider` wrapper, and one-line `FIELD_COMPONENTS` registry entry.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/MapField.tsx` | +165 (new) | WARN |
| `src/components/fields/MapField.test.tsx` | +251 (new) | WARN |
| `src/types/index.ts` | +9 | PASS |
| `src/components/fields/FieldRenderer.tsx` | +2 | PASS |
| `src/dev/configs/showcase.yaml` | +14 | PASS |
| `.claude/config/commands.json` | +7/-1 | PASS |
| `.claude/agents/browser-testing-agent.md` | +4 | PASS |
| Progress/task metadata files (7 files) | bookkeeping | PASS |

## Issues by Severity

### Critical

None.

### High

**H1. `onBlur` prop is accepted but never called.** The `MapFieldInner` function destructures `onChange` from props but does not destructure or call `onBlur`. In the editor's validation architecture, `onBlur` triggers validation for the field. Without it, the MapField will never fire touched-based validation. The AddressField, LinkField, and BlockPaddingField all wire `onBlur` to their interactive elements. Since the map has no traditional focusable `<input>`, a reasonable approach would be to call `onBlur` after `updatePosition` completes (i.e., after the user clicks the map or finishes dragging the marker), so that placing or moving the pin counts as "interacting with and leaving" the field.

File: `/data/projects/wp-component-editor/src/components/fields/MapField.tsx`, line 42 (destructured props).

### Medium

**M1. Hardcoded `DEMO_MAP_ID` string in production code.** The `AdvancedMarker` component from `@vis.gl/react-google-maps` requires a Cloud Console Map ID for proper rendering. The current implementation uses the string literal `'DEMO_MAP_ID'`, which is a placeholder that may not work with all Google Maps API key configurations. In production, a real Map ID (created in the Google Cloud Console under "Map Management") is needed for `AdvancedMarker` to render correctly. The task description even flagged this as something to investigate. Consider making this configurable via `MapFieldOptions.mapId` or via an environment variable like `VITE_GOOGLE_MAPS_MAP_ID`, with `'DEMO_MAP_ID'` as a fallback default.

File: `/data/projects/wp-component-editor/src/components/fields/MapField.tsx`, line 40.

**M2. Lint errors in test file (2 `@typescript-eslint/no-explicit-any`).** The mock components for `Map` and `AdvancedMarker` in the test file use `any` for their props type. This violates the project's eslint configuration. The fix is straightforward: define minimal prop interfaces for the mock components.

File: `/data/projects/wp-component-editor/src/components/fields/MapField.test.tsx`, lines 14 and 22.

**M3. Stale eslint-disable directive.** Line 73 of MapField.tsx has an `eslint-disable-line` comment for `react-hooks/set-state-in-effect`, but the linter reports no such problem on that line (the corresponding directive on line 72 is fine). The `--fix` flag could remove this automatically, but it should be cleaned up.

File: `/data/projects/wp-component-editor/src/components/fields/MapField.tsx`, line 73.

**M4. Progress sessions 16 and 17 are referenced in `index.json` but the files do not exist on disk.** The progress index lists `session-016.md` and `session-017.md` but only sessions up to `session-015.md` exist in the progress directory. This creates a broken state where `progress-manager.js get-latest` fails with a "Session not found" error, as observed during context loading for this review. The missing files need to be created or the index needs to be corrected.

Directory: `/data/projects/wp-component-editor/.claude/specs/compound-fields/progress/`

### Low

**L1. `inputId` computed but not assigned to any interactive element's `id`.** Line 44 computes `inputId` which is only used for the `FieldErrors` component's `id` prop. No interactive element receives `id={inputId}`, so there is no `aria-describedby` linkage between the map and its error messages. This matches the pattern of other compound fields (AddressField, BlockPaddingField) which also lack `htmlFor` on their Labels, so this is consistent within the compound field family. A future accessibility improvement could add an `aria-describedby` attribute to the map container div.

**L2. Double-parsing of initial value.** The `useState` initializers for both `mapData` (line 54) and `address` (line 55-58) each call `parseMapData(value)` independently, parsing the same JSON string twice. This could be a single parse call whose result feeds both state initializations. The performance impact is negligible since it's a one-time parse during mount, but it's a minor code quality point.

**L3. No test for the `handleDragEnd` code path.** The test file (17 tests) covers click-to-place, initial value parsing, error display, reverse geocoding, null latLng, and mapId rendering. However, there is no test exercising the `handleDragEnd` callback (marker drag). The mock for `AdvancedMarker` captures `data-draggable` but doesn't expose a way to simulate the drag-end event. While the `updatePosition` function is shared between click and drag handlers (so the core logic is tested), the drag-specific event shape (`e.latLng?.lat()` as function calls vs `e.detail.latLng.lat` as direct properties) is untested.

File: `/data/projects/wp-component-editor/src/components/fields/MapField.test.tsx`

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | FAIL | 2 `no-explicit-any` errors in test file, 1 unused eslint-disable warning in component |
| Tests | PASS | 786/786 passing across 54 test files (17 MapField-specific) |
| Build | PASS | Production build succeeds, 631 KB JS bundle |

## What's Good

The implementation follows the established compound field architecture precisely. The JSON parse/serialize pattern (`parseMapData` at boundary, `JSON.stringify` on output) keeps the data layer completely unaware of the field's internal structure, maintaining the design principle that compound fields are transparent string producers.

The `internalChange` ref guard to prevent the value-sync `useEffect` from re-parsing values that the component itself just emitted is a well-understood pattern that was already used in AddressField. Adopting it here shows good pattern consistency across compound fields.

The reverse geocoding implementation is clean: a `useCallback`-wrapped `doReverseGeocode` function that gracefully degrades on failure (returns `undefined`, which the caller handles by clearing the address). The geocoder is lazily instantiated via a ref once the library loads, avoiding recreation on each call.

The test coverage is thorough with 17 tests covering the major interaction paths: label/description rendering, default and custom heights, click-to-place with onChange verification, initial value parsing, invalid JSON graceful handling, error display, reverse geocoding with mock Geocoder, address display from initial value, null latLng guard, and mapId verification.

The `commands.json` improvement that adds the canonical harness URL and the browser-testing-agent documentation update are sensible quality-of-life changes that will help future browser testing tasks avoid hardcoded URLs.

## Recommendations

1. (High) Wire `onBlur` into the component. Call `onBlur()` after `updatePosition` completes, or add it to both `handleMapClick` and `handleDragEnd`. This ensures validation triggers when the user interacts with the map field.

2. (Medium) Fix the three lint issues: replace `any` with minimal prop interfaces in the test mocks, and remove the stale eslint-disable comment on line 73. These are quick fixes.

3. (Medium) Create the missing session-016.md and session-017.md files, or adjust the progress index to match what exists on disk. The broken state causes `progress-manager.js` to error.

4. (Medium) Consider making the Map ID configurable rather than hardcoding `'DEMO_MAP_ID'`. An environment variable or `MapFieldOptions` property would be more robust for production deployment.

5. (Low) Add a test for the `handleDragEnd` code path by enriching the `AdvancedMarker` mock to expose `onDragEnd` and simulating a drag event with the function-style lat/lng accessors.

6. (Low) Minor optimization: compute `parseMapData(value)` once in a local variable and feed both `mapData` and `address` state initializers from it.

## Recommendation: REQUEST_CHANGES

The onBlur omission (H1) is a functional gap that affects the validation system's ability to show errors for this field type. The lint failures (M2, M3) need to be fixed to maintain a clean CI pipeline. The missing progress session files (M4) break the progress management tooling. These issues are all straightforward to address and should be fixed before proceeding to Phase 7.
