# Generator: psl-2-3 — Rename slice 2: functions, constants, `$GLOBALS` slots, starter globals, theme helpers, tooling regexes and runbook seds

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator executing one slice of a ledger-authorised total rename. Follow `.context/praxis/templates/generator/refactor.md` § Ledger-Authorised Rename Sub-Variant (the `assigned_task` column is your authorisation contract; atomic change groups move together; the pre-substitution cross-check is mandatory before any blanket substitution) and its § How to Work and § Boundaries. One clause does not apply: the sub-variant's "flip each owned row's status to `done` and update the ledger's Sweep Record". This mapping has no status field and no Sweep Record; the `check:prefix -- --slice` counts are the record. Never edit an existing row; only add a row for a straggler. You run the slice's gates yourself; the evaluator re-runs them.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec D5/D6/P8: free functions `sek_*` become `sekeditor_*` (`sek()` becomes `sekeditor()`), constants `SEK_*` become `SEKEDITOR_*` and Pro's `SEK_PRO_*` become `SEKEDITORP_*`, Pro's Freemius helper `sekp_fs` becomes `sekeditorp_fs`, the `$GLOBALS['sek_*']` slots and starter file-scope `$sek_starter_*` variables take `sekeditor_`, and theme-owned helpers take each theme's own prefix (`sage_`, `starterkit_`, `starterkit_classic_`). Tooling and runbooks that hard-code these names follow. This slice touches the cross-plugin version gate, so its edit order matters.

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lessons `handoff-runtime-read`, `sequential-single-file-reshape`):

