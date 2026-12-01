# Generator: psl-2-4 — Rename slice 3: hooks and stored-data names; dev-only database rename on both Docker sites

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator executing one slice of a ledger-authorised total rename. Follow `.context/praxis/templates/generator/refactor.md` § Ledger-Authorised Rename Sub-Variant (the `assigned_task` column is your authorisation contract; atomic change groups move together, with PHP-emit/JS-read pairs named explicitly there; the pre-substitution cross-check is mandatory) and its § How to Work and § Boundaries. One clause does not apply: the sub-variant's "flip each owned row's status to `done` and update the ledger's Sweep Record". This mapping has no status field and no Sweep Record; the `check:prefix -- --slice` counts are the record. Never edit an existing row; only add a row for a straggler. You also write and run a one-off, untracked dev-environment script. You run the slice's gates yourself; the evaluator re-runs them.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec D5/D6: hooks (`sek/*` to `sekeditor/*`, `sek_*` filters, `admin_post_sek_*`, Pro's `sek_migrations_sweep_*` and `sekp_fs_loaded` to `sekeditorp_*`) and every stored-data name (post meta `_sek_data` and `_sek_demo_content`, options, the Settings API group and section, the transient prefix, tables, the Blade-shared `$_sek_data`, nonce actions and fields, `$_POST` field names, file-mod contexts, the `sek_newsletter_signup` shortcode) take the new prefix. D7: zero users, so the plugins ship **no data migration**. The dev and e2e databases still hold the old keys, so a one-off dev script renames them on both Docker sites. It is never shipped.

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lessons `handoff-runtime-read`):

- **psl-2-1**: `scripts/prefix-rename/mapping.yaml`; **your scope is exactly the rows with `assigned_task: psl-2-4`**, authoritative over this prompt's examples. The allowlist (the e2e-only `sek_e2e_*` post types and shortcode keys, Docker names and dev env vars stay), the baseline counts, and the slice rule (you rename every occurrence of your rows across the sweep domain, prose included).
- **psl-2-2** and **psl-2-3**: the namespace, function, constant and `$GLOBALS` renames (so `\SEKEditor\…` classes, `sekeditor()`, `SEKEDITOR_*` and the renamed accessors are what the code calls now); their "State for psl-2-4" notes; any rows they added; psl-2-3's note that the gitignored dev mu-plugin still hooks `sekp_fs_loaded`.

Read the current state of every file below before changing it. Line numbers are advisory; locate by identifier.

## Read first (runtime-read list)

- Hooks: `FREE/section-editor-kit.php` (the six `add_action('admin_post_sek_…')` lines; the `sek/register_extensions` fire), Pro's priority-4 listener for it in `PRO/section-editor-kit-pro.php` and `PRO/includes/Bootstrap.php`; `sek/editor_extensions` (free `FREE/includes/MetaBox.php`, `FREE/includes/AdminPages.php`; Pro `PRO/includes/Bootstrap.php` adds the filter at priority 10; comments in `src/contexts/CmsContext.tsx` and `pro/src/globalSections/globalSectionsExtension.ts`); `sek/theme_directory`, `sek/theme_uri`, `sek/render_mode` (filtered in the sage and starterkit themes' `app/filters.php`), `sek/render_global_section` (fired in the three theme partials); `sek_text_value`; Pro's `sek_migrations_sweep_chunk_size` / `sek_migrations_sweep_chunk` in `PRO/includes/RestController.php`; `sekp_fs_loaded` in Pro's Freemius block.
- Stored names: `FREE/includes/PostMeta.php` (`register_post_meta` for `_sek_data`, and `$_POST['sek_data']`), `FREE/includes/MetaBox.php` (`$fieldId = 'sek_data'`), `FREE/includes/DemoImporter.php` (`MARKER_META_KEY = '_sek_demo_content'`), `FREE/includes/DemoContentHandler.php`, which holds:
  - `NOTICE_TRANSIENT_PREFIX = 'sek_demo_notice_'`;
  - the `$_POST` field `sek_starter_edit_page_php`, tested in `FREE/tests/DemoContentHandlerTest.php`.

  `FREE/includes/DemoDescriptor.php`, which holds the starter and demo options, passed as `versionOption:` / `pageIdOption:` named arguments: `sek_demo_content_version` and `sek_demo_content_page_id` (lines 82-83 at task creation), and `sek_starter_demo_version` and `sek_starter_demo_page_id` (lines 109-110).

  `FREE/includes/Settings.php` (`sek_google_maps` with its group and section and the `_api_key` / `_map_id` fields); `FREE/includes/StarterInstaller.php` (the `sek_starter_install` option); `FREE/includes/ClipboardTable.php`, Pro's `UsageTable.php`, `GlobalSectionsTable.php`, their `*Contract.php` twins, `GlobalSectionsRepository.php`, `UsageIndexer.php` and `RestController.php` (tables built as `$wpdb->prefix . 'sek_…'`), `FREE/includes/PreviewController.php` (`view()->share('_sek_data', …)`) and its theme readers, `FREE/includes/ConfigFormHandler.php` (`sek_config_path`, `sek_config_type`, `sek_config_action`, `sek_config_original_path`), `FREE/includes/DemoShortcodes.php` (`NEWSLETTER_TAG`) and the demo fixture `FREE/demo-content/fixtures/starterkit-showcase.json` that stores the tag.
