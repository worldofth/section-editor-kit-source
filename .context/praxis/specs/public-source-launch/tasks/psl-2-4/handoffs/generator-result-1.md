# psl-2-4 generator result (iteration 1)

Rename slice 3: hooks and stored-data names, plus the dev-only database rename. All 65 `assigned_task: psl-2-4` rows of `scripts/prefix-rename/mapping.yaml` are at zero hits. 117 tracked files changed (1079 insertions, 1079 deletions), plus one untracked dev mu-plugin and the two dev databases. Nothing staged or committed. No row edited, no row added (no straggler).

## What was implemented

Predecessors read live: psl-2-1 `generator-result-2.md` (mapping, allowlist), psl-2-2 `generator-result-1.md`, psl-2-3 `generator-result-1.md` (its "State for psl-2-4": the filter `sek_docs_url` was already renamed with its function; `sek_text_value`, hooks, meta, options, nonces were left to this slice). Scope came from the live mapping: `node -e` over `mapping.yaml` filtered on `assigned_task === 'psl-2-4'` (65 rows: 15 hooks incl. 6 `admin_post_*`, 17 form/action rows, 2 meta + `uniqid('sek_'`, `$_sek_data`, 6 options, transient, 3 tables, 11 nonce rows, 12 field rows, shortcode, `SEED_SEK_DATA`).

Method, as psl-2-3: a throwaway Node script in the scratchpad (not committed) imports the checker's own `loadContract`, `listDomainFiles` and `findLineHits`, takes every hit whose row is `psl-2-4`, and replaces exactly that span with the row's `new` form. This inherits the checker's longest-match resolution (so `_sek_data` vs `sek_data`, `sek_text_value` vs `sek_text`, `sek_global_sections` vs the allowlisted `__sek_global_sections` and `sek_global_sections_action`) and its allowlist. All 65 rows are `literal`; none carries `{theme}`. Dry run printed 62 distinct `old -> new` pairs with counts (largest: `_sek_data` 324, `sek_data` 69, `sek_section_usage` 56, `sek/theme_directory` 40, `sek/render_mode` 33) before the apply run. Bare `sek/` was never substituted, only each hook row's complete name; REST `sek/v1` is untouched.

## Pre-substitution cross-check

Owned files: the 117 files with a `psl-2-4` hit. `rg -oiIN '[A-Za-z0-9_$\\/.-]*sek[A-Za-z0-9_\\/.-]*'` over them, lowercased and `sort -u`: **575 distinct case-insensitive forms before**, **575 after** (same count because every renamed form became a distinct new form; 89 old forms disappeared, 89 new `sekeditor*` forms appeared, `comm` confirmed no new form lacked `sekeditor`). Reconciliation of what still carries the old stem after the rewrite (357 forms, none a `psl-2-4` row, all attributed by `check:prefix` to a sibling slice or the allowlist):

- sibling-owned (psl-2-5): REST `sek/v1`, handles `sek-editor-script`/`sek-config`/`sek-global-sections`, page slugs `sek-starter-install`, `sek-pro-section-usage`, screen ids `admin_page_sek-*`, `toplevel_page_sek-config`, `sek_preview_mode`, `sek_preview_post_id`, `sekpro-*`, `.sek.yml` references (`sekyml*` test names), window globals;
- allowlisted: `sek_e2e_*`, `SEK_E2E_*`, `$sekAttr`/`sekattr*`, `sek_premium_php_cli`/`sek_free_php_cli`, `__sek_global_sections`, `sek_pm_capture`, `__sekCapturedPostMessages__`, `__sekPatchedPostMessage__`, `SEK_TIER_A_EOF`, `SEK_MU_PLUGIN_EOF`, `$sek_core_*` counters, `WP_TESTS_LOAD_SEK_PRO`;
- no row (not stored data, not in sweep): the temp-dir prefix `sek_metabox_test_` in `MetaBoxTest.php` and `sek_descent_test`, `sekWrapper`/`sekData` JS locals. Left, not strays: `check:prefix` does not count them and they never reach WordPress storage.

