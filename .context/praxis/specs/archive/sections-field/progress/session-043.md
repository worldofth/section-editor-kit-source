## Session 43 - 2026-03-13T23:30:00Z DEVIATION SESSION

### Task: sf-12-6 - Browser test — live preview with tabs (fragments + full reload)
**Status**: passed
**Complexity**: 1hr -> actual: 1hr (two attempts, but fix was small)

### What was done

This task was originally scoped as a pure browser test verifying that live preview works correctly with tabs-at-root configurations, covering both fragment updates and full-page reloads triggered by settings field changes. The first browser test attempt uncovered a real bug: after a full reload caused by changing `bg_color` (a `triggersPreviewRefresh` field), subsequent fragment preview updates stopped working entirely. The preview iframe went dark for incremental changes.

The root cause was traced to ES module caching in the browser. When `PreviewPanel.tsx` performs a full reload via `document.open()`/`document.write()`/`document.close()`, the `<script type="module" src="...">` tag in the rewritten HTML is recognized by the browser's module loader as already loaded. The module's top-level `initPreview()` call is therefore not re-executed, which means the `postMessage` listener that handles fragment updates is never re-established. The preview iframe silently stops responding to messages.

The fix touched two files. In `src/preview/preview.ts`, `initPreview()` was made idempotent by storing its cleanup function on `window.__wcePreviewCleanup`. On re-entry, it tears down the previous initialization before setting up new listeners. In `src/components/PreviewPanel.tsx`, after `document.write()` completes on a full reload, the code now replaces parser-inserted `<script type="module">` tags with dynamically-created script elements that have cache-busted URLs (appending `?_wce_r=N`), forcing the browser to treat them as fresh modules and re-execute. An abort signal check was also added after `response.text()` to prevent stale reload responses from clobbering newer content.

Two new test files were updated. `src/preview/preview.test.ts` gained a test for idempotent re-initialization of the preview script. `src/hooks/usePreview.test.ts` gained a test verifying that fragment updates continue to work after a full reload cycle.

The second browser test attempt passed all four checkpoints: initial preview render, fragment update before reload, full reload via settings field change, and the critical regression scenario of fragment update after full reload.

### Deviations from Plan

**Expected approach:**
The task brief described this as a pure browser test with no code changes expected. The browser test would verify that the Phase 12 fixes (sf-12-1 through sf-12-5) correctly handle live preview with nested tabs paths.

**Reality required:**
The browser test exposed a bug in the preview reload mechanism that was independent of the nested path fixes. ES module caching prevented the preview script from re-initializing after `document.write()` rewrites the iframe content, breaking the `postMessage` channel permanently after the first full reload.

**Why the deviation:**
This bug only manifests when a full reload actually occurs followed by a fragment update, a sequence that was not tested in earlier phases. The Phase 12 fixes addressed path resolution and dirty tracking, but the reload mechanism itself had a latent defect. The previous browser test in sf-12-5 tested the loading pulse fix but did not test the post-reload fragment update scenario because its focus was the spinner stopping.

**What assumption was wrong:**
The plan assumed that the `document.write()` reload path was fully functional from the original live preview implementation. It worked for the initial load and for subsequent full reloads in isolation, but the interaction between module caching and the `postMessage` listener lifecycle had never been exercised in a test that combined reload followed by fragment update.

**What this teaches us:**
Browser module caching is an invisible failure mode for `document.write()` approaches. The module loader considers URL identity as the cache key, so rewriting the DOM does not cause re-execution. This is a well-known browser behavior but it creates a subtle trap when using `document.open()/write()/close()` to refresh iframe content that includes module scripts. The cache-busting query parameter approach is the standard workaround.

**Impact on remaining tasks:**
No remaining tasks are affected. This was the final task in Phase 12 and the fix is self-contained.

### Validations
- Type-check: PASS
- Tests: PASS (1441 tests across 88 files)
- Browser: PASS (4/4 checkpoints on second attempt)

### Files changed
- `src/preview/preview.ts` (+22/-1) - Idempotent `initPreview()` with `window.__wcePreviewCleanup` storage
- `src/components/PreviewPanel.tsx` (+20) - Cache-busted module script re-injection after `document.write()`, abort guard
- `src/preview/preview.test.ts` (+36) - Test for idempotent re-initialization
- `src/hooks/usePreview.test.ts` (+55) - Test for fragment updates after full reload

### Learnings
- Pattern discovered: When using `document.open()/write()/close()` to reload iframe content, any `<script type="module">` tags pointing to previously-loaded URLs will be silently skipped by the browser's ES module loader. The workaround is to dynamically create new script elements with cache-busted URLs.
- Gotcha found: `document.write()` parser-inserted scripts vs dynamically-created scripts behave differently with respect to module caching. Parser-inserted scripts are deduplicated by URL; dynamically-created ones with unique URLs force fresh loads.
- Integration point: The `window.__wcePreviewCleanup` pattern ensures that even if the cache-busting fails or a module is somehow re-executed without cleanup, the preview script handles double-initialization gracefully.

### Next action
- All Phase 12 tasks are now complete. Check whether this completes the entire sections-field spec.

---
