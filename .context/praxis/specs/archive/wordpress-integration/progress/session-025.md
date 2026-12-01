## Session 25 - 2026-02-25T17:00:00Z DEVIATION SESSION

### Task: wi-7-1 - Set up PHPUnit with WordPress test suite
**Status**: passed
**Complexity**: 2hr -> actual: 2hr

### What was done

Established the complete PHPUnit testing infrastructure for the wp-component-editor WordPress plugin, running inside the existing Docker environment. This is the first task in Phase 7 (PHP Testing) and lays the groundwork for all subsequent PHP test tasks.

The composer dev dependencies now include `phpunit/phpunit ^9.6` and `yoast/phpunit-polyfills ^2.0`, with an `autoload-dev` block mapping the `WCE\Tests\` namespace to the `tests/` directory (`site/web/app/plugins/wp-component-editor/composer.json`). The bootstrap at `tests/bootstrap.php` loads the Composer autoloader, sets `WP_TESTS_PHPUNIT_POLYFILLS_PATH` to satisfy the WP test suite requirement, and boots the WordPress testing environment. The PHPUnit configuration at `phpunit.xml.dist` points to the bootstrap and scans the `tests/` directory for files matching the `*Test.php` suffix.

A new `bin/install-wp-tests.sh` script downloads the WordPress test suite from GitHub archives rather than requiring svn, which is not available in the Docker image. It includes a Bedrock-specific `ABSPATH` adjustment so that `wp-settings.php` resolves correctly from the `web/wp/` subdirectory. Both `mysqladmin` and `mysql` commands include `--skip-ssl` flags to work around MariaDB client incompatibility with MySQL 8.0's self-signed certificates.

The `docker/php/Dockerfile` was updated to install `default-mysql-client` via apt-get, giving the php-cli container the MySQL CLI tools needed by `install-wp-tests.sh`. The `Makefile` gained three targets: `test-install` (runs the WP test suite installer), `test-setup` (composer install plus test-install), and `test` (runs PHPUnit via `docker compose exec`).

A sample test at `tests/SampleTest.php` verifies that WordPress loaded (`function_exists('add_action')`) and that the plugin is active (`is_plugin_active`), providing a baseline of 2 tests / 2 assertions.

### Deviations from Plan

**Expected approach:**
The task plan specified PHPUnit ^10.0 and did not mention Yoast polyfills. The install script was expected to use straightforward MySQL connections. The sample test file was to be named `test-sample.php` following WordPress file-naming convention.

**Reality required:**
PHPUnit was downgraded to ^9.6, Yoast polyfills were added as a mandatory dependency, MySQL commands needed SSL workarounds, and the test file was renamed to `SampleTest.php`.

**Why the deviation:**
WordPress 6.9's test suite calls `PHPUnit\Util\Test::parseTestMethodAnnotations()`, a method removed in PHPUnit 10. This is a known incompatibility that the WP core team has not yet resolved. The WP test suite also unconditionally checks for `WP_TESTS_PHPUNIT_POLYFILLS_PATH` and fails without it. The MariaDB client (installed via `default-mysql-client` on Debian) rejects MySQL 8.0's self-signed SSL certificates by default. Finally, `phpunit.xml.dist` uses `suffix="Test.php"` which requires `SampleTest.php` rather than `test-sample.php`.

**What assumption was wrong:**
The plan assumed PHPUnit 10 compatibility with the current WordPress test suite, and did not account for the polyfills requirement or the SSL mismatch between MariaDB client and MySQL 8.0 server. These are environment-level concerns that only surface when running inside Docker with specific package versions.

**What this teaches us:**
WordPress test infrastructure has strict version coupling that is not always documented in obvious places. Planning PHP test tasks should include a version compatibility check step. The MariaDB-vs-MySQL client distinction is a recurring Docker gotcha worth noting in lessons.

**Impact on remaining tasks:**
Tasks wi-7-2 and wi-7-3 will inherit this PHPUnit 9.6 + polyfills setup. No plan changes needed since the testing API surface is identical between PHPUnit 9 and 10 for typical assertion patterns. The `--skip-ssl` workaround is contained in `install-wp-tests.sh` and transparent to test authors.

### Disposition Shifts

**Reinforced patterns:**
The Docker-based development environment continues to work well for running PHP tooling in isolation. The Makefile target pattern established in earlier phases extends naturally to test commands.

**Challenged patterns:**
Assuming latest-major-version compatibility for WordPress testing dependencies. The WP ecosystem moves conservatively on PHPUnit versions.

**New patterns emerged:**
When adding PHP test infrastructure in Docker, verify MySQL client/server version compatibility explicitly. The `--skip-ssl` pattern may be needed in other database-touching scripts.

### Validations
- No formal validation commands defined for this task
- Manual: `make test` runs PHPUnit 9.6.34 in Docker, 2 tests / 2 assertions pass
- Docker rebuild completed successfully with mysql-client addition
- WP test suite installed via `make test-install`

### Issues encountered and fixed
- PHPUnit 10 incompatibility: WordPress `develop` test suite still uses removed PHPUnit 10 APIs. Fixed by pinning to PHPUnit ^9.6.
- Missing polyfills: WP test bootstrap requires `WP_TESTS_PHPUNIT_POLYFILLS_PATH`. Fixed by adding `yoast/phpunit-polyfills ^2.0` and setting the constant in `tests/bootstrap.php`.
- MySQL SSL rejection: MariaDB client refuses MySQL 8.0 self-signed certs. Fixed with `--skip-ssl` on both `mysqladmin` and `mysql` commands.
- Test file naming: `test-sample.php` did not match `suffix="Test.php"` in phpunit.xml.dist. Renamed to `SampleTest.php`.

### Learnings
- Pattern discovered: WordPress test suite version lags behind PHPUnit releases significantly; always check `WP_TESTS_TAG` compatibility before choosing PHPUnit major version.
- Gotcha found: `default-mysql-client` on Debian installs MariaDB's client, not MySQL's, and they differ on SSL handling.
- Integration point: The `make test` target is now the canonical way to run PHP tests, paralleling `npm run test` for the React side.

### Next action
- Proceed to wi-7-2 to write PHPUnit tests for the PostMeta class.

---
