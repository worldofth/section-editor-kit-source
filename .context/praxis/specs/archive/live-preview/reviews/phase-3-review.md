# Code Review: live-preview - Phase 3: Preview Controller

## Summary

Phase 3 implements the server-side preview rendering pipeline as a WordPress rewrite endpoint. The `PreviewController` class handles POST requests containing section data, authenticates users, validates input, and dispatches to either full-page rendering (returning a complete themed HTML document) or fragment rendering (returning a JSON map of individually rendered section HTML). The `SectionRenderer` was extended with a static override mechanism that intercepts `getSections()` calls during preview rendering, substituting POSTed data for database data while preserving the existing `ALLOWED_PREFIXES` whitelist validation.

Four commits (88f818d through 311e2bb) across four tasks add 189 lines of production PHP, 698 lines of test PHP, and minor changes to the Blade partial and plugin bootstrap. The feasibility decision point was confirmed: full-page rendering produces theme-faithful HTML with correct header, navigation, footer, styles, and scripts.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `includes/PreviewController.php` | +189 (new) | WARN |
| `includes/SectionRenderer.php` | +30/-1 | PASS |
| `views/partials/wce-sections.blade.php` | +4/-2 | PASS |
| `wp-component-editor.php` | +7 | PASS |
| `tests/PreviewControllerTest.php` | +698 (new) | PASS |
| `tests/SectionRendererTest.php` | +128 | PASS |
| `tests/PluginActivationTest.php` | +11 | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

**H1: No CSRF/nonce verification on the preview endpoint**

The `handleTemplateRedirect` method checks `is_user_logged_in()` and `current_user_can('edit_post', $postId)`, but does not verify a WordPress nonce. The existing `PostMeta::save()` method at `PostMeta.php:22-23` verifies `wp_verify_nonce($_POST['cf_sections_nonce'], 'cf_sections_save')` before writing data, and the `MetaBox` passes a nonce to the React frontend at `MetaBox.php:45`. The preview endpoint accepts POST data from the editor iframe without any CSRF protection.

Since the endpoint is called from the same-origin React editor via `fetch()` (the iframe will POST to `wce-preview/{postId}/full`), the same-origin cookie-based authentication is present. However, without nonce verification, a third-party site could craft a form that POSTs to the preview endpoint while the user has an active WordPress session, potentially causing the server to render arbitrary template data. The practical risk is limited because the response goes to the attacker's page (not the real admin), and the endpoint only reads data, never writes. But it violates WordPress security conventions, and if future phases add any side effects to the preview path, the missing nonce becomes a real vulnerability.

The frontend already has access to a REST nonce via `MetaBox.php:45` (`wp_create_nonce('wp_rest')`). Adding `check_ajax_referer('wp_rest')` or a custom nonce check to `handleTemplateRedirect` would close this gap.

Location: `PreviewController.php:26-65`

### Medium

**M1: Error responses before `renderFullPage`/`renderFragments` lack explicit Content-Type**

The 401, 403, and 400 error responses at lines 37-55 output `json_encode(...)` but never set a `Content-Type: application/json` header. The `sendHeader()` call only happens inside `renderFullPage()` (line 70, sets `text/html`) and `renderFragments()` (line 120, sets `application/json`). The early-exit error paths rely on PHP's default `Content-Type: text/html`, which means the browser receives JSON with incorrect MIME type. This won't break the fetch-based client (it likely parses the body regardless), but it's inconsistent and could confuse debugging tools or middleware.

Location: `PreviewController.php:36-55`

**M2: `renderFullPage` and `renderFragments` are `public` methods but contain no authentication**

Both `renderFullPage()` (line 68) and `renderFragments()` (line 118) are public methods that perform rendering without any authentication checks. Authentication is performed in `handleTemplateRedirect()` before dispatching to these methods, but since they're public, any code can call them directly. The test suite already calls `renderFullPage()` directly at lines 168 and 192 of the test file. If another part of the plugin calls these methods without going through `handleTemplateRedirect`, the auth check is bypassed. Making these methods `private` or adding a guard would be more defensive, though the current usage is safe.

Location: `PreviewController.php:68, 118`

**M3: Static override state on SectionRenderer persists across requests in long-lived PHP processes**

The `$overrides` static array on `SectionRenderer` (line 11) persists for the lifetime of the PHP process. The `finally` block in `renderFullPage()` (line 87) calls `clearOverride($postId)`, which is correct for normal execution. However, `renderFragments()` never sets an override and doesn't need one (it renders templates directly), so there's no cleanup concern there. The risk is if a fatal error occurs between `setOverride()` at line 81 and the `finally` block -- PHP fatal errors can bypass `finally` in certain scenarios (e.g., memory exhaustion). In a PHP-FPM worker pool where workers handle multiple requests, stale overrides could leak to subsequent requests. The `finally` block mitigates this well for most cases, but the static state design has inherent risk in long-lived processes.

Location: `SectionRenderer.php:11-25`

### Low

**L1: Duplicated template-path whitelist check in `renderFragments`**

