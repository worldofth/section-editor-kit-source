# Code Review: layout-and-fields - Phase 3: Conditional Fields (showWhen)

## Summary

Phase 3 implements the conditional field visibility system (showWhen) for the component editor. Across 3 tasks and 4 commits (5a41285..51c37ef), the phase adds a subscription registry to EditorStateContext, creates a `useFieldVisibility` hook, integrates visibility gating into FieldRenderer, updates the showcase YAML with conditional field examples, and adds comprehensive tests at both the unit and integration levels.

The design follows the spec's prescribed architecture: a `Map<string, Set<callback>>` stored in a `useRef` to avoid re-renders, subscriber dispatch after `updateField`, and a consumer hook that evaluates equality conditions. The implementation adds approximately 629 lines across 16 files (production code, tests, progress notes, task metadata). No deviations were recorded across any of the 3 tasks.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/contexts/EditorStateContext.tsx` | +45/-2 (subscribe, getFieldValue, dispatch in updateField) | WARN |
| `src/hooks/useFieldVisibility.ts` | +48 new | PASS |
| `src/components/fields/FieldRenderer.tsx` | +6 (hook call + early return) | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +4 (vi.mock for useFieldVisibility) | PASS |
| `src/contexts/EditorStateContext.test.tsx` | +158 (subscribe + getFieldValue tests) | PASS |
| `src/hooks/__tests__/useFieldVisibility.test.tsx` | +130 new (4 tests) | WARN |
| `src/components/fields/__tests__/FieldRenderer.test.tsx` | +88 new (3 integration tests) | PASS |
| `src/dev/configs/showcase.yaml` | +33 (conditional field section) | PASS |
| `.claude/diagrams/architecture/overall-architecture.md` | +8 (subscription registry note) | PASS |
| Progress/task metadata files | status updates, session notes | PASS |

## Issues by Severity

### Critical

None.

### High

**H1. Stale closure in `getFieldValue` may deliver outdated reads.** The `getFieldValue` callback (EditorStateContext.tsx:102-113) is wrapped in `useCallback` with `[sections]` in its dependency array. This means it captures the `sections` state from the most recent render. However, `subscribe` callbacks fire synchronously inside `updateField` (line 75-79), which runs *before* React commits the new state. At the moment the subscriber fires, `getFieldValue` still references the previous render's `sections` because `setSectionsInternal` has been called but React has not yet re-rendered the provider.

In practice, `useFieldVisibility` calls `getFieldValue` in two places: (1) in the `useState` initializer (line 28-31), which runs only on mount when the current state is correct; and (2) in the `useEffect` body (line 39), which runs after render when state is already committed. The subscription callback itself (line 41-43) receives the new value directly from `updateField`'s `value` parameter, bypassing `getFieldValue` entirely. So the stale closure does not currently cause a bug in the showWhen flow. But the `getFieldValue` function is exposed on the public context interface, and any future consumer calling `getFieldValue` inside a subscription callback would get stale data. This is a latent correctness issue that should be documented or addressed.

Suggested fixes (pick one):
- Add a JSDoc warning on `getFieldValue` that it may return stale values within subscription callbacks, and that callbacks should use the `value` parameter they receive.
- Change `getFieldValue` to read from a ref (`sectionsRef.current`) that is updated synchronously before subscriber dispatch, similar to the subscription registry pattern.
- Change the subscriber dispatch to fire asynchronously after `setSectionsInternal` settles (e.g., via `queueMicrotask`), so that `getFieldValue` is always consistent when callbacks run.

### Medium

