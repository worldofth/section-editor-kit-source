# Code Review: wordpress-integration - Phase 7 (PHP Testing)

## Summary

Phase 7 establishes the PHPUnit testing infrastructure for the wp-component-editor WordPress plugin and delivers 27 tests with 53 assertions across four test files. The phase began with setting up PHPUnit and the WordPress test suite inside the Docker environment (wi-7-1), followed by ConfigLoader tests (wi-7-2), and PostMeta plus plugin activation tests (wi-7-3).

One deviation was recorded: PHPUnit was downgraded from the planned ^10.0 to ^9.6 because the WordPress test suite still uses PHPUnit 10 APIs that were removed (specifically `PHPUnit\Util\Test::parseTestMethodAnnotations()`). The Yoast polyfills package was added as a mandatory companion dependency, and MySQL CLI commands required `--skip-ssl` flags due to MariaDB client incompatibility with MySQL 8.0's self-signed certificates. All three workarounds are well-documented in the deviation session notes and represent genuine environmental constraints rather than planning failures.

The changes since the Phases 3-6 review commit (`93f3321`) span the test infrastructure (bootstrap, install script, phpunit.xml.dist, composer dependencies), three test classes (ConfigLoader, PostMeta, PluginActivation), a sample test, Docker and Makefile additions, and one incidental content change (adding `showcase` to `main.yaml`).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/bootstrap.php` | +36 new | PASS |
| `bin/install-wp-tests.sh` | +109 new | PASS |
| `phpunit.xml.dist` | +13 new | PASS |
| `composer.json` | +9 (dev deps, autoload-dev) | PASS |
| `composer.lock` | +1865 | PASS |
| `tests/ConfigLoaderTest.php` | +207 new | PASS |
| `tests/PostMetaTest.php` | +83 new | PASS |
| `tests/PluginActivationTest.php` | +39 new | PASS |
| `tests/SampleTest.php` | +13 new | PASS |
| `Makefile` | +10 (test targets) | PASS |
| `docker/php/Dockerfile` | +1 (mysql-client) | PASS |
| `configs/post-types/main.yaml` | +1 (showcase entry) | PASS |
| `.phpunit.result.cache` | +1 new | WARN |

All file paths above are relative to `site/web/app/plugins/wp-component-editor/` unless otherwise noted.

## Issues by Severity

### Critical

No critical issues found.

### High

No high-severity issues found.

### Medium

**M1: `.phpunit.result.cache` committed to the repository**

The file `site/web/app/plugins/wp-component-editor/.phpunit.result.cache` is a PHPUnit runtime artifact that records test execution times and defect history. It should not be tracked in version control because it changes on every test run and is specific to the local environment. It should be added to `.gitignore` at the plugin level or the project root. This is the kind of file that will generate noisy diffs on every commit following a test run.

**M2: No MetaBox test coverage**

The test suite covers ConfigLoader (13 tests), PostMeta (6 tests), and plugin activation wiring (6 tests), but there is no dedicated test for `MetaBox`. While `MetaBox.render()` produces HTML output that is harder to unit-test in isolation (it calls `wp_nonce_field`, `echo`, `json_encode`), the class contains non-trivial logic: the `hasConfig()` method delegates to ConfigLoader, and the `render()` method constructs the DOM contract that the React app depends on. At minimum, output-buffer-based tests could verify that the rendered HTML contains the expected `data-post-type` attribute, the `<script data-config>` tag with correct JSON, and the hidden input with the saved value. The absence of MetaBox tests means the single most important integration surface between PHP and React is untested.

The spec's PHP testing requirements mention "meta persistence, classic editor filter, and plugin lifecycle" but also include "config resolution" as a testing concern. ConfigLoader is well-tested, but the MetaBox code that actually assembles the DOM from config data is not.

**M3: PostMetaTest's `test_classic_editor_filter_is_applied` is misplaced**

The test at `PostMetaTest.php` line 73-76 verifies that `use_block_editor_for_post` filter returns false. This behavior is not implemented by the `PostMeta` class; it's registered in `wp-component-editor.php` at line 33. Placing it in `PostMetaTest` is misleading since a reader would expect all tests in that file to exercise `PostMeta`'s behavior. This assertion would belong in `PluginActivationTest`, which already tests that the filter is registered (line 36) but does not verify its return value.

### Low

**L1: SampleTest duplicates coverage from PluginActivationTest**

`SampleTest::test_plugin_loaded()` checks `class_exists('WCE\ConfigLoader')`, and `PluginActivationTest::test_plugin_classes_exist()` also checks the same class plus three others. The sample test served its purpose during wi-7-1 as a sanity check that PHPUnit was working, but now that real tests exist, it adds marginal value. Keeping it is harmless but adds 2 redundant assertions to the suite.

**L2: ConfigLoaderTest uses `admin_notices` hook for YAML parse error verification but doesn't assert on it**

The `test_malformed_component_yaml_is_skipped` and `test_malformed_post_type_yaml_falls_back_to_main` tests verify that malformed YAML causes the component to be skipped or triggers fallback, which is correct. However, neither test verifies that the admin notice was actually registered via `add_action('admin_notices', ...)`. The ConfigLoader's error reporting path (calling `addAdminNotice()`) is therefore untested. While the skip/fallback behavior is the more important concern, the admin notice output is also part of the spec's requirements ("Missing or malformed component files are skipped with admin notices rather than crashing").

**L3: `install-wp-tests.sh` uses mutable `latest` version tag**

The install script defaults to fetching the latest WordPress version from the API and downloading the corresponding test suite tag from GitHub. This means running `make test-install` at different times could produce different test suite versions, potentially causing test failures if WordPress changes test APIs between versions. For a project-local development tool this is acceptable, but pinning to a specific WordPress version (or at least documenting the installed version) would improve reproducibility.

**L4: Outstanding H1 from Phases 3-6 review not addressed**

The `MetaBox.php` line 42 still uses single-quoted attribute syntax for the hidden input value: `value=\'' . $savedValue . '\''`. The Phases 3-6 review flagged this as H1 (high severity) and recommended switching to double-quoted attributes for idiomatic WordPress output. This remains unaddressed. While functionally safe (WordPress's `esc_attr()` does handle single quotes since WordPress 2.8), it deviates from WordPress coding conventions and could confuse future maintainers.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` succeeds, no errors |
| Lint | PASS | `npm run lint` succeeds, no warnings |
| Tests (JS) | PASS | 832/832 passing across 56 test files |
| Build | PASS | Assets output to plugin dist/ (77 KB CSS, 637 KB JS) |
| Tests (PHP) | PASS | 27 tests / 53 assertions per session 27 notes |