Whole-domain total before this slice 2497; after **1331** (= 2497 - 1166), so no sibling-owned form was touched.

## Atomic groups and where each side lives

All renamed in the one apply process.

| Group | PHP side | Other side |
|---|---|---|
| `sekeditor_data` / `_sekeditor_data` / `sekeditor_data_nonce` / `sekeditor_save_data` | `MetaBox.php` (`$fieldId`, nonce field), `PostMeta.php` (`register_post_meta`, `$_POST['sekeditor_data']`, nonce verify) | `src/editor/bootstrap.test.tsx` and the editor hidden input read by the data-field-id (emitted by PHP); live proof: browser save wrote `_sekeditor_data` |
| `sekeditor_config_path`/`_type`/`_action`/`_original_path`/`_data`/`_nonce(_field)`, `sekeditor_create_config(_nonce(_field))`, `sekeditor_sections_dir`, `sekeditor_post_types_dir` | `ConfigFormHandler.php`, `AdminPages.php` (forms, `wp_is_file_mod_allowed` contexts) | `src/components/FilePathSync.tsx` reads `getElementById('sekeditor_config_path')`; `FilePathSync.test.tsx` |
| `sekeditorp_gs_action`/`_id`/`_list_url`, `sekeditorp_global_section_data` | Pro global-section edit form (`AdminPages`) | `PRO/admin/global-sections-edit.js`; live proof: the edit screen emitted the four hidden fields and saved |
| Six `admin_post_sekeditor_*` + their `sekeditor_*_nonce` + form `action` values | free main plugin file `add_action` lines, `DemoContentHandler`/`AdminPages` forms | `DemoContentHandlerTest`, `AdminPagesTest` |
| `sekeditor/register_extensions` | free fire (priority 5) | Pro listeners (main file priority 4, `Bootstrap.php`), 3 add_action + 4 do_action sites |
| `sekeditor/editor_extensions` | free `MetaBox.php`, `AdminPages.php` (apply_filters x8) | Pro `Bootstrap.php` add_filter (4); comments in `CmsContext.tsx`, `globalSectionsExtension.ts` |
| `sekeditor/theme_directory`, `/theme_uri`, `/render_mode`, `/render_global_section` | plugin apply_filters/do_action | sage and starterkit `app/filters.php`, the three theme partials, classic `inc/render.php` |
| `sekeditor_text_value` | plugin apply_filters (3) | theme add_filter (2) |
| `sekeditorp_migrations_sweep_chunk(_size)` | Pro `RestController.php` | Pro tests |
| `sekeditorp_fs_loaded` | Pro Freemius block | the gitignored dev mu-plugin (see below) |
| Tables `sekeditor_clipboard`, `sekeditorp_global_sections`, `sekeditorp_section_usage` | `ClipboardTable`, `UsageTable`, `GlobalSectionsTable` + `*Contract` twins (`packages/sek-core/src/Contracts/Table.php` docblock), repository, indexer, RestController | PHPUnit and e2e specs/mu-plugin that query them |
| `$_sekeditor_data` Blade share | `PreviewController` `view()->share` | sage/starterkit content blades |

Hook symmetry proof (`rg -o` over `site/`): every `add_action`/`add_filter` name has a matching `do_action`/`apply_filters` of the same new name (for example `sekeditor/theme_directory` 5 add and 9 apply; `sekeditor_text_value` 2 add and 3 apply; six `admin_post_sekeditor_*` add_action).

## Files changed by stratum (117 tracked, `git diff --name-only`)