**M1. Lint failure: React Compiler cannot preserve manual memoization in EditorStateProvider.** The `useMemo` at EditorStateContext.tsx:115 triggers `react-hooks/preserve-manual-memoization` because the React Compiler (eslint plugin) cannot statically verify that the manually memoized value object is equivalent to what it would produce. This is a new lint error introduced by this phase because `subscribe` and `getFieldValue` were added to the `useMemo` deps array, increasing the complexity past the compiler's analysis threshold. The pre-existing 7-dep version passed; the 9-dep version does not. The fix is to add an eslint-disable comment for the `preserve-manual-memoization` rule on this specific `useMemo` call, since the manual memoization is intentional and correct (all useCallback-wrapped functions are stable references).

**M2. Lint failure in test file: React Compiler flags external variable reassignment.** The `useFieldVisibility.test.tsx:97` line `updateFn = updateField` triggers `react-hooks/globals` because the React Compiler considers mutating a variable declared outside the component to be a render-time side effect. While this is a test file and the pattern is a common testing technique for capturing imperative handles, the lint rule does not distinguish test files from production code. The fix is to either wrap the assignment in `useEffect` or use a `useRef` to capture the function, or add a targeted eslint-disable comment on that line.

**M3. `setSections` does not notify subscribers.** When `setSections` is called (used by the dev harness for loading sample data), it replaces the entire sections array but does not fire any subscription callbacks. This means that if a field is subscribed to a path and the user loads a new sample, the `useFieldVisibility` hooks maintain stale visibility state until the next `updateField` call on the watched path. The `useFieldVisibility` hook's `useEffect` also does not re-run because `getFieldValue` is a dependency, and `getFieldValue` does update (it has `[sections]` in its deps), so after the next render cycle visibility should correct itself. However, there could be a transient flash of incorrect visibility between `setSections` and the next render propagation. This is unlikely to be user-facing since loading samples replaces the entire component tree, but it is worth noting for correctness of the subscription model.

**M4. `addSection`, `removeSection`, `duplicateSection`, `moveSection` do not notify subscribers.** Similar to M3, these operations mutate sections state without firing subscription callbacks. If a showWhen field watches a value and a section operation causes that field's value to change (e.g., section removal shifts indices), subscribers will not be notified until the next `updateField` call. In practice this is unlikely to cause visible issues because section-level operations trigger full re-renders through the sections state change, which causes the `useEffect` in `useFieldVisibility` to re-evaluate via the `getFieldValue` dependency. But the subscription model is semantically incomplete: it only dispatches on `updateField`, not on any state mutation.

### Low

**L1. `path.slice(0, -1)` assumption in FieldRenderer.** At FieldRenderer.tsx:95, the section path is derived as `path.slice(0, -1)`, which works when `path` is `[sectionIndex, fieldHandle]` (a flat section). For fields inside tabs, the path would be `[sectionIndex, tabsHandle, tabHandle, fieldHandle]`, so slicing off the last segment gives `[sectionIndex, tabsHandle, tabHandle]`. The `useFieldVisibility` hook then constructs the watch path as `[...sectionPath, showWhen.field]`, producing `[sectionIndex, tabsHandle, tabHandle, watchedField]`. This is correct for intra-tab sibling watching (the spec says "same-section scope" and tab fields share a tab-level scope). However, a `showWhen` on a field that is a direct child of a section (not inside tabs) that references a tabs-level field would not work, because the scoping model assumes flat siblings. The spec explicitly limits showWhen to same-section/same-tab scope, so this is by design and merely worth documenting for future reference.

**L2. Session 13 referenced in progress index but file not on disk.** The progress index.json references `session-013.md` for the lf-3-3 browser verification task, but this file does not exist in the progress directory. This is a minor bookkeeping gap; the task status is correctly tracked in the task index, and the session note likely was not written because the browser verification was done interactively. However, it causes `progress-manager.js get-latest` to error when requesting the most recent sessions.