Note: PHP tests were not run directly during this review because they require the Docker environment to be running with the WordPress test suite installed. The passing status is based on the session 27 progress notes and the `.phpunit.result.cache` file that shows all 27 tests completing with zero defects and zero errors.

## What's Good

The test isolation strategy for ConfigLoader is excellent. Creating temporary directories via `sys_get_temp_dir()` with `uniqid()` suffixes, populating them with YAML fixtures, and recursively cleaning up in `tearDown()` means tests are fully hermetic. Each test controls its own filesystem state, and there is no coupling between tests or reliance on the plugin's actual config files. This pattern is reusable for any future tests that need filesystem fixtures.

The ConfigLoader test coverage is thorough and well-structured. The 13 tests cover the full specification: valid component loading, multi-component assembly, fallback to `main.yaml`, post-type precedence, the `main` non-self-fallback edge case, missing components being skipped, malformed YAML at both the component and post-type levels, empty sections, empty directories, and direct `loadComponent()` null returns. The test names read as a specification of the ConfigLoader's behavior, which is a strong indicator of good test design.

The PostMeta tests exercise the security-critical save path with proper nonce verification testing. Creating a real WordPress user with `self::factory()->user->create(['role' => 'administrator'])`, setting them as current, and creating real posts through the factory gives the tests a realistic WordPress context. The `tearDown` cleanup of `$_POST` globals prevents test pollution, which is a subtle but important detail when testing code that reads global state.

The PHPUnit infrastructure setup is well-engineered for the Bedrock directory structure. The `install-wp-tests.sh` script correctly handles the Bedrock-specific `ABSPATH` pointing to `web/wp/`, uses GitHub archives instead of svn (which is unavailable in the Docker image), and includes robust MySQL readiness polling with a configurable timeout. The `--skip-ssl` workaround for MariaDB client compatibility is clearly motivated by the deviation notes and cleanly contained in the install script.

The Makefile targets (`test`, `test-setup`, `test-install`) provide a clean command interface that parallels the existing `make wp` and `make composer` patterns. The `-T` flag on `docker-compose exec` (disable pseudo-TTY allocation) in the test targets is correct for non-interactive execution contexts like CI.

## Recommendations

The `.phpunit.result.cache` file (M1) should be added to `.gitignore` and removed from tracking. This is a one-line fix in the plugin's directory or the project root gitignore.

The misplaced classic editor filter test (M3) is a minor organizational issue. Moving the assertion from PostMetaTest to PluginActivationTest would improve test clarity but is not blocking.

The lack of MetaBox tests (M2) is the most substantive gap in the test suite. The MetaBox class is where PHP and React meet: it produces the exact DOM structure that `main.tsx` lines 9-16 expect. A future change to MetaBox's `render()` output that breaks the DOM contract would not be caught by any existing test. This gap should be tracked for Phase 8 or a follow-up, though it should not block the current phase since the round-trip was verified via browser testing in Phase 6.

The outstanding H1 from Phases 3-6 (L4) should be addressed at some point. It is a single-character change (swap `'` delimiters for `"` delimiters on the value attribute) and aligns with WordPress coding standards.

## Previous Review Item Status

| Item | Description | Status |
|------|-------------|--------|
| H1 (P3-6) | Single-quoted value attribute in MetaBox | Not addressed |
| M1 (P3-6) | Multiple MetaBox instantiations | Addressed in commit 93f3321 |
| M2 (P3-6) | No path traversal protection on handles | Not addressed (defense-in-depth, low risk) |
| M3 (P3-6) | Empty state renders on all post types | Not addressed (design decision) |
| M4 (P3-6) | Tabs file/handle naming mismatch | Addressed in commit 93f3321 |

## Recommendation: APPROVE

Phase 7 delivers solid PHPUnit infrastructure and good test coverage for the ConfigLoader and PostMeta classes, which are the two most logic-heavy PHP classes in the plugin. The deviation from PHPUnit 10 to 9.6 was well-motivated and cleanly executed. The test isolation strategy is sound, the install script handles Bedrock-specific concerns correctly, and the Makefile integration is clean.

The medium-severity issues are all improvement opportunities rather than defects. The `.phpunit.result.cache` file being tracked (M1) is a housekeeping issue that should be fixed but does not affect functionality. The missing MetaBox tests (M2) leave a coverage gap at the PHP-React integration boundary, but this boundary was verified through browser testing in Phase 6 sessions 19-24 and can be addressed in Phase 8 or later. The misplaced test (M3) is an organizational nitpick.

The phase is ready to proceed to Phase 8 (Final Validation).
