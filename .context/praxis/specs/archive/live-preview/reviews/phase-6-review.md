# Code Review: live-preview - Phase 6: Scroll-to-Section

## Summary

Phase 6 implements scroll-to-section functionality so that when a user opens a section accordion in the editor, the preview iframe scrolls to the corresponding section. The phase consists of two tasks: lp-6-1 (detect accordion open and send scroll message) which was implemented, and lp-6-2 (handle scroll timing with in-flight renders) which was correctly superseded since the `queuedScrollTarget` / `flushQueuedScroll` pattern was already implemented in preview.ts during lp-4-2.

The changeset adds 283 lines across 4 production files and 1 test file (plus progress/task metadata). The implementation introduces a `PreviewScrollContext` to avoid prop drilling, detects single-section expansion via a `prevExpandedRef` comparison in a `useEffect`, and sends a `wce:scroll` postMessage through the existing preview communication channel. Edge cases (collapse, bulk expand, nested lists, preview disabled) are all handled and tested.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/contexts/PreviewScrollContext.tsx` | +26 new context | PASS |
| `src/App.tsx` | +10/-2 provider wiring | PASS |
| `src/components/ComponentList.tsx` | +24 scroll detection | PASS |
| `src/components/ComponentList.test.tsx` | +172 new tests | PASS |
| Progress/task metadata | +11/-4 | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

No high-severity issues found.

### Medium

**M1: Redundant `isRootLevel` and `isNested` variables for the same concept**

In `ComponentList.tsx`, line 73 introduces `const isRootLevel = path.length === 0` while line 137 (pre-existing) has `const isNested = path.length > 0`. These are logical inverses of each other, meaning the component now has two variables expressing the same concept from opposite perspectives. This is not a bug, but it adds cognitive overhead for readers who need to recognize that `isRootLevel === !isNested`. Consolidating to a single variable (either `isRootLevel` or `isNested`) would be cleaner.

**M2: `prevExpandedRef` initializes as empty Set, potentially causing a false scroll on first render**

In `ComponentList.tsx` line 72, `prevExpandedRef` is initialized as `new Set<string>()` (empty). The initial value of `expandedValues` (line 69) is also an empty array `[]`. Since the auto-expand effect (lines 77-84) runs on mount and may add newly detected section IDs to `expandedValues`, and the scroll detection effect (lines 89-104) also runs on mount, the scroll detection could fire for sections that are auto-expanded on mount (when `initialSections` already has sections that were previously expanded in a parent re-render). In the normal flow this is acceptable because auto-expansion only triggers for genuinely new sections and the user would expect the preview to scroll to a newly added section. However, this interaction between the two effects relies on React's guarantee that effects run in declaration order. While React does guarantee this, the coupling between the two effects is implicit rather than explicit and could surprise a future maintainer who reorders them.

### Low

**L1: The `noop` callback in App.tsx could be simplified**

Lines 64-66 of `App.tsx` create a separate `noop` callback via `useCallback(() => {}, [])` and then conditionally pass either `scrollToSection` or `noop` to the provider based on `previewEnabled`. The `PreviewScrollContext` already has a built-in noop default (line 6 of the context file). When preview is disabled, the `PreviewScrollProvider` could simply receive the `scrollToSection` callback unconditionally, since `previewRef.current` will be null when the `PreviewPanel` is not rendered, and `previewRef.current?.sendMessage(...)` will be a no-op via optional chaining. This would eliminate the `noop` variable entirely.

However, the current approach is defensively correct (avoids even the overhead of creating a message object and evaluating the optional chain), and the intent is clear. This is a style preference, not a correctness issue.

**L2: Test for noop context uses indirect assertion**

The "does not send scroll message when preview is disabled" test (lines 603-625) uses the `Wrapper` component (which does not include `PreviewScrollProvider`) and asserts that expanding a section does not throw an error and that a field is visible afterward. While this correctly validates that the noop default works, it cannot assert that `scrollToSection` was not called (since there is no mock to check). The test adequately demonstrates that the absence of a provider does not break the component, which is the important thing to verify.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | Clean |
| Tests | PASS | 85 files, 1272 tests passing (7 new) |
| Build | PASS | Clean production build |

## What's Good

The architectural decision to use a React context rather than prop drilling is the right call. `scrollToSection` needs to travel from `AppContent` (which holds the preview iframe ref) down through intermediate components that have no use for it before reaching `ComponentList`. A context makes this dependency explicit without coupling the intermediaries.

The `prevExpandedRef` comparison pattern for detecting single-section expansion is clean and handles the edge cases well. Collapsing a section produces zero newly expanded items, bulk "Expand All" produces multiple, and only a single expansion triggers scroll. This logic is simple, easy to reason about, and correctly filters out the noise.

The lp-6-2 supersession was the right decision. The `queuedScrollTarget` and `flushQueuedScroll` pattern in `preview.ts` (implemented during lp-4-2) already handles the scroll-timing-with-in-flight-renders concern. Implementing lp-6-2 as a separate task would have been redundant.

Test coverage is thorough. All seven tests cover the documented edge cases: single expand, collapse, bulk expand, nested list, newly added section, and the noop default path. The test for newly added sections is particularly well-designed, verifying the integration between the auto-expand effect and scroll detection without coupling to the auto-generated UUID format (it checks `typeof` instead of an exact ID match).

The integration with the existing preview.ts scroll handler is seamless. The `CSS.escape()` call in `executeScroll` prevents injection through crafted section IDs, and the `requestAnimationFrame` wrapper gives the browser a frame to settle DOM changes before scrolling.

## Recommendations

1. Consider consolidating `isRootLevel` and `isNested` into a single variable (M1). This is a small cleanup that could be done in Phase 7 polish (lp-7-4).

2. The effect ordering dependency noted in M2 is worth a brief inline comment so future maintainers understand that the auto-expand effect must run before the scroll detection effect.

## Recommendation: APPROVE

This is a clean, well-tested implementation of a straightforward feature. There are no security issues, no correctness bugs, and no missing edge cases. The medium-severity items are minor code clarity improvements that do not warrant blocking the phase. They can be addressed as part of Phase 7 polish if desired.
