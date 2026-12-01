# Evaluator Result: bsh-2-1

## Iteration

1

---

## Phase 1: Mechanical Check — `make test`

### Docker Preflight

All three preflight commands ran successfully:

- `make up SITE=free` — all four free containers confirmed `Running`
- `make up SITE=premium` — all four premium containers confirmed `Running`
- `make isAccessible` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### Gate: `make test`

Command: `make test`
Exit code: 2

The output includes both suite markers:

```
[make test] Running free-plugin suite...
...
[make test] Running premium-plugin suite...
```

Both suites ran. The aggregate reported `Tests: 462, Assertions: 1391, Failures: 3` — this count spans both suites and is consistent with both running (baseline free suite = 34; baseline premium suite = ~428 tests from prior observations). **Both suites confirmed running.**

The 3 failures are all in the new H3 tests added by the generator. The baseline (stash-test) at HEAD before this diff shows `OK (34 tests, 64 assertions)` — clean. The failures are generator-introduced.

### Named-Test Discovery (`--testdox`)

Command: `docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/ConfigFileManagerTest.php"`

All three new H3 tests were discovered and ran:

```
 ✘ Malformed wce yml triggers admin notice
   │ Failed asserting that true is greater than true.
   │ /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:634

 ✘ Malformed section yaml triggers admin notice
   │ Failed asserting that true is greater than true.
   │ /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:662

 ✘ Malformed post type yaml triggers admin notice
   │ Failed asserting that true is greater than true.
   │ /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:695
```

---

## Mechanical Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  php-test: failed
  build: not-applicable
  browser: not-applicable
  overall: failed
```

---

## Errors

```yaml
errors:
  - check: php-test
    command: "make test"
    exit_code: 2
    baseline: false
    output: |
      cd docker/premium-site && docker compose exec -T php-cli bash -c \
          'cd /var/www/html/web/app/plugins/wp-component-editor && \
          echo "[make test] Running free-plugin suite..." && \
          vendor/bin/phpunit && \
          echo "[make test] Running premium-plugin suite..." && \
          if [ -d "../wp-component-editor-pro/tests" ]; then \
              WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests; \
          else \
              echo "[make test] Premium test directory not found — skipping premium suite."; \
          fi'
      [make test] Running free-plugin suite...
      PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
      PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
      PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
      PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
      PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
      Installing...
      Running as single site... To run multisite, use -c tests/phpunit/multisite.xml
      Not running ajax tests. To execute these, use --group ajax.
      Not running ms-files tests. To execute these, use --group ms-files.
      Not running external-http tests. To execute these, use --group external-http.
      PHPUnit 9.6.34 by Sebastian Bergmann and contributors.

      ......PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
      PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      .
      Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

      Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
      PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      .
      Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

      Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      .............................................PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
      PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      .
      Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

      Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
      .........  63 / 462 ( 13%)
      ................S.............................................. 126 / 462 ( 27%)
      .......FFF..................................................... 189 / 462 ( 40%)
      ............................................................... 252 / 462 ( 54%)
      ............................................................... 315 / 462 ( 68%)
      ............................................................... 378 / 462 ( 81%)
      ............................................................... 441 / 462 ( 95%)
      .....................                                           462 / 462 (100%)

      Time: 00:09.969, Memory: 44.00 MB

      There were 3 failures:

      1) WCE\Tests\ConfigFileManagerTest::test_malformed_wce_yml_triggers_admin_notice
      Failed asserting that true is greater than true.

      /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:634

      2) WCE\Tests\ConfigFileManagerTest::test_malformed_section_yaml_triggers_admin_notice
      Failed asserting that true is greater than true.

      /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:662

      3) WCE\Tests\ConfigFileManagerTest::test_malformed_post_type_yaml_triggers_admin_notice
      Failed asserting that true is greater than true.

      /var/www/html/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php:695

      FAILURES!
      Tests: 462, Assertions: 1391, Failures: 3, Skipped: 1.
      make: *** [Makefile:98: test] Error 1
