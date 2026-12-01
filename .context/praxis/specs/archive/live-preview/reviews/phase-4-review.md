# Code Review: live-preview - Phase 4: Preview JS

## Summary

Phase 4 builds the client-side preview infrastructure that runs inside the server-rendered preview iframe. Three commits (cb508e8 through 152c622) across three tasks add a new `src/preview/` module with a postMessage-based communication protocol, navigation prevention, rendering-aware scroll queueing, and PHP-side script injection into the preview page. The preview bundle is framework-free vanilla TypeScript at 1.77 kB, compiled as a separate Vite entry point alongside the main React editor bundle.

The TypeScript module (`preview.ts`) reads its configuration from a JSON config tag injected by the PHP controller, listens for `wce:update` and `wce:scroll` messages from the editor parent frame with origin validation, fetches rendered fragment HTML from the server with nonce authentication, replaces DOM sections via `outerHTML`, and reports status back to the parent. Navigation prevention intercepts link clicks via event delegation, and scroll requests are queued during in-flight renders with last-write-wins semantics and `requestAnimationFrame` paint-timing deference.

On the PHP side, `PreviewController::injectPreviewScripts()` builds a config JSON tag and module script tag, injecting them before `</body>` in the rendered full-page HTML. `AssetLoader::getPreviewScriptUrl()` reads the Vite build manifest for the preview entry point.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/preview/types.ts` | +30 (new) | PASS |
| `src/preview/preview.ts` | +138 (new) | WARN |
| `src/preview/preview.test.ts` | +610 (new) | PASS |
| `vite.config.ts` | +4/-1 | PASS |
| `includes/PreviewController.php` | +35 | PASS |
| `includes/AssetLoader.php` | +15 | PASS |
| `wp-component-editor.php` | +1/-1 | WARN |
| `tests/AssetLoaderTest.php` | +69 (new) | PASS |
| `tests/PreviewControllerTest.php` | +139 | PASS |
| `tests/ScriptModuleTagTest.php` | +20 | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

No high-severity issues found.

### Medium

**M1: `postMessage` uses wildcard target origin (`'*'`)**

The `sendStatus` function at `preview.ts:29` sends status messages to the parent frame using `window.parent.postMessage(message, '*')`. This means the status messages (which include the `'ready'`, `'rendering'`, and `'error'` strings, plus error message details) are broadcast to any parent window, regardless of origin. If the preview page were loaded in an iframe on a malicious site, that site could receive status messages and error details.

The practical risk is low because the preview endpoint requires authentication (logged-in WordPress user with `edit_post` capability) and nonce verification, so a third-party site cannot load the preview page in an iframe and get useful content. However, using a specific target origin is a best practice. The `config.adminOrigin` is already available and could be passed as the second argument to `postMessage` instead of `'*'`.

Location: `src/preview/preview.ts:29`

**M2: `wce-preview-script` handle in `script_loader_tag` filter is dead code**

In `wp-component-editor.php:77`, the `script_loader_tag` filter was extended to include `'wce-preview-script'` alongside `'wce-editor-script'`. However, the preview script is never enqueued via `wp_enqueue_script`. Instead, `PreviewController::injectPreviewScripts()` injects the script tag directly via string replacement. The `wce-preview-script` handle will never pass through the `script_loader_tag` filter in production.

Two new tests in `ScriptModuleTagTest.php` (lines 89-105) test the filter behavior for this handle, but they are testing a code path that never executes in real usage. This is misleading -- it suggests the handle is used when it is not.

Either the handle should be removed from the filter (and the tests deleted), or the preview script should be enqueued via `wp_enqueue_script` on the frontend and the `script_loader_tag` filter should be registered on a broader hook than `admin_enqueue_scripts`. The current approach of direct injection in `injectPreviewScripts()` is actually cleaner since the preview page renders outside the normal WordPress lifecycle, but the dead filter entry should be cleaned up.

Location: `wp-component-editor.php:77`, `tests/ScriptModuleTagTest.php:89-105`

**M3: CSS selector injection via unescaped `sectionId` in `querySelector`**

The `executeScroll` function at `preview.ts:33` and the fragment replacement loop at line 78 both use template literals to build CSS attribute selectors: `` document.querySelector(`[data-section-id="${sectionId}"]`) ``. The `sectionId` values come from two sources: (1) the fragment response keys in `handleUpdate`, and (2) the `sectionId` field of `wce:scroll` messages from the parent.

If a section ID contained characters special to CSS selectors (e.g., `"]`, `\`, double quotes), the `querySelector` call would either fail silently (no match) or behave unexpectedly. In the update path, section IDs come from the server's JSON response where the PHP `htmlspecialchars` on the `data-section-id` attribute sanitizes the HTML context but not the CSS selector context. In the scroll path, section IDs come from the parent frame's postMessage, which is origin-validated but still controlled by the editor's JavaScript.

The practical risk is very low because section IDs are UUIDs generated by the editor (format: `sec-XXXXX`), so they won't contain selector-special characters in practice. However, using `CSS.escape(sectionId)` in the selector would make this robust against unexpected ID formats. This is defensive programming rather than an active vulnerability.

Location: `src/preview/preview.ts:33, 78`

### Low

**L1: `PreviewConfig` type does not include `postId` but PHP injects it**

The PHP `injectPreviewScripts()` method (PreviewController.php:132-137) includes `postId` in the JSON config object, but the TypeScript `PreviewConfig` interface (types.ts:26-30) only declares `fragmentUrl`, `nonce`, and `adminOrigin`. The `postId` field is silently present in the parsed config at runtime but invisible to TypeScript.

