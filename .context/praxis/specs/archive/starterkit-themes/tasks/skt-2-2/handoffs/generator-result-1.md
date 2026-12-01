# Generator Result — skt-2-2

## What was implemented

The React half of the runtime-Maps-key work: the three build-time `import.meta.env.VITE_GOOGLE_MAPS_*` reads are gone, replaced with reads from the runtime `CmsData`/`CmsContextValue` that skt-2-1's PHP emits into the `data-cms` payload.

`CmsContext.tsx`'s `CmsData` interface gained two required `string` fields, `googleMapsKey` and `googleMapsMapId`, alongside the existing `featureFlagsUrl` (always present, empty string when unset — matching skt-2-1's contract). Unlike `featureFlagsUrl` (which is prop-drilled into `FeatureFlagsProvider` and deliberately absent from `CmsContextValue`), the Maps values needed to reach deep field-tree consumers (`GoogleMapsProvider`, `MapFieldInner`, `LocationFieldInner`), so both fields were also added to `CmsContextValue` for `useCms()` access, each with a short doc-comment noting the values come from the editable Settings-API setting.

`WordPressProvider.tsx`'s `contextValue` memo now maps `cmsData.googleMapsKey`/`cmsData.googleMapsMapId` onto the context value and lists both in the memo's dependency array — this is the single place the runtime values become available to `useCms()`.

The three consumers were rewired:
- `GoogleMapsProvider.tsx` — removed the module-level `const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY ?? ''`; the component body now reads `const { googleMapsKey: apiKey } = useCms()`. The empty-key placeholder branch is preserved unchanged.
- `MapField.tsx` — removed the module-level `const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID ?? 'DEMO_MAP_ID'`; `MapFieldInner` now reads `const { googleMapsMapId } = useCms()` and computes `const mapId = googleMapsMapId || 'DEMO_MAP_ID'`, used in the `<Map mapId={mapId}>` prop. Fallback-to-`'DEMO_MAP_ID'`-on-empty semantics preserved.
- `LocationField.tsx` — identical rewire in `LocationFieldInner`.

`strings/fields.ts`'s `googleMapsKeyMissing` copy was reworded from `'Google Maps API key not configured: add VITE_GOOGLE_MAPS_KEY to .env'` to `'Google Maps API key not configured: set it in Config Editor → Google Maps'`, matching the actual top-level menu label ("Config Editor", confirmed via `AdminPages.php`'s `parent_file` filter comment) and the submenu label skt-2-1 registered (`Strings::googleMapsSettingsMenuLabel()` returns `'Google Maps'`).

`test/TestCmsProvider.tsx` gained `googleMapsKey`/`googleMapsMapId` optional props with non-empty test defaults (`'test-google-maps-key'` / `'test-google-maps-map-id'`) so the map path renders by default in tests; a test can still pass an empty string explicitly to exercise the placeholder branch.

`MapField.test.tsx` and `LocationField.test.tsx` — both already mocked `GoogleMapsProvider` as a children-passthrough (`vi.mock('@/components/maps/GoogleMapsProvider', ...)`), so the newly-`useCms()`-dependent `*Inner` components need a `CmsContext` supplied some other way. Every `render(<MapField .../>)` / `render(<LocationField .../>)` call was given RTL's `{ wrapper: TestCmsProvider }` option (React Testing Library reuses the same wrapper automatically for the returned `rerender`, so the two `rerender(...)` call sites needed no change beyond staying single-argument).

## Files changed

- `/data/projects/wp-component-editor/src/contexts/CmsContext.tsx` — added `googleMapsKey`/`googleMapsMapId: string` to `CmsData` and `CmsContextValue`.
- `/data/projects/wp-component-editor/src/contexts/WordPressProvider.tsx` — populated both fields in the `contextValue` memo and its dependency array.
- `/data/projects/wp-component-editor/src/components/maps/GoogleMapsProvider.tsx` — removed the build-time `apiKey` const; reads `googleMapsKey` via `useCms()` inside the component body.
- `/data/projects/wp-component-editor/src/components/fields/MapField.tsx` — removed the build-time `MAP_ID` const; `MapFieldInner` reads `googleMapsMapId` via `useCms()` with `|| 'DEMO_MAP_ID'` fallback.
- `/data/projects/wp-component-editor/src/components/fields/LocationField.tsx` — same rewire in `LocationFieldInner`.
- `/data/projects/wp-component-editor/src/strings/fields.ts` — reworded `googleMapsKeyMissing` to point at the Settings UI instead of `.env`.
- `/data/projects/wp-component-editor/src/test/TestCmsProvider.tsx` — added `googleMapsKey`/`googleMapsMapId` optional props with non-empty defaults.
- `/data/projects/wp-component-editor/src/components/fields/MapField.test.tsx` — added `TestCmsProvider` import; every `render(<MapField .../>)` call now passes `{ wrapper: TestCmsProvider }`.
- `/data/projects/wp-component-editor/src/components/fields/LocationField.test.tsx` — same pattern.
- `/data/projects/wp-component-editor/src/components/ComponentSelectorModal.test.tsx` — added `googleMapsKey`/`googleMapsMapId` to its hand-built `mockCmsValue` object literal (broken by the `CmsContextValue` extension; this file constructs a `CmsContext.Provider` value directly rather than via `TestCmsProvider`).
- `/data/projects/wp-component-editor/src/components/fields/GlobalSectionField.test.tsx` — same fix to its hand-built `mockCmsValue`.
- `/data/projects/wp-component-editor/src/contexts/CmsContext.test.tsx` — same fix to its hand-built `mockCmsValue`.
- `/data/projects/wp-component-editor/src/contexts/WordPressProvider.test.tsx` — same fix to its hand-built `mockCmsData` (a `CmsData`, not `CmsContextValue`, literal).
- `/data/projects/wp-component-editor/src/hooks/useGlobalSectionOrphanReconciliation.test.tsx` — same fix to its hand-built `mockCmsValue`.

