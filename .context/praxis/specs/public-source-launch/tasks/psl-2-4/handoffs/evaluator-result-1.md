# Evaluator Result: psl-2-4 (iteration 1)

Rename slice 3: hooks and stored-data names, dev-only database rename on both Docker sites. Variant: `php-evaluator.md` + Phase Sw + Playwright-Dispatch Variant. Nothing in source or project files was modified by the evaluator. Throwaway artefacts I created were all removed (listed under Cleanup).

```yaml
status:
  typecheck: passed        # npm run type-check, type-check:pro (extra checks)
  lint: passed             # npm run lint, lint:config, lint:config:field-types (extra checks)
  test: passed             # make test, vitest free, vitest pro
  build: passed            # release:free (rebuilds free bundle), plugin-check.sh
  browser: passed
  overall: passed
verdict: pass
iteration: 1
```

No `errors` section (no check failed). Feedback items below are non-blocking observations.

## Phase 1: Mechanical checks

| # | Command | Exit | Result |
|---|---|---|---|
| 1a | `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4` | 0 | `psl-2-2: 0, psl-2-3: 0, psl-2-4: 0 hits; clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| 1b | `npm run check:prefix` | 1 (expected) | `psl-2-5: 1325, psl-2-6: 6; FAILED: 1331 hits in 108 files`. Arithmetic: psl-2-1 baseline 3738 (generator-result-2 of psl-2-1: 468 / 773 / 1166 / 1325 / 6) minus 468 - 773 - 1166 = 1331. No rows added by the slices, so no adjustment. |
| 2a | Docker preflight `make up SITE=free`, `make up SITE=premium`, `make isAccessible` | 0, 0, 0 | `OK: https://sek.dev.tom-hopkins.com returned HTTP 200` |
| 2b | `make test` | 0 | Free: `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1.` Premium: `OK (342 tests, 1736 assertions)`. No premium-skip line from a real skip (the "skipping premium suite" text on log line 9 is the recipe's echo). Runtime notices: 10 `PHP Notice: Function wp_is_block_theme was called incorrectly` lines, all from WP core (`wp-includes/functions.php:6260`, test-lib install subprocess), recorded as an observation, no plugin-file attribution. |
| 2c | `npm run test -- --run` | 0 | `Test Files 135 passed (135)`, `Tests 2468 passed (2468)` |
| 2d | `npm run test:pro -- --run` | 0 | `Test Files 17 passed (17)`, `Tests 163 passed (163)` |
| 3a | `make check-pot` | 0 | both `.pot` up to date; `git status` shows no `.pot` change |
| 3b | `npm run check:schema` | 0 | |
| 3c | `npm run lint:config` | 0 | |
| 3d | `npm run lint:config:field-types` | 0 | |
| 3e | `npm run type-check` / `npm run type-check:pro` / `npm run lint` | 0 / 0 / 0 | |
| 4a | `npm run release:free` | 0 | `OK: every rule passed` |
| 4b | `bash scripts/plugin-check.sh` (script directly) | 0 | `gate result: pass`; `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`; `SMOKE PASS bootstrap-ran`, `install-ok`, `demo-page-marked-starter :: marker starter` (reads renamed `_sekeditor_demo_content`), `demo-page-gone`, `install-record-cleared`; zero `SMOKE FAIL`. |

Logs: `<scratchpad>/ev/*.log`.

## Phase Sw: sweep verification

- **Sw1/Sw2.** Slice sweep re-run (1a above): 0 hits. Independent token run: token file built with `loadContract` from the 65 `psl-2-4` rows (all `match: literal`, 0 regex rows), then the prescribed `DOMAIN_ROOTS` minus `EXCLUDED_PATHS` pipeline (`git ls-files -z` into `rg -n -F -f`). 4 hits, classified:
  - `section-editor-kit-pro/includes/RestController.php:2830` `'__sek_global_sections'`: allowlisted JSON sentinel (allowlist.yaml `json-sentinels`).
  - `section-editor-kit-pro/tests/AdminPagesTest.php:494` `..._returns_sek_global_sections_on_edit_page`: psl-2-5 row `slug-snake-sek-global-sections` (longer match wins).
  - `AdminPagesTest.php:805,807` `sek_global_sections_action`: allowlisted legacy-nonce assertion (`legacy-nonce-assertion`).
  - No finding. Positive control: the same token file over `git ls-files` outside the domain hits 843 files (836 `.context/praxis`, 4 `scripts/prefix-rename`, `plans/rest-security-hardening.md`, plus the two files above) so the sweep tool is not blind.
  - Informational residuals for psl-2-7 (tracked, outside the default domain): `plans/rest-security-hardening.md`; the nested `docs-site` repo holds 18 `psl-2-4` hits in 11 files (`npm run check:prefix -- --include-docs --slice psl-2-4`: `18 hits`; for example `docs-site/src/content/docs/getting-started/your-first-section.mdx:187 _sek_data`, `schema-evolution/reconciliation-in-depth.mdx:123 _sek_data`, `getting-started/install.mdx:99 sek/render_mode`). The generator did not mention docs-site (neither did the psl-2-4 prompt).
- **Sw4 confounders.** Occurrence counts via `rg -o -F` over tracked files outside `.context` versus `git grep` at HEAD (HEAD already holds psl-2-2/psl-2-3): `sek/v1` 563=563, `sek-editor-script` 45=45, `sek-starter-install` 53=53, `sek_preview_mode` 40=40, `data-sek-` 76=76, `sek_e2e_` 209=209, `$sekAttr` 153=153, `sek:` 141=141. Unchanged.
- **Sw5 pre-substitution cross-check.** Script (`<scratchpad>/ev/sw5.mjs`): for every `-`/`+` line pair of `git diff -U0` (1079 pairs), apply the 65 `psl-2-4` rows longest-first to the old line and compare with the new line. Result: `{ pairs: 1079, mism: 0, unequal: 1 }`; the one unequal hunk is the task's own `handoffs/index.yaml` bookkeeping. So no changed line carries an old-side `sek` form without a `psl-2-4` row, and no REST path (`/sek/v1/...`) changed through a bare `sek/` substitution. Diff stat: 118 files (117 source plus the handoffs index), insertions 1085 and deletions 1080 (the 5 extra insertions are the index).

## Phase 2a: atomic pairs and hooks

| Pair | PHP side | Other side |
|---|---|---|
| editor data field | `MetaBox.php:70 $fieldId = 'sekeditor_data'`, `:103 <input name="'.$fieldId.'" type=hidden>`, `:61 wp_nonce_field('sekeditor_save_data','sekeditor_data_nonce')` | `PostMeta.php:56 isset($_POST['sekeditor_data'])`, `:39/:41 $_POST['sekeditor_data_nonce']`, `:26 register_post_meta('', '_sekeditor_data')`; the JS reads the input by the PHP-emitted `data-field-id` (`MetaBox.php:72`). Live proof: after save, the reloaded editor's hidden input is `name=sekeditor_data` and `_sekeditor_data` holds the edit. |
| config path | `AdminPages.php:462 <input id="sekeditor_config_path" name="sekeditor_config_path">`, `ConfigFormHandler.php:69 $_POST['sekeditor_config_path']` | `src/components/FilePathSync.tsx:15 document.getElementById('sekeditor_config_path')`; `FilePathSync.test.tsx:40` |
| Pro global-section form | `AdminPages.php:439-441` hidden `sekeditorp_gs_action`, `sekeditorp_gs_id`, `sekeditorp_gs_list_url`; `:450 sekeditorp_global_section_data` | `admin/global-sections-edit.js:41-43` queries `[name="sekeditorp_gs_action"]`, `sekeditorp_gs_id`, `sekeditorp_gs_list_url`. `sekeditorp_global_section_data` is emitted only (no reader at HEAD either, `git grep sek_global_section_data HEAD` shows only the emit). Live proof: form emitted all four hidden fields and saved (`&notice=saved`). |
| nonces | `sekeditor_{config,create_config,import_demo,remove_demo,install_starter,remove_starter}_nonce(_field)` emitted in `AdminPages.php` and verified in `ConfigFormHandler.php` / `DemoContentHandler.php` at matching lines (for example `remove_starter_nonce` at `AdminPages.php:1352` and `DemoContentHandler.php:207,209`). No JS-read nonce. | |

Hook symmetry (fire = `do_action`/`apply_filters`, listen = `add_action`/`add_filter`, counted in tracked `site/`, PHP-regex over literal first-argument), HEAD old name versus working-tree new name:

| Hook (new) | HEAD fire / listen | Now fire / listen |
|---|---|---|
| `sekeditor/theme_directory` | 9 / 5 | 9 / 5 |
| `sekeditor/theme_uri` | 1 / 2 | 1 / 2 |
| `sekeditor/render_mode` | 1 / 12 | 1 / 12 |
| `sekeditor/register_extensions` | 4 / 3 | 4 / 3 |
| `sekeditor/render_global_section` | 9 / 2 | 9 / 2 |
| `sekeditor/editor_extensions` | 8 / 4 | 8 / 4 |
| `sekeditor_text_value` | 3 / 2 | 3 / 2 |
| `sekeditorp_migrations_sweep_chunk` | 1 / 0 | 1 / 0 |
| `sekeditorp_migrations_sweep_chunk_size` | 1 / 1 | 1 / 1 |
| `sekeditorp_fs_loaded` | 1 / 0 tracked | 1 / 0 tracked; listener is the gitignored dev mu-plugin, `rg -uu` shows `add_action('sekeditorp_fs_loaded', ...)` at `sek-dev-hide-fs-activation-notice.php:13` |
| `admin_post_sekeditor_{save_config,create_config,import_demo,remove_demo,install_starter,remove_starter}` | 0 / 1 each | 0 / 1 each |

Every count equals the old hook's. `sekeditorp_migrations_sweep_chunk` (fire 1, listen 0) and `sekeditorp_fs_loaded` are the same shape at HEAD: no new asymmetry.

## Phase 2b: dev database reads (own `wp eval-file` read-only script, `fallback-1-wp-eval`)

Both sites' `DB_NAME` is `wordpress_free_showcase` / `wordpress_premium_showcase`.

| Item | free | premium |
|---|---|---|
| `_sek_data`, `_sek_demo_content` in postmeta / usermeta / termmeta / commentmeta | 0 everywhere | 0 everywhere |
| `_sekeditor_data` postmeta | 6 | 8 |
| `_sekeditor_demo_content` post / user / term | 16 / 1 / 4 | 16 / 1 / 4 |
| options matching `%sek%` | `sekeditor_demo_content_page_id`, `sekeditor_demo_content_version` (and unrelated `theme_mods_sek-rf-child`); no old name, no `_transient_*sek_demo_notice_*` | `sekeditor_demo_content_page_id`, `sekeditor_demo_content_version` |
| `SHOW TABLES LIKE '%sek%'` | `wp_sekeditor_clipboard` | `wp_sekeditor_clipboard`, `wp_sekeditorp_global_sections`, `wp_sekeditorp_section_usage` |
| `sek_newsletter_signup` in `post_content` / postmeta values | 0 / 0 | 0 / 0 |
| `sekeditor_newsletter_signup` in `_sekeditor_data` | 1 | 1 |
| plugins | `section-editor-kit active 1.0.0` | `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0` |

All counts equal the generator's "after" numbers. Live reproduction (premium page 723): `_sekeditor_data` holds the `__global_wrapper__` entry with `unique_id bdec56db-676c-4b78-9a98-8ef73728d7a3`; `_sek_data` get exits 1 (empty); `wp_sekeditorp_global_sections` returns `bdec56db-... PSL diagnostic global`; the Section Usage page lists "PSL diagnostic global, Global, 2". Usage table row count read as 105 at my first read versus the generator's 103: the difference is rows added by the generator's later Playwright runs (the generator's 103 was read at rename time); I removed my own rows afterwards (final 107, see Cleanup).

