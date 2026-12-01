# Code Review: wordpress-fields - Phase 5.5 (Provider Refactor)

## Summary

Phase 5.5 refactored the CMS provider architecture from a "provider holds all state" model to a "provider supplies tools, consumers own their state" model. The original `CmsContextValue` contained four domain sub-objects (`mediaLibrary`, `contentSearch`, `oEmbed`, `richTextEditor`) that managed search state maps, oEmbed preview caches, and debounce timers on behalf of all consumers. The new interface is a thin service locator with five top-level members: `apiFetch`, `openMediaPicker`, `editor`, `capabilities`, and `available`. The state and debounce logic that used to live in the provider was extracted into two standalone hooks (`useContentSearch`, `useOEmbedPreview`) that each hook instance owns independently.

This refactor was motivated by a cross-consumer state clobbering bug discovered during Phase 5 (task wf-5-6) where multiple relational field instances sharing the same provider-level search engine would overwrite each other's results. The new architecture makes this class of bug structurally impossible since each field component mounts its own hook instance with isolated `useState` and `useRef`.

Six tasks completed across seven commits (plus one pause commit), with one deviation (wf-5.5-6 mocked `useContentSearch` at the module boundary in field tests rather than routing through `apiFetch`). The deviation is well-reasoned and improves test isolation. Net change is +1,548/-986 lines across 41 files, resulting in a simpler architecture despite the positive line count because the new standalone hooks are smaller than the provider code they replaced.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/contexts/CmsContext.tsx | Removed 6 interfaces, 4 hook functions; simplified to tools-only shape | PASS |
| src/contexts/WordPressProvider.tsx | -158 lines; removed search/oEmbed state, timers, `mapSearchResult` | PASS |
| src/contexts/DevCmsProvider.tsx | -14 lines; simplified to flat tools-only shape | PASS |
| src/test/TestCmsProvider.tsx | -34 lines; replaced domain partials with flat props, added `useMemo` | PASS |
| src/hooks/useContentSearch.ts | +72 new file; standalone debounced search hook | PASS |
| src/hooks/useOEmbedPreview.ts | +56 new file; standalone debounced oEmbed preview hook | PASS |
| src/hooks/useContentSearch.test.tsx | Rewritten with 11 tests covering debounce, cancellation, mapping | PASS |
| src/hooks/useOEmbedPreview.test.tsx | +237 new file; 10 tests covering debounce, errors, isolation | PASS |
| src/components/fields/PostObjectField.tsx | Import change: `useContentSearch` from hook | PASS |
| src/components/fields/TaxonomyField.tsx | Import change: `useContentSearch` from hook | PASS |
| src/components/fields/UserField.tsx | Import change: `useContentSearch` from hook | PASS |
| src/components/fields/MenuField.tsx | Import change: `useContentSearch` from hook | PASS |
| src/components/fields/ImageField.tsx | `useMediaLibrary()` replaced with `useCms()` + `available.media` | PASS |
| src/components/fields/FileField.tsx | `useMediaLibrary()` replaced with `useCms()` + `available.media` | PASS |
| src/components/fields/GalleryField.tsx | `useMediaLibrary()` replaced with `useCms()` + `available.media` | PASS |
| src/components/fields/*.test.tsx (7 files) | Updated to new provider props / module-level mock pattern | PASS |
| src/contexts/CmsContext.test.tsx | Rewritten for new interface shape | PASS |
| src/contexts/WordPressProvider.test.tsx | Rewritten with 19 tests for tools-only interface | PASS |
| src/contexts/DevCmsProvider.test.tsx | Updated for `available.media`/`available.editor` | PASS |
| src/test/TestCmsProvider.test.tsx | Rewritten for flat prop interface | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `TestCmsProvider` `useMemo` with object reference dependencies**

In `/data/projects/wp-component-editor/src/test/TestCmsProvider.tsx` (line 55), the `useMemo` dependency array includes `editor`, `capabilities`, and `available`, which are object props. If a parent component passes inline object literals like `editor={{ getContent: mockFn }}`, React's referential equality check will see a new object on every render, defeating the memoization. This is a test-only utility so the impact is negligible in practice, since test components rarely re-render unexpectedly. But it's worth noting that the `useMemo` provides a false sense of stability for object props passed inline. The old implementation did not use `useMemo` at all and was arguably more honest about the situation.

Severity is medium rather than high because this only affects test infrastructure and no production code paths are involved.

**M2: `useContentSearch` sets loading immediately, but debounce delays the actual fetch**

In `/data/projects/wp-component-editor/src/hooks/useContentSearch.ts` (line 45), `setLoading(true)` is called synchronously when `search()` is invoked, but the actual API call happens 300ms later inside the `setTimeout`. This means `loading` is `true` for the entire debounce period even though no network request is in flight. If the user types rapidly, `loading` will flicker to `true` on every keystroke even though only the last keystroke's search will execute. The same pattern exists in `useOEmbedPreview` (line 31).

This is the same behavior as the original provider implementation, so it is not a regression. Whether this is the desired UX depends on the field component's behavior: if the SearchCombobox shows a spinner when `loading` is `true`, users will see a spinner for the entire typing + debounce period, which is actually reasonable feedback that "a search is pending." This is noted as medium because it is a known trade-off rather than a bug.

### Low

**L1: `apiFetch` in `WordPressProvider` uses non-null assertion without guard**

In `/data/projects/wp-component-editor/src/contexts/WordPressProvider.tsx` (line 112), `window.wp!.apiFetch!({ path })` uses non-null assertions. If `apiFetch` is called before `window.wp` is loaded (which is possible since `apiFetch` is exposed via the context immediately, while `wp.media` and `wp.editor` have `available` guards), it would throw a runtime error. In practice this is unlikely because WordPress enqueues `wp-api-fetch` as a dependency of the plugin's script, and the provider is only mounted inside the WordPress admin. The media picker and editor have explicit `available` checks, but `apiFetch` does not have an equivalent gate.

This existed in the old implementation too (the search engine and oEmbed fetcher both called `window.wp!.apiFetch!`), so it is not a regression. A future improvement could add an `available.api` flag or wrap the call with a graceful error.

**L2: Unused type exports in CmsContext**

`SearchOptions` and `SearchResult` are exported from `CmsContext.tsx` but are now only consumed by `useContentSearch.ts`. Similarly, `OEmbedResult` is only consumed by `useOEmbedPreview.ts`. These types could theoretically be co-located with their hooks, but keeping them in `CmsContext` is defensible since they define the CMS abstraction layer's data shapes and will be needed by Phase 6's content field components.

**L3: No `clearResults` on debounce cancellation in `useContentSearch`**

When `search()` is called rapidly, the previous timer is cleared via `clearTimeout`, but the results from any prior completed search remain in state until the new search resolves. If a user types "hel" (search fires, results arrive), then types "hello world" before the debounce fires again, the stale results for "hel" remain visible until the new search for "hello world" completes. This is standard debounce behavior and likely desired, but worth noting if result freshness matters.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | 0 errors |
| Lint | N/A | No separate lint command configured |
| Tests | PASS | 1014/1014 passing across 70 test files |
| Build | PASS | 737.14 kB bundle |

## What's Good

The architectural change is clean and well-motivated. The cross-consumer state clobbering bug that triggered Phase 5.5 is now structurally impossible because each hook instance owns isolated state. The provider went from being a stateful service layer to a thin tool belt, which is the right abstraction boundary for a CMS provider.

The decomposition into six ordered tasks was excellent. Starting with the interface redefinition (wf-5.5-1) and using TypeScript's error output as a natural task list for subsequent migrations was an elegant sequencing strategy. The fact that all six tasks passed on first attempt with zero retries reflects how well the plan was structured.

The standalone hooks (`useContentSearch` at 72 lines, `useOEmbedPreview` at 56 lines) are simpler than the provider code they replaced because they don't need keyed-instance machinery. Each hook is self-contained with its own debounce timer, state, and cleanup, making the code easy to reason about.

Test coverage is thorough. The hook tests cover debounce timing, last-wins cancellation, error handling, independent instance isolation, empty query handling, and unmount cleanup. The 21 combined tests between the two hook test files provide strong behavioral contracts. The WordPressProvider tests were completely rewritten to exercise the new interface with 19 tests covering `apiFetch`, `openMediaPicker`, `editor`, `capabilities`, `available`, and reactive availability detection.

The deviation in wf-5.5-6 (mocking `useContentSearch` at the module level in field tests rather than routing through `apiFetch`) is the correct architectural choice. The hook has its own thorough test suite, so field tests should mock at the hook boundary to stay focused on rendering and interaction behavior. This is good separation of concerns.

The old interface types (`MediaLibraryHook`, `ContentSearchEngine`, `ContentSearchHook`, `OEmbedHook`, `RichTextEditorHook`, `ContentSearchState`) were fully removed with no stale references remaining anywhere in the source tree.

## Recommendations

The three medium/low items identified above are all either pre-existing patterns carried forward from the old implementation or test-only concerns. None warrant blocking the phase or creating fix tasks. They are worth keeping in mind for Phase 6 (Content Fields) where the same hooks will be consumed by new components:

1. When implementing the oEmbed field in Phase 6, consider whether the "loading during debounce" behavior (M2) gives the right UX signal, or whether loading should only be set once the timer fires and the actual fetch begins.

2. When implementing WysiwygField in Phase 6, consider whether `apiFetch` needs an availability guard (L1) or whether the WordPress script dependency chain makes it safe to assume `wp.apiFetch` is always present when the provider is mounted.

3. The observation from the pause session that `useContentSearch` and `useOEmbedPreview` share a common shape (debounced API call, local state, timer cleanup) remains valid. If Phase 6 introduces a third hook following this pattern, extracting a `useDebouncedApiFetch` primitive would be appropriate.

## Recommendation: APPROVE

Phase 5.5 is a well-executed architectural refactor that eliminates a real bug class (cross-consumer state clobbering), simplifies the provider interface (333 to 175 lines in WordPressProvider), and establishes clean patterns for the remaining content field work. All validations pass, test coverage is comprehensive (1,014 tests), the deviation is well-reasoned, and no issues at critical or high severity were found. The medium-severity items are known trade-offs rather than bugs, and the low-severity items are pre-existing patterns that do not regress.