- PHP-emit/JS-read pairs, each one atomic group (both sides in this slice): `sek_data` (MetaBox emits it, `src/editor/bootstrap.test.tsx` and the editor's hidden input read it, PostMeta reads `$_POST`); `sek_config_path` (ConfigFormHandler and the config form emit it; `src/components/FilePathSync.tsx` reads it by id); Pro's `sek_gs_action`, `sek_gs_id`, `sek_gs_list_url` (Pro's global-section edit form emits them; `PRO/admin/global-sections-edit.js` reads them by name); any nonce whose action or field name a JS file reads.
- Tests and e2e: `tests/e2e/mu-plugin/sek-e2e-fixtures.php` (its file name stays; its contents use meta keys and table names), every e2e spec and helper that writes or reads `_sek_data`, `sek_data`, a table name or `sek/theme_directory`; PHPUnit tests that build table names or assert hook names.
- `scripts/plugin-check.sh`'s starter smoke (`get_post_meta($pageId, '_sek_demo_content', true)` and the `'meta_key' => '_sek_demo_content'` query): these follow the rename here.
- `Makefile` (the `wp-cli` target's help and error text cite `_sek_data`), `FREE/docs/`, readmes and runbooks that name these keys (the slice rule).
- `.context/praxis/config/commands.json` → `docker-db-query` (`fallback-1-wp-eval`, `fallback-2-mysql-direct`, `container-names`) and `wp-eval-bootstrap-globals` (`prefer-eval-file`, `no-argv`). Their prose still names old identifiers until psl-2-6; translate through the mapping when you read them.
- `.context/praxis/lessons/mysql-temporary-table-reopen.md` and `fixture-isolation-for-round-trip-tests.md`.

## What to do

### 0. Bring the stacks up

`make up SITE=free && make up SITE=premium`. The backup in §3 and the `make ps` read need the containers. `make up` makes no request to WordPress.

### 1. Pre-substitution cross-check

Enumerate the distinct case-insensitive forms in the files you will touch and diff them against the mapping. Sibling-owned forms stay (REST `sek/v1`, handles, page slugs, screen ids, the preview route and query vars, window globals: all psl-2-5). Allowlisted forms stay: `sek_e2e_*` post types and shortcode keys, `$sekAttr`, `data-sek-*`, `sek:*` events, Docker names. The hook `sek/` prefix is not the REST namespace `sek/v1`: substitute each hook row's complete name, never the bare `sek/` prefix. Record the cross-check.

### 2. The code rename

Rename every `psl-2-4` row in every file of the sweep domain, including the gitignored dev mu-plugin's `sekp_fs_loaded` hook (record that untracked edit in the handoff). Atomic groups move in one edit set: each PHP-emit/JS-read pair above; each hook with every `add_action`/`add_filter`/`do_action`/`apply_filters` on both plugins and the themes (a hook fired under one name and listened for under another fails silently); each table name across its creator, its contract, every query and every test.

Stop editing and run §3 before **any dev-site request** (browser, Playwright, `make isAccessible`, WP-CLI that boots WordPress) once the PHP edits begin. After the code rename, the dev data under the old names is invisible to the code, and a save writes new keys beside stale ones.

### 3. The dev-only database rename (both sites)

Write the script in the session scratchpad, never in the repo (it ships nowhere and carries no secret). It reads its names from the `psl-2-4` rows of `scripts/prefix-rename/mapping.yaml` (classes meta, option, transient, table, shortcode), not from a hand-typed list.

1. **Back up both databases first** (maker decision, 2026-11-25: the agent runs this without a human gate, after a backup). Use the mysql container directly so the mysql client's TLS problem does not apply (`commands.json` → `docker-db-query.fallback-2-mysql-direct`): `docker exec <site mysql container> sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot "$MYSQL_DATABASE"' > <scratchpad>/<site>-before-psl-2-4.sql`. This is the `MYSQL_PWD` form `scripts/plugin-check.sh` already uses: it avoids the insecure-password warning and keeps the password off the argv. The variables resolve inside the container. Never print a password and never write one into a file. Confirm the container names with `make ps` first (`commands.json` → `docker-db-query.container-names`). Record each dump's byte size, and confirm the dump file lies outside the repo.
2. **The rename**, as a PHP file run with `docker cp <script> <php-cli container>:/tmp/ && … wp eval-file /tmp/<script>` (`wp-eval-bootstrap-globals.prefer-eval-file`; pass no argv, per `no-argv`; one script file per site if they differ), using `$wpdb` throughout:
   - post meta and user meta keys (`_sek_data`, `_sek_demo_content`) by `UPDATE … SET meta_key = %s WHERE meta_key = %s`;
   - options (each option row the mapping lists, and the Settings API option);
   - transients: the `_transient_sek_demo_notice_%` and `_transient_timeout_sek_demo_notice_%` option names (or delete them: they are short-lived notices; record which);
   - tables: `RENAME TABLE {$wpdb->prefix}sek_clipboard TO {$wpdb->prefix}sekeditor_clipboard` on both sites, and on the premium site Pro's two tables to their `sekeditorp_` names; skip with a logged line if a source table is absent, and stop with an error if a target table already exists;
   - the shortcode tag inside stored content: `post_content` and the renamed `_sekeditor_data` meta values that carry the literal `sek_newsletter_signup` (a JSON-safe literal replace; print the count);
   - print a before-and-after count for every key, option, table and replacement.
3. **Reactivate both plugins** on each site: tables are created and the rewrite rule flushed only on activation (`register_activation_hook`). On the premium site, deactivate Pro, then free, then activate free, then Pro. Run the table rename **before** reactivation, otherwise `dbDelta` creates empty new tables and the rename collides.
4. Read `wp plugin list` on both sites (both active), and confirm the premium site's live-reproduction content survived. For example, psl-1-1's page and its global section, which psl-1-1's handoff names: the page's `_sekeditor_data` still references the global section's `unique_id`, and the renamed Pro table holds that section.

Record the script's full text (it holds no secret), the commands, the dump sizes and every count in the handoff under "Dev database rename". Keep the dumps in the scratchpad until the evaluator passes. The restore command is `docker exec -i <mysql container> sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot "$MYSQL_DATABASE"' < <dump>`; record it in the handoff for the evaluator or a re-run.

### 4. Sweep to zero

`npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4` exits 0. Record the counts. A row-less straggler gets a new mapping row with `assigned_task: psl-2-4` and is recorded as a `budget_counted: true` deviation.

## Gates you run yourself (sequential)

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4` (exit 0); `npm run check:prefix` (record the total).
2. `make test` (both suites, no premium skip line). Table-name changes in tests can trip MySQL's temporary-table rule (lesson `mysql-temporary-table-reopen`: the test harness wraps tables as `TEMPORARY`, so a query that aliases one table twice errors only under PHPUnit). `npm run test -- --run`, `npm run test:pro -- --run`.
3. `make check-pot` (regenerate with `make make-pot` if stale, reading the diff), `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`. Because this slice edits TypeScript strings and comments (`src/components/FilePathSync.tsx`, `src/editor/bootstrap.test.tsx`, `src/contexts/CmsContext.tsx`, `pro/src/globalSections/globalSectionsExtension.ts`), also run `npm run type-check`, `npm run type-check:pro` and `npm run lint` as extra generator gates.
4. `npm run release:free`, then `bash scripts/plugin-check.sh` (its starter smoke reads the renamed marker meta key).
5. After §3 only: `make isAccessible SITE=free`, `make isAccessible SITE=premium`. Then Playwright **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`). Before dispatching, sweep `tests/e2e/` for every renamed value as a stable substring (lesson `string-rename-breaks-value-asserting-e2e-specs`; `evaluator/prompt.md` § Playwright-Dispatch Variant's changed-value sweep): every spec the sweep matches must be in the projects you dispatch. `npx playwright test --project=spot-check-free --output test-results/psl-2-4-free`, then `--project=spot-check-premium --output test-results/psl-2-4-premium`. Rebuild both bundles first if any `.ts`/`.tsx` under `src/` or `pro/src/` changed (lesson `bundle-rebuild-precondition-for-typescript-regressions`).
6. agent-browser on **both** sites (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`): a **save round trip** that edits a field, saves, reads back `wp post meta get <id> _sekeditor_data` (the new key holds the edit) and confirms `wp post meta get <id> _sek_data` is empty (lesson `playwright-spec-multi-layer-assertion-shape`: UI, then the stored value). On the free site, the **starter install and remove** flow from its admin page: install writes the renamed option and the marker meta, remove clears them. On the premium site, Pro's Global Sections edit form saves (the `sek_gs_*` pair) and the Section usage page reads the renamed usage table. Use a throwaway page for round trips, never a committed fixture (lesson `fixture-isolation-for-round-trip-tests`); delete it afterwards. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/`.

## Boundaries

- Rename only `psl-2-4` rows. No migration code in either plugin (D7); the dev script is untracked.
- Never stage or commit; never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[string-rename-breaks-value-asserting-e2e-specs, playwright-spec-multi-layer-assertion-shape, mysql-temporary-table-reopen, fixture-isolation-for-round-trip-tests, handoff-runtime-read, sequential-single-file-reshape]`. Read each detail file. `sequential-single-file-reshape`: both main plugin files, `scripts/plugin-check.sh` and the themes have been edited by every slice so far. Read psl-2-3's "State for psl-2-4" note for their current shape, and write your own "State for psl-2-5".

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the cross-check; the atomic groups and where each side lives; the files changed by stratum; "Dev database rename" (script text, commands, dump sizes and paths, every count, plugin state, the live-reproduction check, the restore command); the e2e changed-value sweep and the specs it matched; the sweep counts; the `## Gates` section; the browser results; the untracked mu-plugin edit; a "State for psl-2-5" note on the shared files; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
