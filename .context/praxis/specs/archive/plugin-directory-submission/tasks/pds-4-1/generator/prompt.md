# Generator: pds-4-1 — Bump Bedrock to the latest WordPress and verify both plugins against it

You are a generator moving the Bedrock dev stack from WordPress 6.9.1 to the latest WordPress release, then proving both plugins still work on it. The deliverable is a pinned `roots/wordpress` in `site/composer.json` and `site/composer.lock`, a PHPUnit run whose WordPress test library matches that core, every gate and both Playwright projects green on the new core, and a recorded `Tested up to` value that pds-4-2 writes into the readme. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, the runtime-read list (empty `context` array by design), Read-before-Edit, the Bedrock composer sidebars (**Composer edits on Bedrock projects** and **Flag-carrying composer calls and quoted WP-CLI evals bypass the make wrapper**), the Docker preflight before `make test`, and § Shell (zsh) hazards. This prompt adds the task specifics. Prose-only abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `PRO/` = `site/web/app/plugins/section-editor-kit-pro/`. Runnable commands use full repo-relative paths.

Every codebase fact in this prompt (versions, line numbers, script behaviour) was true at authoring time and is a hypothesis at dispatch time. Verify each against the live tree before relying on it. Where the tree disagrees, the tree wins and you record the difference in the handoff.

**Scratch convention.** At the start, create one scratch dir outside the repo with `mktemp -d`, print its path, and use that **literal** path in every later Bash call (shell variables do not persist between calls). It is written `<scratch>` below.

## Why (read first)

Read `spec.md` (§ What We Don't Know, the `Tested up to` bullet; § How We'll Learn; Testing Strategy, last paragraph) and `project-plan.md` § Phase 4 (pds-4-1 and the Gotchas). wp.org reads `Tested up to` from `readme.txt`, and Plugin Check flags it as an error when it trails the current release (`pcp-baseline.md` row B043: `Tested up to: 6.7` against 7.1 on 2026-10-02). The plugin may only claim the version it was actually tested on. This task does that testing; pds-4-2 writes the claim. The plan keeps the bump as a standalone task because a major WordPress bump is the riskiest regression surface in the spec, and a red suite must not entangle the readme work.

## Step 0 — Runtime reads

Your dependencies are the Phase 1, 2 and 2.5 reviews. None of them touched `site/composer.json`'s WordPress pin. Read these live (lesson `handoff-runtime-read`):

- `site/composer.json` (the exact `"roots/wordpress": "6.9.1"` pin in `require`; `wpackagist-plugin/plugin-check` `2.1.0` in `require-dev`; the caret-ranged `wpackagist-plugin/contact-form-7`, `wpackagist-plugin/wordpress-seo` and `wpackagist-theme/twentytwentyfive`, which this task does not update) and `site/composer.lock` (the `roots/wordpress` entry and anything it pulls in, such as `roots/wordpress-no-content` or `roots/wordpress-core-installer`).
- `Makefile` → the `test`, `test-install` and `composer` targets. Note that `make test` installs the WordPress test library only when `/tmp/wordpress-tests-lib/includes/functions.php` is missing, and passes the version argument `latest`.
- `FREE/bin/install-wp-tests.sh`. It sets `WP_ABSPATH="/var/www/html/web/wp/"`, so PHPUnit loads **Bedrock's** core, while the test library (`/tmp/wordpress-tests-lib`) comes from a separate `wordpress-develop` tag archive. Three behaviours matter, verified at authoring time:
  - with `latest` it asks `api.wordpress.org` for the current version, which returns a **two-part** string such as `7.1` for an `x.y.0` release, while `wordpress-develop` tags are three-part (`7.1.0`); the script's own comment records this;
  - when the tag archive does not download, it prints `Could not download tag …, trying trunk...` and installs **trunk** instead, and the trunk archive is non-empty, so a non-empty check cannot detect the fallback;
  - it deletes the archive after extracting only `tests/phpunit/includes` and `data`, and `WP_CORE_DIR` (`/tmp/wordpress`) is never populated. **The installed test library carries no version marker.**

  So the library cached in each container today is most likely trunk, not a release.