Backups: the four dumps exist in the generator's scratchpad (outside the repo) with exactly the recorded sizes (1288063, 1295433, 685264, 703804 bytes; `-- Dump completed` footer). The handoff records the restore command; neither the handoff nor `psl-2-4-rename-db.php` contains a credential (`rg -i 'password|pwd|secret'` finds nothing; the dump command uses `$MYSQL_ROOT_PASSWORD` resolved inside the container).

## Phase 2: Playwright and agent-browser

Changed-value sweep (lesson `string-rename-breaks-value-asserting-e2e-specs`): old values of every `psl-2-4` row (`<scratchpad>/ev/old-values.txt`) over `tests/e2e/`: 0 hits. New values: 15 files (3 fixtures under `tests/e2e/fixtures/blocks`, `mu-plugin/sek-e2e-fixtures.php`, 5 free specs, 6 premium specs); every spec lies in `tests/e2e/free` or `tests/e2e/premium`, the `testDir` of the two dispatched projects (`playwright.config.ts` names `spot-check-free`, `spot-check-premium`, confirmed by `rg -F "name:"`). Bundles: free `main-BUNr6poJ.js` (13:10, rebuilt by `release:free`) and Pro `main-ANYqsGdN.js` (12:59) are both newer than every changed `src/` and `pro/src/` file (12:55).

