# Code Review: live-preview - Phase 5: Live Update Pipeline

## Summary

Phase 5 implements the complete live update pipeline connecting the React editor to the WordPress preview iframe. It spans 7 tasks (lp-5-1 through lp-5-7, including 3 tasks added mid-phase) and adds approximately 2,128 lines across 37 files. The work includes bidirectional dirty-section tracking in the history manager, a `usePreview` hook orchestrating debounced updates, initial full-page preview loading via `fetch()` + `document.write()`, fragment-based incremental updates, section topology management (add/remove/reorder), and a navigation prevention fix.

The implementation quality is generally strong: the watermark-based dirty tracking is elegant, the three-step topology management (remove, insert, reorder) correctly preserves DOM state, and the `document.write()` approach for initial load is the right call given the authentication and origin constraints. Test coverage is thorough with 408 lines of new `usePreview` tests, extensive topology tests in `preview.test.ts`, and good PHP test coverage for the controller fixes.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/historyManager.ts` | +20/-5 bidirectional scan | PASS |
| `src/lib/historyManager.test.ts` | +156/-4 new test cases | PASS |
| `src/hooks/usePreview.ts` | +138 new hook | WARN |
| `src/hooks/usePreview.test.ts` | +408 new test suite | PASS |
| `src/components/PreviewPanel.tsx` | +125/-4 initial load + status UI | WARN |
| `src/components/PreviewPanel.test.tsx` | +115/-7 | PASS |
| `src/preview/preview.ts` | +59/-8 topology management + nav fix | PASS |
| `src/preview/preview.test.ts` | +287/-17 topology + nav tests | PASS |
| `src/preview/types.ts` | +1 `allSectionIds` field | PASS |
| `src/App.tsx` | +17/-3 wiring | PASS |
| `src/index.css` | +5 animation keyframe | PASS |
| `PreviewController.php` | +21 query context fixes + view sharing | PASS |
| `PreviewControllerTest.php` | +87 new PHP tests | PASS |
| `content-page.blade.php` | +1/-1 isset check | PASS |
| `wce-sections.blade.php` | +7/-7 container + fallback | WARN |
| `site/.../vendor` (symlink) | +1 | FAIL |

## Issues by Severity

### Critical

No critical issues found.

### High

**H1: Committed vendor symlink pointing to Docker container path**

File `site/web/app/plugins/wp-component-editor/vendor` is a symlink tracked in git, pointing to `/var/www/html/web/app/plugins/wp-component-editor/vendor`. This is a Docker container-internal path that does not exist on the host filesystem. It was committed in the lp-5-5 changeset. Tracking a symlink to a container-internal path in version control is problematic: it will break on any machine that does not have that exact Docker volume mount, and it exposes internal infrastructure details. The vendor directory should be in `.gitignore` (like most PHP `vendor/` directories), not committed as a symlink.

### Medium

**M1: Lint error -- `setStatus('debouncing')` called synchronously in effect body**

The `react-hooks/set-state-in-effect` rule flags line 82 of `src/hooks/usePreview.ts` where `setStatus('debouncing')` is called synchronously at the top of the debounce effect, outside the timeout callback. While this works correctly in practice (it does not cause cascading renders because React batches the state update with the effect), it violates the project's lint configuration. The lint output shows 1 error and 1 warning from Phase 5 code.

Fix approach: move the `setStatus('debouncing')` call into a `queueMicrotask()` or use a ref-based status that the component reads, or restructure to avoid the synchronous setState. Alternatively, if the team considers this a valid pattern, add an eslint-disable comment with a justification.

**M2: Unused eslint-disable directive in PreviewPanel.tsx**

Line 115 of `src/components/PreviewPanel.tsx` has `// eslint-disable-next-line react-hooks/exhaustive-deps` but no lint problem is reported on the next line. This suggests the suppression was needed at one point but the dependency array now satisfies the rule, or the rule configuration changed. The unused directive generates a lint warning.

**M3: `usePreview` message listener does not validate event origin**

The `usePreview` hook's message event handler (line 99-121 of `src/hooks/usePreview.ts`) listens for `wce:status` messages from the preview iframe but does not check `event.origin`. While the preview iframe runs at the same origin (thanks to the `document.write()` approach), the lack of origin validation means any same-page script or browser extension posting a `{ type: 'wce:status', status: 'ready' }` message could advance the watermark or alter the hook's status. The iframe-side code in `preview.ts` correctly validates `event.origin !== config.adminOrigin`, so the asymmetry stands out. This is defense-in-depth, not a direct vulnerability, since the iframe content is same-origin by design.