- `playwright.config.ts` (projects `setup-free`, `setup-premium`, `spot-check-free`, `spot-check-premium`; `globalSetup` `tests/e2e/shared/global-setup.ts`, which force-recreates the `php_fpm` containers on every invocation).
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (the Pass S command and its carry check) and row B043.
- `.context/praxis/config/commands.json` (`validation` tokens, `wordpress.free.*` / `wordpress.premium.*`).

## Step 1 — Baseline at HEAD before changing anything

Lesson `test-failures-never-out-of-scope` (weight 5): if the project is red before you start, that is part of this task. Bring both stacks up (`make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`), then record:

- `make wp-cli SITE=free CMD='core version'` and `make wp-cli SITE=premium CMD='core version'` (expect `6.9.1`);
- the active theme on each site (`make wp-cli SITE=<site> CMD='theme list --status=active --field=name'`), which you leave unchanged and the evaluator compares against;
- the test-library state in **both** php-cli containers. The library is per container (`/tmp` is not bind-mounted), and `make test` runs in the container of the `SITE` variable, which defaults to `premium` (`Makefile` line 1). Because the library has no version marker (Step 0), record whether `/tmp/wordpress-tests-lib/includes/functions.php` exists and whether a `/tmp/wordpress-tests-lib/.sek-wp-tests-version` marker exists (it will not, before this task), and state that the installed version is unknown. Get the container names from `make ps`; never hard-code them (lesson `docker-exec-container-name-hardcoding-coupling`);
- `make test` (both suites; record the test counts per suite).

Do not run the full Playwright baseline here unless `make test` or a TypeScript gate is red; Step 5 runs it on the new core.

## Step 2 — Resolve and pin the latest release

