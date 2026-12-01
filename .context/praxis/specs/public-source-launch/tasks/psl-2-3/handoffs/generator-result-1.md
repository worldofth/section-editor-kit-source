# psl-2-3 generator result (iteration 1)

Rename slice 2: free functions, constants, `$GLOBALS` slots, starter and PAGE_PHP globals, theme helpers, tooling regexes and runbook seds. All 48 `assigned_task: psl-2-3` rows of `scripts/prefix-rename/mapping.yaml` are at zero hits. 105 tracked files changed (673 insertions, 673 deletions) plus one untracked dev mu-plugin. Nothing was staged or committed. No row was edited and no row was added (no straggler).

## What was implemented

Predecessors read live: psl-2-1 `handoffs/generator-result-2.md` (mapping, allowlist, baseline) and psl-2-2 `handoffs/generator-result-1.md` (its "State for psl-2-3" note: `MARK_RE` left old, the main plugin files, theme helpers and the `plugin-check.sh` smoke classes already carry the namespace rename). Scope was read from the live mapping, not from the prompt's examples: 48 rows, listed by `node -e` over `mapping.yaml` filtered on `assigned_task === 'psl-2-3'` (functions, `$GLOBALS` slots, `$sek_starter_*` and `$sek_out` and `$sek_env_path`, constants, theme helpers, the `MARK_RE` regex row).

Method. Instead of a blanket `sek_`/`SEK_` substitution, I wrote a throwaway Node script (scratchpad, not committed) that imports the checker's own `loadContract`, `listDomainFiles` and `findLineHits`, takes every hit whose row is `psl-2-3`, and replaces exactly that span with the row's `new` form. That inherits the checker's longest-match resolution (so `sek_text_value`, `sek_docs_url`, `sekp_fs_loaded`, `SEK_PRO_REQUIRES_SEK_VERSION` and the allowlisted forms were each attributed to their own row or left alone) and its allowlist. Three regex rows needed a hand-set replacement span (`fn-sek` and `fn-sek-runbook-inventory`: `sek` to `sekeditor`; `tooling-plugin-check-mark-re`: the inner `section-editor-kit|SEKEditor\\|sekeditor_`). `{theme}` was resolved from the file's theme directory; `SectionRendererTest.php` (a plugin test that loads `sage/app/helpers.php`) takes `sage_`, per the row note. A dry run printed every `old -> new` pair with a count (43 distinct pairs, 8 unresolved `{theme}` sites, all in `SectionRendererTest.php`) before the apply run.

One edit beyond the mapping's mechanical output, in `operations/release-wporg-svn.md`: the paste-ready reply's "all prefixed `sek`" became "all prefixed `sekeditor`" (the sentence was about the function prefix the rename just changed).

## Pre-substitution cross-check

Owned files: the 105 files that carried a `psl-2-3` hit. `rg -oiIN '[A-Za-z0-9_$\\/.-]*sek[A-Za-z0-9_\\/.-]*'` over them gave **524 distinct case-insensitive forms before**, **515 after**. Reconciled against the mapping's `assigned_task` column:

- The 9 forms that disappeared are exactly the old psl-2-3 spellings that were the *whole* token (for example `sek_docs_url`, `sekp_fs`, `sek_static_map`); every longer token that merely contains a psl-2-3 old form was rewritten in place (for example `$sek_starter_id`, `test_sek_version_is_1_0_0`, `starterkit_classic_sek_download_url`).
- Everything still present is either a sibling-owned form or an allowlisted one, not touched: hooks and actions (`sek/register_extensions`, `sek/theme_directory`, `sekp_fs_loaded`, `admin_post_sek_*`), post meta and options (`_sek_data`, `$_sek_data`, `$sek_data`, `sek_demo_content_page_id`, `sek_starter_demo_version`, `sek_preview_mode`), nonce and form fields (`sek_config_nonce`, `sek_create_config`, `sek_gs_id`), `sek_text_value` (psl-2-4), handles and slugs (`sek-editor-script`, `sek-config`, `sek-global-sections`), Docker container names (`sek_free_php_cli`, `sek_premium_php_cli`), `SEK_E2E_*`, `sek_e2e_*`, `SEK_TIER_A_EOF`, `SEK_MU_PLUGIN_EOF`, `$sek_core_*` plugin-check counters, and the `sek-core` package paths. `check:prefix` attributes none of them to psl-2-3.
- The one wide-risk overlap, `SEK_PRO_REQUIRES_SEK_VERSION` containing `SEK_VERSION`, resolved to the longer row: `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` (17 sites), while the 31 bare `SEK_VERSION` sites became `SEKEDITOR_VERSION`.