## Deviations

One in-scope expansion beyond the task's explicit Runtime-read list, applying `fix-all-errors` (weight 3) / `test-failures-never-out-of-scope` (weight 5): extending `CmsData`/`CmsContextValue` with two new required fields broke type-check in five test files that construct `CmsContextValue`/`CmsData` object literals directly (bypassing `TestCmsProvider`) — `ComponentSelectorModal.test.tsx`, `GlobalSectionField.test.tsx`, `CmsContext.test.tsx`, `WordPressProvider.test.tsx`, and `useGlobalSectionOrphanReconciliation.test.tsx`. None of these were named in the task's Runtime-read list (only `TestCmsProvider.tsx`/`ImageField.test.tsx`/`UserField.test.tsx` were named). Found via `npm run type-check` after the interface edit; fixed in scope by adding `googleMapsKey`/`googleMapsMapId` with the same test-default string values to each literal. This is a mechanical, same-shape fix (matching the `TestCmsProvider` defaults), not a design decision — no interface/behavior change beyond satisfying the now-required fields.

No other deviations. The refactor matched the task-creation-time expectations verbatim: emitted key names, always-present-string typing, and fallback semantics (empty key → placeholder; empty map-id → `'DEMO_MAP_ID'`) all held as specified.

## Predecessor confirmation

Read `.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/generator-result-2.md` (latest/iter-2, the passing iteration) and its "Contract for skt-2-2" section (carried forward unchanged from iter-1, per that handoff's own note). Confirmed exact contract:

- **Emitted key names**: `googleMapsKey` and `googleMapsMapId`, present at both `data-cms` emit sites (`MetaBox.php`, `AdminPages.php`).
- **Type**: both always strings, always present (never absent), empty string `''` when the `sek_google_maps` option is unset.
- **Option shape**: `sek_google_maps` WordPress option storing `['api_key' => string, 'map_id' => string]`, read via `\SEK\Settings::getGoogleMapsConfig(): array` (camelCase `['apiKey' => string, 'mapId' => string]`).
- **Settings UI path**: top-level "Config Editor" menu (`sek-config`) → "Google Maps" submenu (`sek-config-settings`).

This matched the task-creation-time expectation in the generator prompt exactly — no divergence to adapt to. The submenu label wording used in the updated `googleMapsKeyMissing` string ("Config Editor → Google Maps") was cross-checked directly against `Strings.php`'s `googleMapsSettingsMenuLabel()` (returns `'Google Maps'`) and `AdminPages.php`'s `parent_file` filter comment (names the top-level menu "Config Editor"), since neither the iter-1 nor iter-2 handoff quoted the top-level menu label verbatim.

## Lessons applied

- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): no browser-facing claim is made in this handoff — the source edits are `.tsx` and semantically inert in the browser until `npm run build:free && npm run build:premium` runs, which is explicitly the evaluator's job per the task boundary ("You do not run the browser check — the evaluator does"). `npm run build` (premium profile) was run as one of this task's own validations and completed cleanly, confirming the edits compile into the bundle without error, but that is a compile-check, not a browser-observable-behavior claim.
- **`mock-referential-stability`** (weight 3): both `MapField.test.tsx` and `LocationField.test.tsx` already had `useMap`/`useMapsLibrary` mocks returning module-level constant references (`mockUseMapsLibrary`, and in `LocationField.test.tsx` the module-level `mockMapInstance = { panTo: mockPanTo }` returned by `useMap`). No new inline-object mock was introduced by this task's edits; the existing compliant mocks were left untouched. Confirmed by running the full suites with no timeout/hang (`19 tests` / `27 tests`, both green, sub-500ms).

## `rg -n 'VITE_GOOGLE_MAPS' src/` result

```
(no output — exit code 1, zero matches)
```

## Validation results

- `npm run type-check` — clean, zero errors.
- `npm run build` — clean; premium-profile bundle built successfully (`main-BcGLgPVn.js` and friends emitted without error).
- `npm run test -- --run` — `133 passed | 2 failed` test files, `2111 passed | 4 failed | 8 skipped` tests. The 4 failures are in `vite-plugins/feature-flags.test.ts` (free/premium field-group boolean expectations) and `scripts/design-motion.test.ts` (missing built Astro playground page, `ENOENT` on `playground/dist/website/placeholder-page/placeholder-variant.html`). Both are **pre-existing baseline failures unrelated to this diff** — confirmed via `git stash` / re-run against unmodified HEAD (same 4 failures, same assertions, before any of this task's edits were applied) / `git stash pop`. Neither touches Maps/CmsContext/CmsData/GoogleMapsProvider/MapField/LocationField in any way; both are pre-existing drift in unrelated subsystems (feature-flags YAML free/premium boolean sync, and an Astro playground build artifact) out of this task's scope. `git status` confirms no stray files were left from the stash/pop cycle. All Maps-related and CmsContext-related test files pass cleanly.
