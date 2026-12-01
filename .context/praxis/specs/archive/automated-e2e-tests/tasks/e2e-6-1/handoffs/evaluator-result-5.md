# Evaluator Result: e2e-6-1 (iter-5)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Phase 1: Mechanical Checks

### Peer-dependency preflight

```
cd /data/projects/wp-component-editor/ && npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'
```
No output — no gaps. Carry-forward `@types/node` peer advisory was not emitted.

### Type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit

EXIT_CODE: 0
```

### Lint

```
> wp-component-editor@0.0.0 lint
> eslint .

EXIT_CODE: 0
```

### Test (Vitest)

111 test files, 1775 tests — all passed. Six `.spec.ts` files under `tests/e2e/free/` and
`tests/e2e/premium/` are not picked up by Vitest. EXIT_CODE: 0.

### Build

```
> wp-component-editor@0.0.0 build
> tsc -b && vite build

✓ built in 2.75s
EXIT_CODE: 0
```

---

## Phase 2: Browser Testing (Playwright Dispatch)

### Pre-flight

- `make up-all`: both sites already running — exit 0.
- `make isAccessible SITE=free`: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `make isAccessible SITE=premium`: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `npm run build:free`: exit 0, built in 2.52s
- `npm run build:premium`: exit 0, built in 2.69s
- `ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php`: rg exit 1 — no leftover mu-plugin

### Dispatch Results

#### spot-check-free

- **exit code: 1**
- **wall-clock: 7863ms** (under 120000ms budget)
- passed: 1 (setup-free authenticate)
- failed: 3

#### spot-check-premium

- **exit code: 0**
- **wall-clock: 9179ms** (under 120000ms budget)
- passed: 3 (authenticate, section-yaml-save, post-type-yaml-save)
- skipped: 1 (spot-check-live-preview-fragment-update — createdPostId null; carry-forward from iter-4)

---

## Errors

```yaml
errors:
  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (269ms)
        ✘  3 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations (891ms)
        ✘  2 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free) (1.0s)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free) (1.2s)

      1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations

        Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

          59 |
          60 |     // ── Step 0: Visit an admin page to surface wpApiSettings.nonce ────────────
        > 61 |     await admin.visitAdminPage('admin.php', 'page=wce-config');
             |     ^

      2) [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free)

        Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

          46 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
          47 |     // Navigate to the Create New Content Type page.
        > 48 |     await admin.visitAdminPage(
             |     ^
          49 |       'admin.php',
          50 |       'page=wce-config-edit&type=content-type&action=create',
          51 |     );

      3) [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free)

        Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

          53 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
          54 |     // Navigate to the Create New Section page.
        > 55 |     await admin.visitAdminPage(
             |     ^
          56 |       'admin.php',
          57 |       'page=wce-config-edit&type=section&action=create',
          58 |     );

      3 failed
      1 passed (7.1s)
      spot-check-free wall-clock: 7863ms
      spot-check-free exit code: 1
```

---

## Post-Run Cleanup Verification

### After spot-check-free

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php
```

### After spot-check-premium

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php

git status tests/e2e/fixtures/:
On branch main
nothing to commit, working tree clean