- Free runtime (24): `section-editor-kit.php`, `readme.txt`, 20 under `includes/` (`PostMeta`, `MetaBox`, `DemoImporter`, `DemoContentHandler`, `DemoDescriptor`, `Settings`, `StarterInstaller`, `ClipboardTable`, `ConfigFormHandler`, `ConfigTransformer`, `DemoShortcodes`, `PreviewController`, `AdminPages`, ...), `demo-content/` (2, incl. `fixtures/starterkit-showcase.json` with `[sekeditor_newsletter_signup]`).
- Free tests (23), Pro runtime (14: main file, `admin/global-sections-edit.js`, 12 `includes/`), Pro tests (14).
- Packages (2): `packages/sek-core/src/Contracts/ExtensionRegistry.php`, `Table.php` (docblock names).
- TypeScript (9): `src/` 4 (`FilePathSync.tsx` + test, `CmsContext.tsx`, `bootstrap.test.tsx`), `pro/src/` 5 (`MassMigrationPage.tsx`, `MassMigrationPendingChangeList.tsx`, `SectionsListUsageButton.tsx`, `globalSectionsExtension.ts`, `savedWrapper.test.tsx`).
- Themes (9): sage 4, starterkit 3, starterkit-classic 2.
- E2E (15): `mu-plugin/sek-e2e-fixtures.php`, `fixtures/blocks/*.php` (3), 5 free specs, 6 premium specs (spec names in the sweep section).
- Tooling/docs (7): `Makefile` (`wp-cli` help text), `scripts/plugin-check.sh` (starter smoke `_sekeditor_demo_content`), `README.md`, `docker/README.md`, `features-summary.md`, `operations/dev-environment.md`, `operations/release-wporg-svn.md`.

## Dev database rename

### Finding: the sites do not use `$MYSQL_DATABASE`

The prompt's backup form dumps `$MYSQL_DATABASE` (`wordpress_free` / `wordpress_premium`). The sites read `DB_NAME` from `docker/<site>-site/.env`, which is **`wordpress_free_showcase`** and **`wordpress_premium_showcase`** (`wp eval 'echo DB_NAME;'` confirmed). The mysql container holds both. I found this only after the rename had run, so the pre-rename dumps are of the **unused** DBs, and the rename ran against the live `_showcase` DBs without a before-dump of them (deviation D1). Mitigation: `--- after` dumps of the live DBs taken straight after the rename, the rename is a pure invertible rename (every old/new pair and count is below), and the script's first run printed `before` counts for every key. The unused `wordpress_free` / `wordpress_premium` DBs still carry old keys and tables; no code reads them, so I left them as is.

### Backups (all in the scratchpad, outside the repo; command exit 0, each ends `-- Dump completed`)

Scratchpad `SP=/tmp/claude-1000/-data-projects-wp-component-editor/7c7db107-e45f-469e-a350-42bc08e648c8/scratchpad`.

| File | Bytes | What |
|---|---|---|
| `$SP/free-before-psl-2-4.sql` | 1288063 | `$MYSQL_DATABASE` = `wordpress_free` (unused DB, pre-rename) |
| `$SP/premium-before-psl-2-4.sql` | 1295433 | `wordpress_premium` (unused DB, pre-rename) |
| `$SP/free-showcase-after-rename-psl-2-4.sql` | 685264 | live DB `wordpress_free_showcase`, taken after the rename |
| `$SP/premium-showcase-after-rename-psl-2-4.sql` | 703804 | live DB `wordpress_premium_showcase`, taken after the rename |

Dump command: `docker exec sek_<site>_mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot "$MYSQL_DATABASE"' > $SP/<site>-before-psl-2-4.sql` (live DBs: `"${MYSQL_DATABASE}_showcase"`). No password printed or written. Containers confirmed with `make ps`: `sek_free_mysql`, `sek_premium_mysql`, `sek_free_php_cli`, `sek_premium_php_cli`.

Restore command (for the live DB, from the after-rename dump; to get the pre-rename state run the inverse of the script, same pairs reversed, or restore from a dump taken by the evaluator before re-running): `docker exec -i sek_<site>_mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot "${MYSQL_DATABASE}_showcase"' < <dump>`.

### Script

Generated by `$SP/gen-rename-db.mjs`, which reads the `psl-2-4` rows of `mapping.yaml` (classes meta where old starts `_sek_`, option, transient, table, shortcode) and embeds them as the JSON below, so no name is hand-typed. Output `$SP/psl-2-4-rename-db.php` (no secret in it, never in the repo):

