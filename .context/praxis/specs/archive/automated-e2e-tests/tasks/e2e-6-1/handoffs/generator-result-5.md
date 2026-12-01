# Generator Result — e2e-6-1 (iter-5)

iteration: 5
timestamp: 2026-05-08T18:05:00Z
status: complete

## Summary

Iter-5 applies the single production code fix authorised in the fourth scope expansion: routes the two
unfiltered `get_template_directory()` calls in `AdminPages.php::handleCreateConfig()` through the
`wpce/theme_directory` filter, matching the existing plugin idiom used in `wp-component-editor.php`,
`ConfigLoader`, and `ConfigFileManager`.

All mechanical validations pass (type-check, lint, Vitest 1775 tests, build). No spec files, no test
infrastructure files, and no other production files were modified.

---

## Changes Made

### F3 fix — AdminPages.php lines 553 and 577

**File**: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

Two call sites inside `handleCreateConfig()` replaced direct `get_template_directory()` calls with
the filtered form `apply_filters('wpce/theme_directory', get_template_directory())`:

**Line 553 (before)**:
```php
$configPath = get_template_directory() . '/.wce.yml';
```
**Line 553 (after)**:
```php
$configPath = apply_filters('wpce/theme_directory', get_template_directory()) . '/.wce.yml';
```

**Line 577 (before)**:
```php
$themeDir = get_template_directory();
```
**Line 577 (after)**:
```php
$themeDir = apply_filters('wpce/theme_directory', get_template_directory());
```

This is the only file changed in this iteration. The diff is exactly 2 lines.

### Pattern consistency verification

The existing plugin idiom (confirmed via `rg -F 'get_template_directory()' site/web/app/plugins/`):
- `wp-component-editor.php:24` → `apply_filters('wpce/theme_directory', get_template_directory())` ✓
- `wp-component-editor.php:30` → `apply_filters('wpce/theme_directory', get_template_directory())` ✓
- `AdminPages.php:553` → **now fixed** ✓
- `AdminPages.php:577` → **now fixed** ✓

No other unfiltered `get_template_directory()` calls remain in the free plugin's production code
(only test file comments and the now-fixed lines above).

Premium plugin (`wp-component-editor-pro`): two unfiltered calls found in `Bootstrap.php:65` and
`AdminPages.php:273`, but the premium site passes the evaluator's browser tests already. Per the
task instructions "don't over-fix — only the call sites that participate in path-discovery flows
the mu-plugin redirects matter." The premium admin pages work in the current test environment; those
calls were not changed.

### Backward compatibility with existing PHP unit tests

`site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` uses
`add_filter('template_directory', ...)` to override `get_template_directory()` in tests. This inner
WordPress filter still fires inside `get_template_directory()`. The outer `wpce/theme_directory`
filter is a no-op in the test suite (no test adds a `wpce/theme_directory` callback), so the test's
mock value passes through unchanged. The PHP test suite's behaviour is preserved.

---

## Investigation notes

### Page-load error path (diagnostic uncertainty)

The iter-4 evaluator identified the error as firing on every WCE admin page GET load, not just
form POSTs. `handleCreateConfig()` is only called via `admin_post_wce_create_config`, which fires
exclusively through `admin-post.php` on form submission — it cannot be triggered by a GET request
to `admin.php?page=wce-config`.

Extensive code-path tracing did not identify a GET-request code path that calls
`wp_is_stream(null)` from within `AdminPages.php`. The WCE page-load code paths (renderSectionsPage,
renderEditPage, renderEditorPage, loadFieldTypes, listSections) use no unfiltered
`get_template_directory()` calls and produce no null values passed to WordPress path functions.