1. Resolve the latest stable release from Composer, not from memory: `cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer show -a roots/wordpress`. This call carries a flag (`-a`), so it bypasses `make composer` (see the general.md sidebar). Pick the highest **stable** version (no `-beta`/`-RC`). Cross-check against `https://api.wordpress.org/core/version-check/1.7/` (`curl -s` from the host; read the `current` field). If the two disagree, record both and use the higher stable version Composer can install.
2. Edit `site/composer.json` so `roots/wordpress` is that exact version (an exact pin, no caret, like today's `6.9.1`).
3. Update only that package: `cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer update roots/wordpress --with-dependencies`. Never run a bare `composer update`. The lock diff must be limited to `roots/wordpress` and packages it requires. Run `git diff --stat site/composer.lock` and read the hunks; any other package moving is a finding you fix before going on (re-run with a narrower argument, or restore the lock and retry).
4. Confirm the new core is on disk: `rg -n 'wp_version = ' site/web/wp/wp-includes/version.php`.
5. Both sites bind-mount the same `site/` tree, so one update moves both. Run each site's database upgrade, because a major release can carry a DB version bump: `make wp-cli SITE=free CMD='core update-db'` and the same for `SITE=premium`. Then `make wp-cli SITE=<site> CMD='core version'` must print the pinned version on both.

## Step 3 — Align the WordPress test library with the pinned core

A green `make test` only means "tested on the new core" if the PHPUnit test library and the core it loads are the same release. In **each** php-cli container `make test` can run in:

- **Normalise the tag.** `wordpress-develop` tags are three-part. If the pinned version has two parts (`7.1`), the tag is `7.1.0`; a three-part pin (`7.1.1`) is its own tag. Confirm the tag exists before installing: `curl -sfIL https://github.com/WordPress/wordpress-develop/archive/refs/tags/<tag>.tar.gz; echo "exit=$?"` must give `exit=0`. The `-L` is required: without it GitHub answers `302` for every tag, real or not, and `curl` exits 0 (a missing tag gives `exit=22` only once the redirect is followed).
- remove the cached test library: `rm -rf /tmp/wordpress-tests-lib` (inside the container, as root, matching how the `test` target runs the install);
- reinstall it with the normalised tag, **capturing the installer's output**: run `bash bin/install-wp-tests.sh wordpress_test root mysql8 mysql <tag>` from the free plugin dir, with **both** stdout and stderr redirected to a log file inside the container (`> /tmp/wp-tests-install.txt 2>&1`; the script runs under `set -ex`, so the download URL appears only in the xtrace on stderr), then `chown -R 1000:1000 /tmp/wordpress-tests-lib`. Read the script's argument order yourself before running it. Copy the log out (`docker cp`) to this task's `handoffs/wp-tests-install-<site>.txt` (one per container), so the evaluator can read it. Use `.txt`, not `.log`: the root `.gitignore` ignores `*.log`, so a `.log` file would never be committed. The log must **not** contain `trying trunk`; if it does, the install is trunk, not the release, and you stop and fix the tag;
- write a version marker the evaluator can read: `printf '%s\n' '<tag>' > /tmp/wordpress-tests-lib/.sek-wp-tests-version`, run as root like the install, then `chown 1000:1000` the marker so it matches the library;
- record per container: the tag, the `rg -c 'trying trunk'` count on the log (must be 0), and the marker's content.

Then fix the `Makefile` so the drift cannot come back. With `latest`, a recreated container gets the API's two-part string, the tag 404s, and the script silently installs trunk; the cached library also survives a later pin change. The recommended recipe, in both the `test` and `test-install` targets:

1. derive the tag from the pinned core inside the container (read `$wp_version` from `web/wp/wp-includes/version.php`; append `.0` when it has two parts);
2. reinstall when `functions.php` is missing **or** the `.sek-wp-tests-version` marker differs from the derived tag;
3. run the installer with that tag, fail the target if its output contains `trying trunk`, and write the marker on success.

Record this as a deviation (`pre_approved: false`) with the before and after recipe lines. Prove it in the container `make test` actually uses (`SITE` defaults to `premium`; run the proof as `make test SITE=premium`, and once more as `make test SITE=free` for the free container): delete the cached library, let `make test` reinstall it, and show the marker and a trunk-free log. If you choose not to change the `Makefile`, say why in the handoff and state how the next person avoids a trunk install.

## Step 4 — Re-check the core APIs the spec relies on

Phases 1 and 2 introduced calls whose availability or signature a major release could change. Confirm each still exists in the new core with the signature the plugin uses (read the core source under `site/web/wp/`, do not trust memory):

- `wp_trigger_error()` (`FREE/includes/AdminPages.php`);
- `WP_Filesystem()` and `get_filesystem_method()` (`FREE/includes/StarterInstaller.php`), and the `$wp_filesystem` methods `StarterInstaller` calls (list them with `rg -n -e '\$fs->' -e 'this->filesystem->' -e 'wp_filesystem->' site/web/app/plugins/section-editor-kit/includes/StarterInstaller.php`; at authoring time the class called them through `$fs->` and `$this->filesystem->` after `global $wp_filesystem`, and a bare `wp_filesystem->` search found nothing);
- the hidden-screen and admin-chrome screen ids the plugin registers (`admin_page_sek-starter-install` and its siblings in `section-editor-kit.php`'s `enqueueAdminChrome()` wiring);
- `get_page_templates()` / the `Template Name:` header contract that `sek-starter-template.php` relies on.

Then scan every deprecation core added **after 6.9.1 up to and including the pin** against both plugins. Core marks deprecations in several shapes, uses three-part version strings (`'6.9.0'`, `'7.0.0'`), and sometimes splits a call across lines, so one single-line regex is not enough. Sweep all of these over `site/web/wp/wp-includes` and `site/web/wp/wp-admin`:

- `_deprecated_function`, `_deprecated_hook`, `_deprecated_argument`, `_deprecated_class`, `_deprecated_file` and `_deprecated_constructor` calls, single-line and multi-line: use `rg -U -n "_deprecated_(function|hook|argument|class|file|constructor)\(\s*[^;]*?'(6\.9\.([2-9]|1[0-9])|7\.[0-9]+\.[0-9]+)'"` (the `-U` multiline mode with `\s*` and a lazy `[^;]*?` spans the line break), adjusted to the pinned version's range;
- deprecated hooks fired through `apply_filters_deprecated(` and `do_action_deprecated(`, with the same version filter (`rg -U -n "(apply_filters|do_action)_deprecated\(\s*[^;]*?'(6\.9\.([2-9]|1[0-9])|7\.[0-9]+\.[0-9]+)'"`).

Record each command and its match count. Count matches, not output lines: a multi-line match prints several lines, so add `--count-matches` to each command and sum the per-file counts (for example `… --count-matches | awk -F: '{s+=$NF} END {print s+0}'`). The first argument is `__FUNCTION__`, `__METHOD__`, a hook name or a class name; resolve each to the deprecated name, then sweep both plugins (and `packages/sek-core`) for it, including `add_filter`/`add_action` registrations for deprecated hooks. Record the table (name, kind, deprecated in, plugin call sites). Also run the runtime-notice check in Step 5, which catches deprecations the static sweep misses.

## Step 5 — Full gate set on the new core

Run each command separately, capturing the exit code off the command (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`), never through a pipe:

- `make test` (both suites). Apply the runtime-notice check: every `Deprecated`, `Notice` or `Warning` line in the log is attributed. A line attributable to either plugin is a finding you fix, not noise.
- `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`.
- Playwright, **one project at a time, never concurrently** (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output=test-results/pds-4-1/free`, and only after it finishes, `npx playwright test --project=spot-check-premium --output=test-results/pds-4-1/premium`. At authoring time the latest counts were free 25 passed / 2 skipped and premium 33 passed (pds-2-review). Report yours. A new skip is a finding unless you can show the skip condition is unrelated to the bump.
- Plugin Check Pass S, verbatim from `pcp-baseline.md` § 2, to confirm Plugin Check 2.1.0 still runs on the new core. The carry set must still be exactly B004, B005, B043 and B044. B043 now compares `Tested up to: 6.7` against whatever the API reports; record its message, because it names the version pds-4-2 must meet. If Plugin Check itself breaks on the new core, that is a finding to resolve here, because Phase 4 and Phase 5 both depend on it.

Any red gate is in scope. Fix it in source (either plugin, a test, a fixture or the e2e harness), re-run the gate, and record the fix in the handoff with the failing output before and the passing output after. If a failure is a genuine incompatibility that needs a product decision (for example a core behaviour change that alters what a plugin feature should do), stop and surface it in the handoff as a blocker for the human rather than papering over it. Never pin back to 6.9.1 to make a gate pass, and never skip or delete a test to make it pass.

## Step 6 — Record the value pds-4-2 consumes

State in the handoff, under a heading `## For pds-4-2`:

- the exact pinned version (for example `7.1.1`);
- the `Tested up to` value, which is the **major.minor** of that version (for example `7.1`), and that the wp.org readme convention takes major.minor;
- the B043 message from your Pass S run;
- the release date or the API response you resolved it from.

Do not edit `readme.txt` or the plugin header. That is pds-4-2's job.

## Boundaries

Edit `site/composer.json` (the one pin) and `site/composer.lock` (via Composer only, never by hand). You may edit the `Makefile`'s `test`/`test-install` recipes per Step 3, and any source, test, fixture or e2e file a red gate requires. Do not edit `FREE/readme.txt`, the plugin headers, `SEK_VERSION`, `languages/*.pot`, `spec.md` or any other task's files. Do not update any other Composer package. Do not commit. Restore anything you change in either site's database for a probe, and leave both stacks running in the state you found them (active themes unchanged).

## Verification before you hand off

- `git diff --stat` shows only `site/composer.json`, `site/composer.lock`, the optional `Makefile` change, any fixes from Step 5, and this task's `handoffs/` files. `git diff site/composer.json` is exactly one changed line.
- `make wp-cli SITE=free CMD='core version'` and the premium equivalent both print the pinned version.
- In each php-cli container, `/tmp/wordpress-tests-lib/.sek-wp-tests-version` holds the normalised tag of the pin, and that container's install log has no `trying trunk`.
- Every Step 5 gate is green, with exit codes recorded.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Its Acceptance Reasoning must give:

- the Step 1 baseline (versions, test counts, test-library version per container);
- the resolution evidence (the `composer show -a` versions considered, the API `current` value, the version chosen);
- the `composer.json` and `composer.lock` diff summary (packages moved, old → new);
- the test-library alignment per container (before: present/absent and "version unknown, no marker"; after: the tag, the marker content, and the `trying trunk` count of 0) and the `Makefile` decision with its proof runs;
- the Step 4 API table and the deprecation sweep;
- every Step 5 command with its exit code and counts, and every fix with its before and after output, verbatim;
- the `## For pds-4-2` block.

Record departures in Deviations with `pre_approved`/`budget_counted` per item. In "Lessons applied", enumerate `playwright-concurrent-dispatch-shared-docker-race` and `test-failures-never-out-of-scope` by id (they are this task's prescribed lessons), plus `handoff-runtime-read` and `docker-exec-container-name-hardcoding-coupling` if you applied them.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