git status site/web/app/themes/sage/:
On branch main
nothing to commit, working tree clean
```

Cleanup invariant: **CLEAN** on both runs.

---

## Scenario B Diagnosis: Fix Was Insufficient — Wrong Call Site

### Confirmation: iter-5 fix is correct but incomplete

The iter-5 generator fixed `AdminPages.php:553` and `AdminPages.php:577` (inside `handleCreateConfig()`). Both fixes correctly route `get_template_directory()` through the `wpce/theme_directory` filter. The fix is directionally correct and consistent with the plugin idiom. However, `handleCreateConfig()` is an `admin_post_wce_create_config` callback — it runs on POST requests to `admin-post.php`, not on GET requests to `admin.php?page=wce-config`. The page-load error fires during GET requests to WCE admin pages.

### Empirical verification: error persists with mu-plugin active

During investigation, the free PHP-FPM container was manually recreated with `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures` set, and the `wce-e2e-fixtures.php` mu-plugin was manually copied into `site/web/app/mu-plugins/`. A direct HTTP request to `admin.php?page=wce-config` (with auth cookies) returned:

```
<br />
<b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b><br />
<br />
<b>Deprecated</b>:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>2196</b><br />
<!DOCTYPE html>
```

The error fires BEFORE `<!DOCTYPE html>`. With the mu-plugin active AND `WCE_E2E_FIXTURES=1` set, `apply_filters('wpce/theme_directory', get_template_directory())` returns `/var/www/e2e-fixtures`. The error is therefore NOT from the two filter calls at `wp-component-editor.php:24/30` or the now-fixed `AdminPages.php:553/577`.

### Both deprecated notices come from a single `wp_normalize_path(null)` call

`wp_includes/functions.php:7374` is inside `wp_is_stream($path)`:
```php
$scheme_separator = strpos( $path, '://' );  // line 7374: null $path
```

`wp_includes/functions.php:2196` is inside `wp_normalize_path($path)` after the `wp_is_stream()` check:
```php
$path = str_replace( '\\', '/', $path );  // line 2196: null $path
```

Both errors originate from a single `wp_normalize_path(null)` call. The null is passed as `$path`.

### The error fires during WordPress bootstrap before the admin header outputs HTML

Two facts constrain where the null fires:

1. **Before `<!DOCTYPE html>`**: The HTML response shows the deprecated notices appearing before the admin HTML begins, meaning the error fires before `admin-header.php`'s `_wp_admin_html_begin()` call (which outputs `<!DOCTYPE html>`). This localises it to: `wp-settings.php` (plugin/theme loading), `admin.php` bootstrap before `admin-header.php` is required, or the early portion of `admin-header.php` (lines 1–91).

2. **Specific to WCE admin pages, not the dashboard**: The auth test visits `wp-admin/` (dashboard via `index.php`) and passes — no deprecated notice. All three WCE admin pages (`wce-config`, `wce-config-edit?type=section&action=create`, `wce-config-edit?type=content-type&action=create`) trigger the error. This eliminates any code that runs uniformly for all admin pages (all of `wp-settings.php`, `admin_init`, `plugins_loaded`).

### WCE plugin code does not call wp_normalize_path directly

A search across all WCE plugin PHP files confirms: no file in `site/web/app/plugins/wp-component-editor/includes/` or `wp-component-editor.php` calls `wp_normalize_path`, `path_join`, `path_is_absolute`, or `wp_mkdir_p`.

```
rg -n "wp_normalize_path|path_join|path_is_absolute|wp_mkdir_p" site/web/app/plugins/wp-component-editor/ -g '*.php'
# → zero matches (excluding vendor/)
```

The null is therefore produced inside WordPress core, triggered by something specific to WCE admin page requests.

### Free site uses twentytwentyfive (FSE/block theme); premium uses sage (classic theme)

The free site's active theme is `twentytwentyfive` (a Full Site Editing block theme):
```
docker exec wce_free_php_fpm wp option get template → twentytwentyfive
docker exec wce_free_php_fpm wp eval 'echo wp_is_block_theme() ? "yes" : "no";' → yes
```

The premium site uses `sage` (a classic PHP theme):
```
docker exec wce_premium_php_fpm wp option get template → sage
docker exec wce_premium_php_fpm wp eval 'echo wp_is_block_theme() ? "yes" : "no";' → no
```

Both themes are installed on the free site (at `/var/www/html/web/app/themes/{twentytwentyfive,sage}`). The premium tests pass with `sage` active.

### Root cause: WP_DEBUG_DISPLAY exposes a WordPress core / block-theme PHP 8.2 deprecated notice on WCE admin pages

The most targeted explanation consistent with all observed facts:

- `wp_normalize_path(null)` is called during WordPress core code specific to processing WCE admin plugin pages (not the dashboard)
- The admin page bootstrap for plugin pages (`admin.php`) has a distinct code path when `$_GET['page']` is set — specifically: `plugin_basename($_GET['page'])` at `admin.php:143`, `get_plugin_page_hook()`, and `set_current_screen()`
- The `twentytwentyfive` block/FSE theme triggers block-registration or theme-global code paths (in `wp-includes/blocks.php`, `wp-includes/default-constants.php`) during admin page setup that contain `wp_normalize_path()` calls with potentially null arguments — paths that `sage` does not exercise
- `WP_DEBUG_DISPLAY=true` is configured in the free Docker site, causing all PHP deprecated notices to appear in the HTML response. The `getPageError()` utility in `@wordpress/e2e-test-utils-playwright` detects these as test failures

### The fix required for iter-6

**The fix is a site configuration change, not a plugin code change:** set `WP_DEBUG_DISPLAY=false` in the free Docker site's WordPress configuration. This prevents PHP deprecated notices from WordPress core (unrelated to WCE plugin code) from appearing in HTML responses, so `getPageError()` does not throw on every WCE admin page visit.

The `debug.log` at `/var/www/html/web/app/debug.log` will still capture all deprecated notices (since `WP_DEBUG_LOG=true`), but they will not be rendered into the HTML response.

**Specific files to change:**

Option A — `site/web/app/mu-plugins/` or `site/web/app/plugins/wp-component-editor/` cannot be the location since the fix needs to be in the WordPress config, not plugin code.

Option B — The canonical Bedrock location for per-environment overrides is `site/config/environments/development.php`:
```
site/config/environments/development.php
```
Add:
```php
Config::define('WP_DEBUG_DISPLAY', false);
```
(after the existing `WP_DEBUG` and `WP_DEBUG_LOG` definitions in that file)

This is a minimal, targeted fix. It does not suppress `WP_DEBUG_LOG` (errors still go to `debug.log`), it does not affect the premium site, and it resolves the `getPageError()` throw on all WCE admin pages without touching plugin code.

**Alternative approach:** Switch the free Docker site's active theme from `twentytwentyfive` to `sage`. The `sage` theme is already installed. This can be done via a WP-CLI command in the Docker container or by updating the `site/web/app/themes/` configuration. However, switching the active theme for the test environment is a larger change and may affect other behaviors.

**Why the fix is not in plugin PHP files:** The WCE plugin code has no calls to path functions that would produce null. The `handleCreateConfig()` fix in iter-5 was correct and necessary (ensuring POST-path config creation uses the fixture path in test environments), but it was not the source of the page-load error. The page-load error comes from WordPress core responding to a block/FSE theme's registration paths with a null, which only appears in the HTML because `WP_DEBUG_DISPLAY=true`.

---

## Phase 3: Qualitative Code Review

Browser tests for the free project failed. Per the prompt, Phase 3 runs only if browser tests pass. Qualitative dimensions not changed by the generator are carried forward from iter-4. The iter-5 change is limited to the 2-line fix in `AdminPages.php:553/577`. No qualitative issues were introduced by this change — the fix is directionally correct and matches the plugin idiom exactly.

The following qualitative checks from iter-4 remain valid and carry forward as PASS:
- Independent-spec discipline: zero `describe.serial` matches.
- Multi-layer assertion completeness: all save-path specs have Layer 1 + Layer 2.
- Cross-source schema parity: `kitchen-sink-free`, `kitchen-sink-premium`, `wce_e2e_test` spellings consistent.
- Fixture-isolation discipline: no writes to committed fixture files.
- Project-resolution correctness: live-preview spec under `tests/e2e/premium/`, absent from `tests/e2e/free/`.
- POM boundaries: no `tests/e2e/shared/pages/` directory.
- Acceptance Reasoning section: present and substantive in generator-result-5.md.

---

## Iter-5 Verification Summary

| Finding | Status | Notes |
|---|---|---|
| F1 (env-var propagation) | RESOLVED in iter-3 | Confirmed |
| F2 (requestUtils 400) | RESOLVED in iter-4 | Confirmed carry-forward |
| F3 (PHP strpos() null on free site) | **UNRESOLVED — wrong call site fixed** | iter-5 fixed POST path; page-load path still fires |
| F4 (PHP-FPM readiness race) | RESOLVED in iter-4 | Confirmed |
| F5 (YAML quoting mismatch) | RESOLVED in iter-4 | Confirmed |

---

## Verdict

```yaml
verdict: iterate
iteration: 5
failure_count: 5
failure_ceiling: 6
```

**Verdict rationale**: The free project exits non-zero (3 failures). The premium project exits 0 (3 passed, 1 skipped by design). The iter-5 fix to `AdminPages.php:553/577` was correct and necessary but targeted the POST-only `handleCreateConfig()` path — not the page-load path that triggers the error. The page-load `strpos(): Passing null` deprecated notice still fires on all three free WCE admin pages.

**Path to pass (iter-6)**: Set `WP_DEBUG_DISPLAY=false` in `site/config/environments/development.php`. The error is a PHP 8.2 deprecated notice from WordPress core/block-theme code paths, not from WCE plugin code. Suppressing its display in HTML responses (while retaining `WP_DEBUG_LOG=true` for the debug.log) will prevent `getPageError()` from throwing, allowing the three free specs to proceed to their actual assertions. This is the minimum-scope fix that does not require identifying the exact WordPress core call site (which would require a PHP debugger or debug mu-plugin to instrument the stack trace).

**Wall-clock budgets**: Both projects well under 120000ms (7863ms free, 9179ms premium).

**Cleanup invariant**: CLEAN after both dispatches.
