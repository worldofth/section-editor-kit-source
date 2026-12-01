# Code Review: compound-fields - Final Spec Review (All 8 Phases)

## Summary

The compound-fields spec delivers six new field types to the WordPress Component Editor: combobox select variant (Phase 1), block-padding (Phase 2), link (Phase 3), address with Google Places autocomplete (Phase 5), map pin picker (Phase 6), and combined location with bidirectional address/map sync (Phase 7). Phase 4 handles Google Maps API setup and Phase 8 provides the final validation sweep, browser audit, cross-field integration tests, and human review gate.

The implementation adds approximately 4,900 lines of new source code across 18 files. All six compound fields follow the established JSON-stringified string storage pattern, keeping them transparent to the data layer, validation engine, and reconciliation system. The combobox component is extracted as a shared UI primitive at `src/components/ui/combobox-select.tsx` and reused by both the select field's combobox variant and the block-padding and link fields' sub-inputs. Google Maps fields are wrapped by a shared `GoogleMapsProvider` that gracefully degrades when no API key is configured.

23 of 23 tasks passed across 8 phases. One deviation occurred (cf-5-2, Places API differences from expectations). 25 progress sessions were recorded. The test count grew from 599 to 832 (233 new tests).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/ui/combobox-select.tsx` | +152 (new) | PASS |
| `src/components/fields/SelectField.tsx` | +29 | PASS |
| `src/components/fields/SelectField.test.tsx` | +204 | PASS |
| `src/components/fields/BlockPaddingField.tsx` | +248 (new) | PASS |
| `src/components/fields/BlockPaddingField.test.tsx` | +399 (new) | PASS |
| `src/components/fields/LinkField.tsx` | +214 (new) | PASS |
| `src/components/fields/LinkField.test.tsx` | +270 (new) | PASS |
| `src/components/maps/GoogleMapsProvider.tsx` | +20 (new) | PASS |
| `src/components/fields/AddressField.tsx` | +318 (new) | WARN |
| `src/components/fields/AddressField.test.tsx` | +373 (new) | PASS |
| `src/components/fields/MapField.tsx` | +171 (new) | PASS |
| `src/components/fields/MapField.test.tsx` | +299 (new) | PASS |
| `src/components/fields/LocationField.tsx` | +450 (new) | WARN |
| `src/components/fields/LocationField.test.tsx` | +756 (new) | PASS |
| `src/components/fields/FieldRenderer.tsx` | +10 | PASS |
| `src/types/index.ts` | +50/-1 | PASS |
| `src/dev/configs/showcase.yaml` | +114 | PASS |
| `src/CompoundFields.integration.test.tsx` | +822 (new) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1. Substantial code duplication between AddressField and LocationField.** The `PlacesLib` and `Suggestion` interfaces are defined identically in both `AddressField.tsx` (lines 34-59) and `LocationField.tsx` (lines 34-59). The `GeocodingLib` interface appears in both `MapField.tsx` (lines 30-36) and `LocationField.tsx` (lines 61-67). The address autocomplete logic in LocationField (session token management, debounced `fetchSuggestions`, `handleInputChange`, `handleSelect`, `handleFocus`, `handleBlur`, `handleKeyDown`, and the entire dropdown JSX) is essentially a copy of AddressField with minor additions for map sync. This is approximately 120 lines of duplicated logic between the two files.

This is an intentional trade-off documented in the spec ("This may be implemented as a composition of the address and map components rather than a completely separate field"), and the LocationField does add significant bidirectional sync logic that prevents a simple composition. However, if address autocomplete behavior needs to change (for example, to support the new Places `TextSearch` API or to add keyboard navigation), the same change would need to be applied in two places. A future refactoring could extract a `useAddressAutocomplete` hook or a shared `AddressInput` component. This is not blocking since both files are well-tested independently.

Files: `/data/projects/wp-component-editor/src/components/fields/AddressField.tsx` and `/data/projects/wp-component-editor/src/components/fields/LocationField.tsx`

**M2. `LinkFieldOptions.types` uses `string[]` instead of `FieldOption[]`.** The spec's architecture overview defines `LinkFieldOptions.types` as `FieldOption[]`, but the implementation in `src/types/index.ts` (line 196) uses `types?: string[]`. The component at `LinkField.tsx` (line 74-75) then does `DEFAULT_TYPES.filter((t) => linkConfig.options!.types!.includes(t.value))`, filtering the hardcoded defaults by value matching. This means the config can only restrict which of the three hardcoded types appear; it cannot add custom types or customize labels. The current approach is simpler and likely sufficient, but it diverges from the spec's stated interface. This was a deliberate simplification (commit `8d1ab02` "Simplify LinkField config: remove isExternal, hardcode targets, string-based types"), so the deviation is known and tracked.

File: `/data/projects/wp-component-editor/src/types/index.ts`, line 196

**M3. Test helper duplication across test files.** The `createMockPlacesLib` factory function is duplicated nearly identically between `AddressField.test.tsx` (lines 18-85) and `LocationField.test.tsx` (lines 52-118). Similarly, `createMockGeocodingLib` appears in `LocationField.test.tsx` (lines 120-128) and the same pattern is used inline in `MapField.test.tsx`. Extracting a shared `__mocks__/google-maps.ts` or `test-helpers/google-maps.ts` would reduce this duplication and make maintenance easier. Not blocking since test code duplication has lower impact than production code duplication.

### Low

**L1. `DEFAULT_CENTER` and `DEFAULT_ZOOM` constants are defined in both MapField and LocationField.** Both files define `const DEFAULT_CENTER = { lat: 51.5074, lng: -0.1278 }` and `const DEFAULT_ZOOM = 12`. Similarly, `MAP_ID` is computed from the same environment variable in both files. These could be extracted to a shared module alongside `GoogleMapsProvider`. The impact is minimal since they are simple constants.

Files: `/data/projects/wp-component-editor/src/components/fields/MapField.tsx` (lines 38-40) and `/data/projects/wp-component-editor/src/components/fields/LocationField.tsx` (lines 69-71)

**L2. ComboboxSelect dropdown z-index stacking.** The combobox dropdown uses `z-50` for positioning, and the Google Maps autocomplete dropdown also uses `z-50`. If a combobox is rendered inside or near a Google Maps field (unlikely but possible in a tabs layout), their z-indices could conflict. This is a theoretical edge case with negligible practical impact in the current configuration.

File: `/data/projects/wp-component-editor/src/components/ui/combobox-select.tsx`, line 131

**L3. BlockPaddingField does not prevent duplicate breakpoint selection.** While the `addEntry` function correctly selects the first available (unused) breakpoint for new entries, nothing prevents a user from changing an existing entry's breakpoint dropdown to match another entry. Two entries could both have "Mobile" selected. Whether this is a problem depends on how the WordPress template consumes the data. If breakpoints should be unique, a validation rule or UI constraint could enforce this. The spec did not require uniqueness enforcement.

File: `/data/projects/wp-component-editor/src/components/fields/BlockPaddingField.tsx`, lines 82-94

**L4. No accessibility label on the map container.** The map `<div>` uses `aria-describedby` for errors but has no `role` or `aria-label` attribute. Screen readers may not announce the map's purpose clearly. The address input and all form controls have proper labels, so this is specific to the visual map canvas which is inherently non-textual.

Files: `/data/projects/wp-component-editor/src/components/fields/MapField.tsx` (line 137), `/data/projects/wp-component-editor/src/components/fields/LocationField.tsx` (line 419)

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | PASS | 0 errors, 0 warnings |
| Tests | PASS | 832/832 passing across 56 test files |
| Build | PASS | Production build succeeds, 637 KB JS bundle (23 CSS warnings from Tailwind, pre-existing) |

## What's Good

The architectural consistency across all six compound fields is exemplary. Every field follows the same pattern: receive `string` value via `TextFieldProps`, parse JSON internally, manage structured state, serialize back on change, call `onChange` with the string result. This discipline means the data layer, validation engine, tabs, showWhen, and reconciliation system all work with compound fields without any modifications or special-casing. The integration test suite (17 tests in `CompoundFields.integration.test.tsx`) explicitly validates this by exercising compound fields through updateField, reconciliation, showWhen visibility, and tabs scoping.

The `internalChange` ref guard pattern for preventing the value-sync `useEffect` from re-parsing values the component itself just emitted is used consistently across all compound fields. The StrictMode-aware `mountedRef` pattern (with `mountedRef.current = true` at the start of the effect body) was properly fixed after the Phase 5 review and the subsequent bugfix commit.

The combobox component at `src/components/ui/combobox-select.tsx` is well-designed as a reusable primitive. It accepts a clean interface (`options`, `value`, `onChange`, `onBlur`, `hasErrors`) and uses `cmdk` for the dropdown with an always-show-all-options behavior where the best match is highlighted rather than filtering items away. This "highlight, don't filter" approach is a good UX decision for preset-or-freeform inputs where hiding non-matching options would be counterproductive.

The Google Maps integration is cleanly isolated. The `GoogleMapsProvider` component handles the no-API-key case gracefully with a helpful placeholder message. Each Google Maps field wraps its inner component with `GoogleMapsProvider`, so the `APIProvider` from `@vis.gl/react-google-maps` only mounts when a map field is actually rendered. The `useMapsLibrary` hook for lazy-loading the Places and Geocoding libraries avoids loading code that isn't needed.

The LocationField's bidirectional sync between address selection and map pin placement is well-implemented. The `sourceRef` tracks whether the latest interaction came from the address input or the map, which prevents infinite loops (address selection does not trigger reverse geocoding). The debounced reverse geocoding (300ms after map click or drag) provides immediate coordinate feedback while asynchronously resolving the human-readable address.

The test coverage is thorough. Each compound field has its own dedicated test file, and the 17-test integration suite covers the cross-cutting concerns. The LocationField test suite is particularly comprehensive at 27 tests covering both address-to-map and map-to-address sync paths, loop prevention, debouncing, marker state management, clearing, and country filtering.

The showcase YAML configuration provides realistic examples for all six compound fields, giving developers a complete reference for how to configure each field type.

## Recommendations

1. (Medium, future) Extract shared Google Maps interfaces (`PlacesLib`, `Suggestion`, `GeocodingLib`) and constants (`DEFAULT_CENTER`, `DEFAULT_ZOOM`, `MAP_ID`) into a shared module like `src/components/maps/google-maps-types.ts`. This addresses M1 and L1 without the more ambitious hook extraction. Can be done as a quick cleanup task.

2. (Medium, future) Consider extracting a `useAddressAutocomplete` hook from the shared logic between AddressField and LocationField. The hook would encapsulate session token management, debounced fetching, suggestion selection with place resolution, and the `internalChange` / `mountedRef` guard pattern. LocationField would compose this hook with its map interaction logic. This is a more significant refactoring that should wait until the patterns stabilize.

3. (Low) Extract `createMockPlacesLib` and `createMockGeocodingLib` test helpers into a shared file to reduce test code duplication (M3).

4. (Low) The `LinkFieldOptions.types` discrepancy from the spec (M2) should be documented in the spec's Assumption Validation Log as a deliberate simplification, if not already tracked there.

## Recommendation: APPROVE

The implementation is architecturally sound, well-tested, and follows established patterns consistently. All four validation checks pass cleanly. The medium-severity items (code duplication, type discrepancy) are documented design decisions rather than bugs, and the recommendations for future extraction of shared logic can be addressed incrementally as the codebase evolves. The compound-fields spec has delivered exactly what it promised: six compound field types that integrate transparently with the existing editor infrastructure. There are no blocking issues.
