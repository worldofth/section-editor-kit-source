## Session 12 - 2026-03-09T00:00:00Z RETRY (Attempt 2/3)

### Task: lp-4-3 - Enqueue preview JS in controller response
**Status**: passed
**Complexity**: 1hr
**Previous attempts**: 1
**Last failure**: PHP test failure due to JSON-escaped forward slashes in `assertStringContainsString` — the literal string `/wce-preview/` becomes `\/wce-preview\/` inside JSON output, causing assertion mismatch.

### What was different this time

The first attempt wrote PHP tests that used `assertStringContainsString` to check for URL substrings directly inside the JSON config block. Because `json_encode` escapes forward slashes by default in PHP, the raw HTML contains `\/wce-preview\/` rather than `/wce-preview/`, so the substring match failed. The retry fixed this by parsing the JSON config from the `<script data-wce-preview>` tag and asserting on the decoded PHP values instead, which sidesteps the encoding issue entirely.

### Root cause analysis

PHP's `json_encode` escapes forward slashes (`/` becomes `\/`) for historical XSS-safety reasons. The initial test assumed the JSON output would contain literal unescaped URLs, but that is only true if `JSON_UNESCAPED_SLASHES` is passed. Rather than changing the production code's encoding flags, the fix correctly moved to structured assertions against decoded data.

### What was done

The `AssetLoader` class gained a `getPreviewScriptUrl()` method that reads the Vite manifest for the `src/preview/preview.ts` entry and returns the full plugin-relative URL to the built asset. When the manifest or entry is missing, it returns null so the controller can gracefully skip injection.

`PreviewController::renderFullPage()` now calls a new `injectPreviewScripts()` method after the template has been rendered. This method builds two script tags: a `<script type="application/json" data-wce-preview>` config tag containing `fragmentUrl`, `postId`, `nonce`, and `adminOrigin`, plus a `<script type="module">` tag that loads the preview JS bundle. Both are injected before `</body>` via string replacement. A `createAssetLoader()` factory method was added to allow tests to substitute a fake loader.

The `script_loader_tag` filter in `wp-component-editor.php` was extended from matching a single handle to using `in_array()` against both `wce-editor-script` and `wce-preview-script`, so the preview script also receives the `type="module"` attribute.

A new `AssetLoaderTest.php` file provides 4 tests covering `getPreviewScriptUrl()` for the success path, missing manifest, and missing entry, plus a regression check that `enqueue()` continues to work when the preview entry is present. The existing `ScriptModuleTagTest.php` gained 2 tests for the preview handle. `PreviewControllerTest.php` added 5 new tests with `FakeAssetLoader` and testable controller subclasses, covering config tag injection, module script tag injection, fragment URL correctness (using JSON decode), graceful skip when manifest is missing, and correct ordering before `</body>`.

### Files changed

- `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (+15) — new `getPreviewScriptUrl()` method
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (+35) — `injectPreviewScripts()` and `createAssetLoader()` methods
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (+1, -1) — `in_array()` for module tag filter
- `site/web/app/plugins/wp-component-editor/tests/AssetLoaderTest.php` (new) — 4 tests for asset loader
- `site/web/app/plugins/wp-component-editor/tests/ScriptModuleTagTest.php` (+20) — 2 tests for preview handle
- `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` (+139) — 5 tests with fake loader helpers

### Decisions Made

- Chose to parse JSON and assert on decoded values rather than adding `JSON_UNESCAPED_SLASHES` to the production encoder. This keeps the production code's default XSS-safe encoding intact and makes the tests resilient to any future encoding changes.
- Used a `createAssetLoader()` factory method on the controller rather than constructor injection. This matches the existing pattern in the codebase where the controller is instantiated by the WordPress plugin bootstrap without DI, and keeps the public API unchanged.
- Injected both config and module script tags as a pair before `</body>` rather than using WordPress `wp_enqueue_script`. The preview page is rendered outside the normal WordPress lifecycle, so the standard enqueue hooks are not available.

### Validations
- php-test: FAIL on attempt 1, PASS on attempt 2 (145 tests, 367 assertions)
- browser: PASS (5/5 checkpoints)

### Learnings

- PHP's `json_encode` escapes forward slashes by default. When testing JSON output embedded in HTML, always decode the JSON first rather than doing substring matches on the raw output.
- The preview JS bundle (`preview-CFYJG60b.js`, 1.77 kB) is already built and present in the dist manifest from task lp-4-1, confirming the Vite build config is correctly handling the separate preview entry point.

### Next action

Phase 4 is now complete. The next task is lp-5-1 (extend `getDirtySectionsSince` for bidirectional watermark tracking), which begins Phase 5: Live Update Pipeline. This phase wires the editor's dirty-tracking system to the preview iframe via the postMessage channel established in Phase 4.

---