| Project | Command | Exit | Result | Wall-clock |
|---|---|---|---|---|
| free | `npx playwright test --project=spot-check-free --output test-results/psl-2-4-eval-free` | 0 | 25 passed, 2 skipped (existing premium-only chains) | 28603 ms (spot-check flavour plus kitchen-sink specs; 120000 ms budget, 4.2x headroom) |
| premium | `npx playwright test --project=spot-check-premium --output test-results/psl-2-4-eval-premium` | 0 | 33 passed | 47834 ms (2.5x headroom on 120000 ms; kitchen-sink specs run in the project, within the 300000 ms budget) |

Post-run cleanup verification after each: `ls site/web/app/mu-plugins` shows no e2e mu-plugin (`mu-clean`), `git status` shows no mu-plugin residue, `git diff -- site/web/app/themes` lists exactly the 9 theme files the generator names (sage 4, starterkit 3, starterkit-classic 2), no other theme change.

agent-browser (`close`, `--ignore-https-errors` on first `open`, login `admin`/`admin` from `commands.json`), three layers:

- **Free save round trip** (throwaway page 530): UI: added Hero, filled Headline "PSL24 eval headline", copied the section to the clipboard, Save Draft; reload shows the Hero section in the editor and the hidden input `name=sekeditor_data` carries the headline. Stored: `wp post meta get 530 _sekeditor_data` holds `"headline":"PSL24 eval headline"`; `wp post meta get 530 _sek_data` is empty (exit 1). Table: `wp_sekeditor_clipboard` gained a row with `"headline":"PSL24 eval headline"`. Screenshot `.../handoffs/screenshots/eval-free-save-roundtrip.png`.
- **Free starter install and remove** (untracked throwaway classic theme `psl24eval-classic`, activated, since no non-SEK classic theme exists): `sek-starter-install` page offered "Confirm and install"; afterwards `sekeditor_starter_install` (manifest), `sekeditor_starter_demo_page_id` 532, `sekeditor_starter_demo_version` 1 present, `_sekeditor_demo_content = starter` on 2 posts, old key count 0, 7 files written. "Remove demo install" then "Confirm and remove": the starter options and the `starter` marker rows are gone, only `index.php page.php style.css` remain, the showcase's own `sekeditor_demo_content_*` options and 16 `1` markers untouched. Screenshots `eval-free-starter-installed.png`, `eval-free-starter-removed.png`.
- **Premium save round trip** (throwaway page 959, theme `starterkit`): UI: Hero added, headline "PSL24 eval premium headline", Save Draft; reload shows the data in the `sekeditor_data` hidden input. Stored: `_sekeditor_data` holds the headline, `_sek_data` empty. Publish via `wp post update 959 --post_status=publish` wrote 1 row into `wp_sekeditorp_section_usage` (indexer only indexes published posts). Screenshot `eval-premium-save-roundtrip.png`.
- **Premium Pro global-section form** (the `global.yaml`-gated pages need the `sage` theme, as the generator found; theme switched temporarily): Add New emitted hidden `sekeditorp_gs_action`, `sekeditorp_gs_id`, `sekeditorp_gs_list_url`, `sekeditorp_global_section_data`; saved "PSL24 eval throwaway global" with a Hero Section; URL ended `admin.php?page=sek-global-sections&notice=saved`; `wp_sekeditorp_global_sections` held the row. Screenshot `eval-premium-global-saved.png`.
- **Premium Section Usage page** (`sek-pro-section-usage`): renders "hero Regular 3, PSL diagnostic global Global 2, callout Regular 1, ..." read from `wp_sekeditorp_section_usage` (hero 2 to 3 with my page). Screenshot `eval-premium-section-usage.png`.