```php
<?php
// One-off dev-only rename of psl-2-4 stored-data names. NOT shipped, NOT committed. Names come from
// scripts/prefix-rename/mapping.yaml (assigned_task psl-2-4; classes meta, option, transient, table, shortcode).
global $wpdb;
$map = json_decode(<<<'JSON'
{"meta":[["_sek_data","_sekeditor_data"],["_sek_demo_content","_sekeditor_demo_content"]],"option":[["sek_google_maps","sekeditor_google_maps"],["sek_google_maps_group","sekeditor_google_maps_group"],["sek_google_maps_section","sekeditor_google_maps_section"],["sek_google_maps_api_key","sekeditor_google_maps_api_key"],["sek_google_maps_map_id","sekeditor_google_maps_map_id"],["sek_starter_install","sekeditor_starter_install"],["sek_demo_content_version","sekeditor_demo_content_version"],["sek_demo_content_page_id","sekeditor_demo_content_page_id"],["sek_starter_demo_version","sekeditor_starter_demo_version"],["sek_starter_demo_page_id","sekeditor_starter_demo_page_id"]],"transient":[["sek_demo_notice_","sekeditor_demo_notice_"]],"table":[["sek_clipboard","sekeditor_clipboard"],["sek_global_sections","sekeditorp_global_sections"],["sek_section_usage","sekeditorp_section_usage"]],"shortcode":[["sek_newsletter_signup","sekeditor_newsletter_signup"]]}
JSON, true);
$fail = function (string $m) { WP_CLI::error($m); };
$line = function (string $m) { echo $m . "\n"; };
$line('site: ' . home_url() . '  db prefix: ' . $wpdb->prefix);

// --- meta keys (post, user, term, comment)
foreach (['postmeta' => 'post', 'usermeta' => 'user', 'termmeta' => 'term', 'commentmeta' => 'comment'] as $suffix => $kind) {
    $t = $wpdb->prefix . $suffix;
    foreach ($map['meta'] as [$old, $new]) {
        $b = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $t WHERE meta_key = %s", $old));
        $existing = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $t WHERE meta_key = %s", $new));
        if ($existing > 0) { $fail("$kind meta target $new already has $existing rows"); }
        $n = $wpdb->query($wpdb->prepare("UPDATE $t SET meta_key = %s WHERE meta_key = %s", $new, $old));
        $a = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $t WHERE meta_key = %s", $old));
        $a2 = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $t WHERE meta_key = %s", $new));
        $line("$kind meta $old -> $new: before=$b renamed=$n after_old=$a after_new=$a2");
    }
}

// --- options
foreach ($map['option'] as [$old, $new]) {
    $b = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name = %s", $old));
    $existing = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name = %s", $new));
    if ($b > 0 && $existing > 0) { $fail("option target $new already exists"); }
    $n = $b > 0 ? $wpdb->query($wpdb->prepare("UPDATE {$wpdb->options} SET option_name = %s WHERE option_name = %s", $new, $old)) : 0;
    $a = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name = %s", $new));
    $line("option $old -> $new: before=$b renamed=$n after_new=$a" . ($b === 0 ? ' (absent, skipped)' : ''));
}

// --- transients: deleted (short-lived notices)
foreach ($map['transient'] as [$old, $new]) {
    foreach (['_transient_', '_transient_timeout_'] as $p) {
        $like = $wpdb->esc_like($p . $old) . '%';
        $b = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name LIKE %s", $like));
        $n = $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $like));
        $a = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name LIKE %s", $like));
        $line("transient {$p}{$old}* deleted: before=$b deleted=$n after=$a");
    }
}

// --- tables
foreach ($map['table'] as [$old, $new]) {
    $from = $wpdb->prefix . $old; $to = $wpdb->prefix . $new;
    $hasFrom = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($from))) === $from;
    $hasTo = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($to))) === $to;
    if (!$hasFrom) { $line("table $from absent, skipped (target exists: " . ($hasTo ? 'yes' : 'no') . ')'); continue; }
    if ($hasTo) { $fail("table target $to already exists"); }
    $rows = (int) $wpdb->get_var("SELECT COUNT(*) FROM $from");
    $wpdb->query("RENAME TABLE $from TO $to");
    $rowsAfter = (int) $wpdb->get_var("SELECT COUNT(*) FROM $to");
    $gone = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($from))) === null ? 'gone' : 'STILL PRESENT';
    $line("table $from -> $to: rows_before=$rows rows_after=$rowsAfter old=$gone");
}

// --- shortcode tag inside stored content
foreach ($map['shortcode'] as [$old, $new]) {
    foreach ([['post_content', $wpdb->posts, 'post_content'], ['meta_value', $wpdb->postmeta, 'meta_value']] as [$col, $tbl, $c]) {
        $where = $tbl === $wpdb->postmeta ? "meta_key = '_sekeditor_data' AND " : '';
        $like = '%' . $wpdb->esc_like($old) . '%';
        $b = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $tbl WHERE $where $c LIKE %s", $like));
        $n = $wpdb->query($wpdb->prepare("UPDATE $tbl SET $c = REPLACE($c, %s, %s) WHERE $where $c LIKE %s", $old, $new, $like));
        $a = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $tbl WHERE $where $c LIKE %s", $like));
        $line("shortcode $old -> $new in $tbl.$c: rows_before=$b updated=$n rows_after=$a");
    }
}
$line('done');
```

