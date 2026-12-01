# Evaluator: psl-3-5 — Version 1.0.1 (free header, constant, readme, changelog, docs changelog), Pro minimum to 1.0.1, Tested up to checked against WordPress 7.2, .pot regenerated

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the 1.0.1 version change. You re-run the release runbook's own version check, both PHP suites, the `.pot` gate, both channel builds and Plugin Check, prove Pro stayed active on the dev site, re-read the WordPress release, re-run the version sweep, and judge the changelog's truth, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (the single evaluator-selection rule: PHP gates, no `type-check`, `lint` or `build`): its Docker Preflight (mandatory), PHPUnit `--testdox` verification (one file per invocation; the premium-suite invocation shape for `VersionGateTest.php`), Runtime-notice check, Error Capture, Baseline-Failure Triage (diagnostic only), verdict rules and output format apply as written; its browser phase does not apply. It adds the docs-site sub-package gates (`docs-build`, `docs-test`) per `.context/praxis/templates/evaluator/prompt.md` § Isolated Sub-Package Phase Profile.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-5/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[php-test, check-pot, release-free, plugin-check, docs-build, docs-test]`); `git diff` and `git -C docs-site diff`; `operations/release-free.md` Blocks B and C.

Never run two of `package:free`, `check:package`, `release:free` or `plugin-check.sh` at once. One scratch dir from `mktemp -d`, printed, its literal path reused.

## Phase 1: Mechanical checks (collect-all, sequential)

1. Docker preflight (`make up SITE=free && make up SITE=premium`).
2. **The edit order held** (lesson `wp-cross-plugin-hook-contract`): `wp plugin list --fields=name,status,version` on the premium site shows both plugins `active`, free `1.0.1`. Then one real front-end request and one admin request (`curl -sk -o /dev/null -w '%{http_code}\n' https://sek.dev.tom-hopkins.com/` and the same against `https://sek.dev.tom-hopkins.com/wp/wp-admin/`, from `commands.json` → `wordpress.premium.domain` and `.admin-url`; expect 200 and a 302 to the login page), then the list again: Pro still `active`. A deactivated Pro is a High finding (the dev database recorded the deactivation).
3. The Block B check fence with `<VERSION>` = `1.0.1`, written to a scratch file and run with `bash <file>`: exit 0; quote its lines.
4. `make test`: both suites, totals; attribute every notice line. `--testdox` on `tests/DocsLinksTest.php` (free) and, with the premium invocation shape, `../section-editor-kit-pro/tests/VersionGateTest.php`: `test_sekeditor_version_is_1_0_1` and the minimum assertion ran.
5. `make check-pot`: both `… is up to date.` lines. `git diff --stat -- FREE/languages PRO/languages` matches the generator's explanation.
6. `npm run release:free`: every step exits 0. `jq '{version, package, sha256}' build/github/update.json`: `1.0.1`, `…/releases/download/1.0.1/section-editor-kit.zip`, the `github` ZIP's sha256.
7. `bash scripts/plugin-check.sh`: exit 0; A3 watch points unchanged; quote the WordPress version lines and any "newer than Tested up to" line.
8. `cd docs-site && npm run build` and `cd docs-site && npm test` (exit 0 each).

## Phase 2: Facts re-derived

- **WordPress release.** Re-read `https://api.wordpress.org/core/version-check/1.7/` (to a file, then `jq -r '.offers[0].current'`) and record today's date and value. `Tested up to` follows the rule: `7.1` while the latest is 7.1.x, with a `For psl-6-4 (follow-up.md):` line for the successor's submission check; `7.2` only if the latest is 7.2+ **and** both suites passed against it in a scratch check that left `site/composer.json` and `site/composer.lock` unchanged (`git diff --quiet -- site/composer.json site/composer.lock; echo "exit=$?"` is 0) **and** core reinstalled at the pin. Read `version.php` either way: `sed -n 19p site/web/wp/wp-includes/version.php` must equal the `roots/wordpress` pin in `site/composer.json` (`7.1.2` at task creation), unless the maker approved a committed dev-stack bump (then both moved together, and the handoff says so). An installed core that differs from the pin is a High finding (both dev sites and `plugin-check.sh` read it).
- **The version sweep.** Re-run `rg -n '1\.0\.0' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor/**' -g '!dist/**'` and compare hit by hit with the generator's disposition table; an undispositioned hit, or a "stays" whose reason is false (a current-version claim left at 1.0.0), is a finding. Pro's own `Version:`, `SEKEDITORP_VERSION` and `Stable tag` are still `1.0.0` (D2; Block B item 4).
- **Header lines.** The free header's `Version:` and the Pro `SEK requires at least:` / `SEK tested up to:` lines are each a single line with the new value (`rg -n` each); nothing else in either header changed (`git diff -U0` of the two main files).

## Phase 3: Qualitative review

- **The changelog is true** in both channels: each sentence matches what the code does (the rename names real old and new function names: `rg -n 'function sekeditor_render_sections|function sekeditor\(' FREE`; the updater sentence speaks of copies installed from the GitHub release and says a 1.0.0 copy is updated once by hand; the Yoast sentence matches psl-3-4a's record). A sentence a `wporg`-build reader would find false is a finding.
- **The Upgrade Notice decision** is recorded with a reason; if added, it is short and states the rename's consequence for themes.
- **The docs changelog**: a `## 1.0.1 (current)` entry, `(current)` removed from `1.0.0`, the intro no longer says the page has one entry, and its facts agree with the readme entry.
- **Edit scope**: only the listed surfaces and the regenerated `.pot`(s) changed (`git status --porcelain`, `git -C docs-site status --porcelain`).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
pro_active_after_requests: <yes|no>
block_b_check: <exit>
make_test: <free totals; premium totals>
tested_up_to: <value>; latest_wp: <version> read <YYYY-MM-DD>
update_json_version: <value>
plugin_check: <exit; gate result line>

Then one entry per check (command, exit, verbatim output on failure), the sweep comparison, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