## Version gate: edit sequence

1. **Before any edit**, `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version`: `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0` (plus `contact-form-7`, `plugin-check`, `wordpress-seo` inactive, `bedrock-autoloader` must-use). `make up SITE=free` and `make up SITE=premium` were already running containers (exit 0, no WordPress request).
2. **One edit set, no request in between.** The substitution script wrote every file in a single process: free `section-editor-kit.php` (`SEKEDITOR_VERSION` and the other constants), Pro `section-editor-kit-pro.php` (the three predicate copies, the `$required` read, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` itself, `SEKEDITORP_*`, `sekeditorp_fs`), and every caller and test, all before any WordPress boot. No browser, `make isAccessible` or WP-CLI call ran until the whole PHP set was done (the first command after the apply was `php -l` in the container, which does not boot WordPress).
3. Predicate count: `rg -n 'version_compare\(' site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php | rg -v -F '//'` prints exactly three lines (124, 164, 182), each `!defined('SEKEDITOR_VERSION') || version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')`. The explanatory comment near line 140 names `SEKEDITOR_VERSION`; the `$required` read is `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`.
4. **After**: `wp plugin list` again: `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0`. One real request each: `make isAccessible SITE=free` HTTP 200, `make isAccessible SITE=premium` HTTP 200.
5. `php -l` in the premium php-cli container over every changed non-Blade PHP file under `site/`: no error (the one file outside the `site/` mount, `tests/e2e/mu-plugin/sek-e2e-fixtures.php`, is exercised by the Playwright run below).

## Files changed (by stratum)

Absolute base `/data/projects/wp-component-editor/`. The exact list is `git diff --name-only` (105 files).

- **Free plugin runtime (15)**: `section-editor-kit.php` (constants block, `sekeditor()`, `sekeditor_bootstrap()`, `sekeditor_extension_registry()` and the `$GLOBALS['sekeditor_section_renderer']`, `['sekeditor_section_render_service']`, `['sekeditor_extension_registry']` slots, kept in the explicit `$GLOBALS[...]` form), `includes/helpers.php`, `AdminPages.php`, `AssetLoader.php`, `ConfigLoader.php`, `DemoDescriptor.php`, `DemoImporter.php`, `DocsHelpTabs.php`, `DocsLinks.php`, `PreviewController.php`, `SectionRenderService.php`, `Settings.php`, `StarterInstaller.php` (`PAGE_PHP_REPLACEMENT` now `if (function_exists('sekeditor_render_sections') && (\$sekeditor_out = sekeditor_render_sections()) !== '') { echo \$sekeditor_out; } else { the_content(); }`), `SvgPathResolver.php`, `readme.txt` (prose naming the function).
- **Free starter (3)**: `starter/sections/sek-hero.php`, `sek-feature-highlights.php`, `starter/page-templates/sek-starter-template.php` (the `$sekeditor_starter_*` file-scope variables, `sekeditor_text`, `function_exists('sekeditor')` guards; the file names stay, D5).
- **Free tests (18)**: `HelpersTest`, `DocsLinksTest` (method `test_sekeditor_version_is_1_0_0`), `TemplateTagTest`, `BootstrapTest` (`test_sekeditor_returns_*`), `AdminPagesTest`, `AdminPagesFieldTypeLoaderTest`, `AdminChromeEnqueueTest`, `ConfigLoaderTest`, `DemoContentHandlerTest`, `DemoShortcodesTest`, `DocsHelpTabsTest`, `PreviewControllerTest`, `SectionRendererTest` (`sage_resolve_attachment_id`), `SettingsTest`, `StarterDemoImporterTest`, `StarterInstallerTest` (the `PAGE_PHP_REPLACEMENT` pin), `StarterSourceRenderTest`, `CmsInfrastructureTest`.
- **Pro runtime (5)**: `section-editor-kit-pro.php` (Freemius block `sekeditorp_fs()` and `global $sekeditorp_fs`, constants, three predicates), `includes/AdminPages.php` (`sekeditor_extension_registry` reader, `SEKEDITORP_PLUGIN_DIR`), `AssetLoader.php`, `DocsHelpTabs.php` (`\sekeditor_docs_url`), `Bootstrap.php` (`SEKEDITORP_PLUGIN_DIR . 'configs/field-types/'`).
- **Pro tests (4)**: `VersionGateTest` (`sekeditorp_requires_sekeditor_version` in the method name), `BootstrapTest` (registry calls), `AssetLoaderTest`, `DocsHelpTabsTest`.
- **Themes (46)**: sage 8 (`app/helpers.php`, blocks `content-22`, `cta-1`, `feature-layout-3`, `header-5`, `kitchen-sink`, partials `content-page`, `content-single`); starterkit 19 (`app/helpers.php`, `app/setup.php` `starterkit_download_url`, 14 block views, `partials/content-page.blade.php`, `partials/sek-missing.blade.php`, two block `.yaml` comments); starterkit-classic 19 (`inc/helpers.php` including `starterkit_classic_static_map`, `inc/sek-required.php` with `starterkit_classic_plugin_missing_notice` and `_markup`, `index.php`, `page.php`, the 13 block templates and two `.yaml` comments). Helpers take each theme's own prefix: `sage_`, `starterkit_`, `starterkit_classic_`.
- **Scripts (6)**: `scripts/plugin-check.sh` (`MARK_RE='section-editor-kit|SEKEditor\\|sekeditor_'` in one edit, plus the smoke checks `function_exists('sekeditor')`, `sekeditor_render_sections`, `SEKEDITOR_PLUGIN_DIR`), `scripts/export-docs-links.mjs` (regex and error text now read `SEKEDITOR_DOCS_BASE_URL`), `scripts/export-docs-links.test.ts`, `scripts/pro-test-build.mjs` (`SEKEDITORP_VERSION` regex, error text, comments), `scripts/pro-sandbox.sh`, `scripts/check-package-pro.test.ts`.
- **E2E (1)**: `tests/e2e/mu-plugin/sek-e2e-fixtures.php` (`$sekeditor_env_path`; the file name stays, D5).
- **Runbooks and docs (7)**: `operations/release-free.md` (Block B `sed` extracts `SEKEDITOR_VERSION` and `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`, its echo lines, the three `assertSame` checks), `operations/release-pro.md` (`sed` for `SEKEDITORP_VERSION`, `sekeditorp_fs()` evals), `operations/release-wporg-svn.md` (`SEKEDITOR_DOCS_BASE_URL` `sed`, Block 5 `printf '%s\n' sekeditor sekeditor_bootstrap ...` inventory, Block J table and reply), `operations/dev-environment.md` (the embedded mu-plugin source and the Freemius function-name line), `operations/accounts.md`, `docker/README.md`, `features-summary.md`.

## The mu-plugin edit (untracked, gitignored)

`/data/projects/wp-component-editor/site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/sek-dev-hide-fs-activation-notice.php` is not tracked, so no commit carries this. Edited directly (maker decision 2026-11-25): `function_exists('sekp_fs')` and `sekp_fs()->add_filter(...)` became `sekeditorp_fs`, and the `Description:` header line now says `sekeditorp_fs`. `add_action('sekp_fs_loaded', ...)` is **unchanged** (psl-2-4 row `hook-sekp-fs-loaded`). The same file's text is mirrored in a code block of `operations/dev-environment.md` (tracked), which the sweep renamed to match.

## Sweep counts

| Run | Before | After |
|---|---|---|
| `npm run check:prefix -- --slice psl-2-3` | 773 hits in 105 files | 0 hits |
| `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3` | 773 (psl-2-2 already 0) | exit 0, `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run check:prefix` (whole domain) | 3270 hits | **2497** hits in 181 files, exit 1 (expected); 3270 - 773 = 2497 |
| per slice after | psl-2-4 1166, psl-2-5 1325, psl-2-6 6 | unchanged |

## Gates

Sequential; each exit read from its own command.

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3`: exit 0. `npm run check:prefix`: exit 1, 2497 hits.
2. `make isAccessible SITE=free` (HTTP 200) and `SITE=premium` (HTTP 200); `wp plugin list` on premium: both plugins active 1.0.0.
3. `make test`: exit 0. Free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1` (the existing skip, same as psl-2-2); Premium `OK (342 tests, 1736 assertions)`, no premium skip line (the "skipping premium suite" text in the log is the Makefile recipe's echo). `npm run test -- --run`: exit 0, 135 files, 2468 tests. `npm run test:pro -- --run`: exit 0, 17 files, 163 tests.
4. `npm run check:docs-links`: exit 0 (see "A8 evidence (psl-2-3)").
5. `make check-pot`: exit 0, free and Pro `.pot` up to date (no regeneration needed, no `.pot` change). `npm run check:schema` exit 0, `npm run lint:config` exit 0, `npm run lint:config:field-types` exit 0.
5b. `scripts/pro-test-build.mjs` read-only proof: `node -e` with the script's own regex `/^(define\('SEKEDITORP_VERSION',\s*')[^']+('\);)$/m` applied to `section-editor-kit-pro.php` printed `match: define('SEKEDITORP_VERSION', '1.0.0');`.
6. `npm run release:free`: exit 0, `OK: every rule passed`. `bash scripts/plugin-check.sh`: exit 0, `gate result: pass`, `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`, `SMOKE PASS bootstrap-ran` (the smoke now asserts `function_exists('sekeditor')` and `sekeditor_render_sections`).
7. No `.ts` file under `src/` or `pro/src/` changed, so no bundle rebuild. Playwright sequentially: `npx playwright test --project=spot-check-free --output test-results/psl-2-3-free`: exit 0, 25 passed, 2 skipped (the existing premium-only chains). `npx playwright test --project=spot-check-premium --output test-results/psl-2-3-premium`: exit 0, 33 passed.
8. agent-browser: see "Browser results".

## A8 evidence (psl-2-3)

Command and result, verbatim:

```
$ npm run check:docs-links
> node scripts/export-docs-links.mjs --check
[export-docs-links] /data/projects/wp-component-editor/docs-site/src/lib/plugin-links/docs-links.json is up to date.
exit=0
```

The checker reads `SEKEDITOR_DOCS_BASE_URL` through the renamed regex in `scripts/export-docs-links.mjs` (regex `define\(\s*'SEKEDITOR_DOCS_BASE_URL'…`) and compares its output with the committed `docs-links.json`. `git -C docs-site status --short` printed nothing, so the generated JSON is byte-identical to its pre-slice state.

## Browser results

Screenshots, all `--full`, absolute paths, in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-3/handoffs/screenshots/`: `free-starterkit-classic-frontend.png`, `free-starterkit-frontend.png`, `premium-sage-frontend.png`, `premium-sage-seeded-frontend.png`. Method: `agent-browser close`, then `open ... --ignore-https-errors`. The front-end pages are public, so no login was needed. Each page's rendered output was also fetched with `curl -sk -L` to count elements, and compared with the stored `_sek_data`.

- **starterkit-classic (free site, the originally active theme)**: post 4 "Fieldwork" (`/starterkit-showcase/`), stored `_sek_data` holds 12 sections (`hero, feature-highlights, showreel, testimonial, team, pricing, job-listing, event, faq, related-articles, find-us, callout`). The page renders **12 `<section>` elements** and the hero headline "We build WordPress sites that outlast their launch." appears once. Its guard `function_exists('sekeditor')` is true (`wp eval` prints `yes`), so this is the sections path, not a `the_content()` fallback.
- **starterkit (free site, activated with `wp theme activate starterkit`)**: the same page renders **12 `<section>` elements** and the hero headline once (HTTP 200). Restored with `wp theme activate starterkit-classic`; `wp theme list --status=active` prints `starterkit-classic`.
- **sage (premium site)**: Fieldwork's stored data uses starterkit handles, which sage has no templates for (2 `<section>` elements, no match), so I seeded a throwaway page per `commands.json` → `classic-theme-testing.sek-data-manual-seed` (full `{ id, handle, templatePath, values }` envelopes, `update_post_meta` with `wp_slash(wp_json_encode(...))`, no `--format=json`): page 892 `psl-2-3-sage-seed` with a `header-5` and a `cta-1` section. It rendered both (`PSL23 header heading`, `PSL23 header description`, `PSL23 cta heading`, `PSL23 cta description`, plus `<section class="section_cta1">` and the `data-sek-sections` wrapper) through sage's `sekeditor_text()` and `sage_image()`. Deleted afterwards (`wp post delete 892 --force`).
- **Restored**: the premium theme was `starterkit` at the start, switched to `sage` for the seed, restored to `starterkit`. `git status -- site/web/app/themes` shows only the edited tracked files (no untracked files). `agent-browser close` run. Final `make isAccessible` on both sites: HTTP 200.
- **State left behind (dev databases, not the repo)**: none beyond the above; the seed page is deleted and both active themes are back to their starting values.

## State for psl-2-4

- **Free `section-editor-kit.php`, Pro `section-editor-kit-pro.php`**: constants, `sekeditor()`, `sekeditor_bootstrap()`, `sekeditor_extension_registry()`, the three `$GLOBALS['sekeditor_*']` slots and Pro's `sekeditorp_fs` block are now new-form. Still old (yours): hook names `sek/register_extensions`, `sek/editor_extensions`, `sek/theme_uri`, `sek/theme_directory`, `sekp_fs_loaded`, `admin_post_sek_*`, `_sek_data` meta, options, nonce names, REST namespace.
- **`includes/helpers.php`**: `sekeditor_text`, `sekeditor_render_sections`, `sekeditor_docs_url` (the function and the filter of the same name are one string, so the **filter hook name `sek_docs_url` was also renamed here** to `sekeditor_docs_url`; the mapping row `fn-sek-docs-url` says one string), `sekeditor_compose_shortcode_value`, `sekeditor_theme_uri` are new-form. `sek_text_value` (hook) is still old.
- **`scripts/plugin-check.sh`**: `MARK_RE` is final (`section-editor-kit|SEKEditor\\|sekeditor_`); the six smoke class names carry psl-2-2's namespace; the smoke PHP's remaining `sek_*` forms (options, meta) are yours.
- **Themes**: helpers and their callers are final; remaining `$sek_data`, `$_sek_data`, `sek_text_value` view-data and filter forms are yours.

## Coordination notes

- **[psl-2-3 to psl-5-1]** `docs-site` is a nested repository outside Phase 2. Its pages still carry the old names and pin text this slice just changed: `docs-site/src/content/docs/getting-started/demo-sections.mdx` (pins `StarterInstaller::PAGE_PHP_REPLACEMENT`'s old text, including `\$sek_out`), `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`). A docs page that shows a theme helper takes `starterkit_*` (row notes). `npm run check:docs-links` does not read them.
- **[psl-2-3 to psl-2-6]** `.context/praxis/config/commands.json` (excluded from the sweep) still holds the old function names in prose: lines ~146-147 and ~165 (`sek_bootstrap()`, `sek()`, `sek_extension_registry()` under `wp-eval-bootstrap-globals`), and `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`, `plugin-main-file-is-not-global-scope.md` and others name `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION`. Those are praxis files psl-2-6 owns.
- **[psl-2-3 to psl-2-7]** `operations/release-wporg-svn.md` Block J's decision table still reads as pre-rename reasoning ("keep the name", "a coordinated rename is possible but costly", the file:line figures). I renamed the function names and the "all prefixed" sentence only; the keep-or-rename framing and the line numbers are stale and belong to a docs pass.
- **[psl-2-3 to evaluator]** The substitution script used the checker's own matcher, so "psl-2-3 is at zero" is a property of the same logic. The independent check is the distinct-form diff above plus the gates that run the code (PHPUnit both suites, Playwright, browser renders, `plugin-check.sh` smoke).

## Deviations

None.

## Lessons applied

- **wp-cross-plugin-hook-contract**: the edit-order paragraph governed §2. I recorded `wp plugin list` (both active) before any edit, wrote the whole version-gate set (free `SEKEDITOR_VERSION`, Pro's three predicate copies, the `$required` read and `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`) in one process with no WordPress request between the first and last edit, counted the three predicates with `rg -n 'version_compare\(' ... | rg -v -F '//'` (exactly three), then re-read `wp plugin list` (both active) and made real requests on both sites (HTTP 200).
- **plugin-main-file-is-not-global-scope**: the three `$GLOBALS['sekeditor_section_renderer']`, `['sekeditor_section_render_service']` and `['sekeditor_extension_registry']` slot keys were renamed together with their readers (helpers, `AdminPages`, Pro's `BootstrapTest`) by the same row-driven pass, and the explicit `$GLOBALS[...]` form was kept; no bare `global $sekeditor_...` was introduced (Pro's `global $sekeditorp_fs` is the pre-existing Freemius form, only renamed). `rg -n "global \$sekeditor|\$GLOBALS\['sekeditor" site/web/app/plugins` shows the same shapes as before.
- **sequential-single-file-reshape**: `scripts/plugin-check.sh` and the two main plugin files are shared with psl-2-2 and psl-2-4; I read psl-2-2's "State for psl-2-3" before editing, and "State for psl-2-4" above records what changed in each shared file and what is still old.
- **handoff-runtime-read**: globbed `tasks/psl-2-1/handoffs/generator-result-*.md` (read `-2`) and `tasks/psl-2-2/handoffs/generator-result-1.md` (the highest), and took scope from the live mapping rows, not from the prompt's examples (the prompt's `sek_static_map`, `SEK_CORE_ARTIFACT_SRC` and similar examples: the latter has no psl-2-3 row, so it was left).
- **flip-avl-row-at-validating-phase-not-closure**: the `npm run check:docs-links` run is recorded verbatim under "A8 evidence (psl-2-3)" (command, output, exit 0, and the docs-site clean `git status`) so psl-2-7 can flip A8 from it; this task flips nothing.