### Commands

Order: all PHP edits, then (no WordPress request in between) the rename, then reactivation.

```
docker cp $SP/psl-2-4-rename-db.php sek_<site>_php_cli:/tmp/
docker exec -w /var/www/html sek_<site>_php_cli wp eval-file /tmp/psl-2-4-rename-db.php     # free, then premium; no argv
docker exec -w /var/www/html sek_free_php_cli    wp plugin deactivate section-editor-kit ; wp plugin activate section-editor-kit
docker exec -w /var/www/html sek_premium_php_cli wp plugin deactivate section-editor-kit-pro ; ... section-editor-kit ; activate section-editor-kit ; activate section-editor-kit-pro
```

Logs: `$SP/free-rename.log`, `$SP/premium-rename.log`. Both runs exit 0.

### Counts (live `_showcase` DBs)

| Item | free | premium |
|---|---|---|
| post meta `_sek_data` -> `_sekeditor_data` | 6 -> 6 (old 0) | 8 -> 8 (old 0) |
| post meta `_sek_demo_content` -> `_sekeditor_demo_content` | 16 -> 16 | 16 -> 16 |
| user meta `_sek_demo_content` | 1 -> 1 | 1 -> 1 |
| term meta `_sek_demo_content` | 4 -> 4 | 4 -> 4 |
| user/term/comment `_sek_data`, comment `_sek_demo_content` | 0 | 0 |
| option `sek_demo_content_version` / `_page_id` | 1 -> 1 each | 1 -> 1 each |
| options `sek_google_maps*` (5), `sek_starter_install`, `sek_starter_demo_*` (2) | absent, skipped | absent, skipped |
| transients `sek_demo_notice_*` (value and timeout) | 0 deleted (none existed); the script deletes rather than renames them | 0 |
| table `wp_sek_clipboard` -> `wp_sekeditor_clipboard` | 0 rows -> 0 | 0 rows -> 0 |
| table `wp_sek_global_sections` -> `wp_sekeditorp_global_sections` | absent, skipped | 1 row -> 1 |
| table `wp_sek_section_usage` -> `wp_sekeditorp_section_usage` | absent, skipped | 103 rows -> 103 |
| shortcode `sek_newsletter_signup` in `post_content` | 0 | 0 |
| shortcode in `_sekeditor_data` meta values | 1 updated -> 0 left | 1 updated -> 0 left |

Post-state query (`mysql ... "${MYSQL_DATABASE}_showcase"`): free has `wp_sekeditor_clipboard` and meta `_sekeditor_demo_content` 16, `_sekeditor_data` 6; premium has the three renamed tables and `_sekeditor_data` 8. No `sek_`-named table or meta key remains in either live DB.

### Plugin state

Before and after reactivation, `wp plugin list`: free site `section-editor-kit active 1.0.0`; premium site `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0` (premium order: deactivate Pro, deactivate free, activate free, activate Pro). `make isAccessible` both sites: HTTP 200, before and after the rest of the work.