- **psl-2-1**: `scripts/prefix-rename/mapping.yaml`; **your scope is exactly the rows with `assigned_task: psl-2-3`**, authoritative over this prompt's examples. The allowlist, `reconciliation.md`, and the "check:prefix baseline (psl-2-1)" counts. The slice rule: you rename every occurrence of your rows across the sweep domain, prose included.
- **psl-2-2**: the namespace rename (`SEKEditor\`, `SEKEditorPro\`), its Composer regeneration, its smoke-class changes to `scripts/plugin-check.sh` (it left `MARK_RE` to you), its "State for psl-2-3" note on the shared files, any mapping row it added, and its deviations.

Read the current state of every file below before changing it. Line numbers are advisory; locate by identifier.

## Read first (runtime-read list)

- `FREE/section-editor-kit.php`: the constants block (`SEK_PLUGIN_DIR`, `SEK_PLUGIN_URL`, `SEK_VERSION`, `SEK_DOCS_BASE_URL` and the others), `sek_bootstrap()`, `sek()`, the `$GLOBALS['sek_section_renderer']`, `['sek_section_render_service']` and `['sek_extension_registry']` slots, and `sek_extension_registry()`.
- `FREE/includes/helpers.php`: `sek_text`, `sek_render_sections`, `sek_docs_url` (a function and a filter of the same name; the filter's hook name is a `psl-2-3` or `psl-2-4` row, whichever the mapping says), `sek_compose_shortcode_value`, `sek_theme_uri`.
- `PRO/section-editor-kit-pro.php`: the Freemius block (`sekp_fs()`, `global $sekp_fs`), the constants (`SEK_PRO_PLUGIN_DIR`, `SEK_PRO_PLUGIN_URL`, `SEK_PRO_VERSION`, `SEK_PRO_REQUIRES_SEK_VERSION`), and **the three copies of the version predicate** `!defined('SEK_VERSION') || version_compare(SEK_VERSION, SEK_PRO_REQUIRES_SEK_VERSION, '<')` (at priority 4 inside the listener closure, at 10, and in the priority-20 guard, which also reads `SEK_PRO_REQUIRES_SEK_VERSION` into `$required` for its notice). Pro's `Bootstrap::onRegister()` reads `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'`.
- `FREE/includes/StarterInstaller.php` `PAGE_PHP_REPLACEMENT` (PHP source written into a theme's `page.php`, carrying `sek_render_sections` and the local `$sek_out`), pinned by `FREE/tests/StarterInstallerTest.php` (the literal near its `BARE_PAGE_PHP` comparison). `FREE/starter/` and its file-scope `$sek_starter_*` variables.
- The three themes: `site/web/app/themes/sage/app/helpers.php`, `site/web/app/themes/starterkit/app/helpers.php` and `app/setup.php` (`sek_download_url`), `site/web/app/themes/starterkit-classic/inc/helpers.php` (including `sek_static_map`), `inc/sek-required.php`, `index.php`, `page.php`, the starterkit `resources/views/partials/content-page.blade.php`; every `function_exists('sek')` guard and `sek_text(` call site in their views and partials.
- Tooling that reads names by regex or literal: `scripts/export-docs-links.mjs` (the `define\(\s*'SEK_DOCS_BASE_URL'…` regex and its error text), `scripts/pro-test-build.mjs` (the `define('SEK_PRO_VERSION'` regex and its comments), `scripts/plugin-check.sh` (`MARK_RE` becomes `section-editor-kit|SEKEditor\\|sekeditor_` in one edit, row `tooling-plugin-check-mark-re`; its smoke checks for `function_exists('sek')`, `function_exists('sek_render_sections')`, `SEK_PLUGIN_DIR` and the rest), and any tooling constant the mapping assigns here (psl-2-1 dispositioned names such as `SEK_CORE_ARTIFACT_SRC`; follow the mapping).
- Runbooks whose `sed` or prose reads constants or functions: `operations/release-free.md` (Block B reads the version constant), `operations/release-pro.md`, `operations/release-wporg-svn.md` (Block J's "keep `sek()` as public API" text is rewritten to the new names), `operations/dev-environment.md`, `operations/accounts.md`. A `sed` that extracts `SEK_VERSION` must extract the new constant; read each block's command and its expected output line.
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`, the edit-order paragraph ("A fifth piece governs how a change moves the gate").

## What to do

### 0. Bring the stacks up

`make up SITE=free && make up SITE=premium`. The `wp plugin list` read in §2 needs the containers. `make up` makes no request to WordPress.

### 1. Pre-substitution cross-check

Enumerate the distinct case-insensitive forms in the files you will touch (`rg -oiI '[A-Za-z0-9_$\\/.-]*sek[A-Za-z0-9_\\/.-]*' <owned paths> | sort -u`) and diff them against the mapping. Sibling-owned forms stay: hooks such as `sek/theme_directory` and `sek_text_value` (psl-2-4), `_sek_data` and options (psl-2-4), handles and slugs (psl-2-5). Allowlisted forms stay: `WP_TESTS_LOAD_SEK_PRO`, `SEK_E2E_*`, `sek_e2e_*`, `SEK_TIER_A_EOF`, `SEK_MU_PLUGIN_EOF`, the `SEK requires at least` header, `$sekAttr`. Never apply a bare `sek_` or `SEK_` replacement; substitute each row's complete old form, longest first (`SEK_PRO_REQUIRES_SEK_VERSION` before `SEK_PRO_` forms before `SEK_VERSION`). Record the cross-check in the handoff.

### 2. The version gate: edit order

Pro's guard reads the free constant by name, and the priority-20 guard calls `deactivate_plugins()`, which persists in the dev site's database on the first request that sees the gate fail. Renaming `SEK_VERSION` in free alone, or the readers in Pro alone, makes every intermediate state fail the gate.

1. Before any edit, record `wp plugin list --fields=name,status,version` on the premium site (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version`). Both active.
2. Rename `SEK_VERSION` in free and all three predicate copies plus the `$required` read in Pro, and `SEK_PRO_REQUIRES_SEK_VERSION` itself, as one edit set. **Make no request to either dev site between the first and the last edit of this set** (no browser, no `make isAccessible`, no WP-CLI call that boots WordPress). Count the predicate copies after the edit: three, each reading the new names. `rg -n 'version_compare\(' PRO/section-editor-kit-pro.php | rg -v -F '//'` prints exactly three lines; the filter drops the explanatory comment near line 140, which also mentions `version_compare(...)`. That comment's prose names the constants too, and is renamed with them.
3. Then `wp plugin list` again (both active) and one real request (the premium admin or front end returns 200 or 302).

Apply the same no-request rule to the rest of the slice until every PHP file is done: a renamed function with an un-renamed caller fatals on a real request.

### 3. The rest of the rename

Rename every `psl-2-3` row in every file of the sweep domain: definitions, callers, `function_exists()` guards, `$GLOBALS` keys, starter variables, theme helpers and their callers in Blade and PHP views, PHPDoc and comments, test assertions and fixtures, tooling regexes and error strings, runbook commands and prose. Atomic groups:

- the free/Pro version gate (above);
- `sek_extension_registry()` and the `$GLOBALS['sek_extension_registry']` slot it reads, with Pro's test callers;
- `PAGE_PHP_REPLACEMENT` and its `StarterInstallerTest` pin (the replacement is written into users' `page.php` files; after the rename it calls `sekeditor_render_sections` and uses `$sekeditor_out`, or whatever the mapping says);
- `SEK_DOCS_BASE_URL` and `scripts/export-docs-links.mjs`'s regex and error text: the generated `docs-site/src/lib/plugin-links/docs-links.json` must stay **byte-identical** (assumption A8);
- `SEK_PRO_VERSION` and `scripts/pro-test-build.mjs`'s regex.

`scripts/plugin-check.sh`: `MARK_RE` becomes `section-editor-kit|SEKEditor\\|sekeditor_` in one edit (row `tooling-plugin-check-mark-re`; psl-2-2 left the whole span to you), and every smoke check that names a renamed function or constant follows.

**The gitignored dev mu-plugin** `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/sek-dev-hide-fs-activation-notice.php` calls `sekp_fs()` (and hooks `sekp_fs_loaded`, a psl-2-4 row). Edit its `sekp_fs` uses here (maker decision, 2026-11-25: the agent edits it directly; it holds no secret). It is untracked, so record the edit in the handoff, since no commit will carry it; leave `sekp_fs_loaded` for psl-2-4.

### 4. Sweep to zero

`npm run check:prefix -- --slice psl-2-2 --slice psl-2-3` exits 0 (psl-2-2's rows stay at zero). Record the before and after counts for this slice and the whole-domain total. A row-less straggler you find gets a new mapping row with `assigned_task: psl-2-3`, is renamed in scope, and is recorded as a `budget_counted: true` deviation.

## Gates you run yourself (sequential)

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3` (exit 0), then `npm run check:prefix` (record the total).
2. `make isAccessible SITE=free`, `make isAccessible SITE=premium`; then `wp plugin list` on the premium site (both active).
3. `make test` (both suites, no premium skip line), `npm run test -- --run`, `npm run test:pro -- --run`.
4. `npm run check:docs-links` (exit 0: the JSON is byte-identical; this is A8's evidence, so record the command and exit verbatim under a heading "A8 evidence (psl-2-3)").
5. `make check-pot`: if stale, run `make make-pot`, read the diff (line references or a renamed identifier in a translator comment only; no msgid should change), and keep the regenerated file. Then `npm run check:schema`, `npm run lint:config` and `npm run lint:config:field-types`.
5b. `scripts/pro-test-build.mjs` has no test, so prove its renamed regex read-only. Run a `node -e` that copies the script's new constant regex, applies it to `PRO/section-editor-kit-pro.php`'s text, and prints the match. It must print the renamed version `define` line.
6. `npm run release:free`, then `bash scripts/plugin-check.sh` (the script, not `make`). The smoke now asserts `function_exists('sekeditor')` and the renamed constant.
7. Playwright **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-2-3-free`, then `--project=spot-check-premium --output test-results/psl-2-3-premium`. Rebuild both bundles first only if a `.ts` file under `src/` or `pro/src/` changed.
8. agent-browser on the free site (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`): the **starterkit** and **starterkit-classic** themes each render a page with sections on the front end (the themes' `sekeditor()` and helper calls). Read the active theme first (`docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`), switch with `wp theme activate`, and restore the original at the end, then `git status -- site/web/app/themes` shows only your edits. If no page carries sections, seed one per `commands.json` → `classic-theme-testing.sek-data-manual-seed` (`wp eval-file`, `update_post_meta` with `wp_slash`, never `--format=json`) and delete it afterwards. On the premium site, the sage theme renders a sections page. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/`. A theme that silently falls back (its `function_exists('sekeditor')` guard false, rendering `the_content()` instead of sections) is a failure: compare the rendered sections against the page's `_sek_data`.

## Boundaries

- Rename only `psl-2-3` rows. Docs-site pages are out of Phase 2 (psl-5-1); `docs-site`'s `demo-sections.mdx` pins `PAGE_PHP_REPLACEMENT`'s old text, which psl-5-1 updates. Record it in the handoff's Coordination notes.
- Never stage or commit; never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[wp-cross-plugin-hook-contract, plugin-main-file-is-not-global-scope, sequential-single-file-reshape, handoff-runtime-read, flip-avl-row-at-validating-phase-not-closure]`. Read each detail file. `plugin-main-file-is-not-global-scope`: the `$GLOBALS` slots exist because the main file is not global scope under wp-cli, PHPUnit and activation; rename the slot keys and their readers together and keep the explicit `$GLOBALS[...]` form (never a bare `global $sekeditor_…`). `flip-avl-row-at-validating-phase-not-closure`: your `check:docs-links` run is A8's evidence; psl-2-7 flips A8 using it, so record it exactly.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the cross-check; the version-gate edit sequence with both `wp plugin list` reads and the real request; the files changed by stratum; the mu-plugin edit (untracked); the sweep counts; the `## Gates` section; "A8 evidence (psl-2-3)"; the browser results per theme; a "State for psl-2-4" note on the shared files; Coordination notes (the docs-site `demo-sections.mdx` pin for psl-5-1); a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