**M4: `initialSectionsRef` pattern is confusing and potentially stale**

In `PreviewPanel.tsx` (lines 46-49), `initialSectionsRef` is initialized with `useRef(sections)` and then kept in sync via a separate `useEffect`. The comment says "capture sections at mount time so subsequent edits don't re-trigger the load," but the effect on line 47-49 keeps updating the ref on every render. If the intent is to use mount-time sections for the initial POST, the `useEffect` that syncs the ref is working against that goal. In practice, the initial load effect runs immediately after mount (before any re-renders), so the ref happens to hold the correct value. But the code communicates contradictory intent. The ref sync effect should be removed, or the approach should use a different strategy that makes the intent clear.

### Low

**L1: Non-null assertions in `loadPreview()` where guard already checked**

Lines 67, 74 of `PreviewPanel.tsx` use `restUrl!` and `nonce!` with TypeScript non-null assertions even though the guard on line 52 (`if (postId === undefined || !nonce || !restUrl) return`) already narrows them. The assertions are technically correct (the function is declared inside the effect after the guard), but TypeScript cannot narrow captured variables inside nested async functions. A cleaner pattern is to capture the narrowed values as `const` locals before the async function declaration.

**L2: `wce-sections.blade.php` uses `!empty()` but `content-page.blade.php` uses `isset()` for the same variable**

The `content-page.blade.php` check uses `isset($_wce_preview_sections)` to decide whether to include the sections partial, while `wce-sections.blade.php` uses `!empty($_wce_preview_sections)` to decide the data source. Session 18 notes explain the `isset()` vs `!empty()` distinction is intentional (empty array from "all sections deleted" should still render the container). The behavior is correct, but the asymmetry requires the reader to understand the subtle difference. A brief comment in the Blade template explaining why `!empty()` is correct here (non-empty means "use preview data") while `isset()` is correct in content-page (any preview data, even empty, means "use sections partial") would help future maintainers.

**L3: Progress bar animation could be more accessible**

The progress bar uses a CSS animation (`preview-progress`) that loops infinitely while the preview is updating. Users with `prefers-reduced-motion` set would still see this animation. Consider adding `@media (prefers-reduced-motion: reduce)` to either pause the animation or replace it with a static indicator.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | FAIL | 1 error (`setStatus` in effect body), 1 warning (unused eslint-disable) |
| Tests | PASS | 85 files, 1265 tests passing |
| Build | PASS | Clean production build |
| PHP tests | Not run | Requires Docker containers |

## What's Good

The watermark-based dirty-section tracking in `historyManager.ts` is an elegant design that cleanly separates concerns: the history layer knows what changed, and the preview layer just asks "what's dirty since my last snapshot?" The three-case logic (forward, backward, equal) with the ring buffer eviction guard handles all edge cases correctly and is well-tested.

The `document.write()` approach for initial preview loading is the right architectural choice. The session notes show genuine exploration of alternatives (hidden forms, blob URLs) before arriving at this solution, and the reasoning about authentication headers and origin inheritance is sound.

The three-step topology management in `preview.ts` (remove stale, insert/update, reorder) is carefully designed to preserve DOM state during updates. The insertion logic that scans forward for the next existing sibling to find the correct `insertBefore` reference node is correct. The reorder step only runs when the order actually differs, avoiding unnecessary DOM mutations.

Test coverage across all layers is thorough. The `usePreview` test suite covers the complete status lifecycle, watermark advancement, error recovery, cleanup, and edge cases like empty dirty sets and missing template paths. The preview.ts topology tests cover removal, insertion at various positions, empty containers, reordering, and combined operations in a single update.

The `enabled` gate on `usePreview` is a clean solution to the React hooks ordering constraint, documented well in the deviation notes.

## Recommendations

1. Remove the committed vendor symlink from git tracking (H1). This is the only item that should be addressed before merging.

2. Fix the lint error and warning (M1, M2). The `setStatus('debouncing')` call could be restructured to satisfy the lint rule, and the unused eslint-disable directive should be removed.

3. Consider adding origin validation to the `usePreview` message handler (M3) for defense-in-depth consistency with the iframe side.

4. Clean up the `initialSectionsRef` pattern (M4) by either removing the sync effect (if mount-time capture is truly intended) or adding a comment explaining why the sync is needed.

## Recommendation: REQUEST_CHANGES

The committed vendor symlink (H1) should be removed from git tracking before this phase is considered clean. The lint failures (M1, M2) should also be fixed since the project enforces lint as a validation gate. The remaining medium and low items are improvements that can be addressed in Phase 7 polish or as part of review fixes, at the team's discretion.
