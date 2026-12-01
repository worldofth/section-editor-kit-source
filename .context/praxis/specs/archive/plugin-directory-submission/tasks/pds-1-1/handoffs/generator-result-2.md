# pds-1-1 generator result (iteration 2)

## What was implemented

Iteration 2 addresses the evaluator's three findings. All edits are in `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`. Composer and the installed plugin were not touched (pinned `wpackagist-plugin/plugin-check` 2.1.0 stands).

- F1, row B047: message corrected to the verbatim Plugin Check text `Detected usage of a non-sanitized input variable: $_GET['message']` (was the `$_POST['sek_config_data']` text). Verified by re-running Pass S and reading the item at `ConfigFormHandler.php:117` (HTML entities decoded, as in other rows).
- F2, row B051: message corrected to the verbatim `Resource version not set in call to wp_enqueue_style(). This means new versions of the style may not always be loaded due to browser caching.` (was the `wp_enqueue_script` variant). Verified against the same Pass S output at `AssetLoader.php:85`.
- F3, rows B052 and B053: reasons rewritten to be specific to `ArrayRegistry::get()`. B052: escape the interpolated `$key` in the `OutOfBoundsException` message with `esc_html()` at the throw site, keep the exception type and the `isDebug()` guard, and check for tests that pin the thrown message. B053: remove the non-debug `error_log()` on the unknown-key branch, keep the `isDebug()` throw and the `return $key` sentinel. Source read at `packages/sek-core/src/Support/ArrayRegistry.php` (`get()`) to confirm.
- Optional hygiene: removed two process-phrased evidence statements in the report (the "reproduced byte-for-byte on a second run" sentence and the "confirmed by invoking `Prefix_Scanner::load_files()`" wording in the prefixing note).

No counts, dispositions, IDs or commands changed. A fresh Pass S run in this iteration returned 266 findings, matching the baseline.

Headline figures unchanged from iteration 1: pinned version 2.1.0; Pass S/R 266 findings (188 ERROR, 78 WARNING); `plugin_repo` errors 188; disposition tally unchanged (53 rows: fix:pds-1-3 1, fix:pds-1-4 30, annotate:pds-1-4 18, strip:pds-3-1 3, readme:pds-4-2 1, others 0); prefixing: Plugin Check reports nothing (the check hard-codes WARNING and the scanner infers an empty prefix list), so no `escalate:human` rows.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` (rows B047, B051, B052, B053; two prose sentences).
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-1-1/handoffs/generator-result-2.md` (this file).

## Deviations

None.

## Coordination notes

Unchanged from iteration 1 (see `generator-result-1.md`). For pds-1-4: B052 and B053 now name only `ArrayRegistry::get()` actions.

## Lessons applied

- `verify-framework-specifics-against-installed-source`: the corrected messages come from a fresh Pass S run against the installed Plugin Check, not from the earlier table text.
- `test-failures-never-out-of-scope`: no code or composer change this iteration, so the iteration-1 `make test` result (both suites green, confirmed by the evaluator) is unaffected.

## Verification performed

- Fresh Pass S run: 266 findings; the items at `ConfigFormHandler.php:117` and `AssetLoader.php:85` match the new row text.
- `git status`: only `site/composer.json`, `site/composer.lock`, `pcp-baseline.md` and task handoffs.
