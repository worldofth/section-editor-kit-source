# Code Review: wordpress-fields - Phase 2 (CMS Provider)

## Summary

Phase 2 established the complete CMS provider abstraction layer for the WordPress fields feature. Five tasks (wf-2-1 through wf-2-5) implemented the TypeScript interface contract (`CmsContext`), the production WordPress provider (`WordPressProvider`), the dev harness stub provider (`DevCmsProvider`), the test utility provider (`TestCmsProvider`), and the integration wiring into the app entry points with Vite externals configuration. The work added 1,266 lines across 25 files (10 source/test files, 15 progress/task metadata files) with 26 new tests bringing the total from 832 to 858.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/contexts/CmsContext.tsx` | +135 new | PASS |
| `src/contexts/CmsContext.test.tsx` | +125 new | PASS |
| `src/contexts/WordPressProvider.tsx` | +287 new | WARN |
| `src/contexts/WordPressProvider.test.tsx` | +92 new | WARN |
| `src/contexts/DevCmsProvider.tsx` | +49 new | PASS |
| `src/contexts/DevCmsProvider.test.tsx` | +49 new | PASS |
| `src/test/TestCmsProvider.tsx` | +74 new | PASS |
| `src/test/TestCmsProvider.test.tsx` | +116 new | WARN |
| `src/App.tsx` | +17/-9 | PASS |
| `src/main.tsx` | +12 | PASS |
| `src/dev/DevApp.tsx` | +7/-6 | PASS |
| `vite.config.ts` | +6 | PASS |

## Issues by Severity

### Critical

No critical issues found. The provider pattern correctly isolates all WordPress dependencies behind the abstraction boundary. No field component code references `window.wp` directly. No security vulnerabilities detected in the data parsing or API call paths.

### High

**H1: Lint errors in `src/test/TestCmsProvider.test.tsx`** -- The `react-hooks/globals` rule flags 5 errors where the `HookInspector` component reassigns variables declared outside its scope (lines 95-99). While functionally harmless in a test context, these are lint errors that would block CI if lint is enforced. The pattern captures hook return values by mutating outer-scope variables during render, which the React compiler rules prohibit. The test should use the `onValue` callback pattern already demonstrated earlier in the same test file (the `CmsInspector` component on line 12-14), or use `renderHook` from testing-library as the other test files do.

**H2: Unused ESLint disable directive in `src/contexts/CmsContext.tsx`** -- Line 1 has `/* eslint-disable react-refresh/only-export-components */` but ESLint reports this directive is unused (no problems would be reported without it). This suggests the rule either doesn't apply to this file or the rule configuration has changed. The directive should be removed to keep the code clean and avoid suppressing future legitimate warnings.

### Medium

**M1: `openPicker` promise never rejects on user cancel** -- In `WordPressProvider.tsx` (lines 137-166), the `openPicker` function creates a Promise that only resolves on the `select` event. If the user opens the media modal and closes it without selecting anything (via the X button or pressing Escape), the Promise will hang indefinitely. WordPress's `wp.media` frame fires a `close` event when dismissed. The implementation should listen for `close` and either reject the promise or resolve with `null`/`undefined` to avoid memory leaks from accumulated unresolved promises. This will become a practical problem when field components `await openPicker(...)` and the user cancels.

**M2: `openPicker` callable when `available` is false** -- The `mediaLibrary` hook exposes both `available` and `openPicker` as independent members. Nothing prevents a consumer from calling `openPicker` when `available` is `false`, which would crash on `window.wp!.media!()` with a runtime error (the non-null assertions at line 142 would throw). The field component is expected to check `available` before calling `openPicker`, but the provider doesn't guard against misuse. A defensive check inside `openPicker` that rejects with a clear error when `window.wp?.media` is unavailable would make this more robust.

**M3: `richTextEditor.available` computed once at memo creation, not reactive** -- The `richTextEditor` useMemo at line 251 has an empty dependency array `[]`, which means `available: !!window.wp?.editor` is computed once and never re-evaluated. If `window.wp.editor` were to become available after the provider mounts (a theoretical edge case if WordPress lazy-loads scripts), the `available` flag would remain stale. The same applies to the `mediaLibrary` hook where `available` depends on `window.wp?.media`. This is unlikely to cause real issues since WordPress scripts are loaded before the React app initializes, but it's worth noting as a subtle reactivity gap.

**M4: Shared state across multiple simultaneous searches** -- The `contentSearch` hook in `WordPressProvider` uses a single set of state variables (`searchResults`, `searchLoading`, `searchError`) for all search operations. If two different field components (e.g., a post-object field and a taxonomy field) use `useContentSearch()` simultaneously and trigger searches, they will overwrite each other's results. The current architecture assumes a single active search at a time. Phase 4 and 5 will need to address this, either by making the hook instance-scoped (each consumer gets its own state) or by keying results by endpoint.

**M5: `NOOP_PROMISE` creates unhandled rejection** -- In `DevCmsProvider.tsx` (line 9) and `TestCmsProvider.tsx` (line 14), `NOOP_PROMISE` is defined as `() => Promise.reject(new Error('CMS not available'))`. Every invocation of `openPicker()` in the dev harness or tests will create an unhandled promise rejection unless the caller explicitly catches it. While the design intent is correct (rejecting to signal unavailability), this could generate console noise in tests or the dev harness. The test for DevCmsProvider (line 48) doesn't test `openPicker` at all, so this path is unexercised.

### Low

**L1: Duplicated default value objects** -- `DevCmsProvider.tsx` and `TestCmsProvider.tsx` both define nearly identical default CMS value objects (same NOOP constants, same structure). The TestCmsProvider could import or reference the DevCmsProvider's `DEV_CMS_VALUE` to avoid duplication, though this would create a dependency from test utilities on a runtime module. The current duplication is small (about 30 lines each) and follows the "avoid premature utility abstraction" lesson, so this is informational rather than actionable.

**L2: Type assertions in `mapAttachment` and `mapSearchResult`** -- Both mapping functions in `WordPressProvider.tsx` use heavy `as` casting from `Record<string, unknown>` to their target types (lines 52-92). While this is pragmatic for mapping untyped WordPress API responses, it provides zero runtime safety. If WordPress changes the attachment data shape or a field is missing, the assertions will silently pass and downstream code will receive `undefined` values typed as strings or numbers. This is acceptable for the current phase but should be noted for browser testing validation in Phase 7.

**L3: `App.tsx` docstring is now slightly inaccurate** -- Line 55 says "Provider hierarchy: Config (outermost) -> EditorState -> Validation (innermost)" but the actual hierarchy is now `PortalContainer > WordPressProvider (conditional) > Config > EditorState > Validation`. The docstring was not updated to reflect the new CMS provider layer.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | FAIL | 5 errors (`react-hooks/globals` in TestCmsProvider.test.tsx) + 1 warning (unused ESLint disable in CmsContext.tsx) |
| Tests | PASS | 858/858 passing across 60 suites |
| Build | PASS | 640.29 kB JS + 77.20 kB CSS, `wp` correctly externalized |

## What's Good

The provider contract design in `CmsContext.tsx` is clean and well-structured. The four hook interfaces map naturally to the WordPress subsystems they abstract (media library, REST search, oEmbed, rich text), and the convenience hooks (`useMediaLibrary`, `useContentSearch`, etc.) allow field components to consume only the slice they need, reducing unnecessary re-renders. The guard pattern (`useCms` throws outside provider) follows the established `ConfigContext` convention exactly.

The separation into three provider implementations (WordPress, Dev, Test) is architecturally sound. Each serves a distinct purpose: `WordPressProvider` bridges real globals, `DevCmsProvider` provides static stubs with referentially stable values (module-level constants, no `useMemo` needed), and `TestCmsProvider` offers partial-override ergonomics for unit tests. The test provider's spread-merge pattern is particularly well-designed for writing focused tests.

The conditional wrapping in `App.tsx` (lines 73-78) is elegant. Extracting the inner provider stack into a variable and wrapping it only when `cmsData` is present avoids JSX duplication and makes the WordPress dependency completely opt-in at the entry point level.

The `main.tsx` CMS data parsing (lines 55-63) is properly defensive: absent tag means no CMS context, parse failure logs a warning and continues, and the parsed data flows through as an optional prop. This matches the existing pattern for config and sections data.

The `mapAttachment` function handles image size fallbacks thoughtfully (medium -> thumbnail -> raw URL), and `mapSearchResult` correctly normalizes the polymorphic `title` field across WordPress REST API response shapes.

Test coverage is appropriate for this phase. The 26 new tests cover the context hooks, provider contracts, capability passthrough, and initial state shapes. The tests that remain untested (actual `wp.media` frame interaction, live REST searches) are correctly deferred to browser testing in Phase 7.

## Recommendations

The lint errors in `TestCmsProvider.test.tsx` (H1) and the unused ESLint directive in `CmsContext.tsx` (H2) should be fixed before proceeding. These are straightforward: refactor the `HookInspector` test to use callback capture (matching the pattern in the same file's `CmsInspector`), and remove the unnecessary `eslint-disable` line.

The hanging promise issue (M1) is the most architecturally significant finding. When field components call `await openPicker(config)` and the user dismisses the modal, the promise will never settle. This should be addressed before Phase 3 implements the media field components that depend on `openPicker`. Adding a `close` event listener to the `wp.media` frame that rejects or resolves the promise would close this gap.

The shared search state issue (M4) will need resolution in Phase 4 (REST Search Infrastructure) when multiple relational fields coexist. The current single-state design is fine for Phase 2 since no field components consume the hook yet, but it should be tracked as a known architectural limitation that the Phase 4 design must address.

The `NOOP_PROMISE` unhandled rejection (M5) is a minor quality-of-life issue. Consider having it resolve with a sentinel value instead of rejecting, or adding `.catch(() => {})` to the constant's definition to suppress console noise. Alternatively, the tests should exercise the `openPicker` rejection path explicitly.

## Recommendation: REQUEST_CHANGES

The lint failures (H1, H2) need to be resolved before this phase can be considered clean. They are minor fixes -- probably 5-10 minutes of work total -- but leaving lint errors in committed code sets a poor precedent for the 17 remaining tasks in this spec. The medium-severity issues (M1 through M5) are worth tracking but can be addressed in subsequent phases: M1 should be fixed before Phase 3, M4 should be addressed in Phase 4, and M2/M3/M5 are acceptable as-is with awareness.