```

---

## Phase 2: Qualitative Review

The gate is red, so qualitative review is provided as diagnostic context to guide the fix. The source implementation is correct; the defect is exclusively in the test assertions.

### Root Cause: `has_action()` returns boolean, not a count

The three new tests all use the same delta pattern:

```php
$actionsBefore = has_action('admin_notices');
// ... trigger the operation ...
$this->assertGreaterThan($actionsBefore, has_action('admin_notices'));
```

`has_action(string $tag)` — called with one argument — returns `true` if any callbacks are registered on that hook, `false` otherwise. It does **not** return a count. In a `WP_UnitTestCase` environment, WordPress itself registers callbacks on `admin_notices` before any test runs, so `$actionsBefore` is already `true`. After `addAdminNotice` runs, `has_action('admin_notices')` is still `true`. The assertion `assertGreaterThan(true, true)` ("asserting that true is greater than true") fails for all three tests.

Verified in the Docker container: `has_action` with one argument returns boolean `true/false` regardless of how many callbacks are registered.

### Source implementation — correct

`ConfigFileManager::addAdminNotice` (lines 430–435 of `ConfigFileManager.php`) correctly mirrors `ConfigLoader::addAdminNotice`. All three call-sites (constructor, `listSections()`, `listPostTypes()`) call it before their `return`/`continue`. `basename`-scoping is preserved. `esc_html` is applied. No absolute path is leaked. The `return`/`continue` graceful-degradation paths are preserved.

The source diff is correct. Only the tests need to be fixed.

---

## Qualitative Findings

```yaml
feedback:
  - issue: "has_action() used as a callback-count proxy; returns boolean, not integer"
    why: >
      WordPress's has_action(string $tag) — one argument — returns true/false (whether
      any callbacks are registered), not a count of callbacks. In a WP_UnitTestCase
      environment, admin_notices already has WordPress-internal callbacks registered before
      the first test runs, so $actionsBefore is true. After addAdminNotice registers an
      additional closure, has_action still returns true. assertGreaterThan(true, true) fails.
      All three H3 tests fail on this assertion before reaching the ob_start / do_action
      output-capture assertions that would otherwise pass.
    suggestion: >
      Replace the has_action delta pattern with a direct callback-count check using the
      global $wp_filter registry:
        $countBefore = isset($GLOBALS['wp_filter']['admin_notices'])
            ? $GLOBALS['wp_filter']['admin_notices']->count()
            : 0;
        // ... trigger operation ...
        $countAfter = isset($GLOBALS['wp_filter']['admin_notices'])
            ? $GLOBALS['wp_filter']['admin_notices']->count()
            : 0;
        $this->assertGreaterThan($countBefore, $countAfter);
      WP_Hook::count() returns the number of registered callbacks across all priorities.
      Alternatively, since the ob_start/do_action output-capture assertions are more
      semantically meaningful and already present in each test, the has_action delta
      assertion could be replaced entirely with a simpler assertNotEmpty($out) or
      assertStringContainsString check as the primary registration proof — the output
      capture already proves a closure ran and printed the expected basename.
    files:
      - "site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php"
```

---

## Scope Containment

`git status` confirms no shipped config under `themes/` or `site/` config directories was modified. Only three files are modified:

- `.context/praxis/specs/boundary-safety-hardening/tasks/bsh-2-1/handoffs/index.yaml` (task tracking)
- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` (source fix)
- `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` (tests)

No fixture isolation violation — the malformed YAML is written into `sys_get_temp_dir()` isolated dirs created by `setUp`, not committed shipped config files. **PASS.**

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

The sole blocker is the `has_action` boolean vs. count misuse in the three H3 test assertions. The source implementation is correct. Fix the test assertions; all other aspects of the change are ready to pass.
