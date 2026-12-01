# Review Result: Phase 1

## Verdict

**REQUEST_CHANGES**

## Summary

Phase 1 implementation is architecturally sound -- ConfigFileManager, AdminPages, and ConfigFormHandler are well-structured, follow existing codebase patterns, and have good test coverage. The security model (path traversal protection, nonce/capability gates) is correctly implemented.

## Blocking Issues

Three issues require fixes before proceeding:

1. **H1: `exit` statements kill the test runner.** `AdminPages::handleAction()` and `ConfigFormHandler::handleSubmission()`/`redirectWithError()` call `exit` after redirects. PHP 8.2 `exit` is not catchable, so the full PHPUnit run terminates after AdminPagesTest (11 tests), silently skipping ConfigFileManagerTest and ConfigFormHandlerTest. Fix by extracting `exit` into a protected `terminate()` method or using a `wp_redirect` filter that throws before `exit` is reached.

2. **H2: Two ConfigFormHandlerTest cases fail.** `test_handleSubmission_sections_redirect_to_wce_config_page` and `test_handleSubmission_content_types_redirect_to_wce_config_content_types_page` call `$mock->method('writeFile')->willReturn(null)` on a void method. Fix: remove the `willReturn(null)` call or use `willReturnCallback(function(): void {})`.

3. **L3: Empty state example config uses wrong key.** `AdminPages::renderEmptyState()` shows `post-types: config/post-types` but `ConfigFileManager` reads `postTypes` (camelCase). Users copying the example get broken config. Fix: change to `postTypes: config/post-types`.

## Non-Blocking Issues (should fix)

- **H3**: `AdminPages::handleAction()` uses `wp_redirect()` instead of `wp_safe_redirect()` (lines 224, 237)
- **M1**: Dual notice systems (transients in AdminPages, query params in ConfigFormHandler) create architectural inconsistency
- **M2**: AdminPagesTest delete/duplicate tests don't clean up `$_GET` in tearDown
- **M3**: ConfigFormHandler.renderAdminNotice screen ID matching is fragile
- **M4**: ConfigFormHandlerTest creates real ConfigFileManager unnecessarily in setUp
- **L1**: ConfigFormHandlerTest doesn't clean up temp directories in tearDown
- **L2**: ConfigFileManager.normalisePath has dead `..` handling code
- **L4**: AdminPages processes actions inside the render callback (works but architecturally unusual)

## Report Location

Full report at `.claude/specs/config-editor/reviews/phase-1-review.md`.

## Files Changed in Phase 1

- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` (new)
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (new)
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (new)
- `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` (new)
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (new)
- `site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php` (new)
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified)
