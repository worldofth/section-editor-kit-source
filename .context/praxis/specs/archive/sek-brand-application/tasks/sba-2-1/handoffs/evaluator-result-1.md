# Evaluator Result: sba-2-1

# Mechanical Results
status:
  typecheck: failed
  lint: passed
  test: failed
  build:free: failed
  build:premium: failed
  php-test: failed
  lint-config: passed
  lint-config-field-types: passed
  browser: not-applicable
  overall: failed

# Errors

- check: typecheck
  command: "npm run type-check"
  exit_code: 2
  baseline: false
  output: |

    > wp-component-editor@0.0.0 type-check
    > tsc -b --noEmit

    scripts/lint-config.test.ts(17,34): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.
    scripts/lint-config.test.ts(37,33): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.

- check: test
  command: "npm run test --"
  exit_code: 1
  baseline: false
  output: |
    (Full log: 512 lines, persisted during evaluation. Failure block + summary reproduced verbatim below; all other 129 test files passed — 2031 tests passed, 17 skipped, 0 other failures.)

    ❯ scripts/lint-config.test.ts (17 tests | 17 skipped) 17ms
        ↓ loads component schema without error
        ↓ loads post-type schema without error
        ↓ parses valid YAML
        ↓ returns null for empty content
        ↓ throws on syntax errors
        ↓ valid-minimal.yaml produces no errors
        ↓ valid-full.yaml produces no errors
        ↓ valid-post-type.yaml produces no errors with post-type schema
        ↓ invalid-unknown-type.yaml flags foobar as unknown type
        ↓ invalid-missing-options.yaml produces an error mentioning options
        ↓ invalid-missing-label.yaml produces an error mentioning label
        ↓ invalid-wrong-value-type.yaml produces an error about wrong type for min
        ↓ invalid-post-type-string.yaml produces an error with post-type schema
        ↓ invalid-empty.yaml is handled gracefully
        ↓ invalid-unknown-property.yaml produces an error about additional property
        ↓ hero.yaml validates against the component schema
        ↓ committed schemas match generated output

    ⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

    FAIL scripts/lint-config.test.ts [ scripts/lint-config.test.ts ]
    Error: ENOENT: no such file or directory, open '/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/schemas/component.schema.json'
     ❯ loadSchema scripts/lint-config-core.js:18:29
        16|  export function loadSchema(schemaType) {
        17|    const schemaPath = resolve(schemasDir, `${schemaType}.schema.json`);
        18|    const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
          |                              ^
        19|
        20|    const ajv = new Ajv({ allErrors: true, strict: false });
     ❯ scripts/lint-config.test.ts:17:23

    ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

     Test Files  1 failed | 129 passed (130)
          Tests  2031 passed | 17 skipped (2048)
       Start at  10:45:49
       Duration  24.60s (transform 22.35s, setup 14.59s, import 93.50s, tests 176.94s, environment 109.82s)

    Full persisted log: /tmp/claude-1000/-data-projects-wp-component-editor/d01a72f7-e3a1-4a56-8011-8945538f8850/scratchpad/sba-2-1-eval/test.log

- check: build:free
  command: "npm run build:free"
  exit_code: 2
  baseline: false
  output: |

    > wp-component-editor@0.0.0 build:free
    > SEK_BUILD_PROFILE=build-profiles/free.yaml npm run build


    > wp-component-editor@0.0.0 build
    > tsc -b && vite build

    scripts/lint-config.test.ts(17,34): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.
    scripts/lint-config.test.ts(37,33): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.

- check: build:premium
  command: "npm run build:premium"
  exit_code: 2
  baseline: false
  output: |

    > wp-component-editor@0.0.0 build:premium
    > SEK_BUILD_PROFILE=build-profiles/premium.yaml npm run build


    > wp-component-editor@0.0.0 build
    > tsc -b && vite build

    scripts/lint-config.test.ts(17,34): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.
    scripts/lint-config.test.ts(37,33): error TS2345: Argument of type '"component"' is not assignable to parameter of type '"section" | "post-type" | "field-type"'.

- check: php-test
  command: "make test"
  exit_code: 255
  baseline: false
  output: |
    (Docker preflight ran clean: `make up SITE=free`, `make up SITE=premium`, `make isAccessible` all exited 0 — "OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200". Free-plugin suite ran against the renamed `section-editor-kit` path with no path-not-found error and passed cleanly: Tests: 462, Assertions: 1401, Skipped: 1, OK (but incomplete/skipped/risky). The premium suite then fails as follows; WP core deprecation-notice noise on every request is stock and reproduced verbatim below, unedited.)

    cd docker/premium-site && docker compose exec -T php-cli bash -c \
    	'cd /var/www/html/web/app/plugins/section-editor-kit && \
    	echo "[make test] Running free-plugin suite..." && \
    	vendor/bin/phpunit && \
    	echo "[make test] Running premium-plugin suite..." && \
    	if [ -d "../section-editor-kit-pro/tests" ]; then \
    		WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests; \
    	else \
    		echo "[make test] Premium test directory not found — skipping premium suite."; \
    	fi'
    [make test] Running free-plugin suite...
    PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
    Installing...
    Running as single site... To run multisite, use -c tests/phpunit/multisite.xml
    Not running ajax tests. To execute these, use --group ajax.
    Not running ms-files tests. To execute these, use --group ms-files.
    Not running external-http tests. To execute these, use --group external-http.
    PHPUnit 9.6.35 by Sebastian Bergmann and contributors.

    ......PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
    [... 462 free-plugin tests run, standard WP core null-arg deprecation noise on 4 of them, elided here — full log persisted ...]
    ............................................................... 441 / 462 ( 95%)
    .....................                                           462 / 462 (100%)

    Time: 00:10.468, Memory: 44.00 MB

    OK, but incomplete, skipped, or risky tests!
    Tests: 462, Assertions: 1401, Skipped: 1.
    [make test] Running premium-plugin suite...
    PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
    Installing...
    Running as single site... To run multisite, use -c tests/phpunit/multisite.xml
    Not running ajax tests. To execute these, use --group ajax.
    Not running ms-files tests. To execute these, use --group ms-files.
    Not running external-http tests. To execute these, use --group external-http.
    PHP Fatal error:  Uncaught Error: Class "SEKPro\AssetLoader" not found in /var/www/html/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php:7
    Stack trace:
    #0 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Util/FileLoader.php(66): include_once()
    #1 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Util/FileLoader.php(49): PHPUnit\Util\FileLoader::load('/var/www/html/w...')
    #2 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Framework/TestSuite.php(398): PHPUnit\Util\FileLoader::checkAndLoad('/var/www/html/w...')
    #3 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Framework/TestSuite.php(537): PHPUnit\Framework\TestSuite->addTestFile('/var/www/html/w...')
    #4 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Runner/BaseTestRunner.php(98): PHPUnit\Framework\TestSuite->addTestFiles(Array)
    #5 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php(121): PHPUnit\Runner\BaseTestRunner->getTest('/var/www/html/w...', Array)
    #6 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php(99): PHPUnit\TextUI\Command->run(Array, true)
    #7 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/phpunit(107): PHPUnit\TextUI\Command::main()
    #8 /var/www/html/web/app/plugins/section-editor-kit/vendor/bin/phpunit(122): include('/var/www/html/w...')
    #9 {main}

    Next PHPUnit\TextUI\RuntimeException: Class "SEKPro\AssetLoader" not found in /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php:101
    Stack trace:
    #0 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/phpunit(107): PHPUnit\TextUI\Command::main()
    #1 /var/www/html/web/app/plugins/section-editor-kit/vendor/bin/phpunit(122): include('/var/www/html/w...')
    #2 {main}
      thrown in /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php on line 101

    Fatal error: Uncaught Error: Class "SEKPro\AssetLoader" not found in /var/www/html/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php:7
    Stack trace:
    #0 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Util/FileLoader.php(66): include_once()
    #1 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Util/FileLoader.php(49): PHPUnit\Util\FileLoader::load('/var/www/html/w...')
    #2 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Framework/TestSuite.php(398): PHPUnit\Util\FileLoader::checkAndLoad('/var/www/html/w...')
    #3 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Framework/TestSuite.php(537): PHPUnit\Framework\TestSuite->addTestFile('/var/www/html/w...')
    #4 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/Runner/BaseTestRunner.php(98): PHPUnit\Framework\TestSuite->addTestFiles(Array)
    #5 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php(121): PHPUnit\Runner\BaseTestRunner->getTest('/var/www/html/w...', Array)
    #6 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php(99): PHPUnit\TextUI\Command->run(Array, true)
    #7 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/phpunit(107): PHPUnit\TextUI\Command::main()
    #8 /var/www/html/web/app/plugins/section-editor-kit/vendor/bin/phpunit(122): include('/var/www/html/w...')
    #9 {main}

    Next PHPUnit\TextUI\RuntimeException: Class "SEKPro\AssetLoader" not found in /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php:101
    Stack trace:
    #0 /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/phpunit(107): PHPUnit\TextUI\Command::main()
    #1 /var/www/html/web/app/plugins/section-editor-kit/vendor/bin/phpunit(122): include('/var/www/html/w...')
    #2 {main}
      thrown in /var/www/html/web/app/plugins/section-editor-kit/vendor/phpunit/phpunit/src/TextUI/Command.php on line 101
    make: *** [Makefile:98: test] Error 255

    Full persisted log: /tmp/claude-1000/-data-projects-wp-component-editor/d01a72f7-e3a1-4a56-8011-8945538f8850/scratchpad/sba-2-1-eval/php-test.log

# Root Cause Notes (diagnostic facts only — Phase 2/3 not reached, see below)

Per the prompt's Collect-All instruction, all eight mechanical checks in the validations array were run to completion despite early failures. Since Phase 1 is not fully green, Phases 2 (rename-completeness sweeps) and 3 (qualitative diff review) were **not executed** this iteration. The five failures above trace to exactly two distinct, independently-confirmed root causes:

**Cause A — `scripts/lint-config.test.ts` was not updated in the schema-rename sequence (drives typecheck, test, build:free, build:premium).** The generator's Sequence area 7 correctly renamed the `schemaType` union to `'section' | 'post-type' | 'field-type'` in `scripts/lint-config-core.js` and set the `'section'` default in `scripts/lint-config.js`, and correctly regenerated `section.schema.json` / `git rm`'d `component.schema.json`. However `scripts/lint-config.test.ts` — the file the evaluator prompt named by name as "the enforcement teeth for the `component.schema.json` → `section.schema.json` pipeline rename" — still passes the literal `'component'` as its `schemaType` argument at lines 13, 17, 27, 29, 36, 37, and 146, and still names its local variable `compiledComponent`/`schema.hero.yaml validates against the component schema`. This is a type-level contradiction against `lint-config-core.js`'s own updated signature (hence `tsc -b` fails identically in `type-check`, `build:free`, `build:premium`), and at runtime `loadSchema('component')` tries to `readFileSync` a `component.schema.json` that no longer exists at `site/web/app/plugins/section-editor-kit/schemas/` (hence the Vitest suite fails at `beforeAll`, which is also why the "committed schemas match generated output" schema-freshness assertion the prompt flagged as load-bearing never actually ran — its containing suite errored before any of its 17 tests could execute, all 17 show as skipped in the log, not passed). This is a single-file residual, but touches 4 of 8 gates.

**Cause B — `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` was renamed inside `tests/bootstrap.php`, which sba-2-1 does not own for this identifier (drives php-test).** The rename ledger's row for this exact identifier (`WP_TESTS_LOAD_WPCE_PRO` | `WP_TESTS_LOAD_SEK_PRO` | env | host-container, `Makefile:109` cited) carries `assigned_task: sba-2-2` and `status: pending` — confirmed still pending in the current ledger (`.context/praxis/specs/sek-brand-application/rename-ledger.md`, wpce stratum table). `Makefile:109` (sba-2-2's row, correctly untouched by this task per the generator's own Deviations item 1) still sets `WP_TESTS_LOAD_WPCE_PRO=1` when invoking the premium PHPUnit run. But `site/web/app/plugins/section-editor-kit/tests/bootstrap.php` (owned by this task, part of the free plugin's `tests/` tree) now gates premium-plugin loading on `getenv('WP_TESTS_LOAD_SEK_PRO') === '1'` — a different env var name than the one the Makefile actually sets. Because the two no longer match, `_manually_load_premium_plugin()` is never registered on `muplugins_loaded` during the second (premium) `vendor/bin/phpunit` invocation, so `section-editor-kit-pro.php` (and therefore its `vendor/autoload.php`) is never loaded, and PHPUnit's file-based test discovery hits `SEKPro\AssetLoader` in `AssetLoaderTest.php` before any autoloader has registered that namespace, producing the fatal. Independently confirmed live: `class_exists('SEKPro\AssetLoader')` returns `true` inside the premium container when the pro plugin's own `vendor/autoload.php` is loaded directly — the PSR-4 mapping and the class itself are correct; only the env-var-name handshake between `Makefile` (sba-2-2, unrenamed) and `tests/bootstrap.php` (sba-2-1, renamed) is broken. The free-plugin PHPUnit suite itself passed cleanly (462 tests, 1 skipped) — the Makefile's plugin-path split (this task's pre-approved deviation) resolved correctly against `section-editor-kit`/`section-editor-kit-pro` with no path-not-found error.

Both causes are reproducible independent of any environmental/baseline factors — this is a rename-in-progress repo with two Phase 2 tasks yet to land, and Cause B is specifically a sequencing hazard of that split (an sba-2-1-owned file referencing an identifier whose row belongs to sba-2-2, which hasn't executed yet).

# Verdict
verdict: iterate
iteration: 1
