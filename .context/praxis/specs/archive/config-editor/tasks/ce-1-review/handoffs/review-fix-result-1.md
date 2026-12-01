# Review Fix Result: Phase 1

## Status: COMPLETE

All 10 findings fixed. Full test suite passes: **197 tests, 511 assertions**.

## Fixes Applied

### H1: `exit` kills the test runner
- Extracted `exit` into a `protected terminate(): void` method in both `AdminPages.php` and `ConfigFormHandler.php`
- Created `TestableAdminPages` and `TestableConfigFormHandler` test subclasses that override `terminate()` to set a flag instead of calling `exit`
- All tests updated to use testable subclasses and removed try/catch blocks around `exit`
- **Result**: All 197 tests now run in a single suite (previously only 11 AdminPagesTest ran before exit killed the runner)

### H2: `willReturn(null)` on void method
- Replaced `$mock->method('writeFile')->willReturn(null)` with `->willReturnCallback(function (): void {})` in both routing tests (lines 368, 403)
- **Result**: Both tests now pass

### H3: `wp_redirect()` instead of `wp_safe_redirect()`
- Changed both `wp_redirect($redirectUrl)` calls in `AdminPages::handleAction()` to `wp_safe_redirect($redirectUrl)`
- ConfigFormHandler already used `wp_safe_redirect()` -- no change needed there

### M1: Dual notice systems
- Removed transient-based notices from AdminPages entirely (`set_transient`/`get_transient`/`delete_transient` calls)
- AdminPages now uses query-parameter notices (`?notice=deleted`, `?notice=duplicated`, `?notice=error&message=...`) via `add_query_arg()`, matching ConfigFormHandler's existing pattern
- `renderAdminNotices()` now reads `$_GET['notice']` and renders appropriate messages
- Single notice delivery mechanism across both classes

### M2: `$_GET` cleanup in AdminPagesTest
- Added `tearDown()` method to AdminPagesTest that unsets `$_GET['action']`, `$_GET['file']`, `$_GET['_wpnonce']`
- Removed inline `unset()` calls that were unreachable due to exit

### M3: Fragile screen ID matching in `renderAdminNotice()`
- Simplified to use `$_GET['page']` as the primary and only check
- Removed `get_current_screen()` call and all `toplevel_page_`/`admin_page_` prefix matching

### M4: Unnecessary real ConfigFileManager in ConfigFormHandlerTest setUp
- Replaced real `ConfigFileManager` (with temp dirs) with `$this->createMock(ConfigFileManager::class)`
- Eliminates unnecessary filesystem overhead since most tests create their own mocks anyway

### L1: Missing temp directory cleanup
- No longer needed -- M4 fix eliminated the temp directory creation entirely (setUp now uses a mock)

### L2: Dead `..` handling in `normalisePath()`
- Replaced `array_pop($resolved)` with `throw new \LogicException('Unexpected ".." segment after validation')`
- Makes the dead code explicit -- if validation is ever accidentally removed, this will throw immediately

### L3: Wrong example config key
- Changed `post-types: config/post-types` to `postTypes: config/post-types` in `AdminPages::renderEmptyState()`
- Updated corresponding test assertion in AdminPagesTest

## Test Results

```
PHPUnit 9.6.34
OK (197 tests, 511 assertions)
```

All three test classes run completely:
- ConfigFileManagerTest: 33 tests
- AdminPagesTest: 11 tests (+ tearDown cleanup)
- ConfigFormHandlerTest: 11 tests (all pass, including the 2 previously failing)
- Remaining 142 tests from other test classes

## Files Modified

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php`

## Additional Notes

- The `wp_redirect` filter in tests now returns `false` (not the URL) to prevent WordPress from calling `header()` in the test environment, which would fail with "headers already sent"
- The `wp_is_block_theme` PHP notices in the test output are pre-existing WordPress 6.8 warnings unrelated to these changes