Screenshots dir: `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-4/handoffs/screenshots/eval-*.png` (taken with `--full`, absolute paths).

Cleanup (state restored): page 530 and 959 deleted (force); my clipboard row 223, my global section `69aedfa6-...`, my usage row for post 959 deleted; `psl24eval-classic` theme dir removed; free theme back to `starterkit-classic`, premium theme back to `starterkit`; `agent-browser close` run. `git status` shows only the intended modified files plus the generator's untracked handoff files and screenshots; no mu-plugin or fixture residue. One generator-created row (clipboard id 217, "PSL24 roundtrip headline") still sits in the free dev DB: dev data, not a defect.

## Phase 3: qualitative review

- No migration or compatibility code: `rg -n -F` for `_sek_data`, `_sek_demo_content`, `sek_google_maps`, `sek_starter_install`, `sek_demo_content_`, `sek_starter_demo`, `sek_demo_notice` over `FREE/includes`, `PRO/includes` and both main plugin files returns nothing; the only "legacy" additions concern the pre-existing flat-content data shape, unrelated. D7 and lesson `refactors-replace` satisfied.
- Temporary-table reopen trap: the table-name edits are renames only; `make test` is green in both suites with no `Can't reopen table`.
- Fixture isolation: no committed fixture was used as a round-trip bed; `git status` shows only the 117 source files plus bookkeeping. The `starterkit-showcase.json` and `tests/e2e/fixtures/blocks/*` changes are string renames from the sweep, which `Sw5` confirms are pure row substitutions.
- The untracked mu-plugin `sekp_fs_loaded` to `sekeditorp_fs_loaded` edit is recorded in the generator handoff ("The mu-plugin edit") and I confirmed it with `rg -uu`.
- No dev-harness or credential leak in any changed file.