### Live-reproduction check (premium)

psl-1-1 page 723 and global section "PSL diagnostic global" (`unique_id bdec56db-676c-4b78-9a98-8ef73728d7a3`): `wp post meta get 723 _sekeditor_data` returns the data with the `__global_wrapper__` entry whose `values.reference.unique_id` is `bdec56db-...`; `wp post meta get 723 _sek_data` is empty; `SELECT unique_id, name FROM wp_sekeditorp_global_sections` returns that section; `wp_sekeditorp_section_usage` holds 103 rows; the Section Usage page lists "PSL diagnostic global, Global, 2".

## E2E changed-value sweep

Method: `rg -l -F -f $SP/new-values.txt tests/e2e` where `new-values.txt` holds the distinct `new` forms of every `psl-2-4` row (substring form, lesson `string-rename-breaks-value-asserting-e2e-specs`). Matched 15 files: fixtures `kitchen-sink-free.php`, `kitchen-sink-premium.php`, `mass-migration-test.php`, `mu-plugin/sek-e2e-fixtures.php`; free specs `inactive-fields`, `kitchen-sink`, `migrations-per-page`, `migrations-section-top-of-page`, `spot-check-section-yaml-save`; premium specs `kitchen-sink`, `mass-migration-admin`, `mass-migration-content-type-scope`, `migrations-content-type-tabs`, `migrations-recursive-descent`, `spot-check-relational-dropdown-data-refresh`. Every matched spec lies under `tests/e2e/free` or `tests/e2e/premium`, i.e. in the two projects dispatched; both projects ran whole.

## Sweep counts

| Run | Before | After |
|---|---|---|
| `npm run check:prefix -- --slice psl-2-4` | 1166 hits, 117 files | 0 |
| `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4` | 1166 | exit 0, `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run check:prefix` (whole domain) | 2497 | **1331** hits in 108 files, exit 1 (expected): psl-2-5 1325, psl-2-6 6, psl-2-2/3/4 0 |

## Gates

Sequential, each exit read from its own command.

