# pds-4-1 evaluator result (iteration 1)

next_step: none
verdict: pass

## Phase 0: version facts
- Pin: `git diff site/composer.json` is one line, `"roots/wordpress": "6.9.1"` -> `"7.1.2"` (exact, no caret).
- Latest stable: `composer show -a roots/wordpress` lists `* 7.1.2` first (no pre-release above it); wp.org version-check `offers[0]` = upgrade 7.1.2. Pin = highest stable, no newer release since the generator ran.
- Lock scope: only `roots/wordpress` 6.9.1 -> 7.1.2, `roots/wordpress-no-content` 6.9.1 -> 7.1.2, `roots/wordpress-core-installer` 3.0.0 -> v4.0.0, plus `content-hash` and their `require` lines. No other package moved.
- Core: `version.php:19 $wp_version = '7.1.2'`; `core version` prints 7.1.2 on free and premium; `core update-db --dry-run` -> "already at latest db version 61833" on both.
- Test library: marker `.sek-wp-tests-version` = 7.1.2 in both php-cli containers; install logs name `.../refs/tags/7.1.2.tar.gz`; `rg -c 'trying trunk'` has zero matches in both (exit 1).
- Makefile proof: premium - `rm -rf /tmp/wordpress-tests-lib` as root fails "Device or resource busy" (named volume, as the generator's D2 said); `make test SITE=premium` exit=0, log shows "Installing WordPress test library 7.1.2 (pinned core 7.1.2)", no trunk, marker 7.1.2. Free - marker overwritten with `x`, `make test SITE=free` exit=0, reinstalled and marker restored to 7.1.2.

## Phase 1 (exit codes / counts)
- `make test`: exit 0. free `Tests: 798, Assertions: 4523, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. Identical to baseline. 10 `PHP Notice` lines, all `wp_is_block_theme was called incorrectly` (core/test-env, same 5 per suite as on 6.9.1); no Deprecated/Warning lines, none other.
- type-check 0; lint 0; `npm run test -- --run` 0 (136 files, 2237 tests); build:free 0; build:premium 0.

## Phase 2 (sequential)
- `spot-check-free` (--output test-results/pds-4-1-eval/free): exit 0, 25 passed, 2 skipped.
- `spot-check-premium`: exit 0, 33 passed.
- Counts match the authoring-time and generator numbers. Cleanup: mu-plugins dir holds only bedrock-autoloader / bedrock-disallow-indexing; active themes starterkit-classic (free), starterkit (premium) as baseline; `git status --porcelain` identical before and after.

## Phase 3
1. Pass S rows (exit 0), exactly:
   - `.phpunit.result.cache ERROR hidden_files` (B004)
   - `phpunit.xml.dist ERROR application_detected` (B005)
   - `readme.txt ERROR outdated_tested_upto_header` (B043)
   - `.gitignore WARNING hidden_files` (B044)
   B043 message: `Tested up to: 6.7 < 7.1. The "Tested up to" value in your plugin is not set to the current version of WordPress. This means your plugin will not show up in searches, as we require plugins to be compatible and documented as tested up to the most recent version of WordPress.`
2. API table spot-check on 7.1.2 source: `wp_trigger_error` functions.php:6194, `WP_Filesystem` file.php:2180, `get_filesystem_method` file.php:2271, Direct `get_contents` :41, `put_contents` :68, `delete` :401, `mkdir` :574, `rmdir` :613; all signatures match. Deprecation sweeps re-run verbatim: `_deprecated_*` = 9 (matches), `apply_filters/do_action_deprecated` = 0 (matches), wider two-part range also 9. Plugin sweep of all 9 deprecated names across both plugins, packages, src, themes: 0 hits (`SWEEP_DONE exit=1`).
3. `## For pds-4-2` block present and consistent: pin 7.1.2, Tested up to 7.1 (= first two components), B043 message identical to mine, source cited.
4. Scope: diff = Makefile, site/composer.json, site/composer.lock, handoffs/index.yaml, this task's handoff files only. readme.txt, plugin main files, .pot, spec.md unchanged. Themes as baseline.

## Phase 4
- Composer: exact pin; `composer validate --no-check-publish` passes (only generic "exact version constraints" warnings, which also apply to the untouched `roots/wp-config` pin); lock changed only via Composer.
- Makefile: `WP_TESTS_LIB_ENSURE` is shared by `test` and `test-install`, derives the tag from the pinned core, normalises two-part to x.y.0, rejects trunk fallback. No `latest` remains. Container `grep` use is fine. Minor note: `test-install` now runs as root (disclosed as D1).
- No source/test fixes made; nothing skipped or loosened.
- Handoff truthfulness: three claims checked (PHPUnit counts, Playwright counts, cold/stale reinstall behaviour) all reproduced.

## Findings
None blocking. Observation carried from the generator (not caused by the bump): relative `svgPath` in fixtures 404s in the editor; flag for phase review.

Stacks left up.
