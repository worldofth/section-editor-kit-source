# Task Creation Result: psl-2-4

## Task overview

psl-2-4 is the third rename slice: hooks and every stored-data name. That covers post meta, options, the Settings API group and section, transients, tables, the Blade-shared view variable, nonces, form fields, file-mod contexts and the demo shortcode. Zero users means no migration ships (D7). The dev and e2e databases still hold the old keys, so the slice also writes and runs a one-off, untracked script that renames them on both Docker sites, after a backup.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` § Ledger-Authorised Rename Sub-Variant, whose atomic-change-group rule names PHP-emit/JS-read pairs as indivisible. The evaluator adapts `evaluator/php-evaluator.md`, whose save round-trip rule applies, with Phase Sw from `evaluator/sweep-verification.md` and the Playwright-Dispatch Variant from `evaluator/prompt.md`. It adds a direct database read on both sites. Documentation uses `documentation/standard.md` on haiku.

## Validations rationale

`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, plugin-check, browser]` (the two `lint-config` tokens were added at round 1, M7). The maker approved `test-pro`, `check-pot` and `check-schema` in the proposal. `release-free` and `plugin-check` were added while writing the prompt, after the proposal: this slice renames the marker meta key that `scripts/plugin-check.sh`'s starter smoke reads, and without them the smoke would only run at psl-2-7. This addition is called out to the maker in the phase summary. `browser` covers both Playwright projects and the save round trips.

## Prompt design choices

The three PHP-emit/JS-read pairs were found in the live tree (`sek_data`, `sek_config_path`, Pro's `sek_gs_*`) and are named with both sides. The dev script follows the maker's decision: agent-run, after a `mysqldump` through the mysql container, so the mysql client's TLS failure and credential handling both stay inside the container. The script renames tables before reactivating the plugins, because the tables are created only by activation hooks: reactivating first would create empty tables and the rename would collide. It also rewrites the shortcode literal inside stored content, because the demo fixture stores the tag and imported demo posts carry it.

## Concerns and risks

The dev script edits two live dev databases holding live-reproduction content. The dumps make it reversible, and the evaluator reads the databases directly rather than trusting the generator's counts. Hook renames fail silently if a fire and its listener disagree, so the evaluator builds a fire/listen table per hook.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) changed this task in these ways:
- **H11.** `sek_starter_edit_page_php` is located in `DemoContentHandler.php`. Round 2 (R2-H2) corrected where the four starter and demo options live: they are `versionOption:` / `pageIdOption:` arguments in `DemoDescriptor.php`.
- **M2.** Token files are built from literal rows.
- **M5.** Staging covers every `git status` path.
- **M6.** The stacks are brought up before the backup.
- **M7.** `lint-config` and `lint-config-field-types` were added.
- **M8.** The evaluator's sweeps are limited to the checker's domain.
- **M10.** The status-flip clause is disapplied.
- **L5.** `sequential-single-file-reshape` was added to the lessons.
- **L6.** Type-check, type-check:pro and lint run as extra gates for the TypeScript string edits. They are kept out of validations so the evaluator stays on `php-evaluator.md`.
- **L8.** The expected total allows for added rows.
- **L10.** The dump and restore use the `MYSQL_PWD` form.

Round 2 (`task-creation-review-2.md`) made two changes:
- The four starter and demo options are now located correctly, in `DemoDescriptor.php` (R2-H2).
- The sweep roots come from `DOMAIN_ROOTS`, excluding `scripts/prefix-rename/` (R2-M1, R2-M2).

Round 3 (`task-creation-review-3.md`; the maker said fix them):
- Sweep exclusions come from `EXCLUDED_PATHS`, read with the checker's `node -e` import alongside `DOMAIN_ROOTS` (R3-H2).