The `renderFragments()` method at lines 133-139 manually iterates over `SectionRenderer::ALLOWED_PREFIXES` to check each section's template path. This duplicates the same logic in `SectionRenderer::validateSections()` at lines 66-76. The full-page path avoids this duplication by delegating to `SectionRenderer::setOverride()` which runs through `validateSections()`. If prefixes change in the future, the fragment path's inline check must be updated separately. Extracting a static `SectionRenderer::isAllowedPath(string $path): bool` method would make both paths share the validation.

Location: `PreviewController.php:133-139`, `SectionRenderer.php:66-76`

**L2: `renderFullPage` returns 404 as JSON but with `Content-Type: text/html`**

At line 70, `renderFullPage()` sets `Content-Type: text/html`, then at lines 73-76 returns a JSON error body if the post isn't found. The 404 error at line 75 outputs `json_encode(['error' => 'Post not found'])` but the Content-Type was already set to `text/html`. This is a minor inconsistency -- either the 404 should return HTML, or the Content-Type should only be set after confirming the post exists.

Location: `PreviewController.php:70-76`

**L3: Test output leaks to PHPUnit stdout**

The PHP test output shown during `make test` includes raw HTML from the test helper classes (e.g., `<!doctype html><html><body>...`). This is because `TestablePreviewController::renderTemplate()` returns HTML that gets echoed during test execution. While functionally harmless, the output is noisy. Wrapping the relevant test calls in output buffering (as `runHandler` does) would suppress this, but the direct `renderFullPage()` calls at lines 168 and 192 don't go through `runHandler` and leak output.

Location: `PreviewControllerTest.php:168, 192`

**L4: `onActivation` instantiates a new controller instead of using the one from the plugin bootstrap**

The `onActivation()` static method at line 168-173 creates `new self()` to register the rewrite rule before flushing. This works because `registerRewriteRule()` has no state dependencies, but it means activation creates a second `PreviewController` instance momentarily. Using a static method that calls `add_rewrite_rule()` directly (without instantiation) would be marginally cleaner, though this is a very minor concern.

Location: `PreviewController.php:168-173`

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | Clean |
| Tests (JS) | PASS | 1207 tests, 83 files |
| Build | PASS | 2.15s |
| PHP Tests | PASS | 128 tests, 331 assertions |

## What's Good

The protected seam method pattern (`sendHeader`, `readInput`, `terminate`, `renderTemplate`, `renderFragmentView`) is an elegant solution for testing WordPress controller code. It avoids the complexity of dependency injection while keeping production code straightforward and tests fully isolated. The three test helper classes (`TestablePreviewController`, `TestablePreviewControllerWithCapture`, `TestablePreviewControllerWithFragmentError`) demonstrate the extensibility of this pattern well.

The `SectionRenderer::setOverride()` design with `finally`-block cleanup is solid. Scoping overrides by post ID prevents cross-contamination, and the `clearOverride(?int $postId = null)` signature supports both targeted and global cleanup. The decision to run override data through the same `validateSections()` pipeline as database data means the security whitelist is consistently enforced.

The Blade partial change wrapping sections in `<div data-section-id="...">` is minimal and forward-looking -- it lays the groundwork for the preview JS fragment replacement in Phase 4/5 without disrupting existing rendering.

The test coverage is thorough: 27 PreviewController tests and 8 SectionRenderer override tests cover authentication gating, authorization, body validation, both rendering modes, error handling, edge cases (empty sections, missing keys, extra keys, post-type branching), and whitelist enforcement. The separation of concerns between unit tests (calling `renderFullPage` directly) and integration tests (going through `handleTemplateRedirect`) gives good coverage at multiple levels.

The feasibility confirmation for full-page rendering (documented in session-007) was an important gate, and the browser validation demonstrating theme-faithful output with correct data-section-id attributes is strong evidence that the approach works.

## Recommendations

For H1, add nonce verification to `handleTemplateRedirect`. The React editor already receives a REST nonce from `MetaBox.php:45`, so sending it as a header (e.g., `X-WP-Nonce`) in the preview POST request and verifying it server-side with `wp_verify_nonce` or `check_ajax_referer('wp_rest')` is the standard WordPress pattern. This should be addressed before the preview endpoint is wired to the frontend in Phase 5.

For M1, add `$this->sendHeader('Content-Type: application/json; charset=utf-8')` before the early-exit error responses (lines 37, 43, 52). This makes the error response MIME type correct and consistent.

For L1, extract a `SectionRenderer::isAllowedPath(string $templatePath): bool` static method and have both `validateSections()` and `renderFragments()` call it. This eliminates the duplicated prefix iteration.

For L2, move the `sendHeader('Content-Type: text/html')` call to after the post-existence check, or change the 404 response to be HTML rather than JSON.

The remaining low-severity items (L3, L4) are cosmetic and can be addressed opportunistically.

## Recommendation: REQUEST_CHANGES

H1 (missing nonce verification) should be addressed before proceeding. While the practical exploit risk is currently limited (the endpoint is read-only and the response goes to the caller), this violates WordPress security conventions and the gap becomes dangerous if the preview path ever gains side effects. The fix is straightforward and aligns with existing patterns in the codebase.

M1 (missing Content-Type on error responses) is worth fixing in the same pass since it's a one-line addition in three places.

The remaining medium and low issues are acceptable trade-offs and can be addressed in later phases or as cleanup tasks.