**L3. Test file location inconsistency.** The `useFieldVisibility.test.tsx` is placed in `src/hooks/__tests__/`, while the co-located pattern elsewhere in the hooks directory places tests directly alongside the hook (e.g., `src/hooks/useSvgSprite.test.tsx`, `src/hooks/useChildrenFieldValue.test.tsx`). Similarly, the `FieldRenderer` integration test is in `src/components/fields/__tests__/FieldRenderer.test.tsx`. The Phase 2 review (L2) noted the same `__tests__` subdirectory pattern for TabsField.test.tsx. This is becoming a second convention in the codebase: co-located tests for simple files and `__tests__` subdirectories for additional integration test files. If this is intentional, it should be documented in the style guide.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | FAIL | 2 errors: `preserve-manual-memoization` in EditorStateContext.tsx:115, `globals` in useFieldVisibility.test.tsx:97 |
| Tests | PASS | 671/671 passing across 48 test files (15 new tests from this phase) |
| Build | PASS | Production build successful, 590.79 kB JS bundle |

## What's Good

The subscription registry design is well-reasoned. Using `useRef` for the Map avoids the classic mistake of putting subscription metadata in React state, which would cause unnecessary re-renders of the entire provider tree every time a field mounts or unmounts. The cleanup logic in the unsubscribe function (deleting empty Sets from the Map) prevents memory leaks from accumulating over the lifetime of the application.

The `useFieldVisibility` hook is cleanly structured with good separation of concerns. The `useMemo` for `watchPath` with `sectionKey` as a dependency is a thoughtful optimization that prevents re-subscriptions when the parent component re-renders with a structurally identical but referentially different path array. The hook correctly reads the initial value synchronously (via `getFieldValue` in `useState`), then subscribes for subsequent updates, and cleans up via the returned `useEffect` destructor. This subscribe-on-mount / unsubscribe-on-unmount lifecycle is textbook correct.

The FieldRenderer integration is minimal and non-invasive: a single hook call and an early return. The hook is called unconditionally (obeying the rules of hooks) and handles the no-showWhen case internally by returning `true`. The existing co-located test file was updated with a `vi.mock` to isolate the field-type rendering tests from the visibility system, which is the right separation of test concerns.

The ValidationContext already handles showWhen correctly for both root-level fields and fields inside tabs, with 6 dedicated tests covering condition-met, condition-not-met, and nonexistent-field-reference scenarios at both section and tab levels. This was done in Phase 1 and remains solid.

The showcase YAML example is well-chosen: a select field controlling visibility of two mutually exclusive fields (URL and Page), which is the canonical real-world use case for conditional fields and directly mirrors the spec's example.

## Recommendations

The two lint errors (M1 and M2) should be fixed before proceeding. Both are resolvable with targeted eslint-disable comments, which is appropriate here since the flagged patterns are intentional. For M1, adding `// eslint-disable-next-line react-hooks/preserve-manual-memoization` above the `useMemo` at EditorStateContext.tsx:115 is the simplest fix. For M2, adding `// eslint-disable-next-line react-hooks/globals` above the assignment at useFieldVisibility.test.tsx:97 is sufficient for test code.

The stale closure concern (H1) should be addressed before the subscription API is used by any consumer beyond `useFieldVisibility`. The simplest fix is adding a JSDoc comment on `getFieldValue` warning that it reflects committed state, not in-flight state, and that subscription callbacks should use the value parameter they receive. The more robust fix (a `sectionsRef` that's updated synchronously) would make the API safer for future consumers but is not strictly necessary for the current showWhen use case.

The missing session-013.md file (L2) should be created to maintain bookkeeping consistency, since the progress index references it.

## Recommendation: REQUEST_CHANGES

The two lint errors are the blocking concern. The `preserve-manual-memoization` error in EditorStateContext.tsx affects production code and the `globals` error in useFieldVisibility.test.tsx prevents a clean `npm run lint`. Both are straightforward one-line suppression fixes. The H1 stale closure issue does not cause bugs in the current code but should be addressed with at minimum a documentation fix (JSDoc warning) to prevent future misuse of the `getFieldValue` API within subscription callbacks. Once these items are resolved, Phase 3 is ready to approve.