1. `check:prefix` slices 2-2, 2-3, 2-4: exit 0. Full `check:prefix`: 1331 hits (psl-2-5 and psl-2-6 only).
2. `make test`: exit 0. Free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1` (the existing skip, same as psl-2-2 and psl-2-3); Premium `OK (342 tests, 1736 assertions)`, no premium skip (the "skipping premium suite" text in the log is the recipe's echo). `npm run test -- --run`: exit 0, 135 files, 2468 tests. `npm run test:pro -- --run`: exit 0, 17 files, 163 tests. No table-name test tripped the MySQL temporary-table rule.
3. `make check-pot`: exit 0, free regenerated cleanly and Pro `.pot` up to date; `git status` shows no `.pot` change. `npm run check:schema` exit 0, `npm run lint:config` exit 0, `npm run lint:config:field-types` exit 0. Extra: `npm run type-check` exit 0, `npm run type-check:pro` exit 0, `npm run lint` exit 0.
4. Bundles rebuilt first (`.ts`/`.tsx` under `src/` and `pro/src/` changed): `npm run build:free` exit 0 (`main-BUNr6poJ.js` carries `sekeditor_config_path`), `npm run build:premium` exit 0 (`main-ANYqsGdN.js`). `npm run release:free`: exit 0, `OK: every rule passed`. `bash scripts/plugin-check.sh`: exit 0, `gate result: pass`, `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`, `SMOKE PASS bootstrap-ran`, `SMOKE PASS install-ok`, `SMOKE PASS demo-page-marked-starter :: marker starter` (reads the renamed `_sekeditor_demo_content`).
5. `make isAccessible SITE=free` and `SITE=premium`: HTTP 200 (after the database rename). Playwright, sequentially: `npx playwright test --project=spot-check-free --output test-results/psl-2-4-free`: exit 0, 25 passed, 2 skipped (existing premium-only chains, same as psl-2-3). `--project=spot-check-premium --output test-results/psl-2-4-premium`: exit 0, 33 passed.
6. agent-browser: see next section.

## Browser results

Method: `agent-browser close`, `open ... --ignore-https-errors`, login `admin`/`admin` (the dev default, `tests/e2e/auth/*.setup.ts`). Screenshots (`--full`, absolute paths) in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-4/handoffs/screenshots/`: `free-save-roundtrip.png`, `free-starter-installed.png`, `free-starter-removed.png`, `premium-save-roundtrip.png`, `premium-global-sections-after-save.png`, `premium-section-usage.png`.

- **Free save round trip** (throwaway page 516, starterkit-classic): added a Hero section, filled the headline "PSL24 roundtrip headline", copied the section to the clipboard, Save Draft. `wp post meta get 516 _sekeditor_data` holds the headline; `wp post meta get 516 _sek_data` is empty; `wp_sekeditor_clipboard` went from 0 to 1 row. Page deleted.
- **Free starter install and remove** (dev site's themes are all SEK-configured or block themes, so I created an untracked throwaway classic theme `site/web/app/themes/psl24-classic` with a bare `the_content()` `page.php`, gitignored by `site/.gitignore`, activated it): the hidden `sek-starter-install` page offered "Confirm and install"; after it, `wp option get sekeditor_starter_install` held the manifest, `sekeditor_starter_demo_page_id` = 518 and `sekeditor_starter_demo_version` = 1, and two posts carried `_sekeditor_demo_content = starter`. "Remove demo install" then "Confirm and remove": the starter options and the `starter` marker rows were gone, the theme's files were removed (only `index.php`, `page.php`, `style.css` left), the dev showcase's own `sekeditor_demo_content_*` options and 16 marker rows untouched. Theme restored to `starterkit-classic`, throwaway theme directory deleted. One mis-click: the sections page also has a "Remove demo content" button (`sekeditor_remove_demo`); my `find ... click` on it changed nothing (options and marker counts identical afterwards), so no dev data was lost.
- **Premium save round trip** (throwaway page 936, theme temporarily `sage`): added a Hero Section, saved; `_sekeditor_data` holds "PSL24 premium heading", `_sek_data` empty; the Add-a-section dialog showed the Global Sections tab (reads the renamed table). Page deleted.
- **Premium Global Sections edit form** (the `sekeditorp_gs_*` pair): Add New emitted hidden `sekeditorp_gs_action=create`, `sekeditorp_gs_id`, `sekeditorp_gs_list_url`, `sekeditorp_global_section_data`; saved a throwaway global "PSL24 throwaway global"; URL ended `&notice=saved`; the renamed table held it. Removed again (`DELETE` on its `unique_id`); the psl-1-1 global section stays.
- **Premium Section Usage page** (`sek-pro-section-usage`, first tried the wrong slug `sek-section-usage`, which 403s as unregistered): renders rows read from `wp_sekeditorp_section_usage` ("PSL diagnostic global, Global, 2", "hero, Regular, 2", ...).
- **Restored**: premium theme back to `starterkit`, free to `starterkit-classic`, `agent-browser close` run, `git status` shows only the 117 edited tracked files plus the new `screenshots/` folder, final `make isAccessible` HTTP 200 on both.

## The mu-plugin edit (untracked, gitignored)

`/data/projects/wp-component-editor/site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/sek-dev-hide-fs-activation-notice.php`: `add_action('sekp_fs_loaded', ...)` became `add_action('sekeditorp_fs_loaded', ...)` (done with `sed`, the only line the slice owns there; psl-2-3 already renamed `sekeditorp_fs`). No commit carries this. `operations/dev-environment.md` mirrors this file's text in a code block; the sweep renamed that mirror.

## State for psl-2-5

- **Shared files** (all hook, meta, option, nonce, table names are now final in): `section-editor-kit.php` (six `admin_post_sekeditor_*`, `sekeditor/register_extensions` fire), Pro `section-editor-kit-pro.php` (priority-4 `sekeditor/register_extensions` listener, `sekeditorp_fs_loaded`), `includes/helpers.php`, `AdminPages.php` (forms, nonces, file-mod contexts), `scripts/plugin-check.sh` (smoke now reads `_sekeditor_demo_content`).
- **Still old (yours)**: REST namespaces `sek/v1` (free `sekeditor/v1`, Pro `sekeditorp/v1`), script/style handles, admin page slugs (`sek-config`, `sek-starter-install`, `sek-pro-section-usage`, `sek-global-sections*`), screen ids and `admin_page_sek-*` hook-suffix forms, preview route/query vars, `sek_preview_mode`, `sek_preview_post_id`, window globals, `data-sek-*` allowlisted.
- **Browser-facing note**: free `src/components/FilePathSync.tsx` now reads `getElementById('sekeditor_config_path')`; if psl-2-5 renames anything the form emits (the field names are final), rebuild both bundles and re-run the save round trip.
- Dev databases: both live `_showcase` DBs already carry the new names; psl-2-5 changes no stored data. The unused `wordpress_free` and `wordpress_premium` DBs still hold the old names.
- Docs-site pages and `.context/` prose (`commands.json` `docker-db-query` / `wp-eval-bootstrap-globals`, lessons) still name old identifiers: psl-2-5/psl-2-6 own them (nothing here changed them).

## Deviations

- **D1: pre-rename backup of the live DB missing.** `pre_approved: false`, `budget_counted: true`. The prompt's backup (`$MYSQL_DATABASE`) targets `wordpress_free`/`wordpress_premium`, not the sites' real DBs (`*_showcase`, from `docker/<site>-site/.env` `DB_NAME`). I noticed after the rename. Resolution: after-rename dumps of the live DBs, full before/after counts, invertible script (see "Finding"); the prompt's own dumps were also taken (of the unused DBs). Prompt fix for future runs: dump `"${MYSQL_DATABASE}_showcase"` or read `DB_NAME` from the site `.env`. No data was lost; all counts reconcile.
- **D2: `-sek` stray-form decisions** (not deviations in the budget sense): `sek_metabox_test_`/`sek_descent_test` temp-dir prefixes are not mapping rows and were left; no new row added.
- **D3: throwaway classic theme for the starter flow**, not a deviation from the prompt's intent (it asks for install and remove from the admin page); noted because the dev site has no non-SEK classic theme. `pre_approved: true`, `budget_counted: false`.

## Lessons applied

- **string-rename-breaks-value-asserting-e2e-specs**: ran the changed-value sweep over all of `tests/e2e/` by the substring of every `psl-2-4` new value (15 files matched), then confirmed every matching spec is inside the two Playwright projects I dispatched whole (25+33 passed).
- **playwright-spec-multi-layer-assertion-shape**: each browser round trip asserted UI first, then the stored value (`wp post meta get <id> _sekeditor_data` holds the edit, `_sek_data` empty, plus the clipboard/usage/global-section table rows for the table renames).
- **mysql-temporary-table-reopen**: the renamed tables' PHPUnit tests (`ClipboardTableTest`, Pro `UsageTable`/`GlobalSectionsTable` tests) were run through `make test` with the whole suite green; the rename changed names only, no query was restructured, and the harness TEMPORARY wrapping raised no `Can't reopen table`.
- **fixture-isolation-for-round-trip-tests**: all round trips used throwaway pages (516, 936), a throwaway global section, and an untracked throwaway classic theme, never a committed fixture; all deleted, `git status` showed only the intended edits.
- **handoff-runtime-read**: read the highest `generator-result` of psl-2-1, psl-2-2 and psl-2-3 and the live mapping; took scope from `assigned_task: psl-2-4`, not the prompt's examples (the prompt's table names and options matched, but 65 rows, not the prompt's lists, were authoritative).
- **sequential-single-file-reshape**: the two main plugin files, `AdminPages.php`, `helpers.php` and `scripts/plugin-check.sh` were edited by psl-2-2 and psl-2-3 as well; I read psl-2-3's "State for psl-2-4" first, used the checker's row-driven span replacement so earlier slices' forms stay untouched, and wrote "State for psl-2-5" above.