Currently, the preview JS does not use `postId` directly (it is embedded in the `fragmentUrl`), so this has no functional impact. However, if a future Phase 5/6 task needs the post ID client-side, a developer might add a redundant mechanism to pass it rather than noticing it is already present. Adding `postId: number` to the `PreviewConfig` interface would make the contract explicit.

Location: `src/preview/types.ts:26-30`, `includes/PreviewController.php:134`

**L2: `DOMContentLoaded` listener at module scope is not cleaned up**

The module-level `DOMContentLoaded` event listener at `preview.ts:136-138` calls `initPreview()` unconditionally but discards the cleanup function it returns. In production, this is correct because the preview page is never torn down (it lives for the lifetime of the iframe). However, this means that if the module is imported in a test environment without first setting `document.head.innerHTML = ''`, it would run `initPreview()` as a side effect. The current tests import `initPreview` directly and manually call it, but if Vitest module caching changes, the module-level listener could fire and interfere with tests.

This is a very minor concern given the current test isolation is working correctly (23/23 passing).

Location: `src/preview/preview.ts:136-138`

**L3: `handleNavClick` does not prevent `form` submissions**

The navigation prevention at `preview.ts:103-108` intercepts clicks on `<a[href]>` elements using event delegation, which is good. However, if a rendered template contains `<form>` elements with `action` attributes, form submissions (from buttons with `type="submit"` or Enter key in inputs) would not be caught. Forms could navigate the iframe away just like links.

The likelihood of Blade templates containing interactive forms in a preview context is low, but for completeness, form submit events could be intercepted with a similar delegation pattern on `document.body.addEventListener('submit', ...)`.

Location: `src/preview/preview.ts:103-108`

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | Clean |
| Tests (JS) | PASS | 1230 tests, 84 files |
| Build | PASS | 2.33s, preview bundle at 1.77 kB |
| PHP Tests | PASS | 145 tests, 367 assertions |

## What's Good

The decision to keep the preview bundle framework-free is sound. At 1.77 kB gzipped to 0.91 kB, this adds negligible overhead to the frontend page. The separation of concerns is clean: the preview module only handles communication, DOM replacement, scroll management, and navigation prevention, with no React dependency.

The closure-scoped state pattern inside `initPreview()` (lines 44-45 for `rendering` and `queuedScrollTarget`) is elegant. Each call to `initPreview()` gets its own encapsulated state, making test isolation trivial without any module-level variable resets. This is a better pattern than the common module-level `let` variables approach.

The rendering-aware scroll queue with last-write-wins semantics is well-designed for the use case. During rapid edits where the user is scrolling between sections while renders are in-flight, only the most recent scroll target matters. The `requestAnimationFrame` deference ensures the browser has committed the new DOM before calculating scroll positions.

The `initPreview()` cleanup function returning the event listener removal callbacks is a clean API for test isolation. The production `DOMContentLoaded` handler ignores the return value (correctly), while tests use it for teardown.

The PHP-side test coverage for script injection is thorough. Using `FakeAssetLoader` with a testable controller subclass keeps tests isolated from the filesystem and manifest, and the decision to parse JSON in assertions (after the json_encode slash-escaping lesson from the first attempt) is the right approach.

Origin validation on the message handler is correctly implemented: `event.origin !== config.adminOrigin` at line 111 rejects messages from any origin other than the configured admin URL. Combined with the nonce passed in the `X-WP-Nonce` header on fetch requests, the communication channel has defense in depth.

The multi-entry Vite configuration is minimal and correct. Switching `input` from a string to an object is the standard Rollup approach and produces separate chunks without shared React/Radix vendor code leaking into the preview bundle.

## Recommendations

For M1, replace `'*'` with `config.adminOrigin` in the `sendStatus` function. This requires threading the `config` reference into `sendStatus`, either by making it a closure parameter or moving `sendStatus` inside `initPreview()`. Since `sendStatus` is already called exclusively from within `initPreview()` or functions defined inside it, the simplest approach is to move `sendStatus` inside the `initPreview()` closure where `config` is already in scope.

For M2, remove `'wce-preview-script'` from the `in_array()` call in `wp-component-editor.php:77`, revert to the original `$handle !== 'wce-editor-script'` check, and remove the two tests in `ScriptModuleTagTest.php` (lines 89-105). If a future task needs the preview script to go through WordPress enqueue, it can add this back.

For M3, wrap the `sectionId` in `CSS.escape()` in both `executeScroll` and the fragment replacement loop. This is a single-line change in two places.

For L1, add `postId: number` to the `PreviewConfig` interface in `types.ts` even if it is not currently used.

L2 and L3 are acceptable as-is and can be addressed opportunistically in Phase 5 or 7.

## Recommendation: APPROVE

The Phase 4 changes are architecturally sound and well-tested. None of the medium-severity items represent active vulnerabilities or correctness bugs. M1 (wildcard postMessage) and M3 (selector escaping) are defense-in-depth improvements that are worth addressing but do not block progress. M2 (dead code) is a cleanup item. All three are quick fixes that could be folded into a Phase 5 task or a dedicated cleanup pass.

The test coverage is comprehensive: 23 JS tests covering initialization, origin validation, type filtering, fetch lifecycle, DOM replacement, error handling, scroll queueing, paint timing, navigation prevention, and cleanup. 11 new PHP tests cover asset loader manifest reading, script injection, config correctness, missing-manifest graceful degradation, and injection ordering. The code is clean, well-structured, and follows the patterns established in earlier phases.