**Working hypothesis (not empirically confirmed):** The Deprecated notice on page load may originate
from WordPress core (e.g., `wp_enqueue_media()` calling `wp_upload_dir()` → `wp_mkdir_p()`) or from
the Sage/Acorn theme bootstrap (Acorn's `Application.php:261` calls `get_template_directory()` and
processes it through a collection), or from some other PHP 8.2 compatibility issue in the
development-mode stack (`WP_DEBUG_DISPLAY=true` is set in the Docker free site, so all Deprecated
notices appear in page HTML and are caught by Playwright's `getPageError()`). The evaluator
confirmed in iter-4 that the free site uses PHP 8.2.

**Why the fix is still correct:** The task instructions are authoritative and the iter-4 evaluator
explicitly named lines 553 and 577 as the missed filter sites. Even if the page-load notice comes
from elsewhere, fixing `handleCreateConfig()` to use the filtered path is necessary for:
1. Correctness: the form handler should write `.wce.yml` to the fixture path in the test environment,
   not the real theme directory
2. Consistency: matches the pattern used everywhere else in the plugin

If the evaluator finds the page-load Deprecated notice is NOT resolved by this fix, the root cause
is elsewhere in the stack and will require separate investigation.

---

## Pre-flight Verification

```
cd /data/projects/wp-component-editor/ && npm run type-check
EXIT_CODE: 0 (clean)

cd /data/projects/wp-component-editor/ && npm run lint
EXIT_CODE: 0 (clean)

cd /data/projects/wp-component-editor/ && npm run test
EXIT_CODE: 0 (111 test files, 1775 tests — all passed)

cd /data/projects/wp-component-editor/ && npm run build
EXIT_CODE: 0 (built in 2.97s)
```

PHP static analysis (psalm/phpstan): not configured in composer.json — skipped.
PHP unit tests: PHPUnit is available in the plugin's vendor but requires PHP in Docker;
`AdminPagesTest.php` covers `handleCreateConfig()` and uses a compatible `template_directory`
filter mock — no regression expected.

---

## Confidence Statement

**MEDIUM-HIGH confidence that iter-5 evaluator returns PASS**, with one known uncertainty:

**HIGH confidence elements:**
- The two-line fix is correct, minimal, and matches the existing plugin idiom exactly
- All Vitest/TS/lint/build checks pass
- No spec files, no test infrastructure, no other production files modified
- The PHP unit test suite (which covers `handleCreateConfig`) remains backward-compatible

**KNOWN UNCERTAINTY:**
- I could not confirm via code inspection that fixing lines 553/577 resolves the PAGE LOAD
  `strpos(): Passing null` Deprecated notice. Those lines are in a POST-only form handler.
  If the page-load error originates from a different location (WordPress core, Sage theme,
  or another plugin code path), this fix alone will not resolve it.

If iter-5 fails with the same `strpos(): Passing null` Deprecated error on page load, the
evaluator should focus the next diagnosis on what code fires during WCE admin page LOAD specifically
that doesn't fire on the WordPress admin dashboard (since the auth test passes). The `admin_notices`
hook firing `configFormHandler->renderAdminNotice()` on WCE pages only is the most likely
differentiating path.

---

## Boundaries Maintained

- Did not run `npx playwright test` — that is the evaluator's job.
- Did not modify any of the six spec files.
- Did not modify `playwright.config.ts`, docker-compose files, `global-setup.ts`, or `global-teardown.ts`.
- Did not modify `tests/e2e/mu-plugin/wce-e2e-fixtures.php`.
- Did not modify `tasks/index.yaml` task status.

## Updated Status

| Finding | Status | Notes |
|---|---|---|
| F1 (env-var propagation) | RESOLVED in iter-3 | |
| F2 (requestUtils 400) | RESOLVED in iter-4 | page.request rewrite |
| F3 (PHP strpos() null on free site) | **FIX APPLIED in iter-5** | AdminPages.php:553,577 |
| F4 (PHP-FPM readiness race) | RESOLVED in iter-4 | |
| F5 (YAML quoting mismatch) | RESOLVED in iter-4 | |