## Feedback (non-blocking)

```yaml
feedback:
  - issue: "D1: the pre-rename backup the prompt required covers the unused databases, not the live ones"
    why: "The sites read DB_NAME wordpress_free_showcase / wordpress_premium_showcase; the prompt's $MYSQL_DATABASE dump of wordpress_free / wordpress_premium is not the live data. The live DBs have only after-rename dumps and the script's printed before-counts. Dev-only data and the rename is a pure invertible 1:1 mapping whose counts I re-read and found exact, so no data is lost, but the safety net the prompt asked for is absent for these two DBs."
    suggestion: "Accept for this slice (rename already applied and verified; iterating cannot recreate a pre-rename dump). Fix the psl-2-4 generator prompt / any later DB-touching prompt to dump \"${MYSQL_DATABASE}_showcase\" (or read DB_NAME from docker/<site>-site/.env)."
    files: [".context/praxis/specs/public-source-launch/tasks/psl-2-4/generator/prompt.md"]
  - issue: "18 psl-2-4 old-form hits remain in the nested docs-site repo"
    why: "The spec's sweep domain includes docs-site, but the default checker run excludes it (needs --include-docs), so the slice gate cannot see them; examples: _sek_data in getting-started/your-first-section.mdx:187 and schema-evolution/reconciliation-in-depth.mdx:123, sek/render_mode in getting-started/install.mdx:99."
    suggestion: "Route to psl-2-6/psl-2-7 (docs owner) and add `npm run check:prefix -- --include-docs` to that slice's gate. Not a psl-2-4 failure: the slice prompt and the default domain do not cover docs-site."
    files: ["docs-site/src/content/docs"]
```

## Verdict

`pass` (iteration 1). Every mechanical check green, Sw1 to Sw5 clean, hook counts and atomic pairs agree, both live databases read exactly as claimed, 25+33 Playwright passes, three-layer round trips pass on both sites, and no compatibility code was added.
