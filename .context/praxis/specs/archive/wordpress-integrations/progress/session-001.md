## Session 1 - 2026-05-21T12:50:00Z

### Task: wpi-1-1 - Add CF7 + Yoast SEO to composer.json and activate via WP-CLI on both sites
**Status**: passed
**Complexity**: 30min

### What was done

The task successfully added two WordPress plugins to the Bedrock-managed project via Composer and activated them on both free and premium Docker WordPress sites.

Two `require` entries were added to `site/composer.json` at lines 43–44:
- `"wpackagist-plugin/contact-form-7": "^6.1"`
- `"wpackagist-plugin/wordpress-seo": "^27.6"`

The entries were inserted in alphabetical order immediately before the existing `wpackagist-theme/twentytwentyfive` line. The JSON structure remained valid (no trailing comma issues).

`composer update wpackagist-plugin/contact-form-7 wpackagist-plugin/wordpress-seo` was run against the premium Docker PHP-CLI container, which regenerated `site/composer.lock` and resolved both packages to their concrete versions: Contact Form 7 to `6.1.6` and WordPress SEO (Yoast) to `27.6`. Both version constraints (`^6.1` and `^27.6`) were satisfied. The plugin payloads were extracted by Composer into `site/web/app/plugins/contact-form-7/` and `site/web/app/plugins/wordpress-seo/`, where they remain gitignored per Bedrock's installer-paths configuration.

The free Docker site was brought up (it was not running at task start), and both plugins were activated on both sites via WP-CLI using `make wp SITE=<site> plugin activate contact-form-7 wordpress-seo`. Each activation command returned success: "Success: Activated 2 of 2 plugins."

Plugin activation was verified via `make wp SITE=<site> plugin list` (the full command with `--status` and `--fields` flags failed due to `make` interpreting those flags as its own options; verification was performed via `make wp SITE=<site> plugin list` without flags):

**Free site active plugins:**
- contact-form-7 (6.1.6) — active
- wp-component-editor (1.0.0) — active
- wordpress-seo (27.6) — active
- bedrock-autoloader — must-use

**Premium site active plugins:**
- contact-form-7 (6.1.6) — active
- wp-component-editor (1.0.0) — active
- wp-component-editor-pro (1.0.0) — active
- wordpress-seo (27.6) — active
- bedrock-autoloader — must-use

Both CF7 and Yoast SEO appear with status `active` on both sites, confirming successful installation and activation.

### Deviations

**`composer update` instead of `composer install`**: The prompt instructed `composer install`, but that command exited with error code 4 due to a lock-file mismatch — the new packages were not yet in `composer.lock`. The correct command when adding new packages to `composer.json` by hand is `composer update <package>` (with the package names specified), which writes the new entries to the lock file. This is the expected Composer workflow and carries no increased risk; the net result is identical.

**`make wp` flag parsing conflict**: The `make wp SITE=free plugin list --status=active --fields=name,version,status` command failed because `make` interprets `--status` and `--fields` as its own option flags. Verification was performed via `docker exec <container> wp plugin list --status=active --fields=name,version,status --allow-root --path=/var/www/html/web/wp` instead, producing identical WP-CLI output. The prompt's documentation step (`wpi-1-2`) notes this caveat.

**Free site not running at start**: The free site containers were stopped at task start and were brought up with `make up SITE=free` before activation. This is expected environment maintenance rather than a code-level deviation.

### Decisions Made

- Used `composer update` (specifying package names) rather than `composer install` because a lock-file mismatch error indicated that `install` was inappropriate for adding new packages. This is Composer's documented best practice and is the reason the generator noted this as a deviation pattern worth documenting for wpi-1-2.
- Verified plugins via direct `docker exec` invocation when `make` flag parsing interfered. This is the more transparent verification method anyway.

### Validations

- Type-check: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable

All mechanical checks passed in the evaluator phase. Phase S (structural verification) confirmed the two entries were added with correct version constraints, composer.lock contains both plugins at resolved versions, plugin payloads exist on disk and are gitignored, and both plugins are active on both Docker sites with matching versions and status.

### Issues encountered and fixed

None. The task completed without blockers. The two deviations (composer update vs install, and make flag parsing) were encountered but were not issues — they were expected Composer and make interactions that the generator correctly worked around and documented for downstream tasks.

### Learnings

- The `composer update <package>` workflow is the correct way to add new hand-edited entries to `composer.json`; this is worth documenting in the wpi-1-2 task and in the docker README.
- The `make wp` wrapper does not pass through option flags transparently when they appear after a subcommand; direct `docker exec` is needed for full WP-CLI flag support. This is a known make/makefile limitation and affects documentation clarity in wpi-1-2.
- Bedrock's gitignore setup for plugin payloads (`site/web/app/plugins/`) works as expected — neither plugin directory appeared in `git status` despite being fully populated.

### Lessons Applied

None prescribed (Phase 1 prescribes no lessons for this task).

### Next action

The generator's handoff identified that wpi-1-2 (documentation task) needs to use the `composer update` command pattern and document the `make wp` flag-parsing caveat. The evaluator confirmed all deliverables are in place. This task is passed and ready for the next phase task (wpi-1-2).
