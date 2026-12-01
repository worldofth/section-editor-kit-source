# Task Creation Result: psl-3-3

## Task overview

psl-3-3 adds the GitHub updater to the free plugin: `FREE/includes/Updater/GitHubUpdater.php`, `SEKEDITOR_PLUGIN_FILE`, and a `file_exists`-guarded loader in the main file. The updater hooks `update_plugins_github.com` with a basename guard, and adds `plugins_api` for "View details". It reads `releases/latest/download/update.json`, caches success for 12 hours and failure for about an hour, bypasses the cache on force-check, fails soft, and validates `version` and `package` (spec D9 and its Requirements bullets). It also creates the shared `update.json` fixture and rewrites the mirror README's Updates section. The class ships only in the `github` build, through psl-3-1's channel rules.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` for a self-contained PHP class with core filters and PHPUnit. Both of its Boundaries exceptions apply. The generator runs the release gates itself, and it runs `git add -N` on each new file under the plugin tree, because the packager and source-parity read `git ls-files`. The evaluator is `evaluator/php-cross-source-parity.md` (since round 1, M8; it inherits `php-evaluator.md` whole and is selected because the PHPUnit test reads the shared fixture through a data provider), with the WordPress review dimensions tuned to an HTTP client and two filters. It adds `evaluator/prompt.md`'s Bespoke runtime-integration check, because the real risk is core's update path, which the unit tests stub.

## Validations rationale

`[php-test, release-free, plugin-check]` (the plan's set). `php-test` covers the class's PHPUnit test. `release-free` proves the class lands in the `github` ZIP and not the `wporg` one. `plugin-check` proves the `wporg` build stays clean, including the main-file loader line that ships in both builds.

## Prompt design choices

Core's contract was read from the installed WordPress 7.1.2 (`update.php:508-600`, the filter at `:555`; `plugin-install.php:145`). The prompt states that the first argument can be another plugin's answer, which is why the guard returns it unchanged. It also says `slug` must be in the result, because core shows "View details" only for update data that carries one. Plugin Check's updater patterns are named so that the class name, the transient names and the shipped loader line match none of them. Three design points are fixed with reasons. Force-check is read through a protected seam, because `filter_input` cannot be driven from PHPUnit. An own-header check (`get_file_data` on `Update URI`) keeps dev sites fully inert; it is recommended and recorded either way. The fixture lives under `FREE/tests/`, stripped from the artifact and reachable by both test runners, and it is authored against `assertSame`. The runtime check installs the `github` ZIP in the disposable pro-sandbox WordPress and runs core's `wp_update_plugins()` and `plugins_api()` against a `pre_http_request` stub. The scenarios are: an update offered, none offered, a foreign host rejected, and the live URL recorded as found. The mirror README's "updates are manual" sentence becomes false for 1.0.1+ installs, so it is rewritten here, including the fact that 1.0.0 copies need one manual upgrade. The docs-site page with the same claim is routed to psl-5-1 by a note.

Two departures from the plan are recorded in the manifest. The fixture is created here, not in psl-3-4, because the validation rules are born here. The `requiredPaths` gate entry for this file is psl-3-4's, not this task's.

## Concerns and risks

`scripts/pro-sandbox.sh up` checks egress to `api.freemius.com` and fails without it. The prompt gives a fallback (stop the check with a `For psl-3-6:` line, and the evaluator uses the Read-verify fallback), so a network condition cannot block the task. The live URL scenario will most likely show a cached 404 failure, because the 1.0.0 release has no `update.json`. It is recorded as found, not asserted.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): H2 Plugin Check judged against the gate counts and the ungated baseline; M2 the sandbox stubs answer core's wordpress.org update-check request too, and `plugins_api` snippets load `plugin-install.php`; M8 the evaluator moved to `evaluator/php-cross-source-parity.md` by its selection rule; L3 `cross-source-schema-parity` added to the lessons.

Round 2 (`task-creation-review-2.md`; fix all): R2-L5 the cross-source template's remaining block placed and its container-path check made a numbered step.

Round 3 (`task-creation-review-3.md`; fix all): R3-L4 step numbering.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule.

Review rounds: see `task-creation-review-<n>.md` in this folder.
