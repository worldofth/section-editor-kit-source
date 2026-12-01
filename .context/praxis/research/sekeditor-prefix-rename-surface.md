---
title: sekeditor-prefix-rename-surface
spec: public-source-launch
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase, read-only)
---

> Fresh enumeration of the sek/SEK/sekp/SEKPro PHP and PHP-registered identifier surface for the sekeditor rename, at commit bd272edb. Supersedes sek-rename-surface-inventory.md for this rename.

## Section Editor Kit prefix-rename surface: fresh enumeration (read-only)

I ran a new ripgrep sweep at commit bd272edb on 2026-11-24 and only checked the result against the old inventory afterwards.
- **Excluded:** `.context/`, `.frameworks/`, `node_modules`, `vendor/` (apart from the composer autoload/lock notes below), `dist/`, `build/`, `site/web/wp`, the third-party plugins (contact-form-7, plugin-check, wordpress-seo), twentytwentyfive, and `package-lock.json`.
- **Out of scope as you asked:** `.sek-*` CSS classes, `--sek-*` CSS variables, `.sek.yml`/`sek.yml`, the `sek` CLI, and the `section-editor-kit(-pro)` slugs and text domains.
- **The old inventory is stale.** `.context/praxis/research/sek-rename-surface-inventory.md` describes the earlier wce/wpce→sek rename. Its items still map to something today (REST namespace, tables, meta, `data-sek-*`, the preview route, `WP_TESTS_LOAD_SEK_PRO`) and none were missing from this sweep.

---

### 1. PHP global functions

**Plugin functions: 9 distinct, about 463 occurrences in 85 files.** About 91 of those are in shipped plugin code.

| Function | Defined at | Occurrences (where) |
|---|---|---|
| `sek()` | `section-editor-kit.php:46` | 38 calls (`sek()->getData` / `imageTag` / `imageUrl`) plus 14 `function_exists('sek')` guards. Starterkit-classic has 15 (inc/helpers, inc/sek-required, index.php, page.php), starterkit 4 (app/helpers, app/setup, content-page.blade), sage 4, starter/ 2, tests 5, docs-site 4, plugin-check.sh:326 |
| `sek_text()` | `includes/helpers.php:85` | 258 (starterkit views 85, classic blocks about 87, sage 20, starter/ 16, HelpersTest 23, docs-site 15, docker/README 3) |
| `sek_render_sections()` | `includes/helpers.php:170` | 46. Readme 4, docs-site 18, TemplateTagTest 8, `StarterInstaller.php:55` (a string written into theme page.php), starter page-template |
| `sek_docs_url()` (also a filter of the same name) | `includes/helpers.php:106` | 50. Free plus Pro `DocsHelpTabs.php:116` (`\sek_docs_url`) |
| `sek_compose_shortcode_value()` | `includes/helpers.php:34` | 10 |
| `sek_theme_uri()` | `includes/helpers.php:128` | 13 |
| `sek_extension_registry()` | `section-editor-kit.php:69` | 9 |
| `sek_bootstrap()` | `section-editor-kit.php:89` | 9 |
| `sekp_fs()` (Pro, Freemius; also `global $sekp_fs`) | `section-editor-kit-pro.php:46-80` | 25. Pro AdminPages:235-236, operations docs, `scripts/check-package-pro.test.ts:94`, the gitignored dev mu-plugin |

**Theme-owned helpers: 5 distinct, 61 occurrences in 24 files.** The plugin does not define these. They are duplicated in sage, starterkit and starterkit-classic.
- `sek_resolve_attachment_id`, `sek_image`, `sek_image_url` (sage/app/helpers.php:16-30, starterkit/app/helpers.php:16-34, classic/inc/helpers.php:30-48)
- `sek_static_map` (starterkit/app/helpers.php:101, classic/inc/helpers.php:115)
- `App\sek_download_url` (starterkit/app/setup.php:160, namespaced)

Two other matches are not functions: `$sek_e2e_e` is a test closure, and `sek_url` appears only in a comment.

**What should `sek()` become? I recommend `sekeditor()`.**
- WPCS `PrefixAllGlobalsSniff::is_prefixed()` (`stripos($name,$prefix)===0`; its docblock says "True when the name is one of the prefixes") accepts a name that equals the prefix.
- Plugin Check's Prefix_Scanner gets nothing from a name with no separator, so it does no harm.
- It keeps the `x()->method()` style and makes the guards `function_exists('sekeditor')`.
- The alternative is `sekeditor_renderer()`. It is more descriptive and mirrors `sekeditor_extension_registry()`, but it is longer at about 52 sites plus docs.
- `operations/release-wporg-svn.md:518-540` (Block J) still says to keep `sek()`, `sek_text()`, `sek_compose_shortcode_value()` and `sek_render_sections()` as public API. That conflicts with this decision and needs rewriting.

### 2. Namespaces, `use` statements and autoload

**Occurrences:** 410 of `SEK\` / `SEKPro\` in 107 files. 163 of them are `use` lines (49 distinct imports). 30 are string-literal forms in 14 files.

| Root | Declared in | Symbols |
|---|---|---|
| `SEK` (26 files) and `SEK\Migrations` (1) | free `includes/` | 27 |
| `SEK\Core\Contracts\|Support\|ValueObjects` | `packages/sek-core/src` | 5 |
| `SEK\Tests`, `SEK\Tests\Support`, `SEK\Tests\Migrations` | free tests | 71 symbols in 41 files |
| `SEKPro`, `SEKPro\Migrations` | Pro `includes/` | 15 |
| `SEKPro\Tests`, `SEKPro\Tests\Migrations` | Pro tests | 21 symbols in 20 files |

**Where the namespace appears outside class code:**
- **Composer PSR-4 maps:** free `composer.json:29,34` (`SEK\\`, `SEK\\Tests\\`); Pro `composer.json:14,19` (`SEKPro\\`, `SEKPro\\Tests\\`); `packages/sek-core/composer.json:11` (`SEK\\Core\\`); free `composer.lock:213` (the sek-core path-package autoload block).
- **String class references:**
  - `section-editor-kit-pro.php:97,100`, e.g. `['\SEKPro\UsageTable','install']`.
  - `PluginActivationTest.php:9-13` uses `class_exists('SEK\...')`.
  - `scripts/plugin-check.sh:321-338`.
  - `scripts/check-package(-pro).test.ts` has inline composer fixtures (check-package.test.ts:79-80 and :971, check-package-pro.test.ts:61-62, 163, 216, 851-852).
  - `export-docs-links.test.ts:145`.
- **Themes use fully qualified `\SEK\SectionRenderer`:** sage/starterkit `sek-section.blade.php`, classic `inc/render.php`, index.php, page.php, plus helper comments.
- **Pro depends on free classes:** `SEK\SectionDataSanitizer` (10), `SEK\Migrations\Path` (7), `SEK\DocsLinks` (6), `SEK\ConfigLoader` (5), `SEK\ClipboardRepository`, `SEK\Strings`, `SEK\DocsHelpTabs`, and the `SEK\Core\*` contracts.

**Vendor and classmap:**
- Dev vendor uses PSR-4 only. The free vendor has 3 SEK entries in `vendor/composer/autoload_psr4.php` and 6 in `autoload_static.php`; Pro has 2 and 4. `autoload_classmap.php` has 0 SEK entries.
- `vendor/section-editor-kit/sek-core` is a symlink to `packages/sek-core`.
- Release builds run `composer install --no-dev --optimize-autoloader --classmap-authoritative` from the committed lock, without `composer update` (package-free.mjs:43-59). `checkClassmap()` (package-free.mjs:664) then fails if any declared symbol is missing from the classmap. So the lock's sek-core `autoload` block (lock:208-215) **must** be regenerated, for example with `composer update section-editor-kit/sek-core`. The dist `reference` (`0bac7caa…`) will move as well.
- Dev containers need `composer dump-autoload` in both plugin directories.

### 3. Constants

**15 distinct, plus heredoc labels.**

| Constant | Defined at | Occurrences | Notes |
|---|---|---|---|
| `SEK_PLUGIN_DIR` | free main:23 | 19 | |
| `SEK_PLUGIN_URL` | free main:24 | 12 | Pro AssetLoader:131 reads it |
| `SEK_VERSION` | free main:25 | 29 | Read by Pro main:134,151 and Pro AssetLoader |
| `SEK_DOCS_BASE_URL` | free main:31 | 17 | Regex in `scripts/export-docs-links.mjs:358`; sed in release-wporg-svn.md:203 |
| `SEK_PRO_PLUGIN_DIR` | Pro main:91 | 6 | |
| `SEK_PRO_PLUGIN_URL` | Pro main:92 | 23 | Free reads it at MetaBox.php:109 and AdminPages.php:607 |
| `SEK_PRO_VERSION` | Pro main:93 | 26 | Regex in `scripts/pro-test-build.mjs:57`; sed in release-pro.md:61 |
| `SEK_PRO_REQUIRES_SEK_VERSION` | Pro main:94 | 16 | VersionGateTest; release-free.md:90 |
| `SEK_E2E_FIXTURES_DIR` | test-only: `tests/e2e/mu-plugin/sek-e2e-fixtures.php:14` | | |

There are no `SEKP_*` constants: Pro uses `SEK_PRO_*`.

**Shipped-code totals:** free constants 38 (28 free, 10 Pro); Pro constants 47 (45 Pro, 2 free).

**Not PHP constants (dev-only, optional):**
- Env vars: `SEK_E2E_FIXTURES`, `SEK_E2E_FIXTURES_PATH` (docker compose, fpm pool, `site/config/environments/development.php:21,30`, e2e global-setup and teardown), `SEK_BUILD_PROFILE` (package.json:9-10, vite.config.ts, vite-plugins), `SEK_PM_CAPTURE`, `WP_TESTS_LOAD_SEK_PRO` (Makefile:146, tests/bootstrap.php:51).
- JS constants: `SEK_CORE_ARTIFACT_SRC`, `SEK_CORE_SRC_DIR`, `SEK_CORE_PACKAGE`.
- Heredoc labels: `SEK_TIER_A_EOF`, `SEK_MU_PLUGIN_EOF`.
- A test class: `SEK_E2E_Post_Search_Handler`.

There are no class constants used globally; `StarterInstaller::OPTION` and `Settings::OPTION_NAME` are covered in section 5.

### 4. Hooks

**Fired or used by the plugins: 13 distinct, about 165 occurrences.**

| Hook | Fired at | Occurrences | Who listens |
|---|---|---|---|
| `sek/theme_directory` (filter) | free main:96,107,110; AdminPages:1108,1132; SectionRenderer:138; Pro Bootstrap:80; and others | 39 | |
| `sek/theme_uri` (filter) | helpers.php:130 | 13 | |
| `sek/render_mode` (filter) | SectionRenderer.php:93 | 37 | Themes: sage/app/filters.php, starterkit/app/filters.php; readme 2; docs 4 |
| `sek/register_extensions` (action) | free main:165 | 23 | Pro Bootstrap:33 |
| `sek/render_global_section` (action, ref array) | SectionRenderService:665 | 19 | Also fired by theme partials: sage and starterkit `sek-section.blade.php:15`, classic `inc/render.php:93`. Listener: Pro Bootstrap:116 |
| `sek_text_value` (filter) | helpers.php:89 | 14 | |
| `sek_docs_url` (filter) | helpers.php:109 | | |
| `sek_migrations_sweep_chunk_size` (filter, Pro) | Pro RestController.php:1694 | 14 (with the next row) | |
| `sek_migrations_sweep_chunk` (action, Pro) | Pro RestController.php:1778 | | |
| `sekp_fs_loaded` (action, Pro) | Pro main:85 | | Gitignored dev mu-plugin |
| `admin_post_sek_{save_config,create_config,import_demo,remove_demo,install_starter,remove_starter}` (6 actions) | registered free main:139-144 | 23 | |

- **Derived hooks:** 8 `load-{screen}` / screen-id hooks come from page slugs (section 6), for example `toplevel_page_sek-config` and `config-editor_page_sek-mass-migration`. They appear in tests about 30 times.
- **No sek hook name is built dynamically.** Every fire site uses a literal string.
- **Ownership mismatch:** the two Pro migration hooks use the free `sek_` prefix. Under your rule they become `sekeditorp_…`.

### 5. Options, transients, meta, tables

| Kind | Identifier | Where | Occurrences |
|---|---|---|---|
| Post meta | `_sek_data` (via `register_post_meta('', …)`) | PostMeta.php:26,86,116,121; SectionRenderer:200; DemoImporter:172,217; Pro RestController:1876,2686; Pro UsageIndexer:222 | 335 overall: plugin code 78, plugin tests 158, e2e 85, docs-site 10+, readme 1, Makefile:42 |
| Post, attachment and **user** meta | `_sek_demo_content` | `DemoImporter::MARKER_META_KEY` (:62), also `update_user_meta` :360 | 14 |
| Option | `sek_google_maps` (Settings API; group `sek_google_maps_group`, section `sek_google_maps_section`) | Settings.php:23-26 | |
| Option | `sek_starter_install` (manifest, autoload no) | StarterInstaller.php:43. The same string is the `wp_is_file_mod_allowed` context at :48 | |
| Options | `sek_demo_content_version`, `sek_demo_content_page_id`, `sek_starter_demo_version`, `sek_starter_demo_page_id` | DemoDescriptor.php:82-83, 109-110 | |
| Transient | `sek_demo_notice_{userId}` | DemoContentHandler.php:32,485 | |
| Blade-shared variable | `$_sek_data` | `view()->share('_sek_data', …)` at PreviewController.php:422 | Read by sage `content-page`/`content-single` blades and starterkit `content-page` blade (5) |
| `$GLOBALS` slots | `sek_section_renderer`, `sek_section_render_service`, `sek_extension_registry`, and global `$sekp_fs` | free main:47,70,105,123,173; helpers:172; Pro main:48 | |
| DB table (free) | `{prefix}sek_clipboard` | ClipboardTable.php:34, ClipboardRepository.php:66,126,226 | 16 |
| DB table (Pro) | `{prefix}sek_global_sections` | GlobalSectionsTableContract:25, Repository ×5, RestController:1268, GlobalSectionsTable:42 | 29 |
| DB table (Pro) | `{prefix}sek_section_usage` | UsageTableContract:25, UsageTable:39, UsageIndexer:213, Repository:383,448, RestController:1266 | 58 |

- The sek-core `Table` docblock (Contracts/Table.php:27) also names the Pro tables.
- Under your rule the Pro tables use the free prefix and would become `sekeditorp_global_sections` / `sekeditorp_section_usage`.
- There are no site options and no Pro options; Freemius manages its own `fs_*` options.

### 6. REST, AJAX, nonces, capabilities, cron, page slugs, query vars, shortcodes, block names, post types

**REST:** one namespace, `sek/v1`, **shared by both plugins** (free RestController.php:29, Pro RestController.php:46). It has 489 occurrences in 55 files: plugin code 74, plugin tests 247, JS src 50, JS tests 42, e2e 63, docs-site 5.
- Free routes: `/clipboard`, `/render-content/{id}`, `/shortcodes/registered`.
- Pro routes: `/usage/*`, `/sections/{h}/usage`, `/migrations/*`, `/global-sections*`.
- You need to decide whether Pro shares `sekeditor/v1` or gets its own namespace.

**Rewrite route and query vars (free):**
- Route `sek-preview/(\d+)/(full|fragments|popup)` (PreviewController.php:11-12). The JS hard-codes `/sek-preview/` at PreviewPanel.tsx:29 and MassMigrationPreviewDialog.tsx:152.
- Query vars `sek_preview_post_id` and `sek_preview_mode` (:39-40, 75 occurrences, 69 of them in tests).

**AJAX:** none. There are no `wp_ajax_*` hooks; the only AJAX call is core `rest-nonce` from apiFetchClient.ts:84. admin-post actions are listed in section 4.

**Nonce actions and fields (free):**
- `sek_save_data` / `sek_data_nonce` (MetaBox:61, PostMeta:39-42)
- `sek_config_action` (AdminPages:257,329,1576)
- `sek_config_nonce` / `sek_config_nonce_field` (AdminPages:457, ConfigFormHandler:28-31)
- `sek_create_config_nonce` / `_field` (AdminPages:1014,1061-1064)
- `sek_import_demo` and `sek_remove_demo` (each with a `_nonce` field)
- `sek_install_starter` and `sek_remove_starter` (each with a `_nonce` field)
- Total 226 occurrences; 177 are in tests.
- Pro uses only `wp_rest`. `sek_global_sections_action` appears only as a "legacy must not appear" assertion in Pro AdminPagesTest:804.

**Form field names (`$_POST` keys and hidden-input values):** `sek_data`, `sek_config_data`, `sek_config_type`, `sek_config_path` (also an HTML id read by FilePathSync.tsx:15), `sek_config_original_path`, `sek_sections_dir`, `sek_post_types_dir`, `sek_starter_edit_page_php`, and the `action` values `sek_save_config` etc. (AdminPages:459, 1015, 1218, 1230, 1317, 1378). Pro adds `sek_gs_action`, `sek_gs_id`, `sek_gs_list_url` (also read by `admin/global-sections-edit.js:41-43`) and `sek_global_section_data`. Total 217 occurrences.

**File-mod contexts:** `sek_create_config` (AdminPages:25) and `sek_starter_install`.

**Capabilities, cron, blocks:** no custom capabilities (manage_options, edit_posts etc. only), no cron (`sek_migrations_sweep_chunk` is a plain `do_action`), no block names.

**Admin page slugs: 11 distinct, about 348 occurrences.**
- Free: `sek-config` (also the parent of every Pro submenu, and appears as `page=sek-config` in the Freemius menu config at Pro main:66-68), `sek-config-content-types`, `sek-config-edit`, `sek-config-settings`, `sek-help-resources`, `sek-starter-install`. See AdminPages.php:59-120 and Settings.php:25,78.
- Pro: `sek-pro-section-usage`, `sek-mass-migration`, `sek-pro-licence`, `sek-global-sections`, `sek-global-sections-edit` (Pro AdminPages.php:49-110). Pro is inconsistent: some slugs are `sek-pro-*`, others plain `sek-*`.
- They are also hard-coded in e2e `page=sek-config-edit` URLs and in `docs-site/src/assets/screenshots/manifest.yaml:410-660`.

**Help-tab ids:** `sek-docs-{config-edit,editor-tips,google-maps-settings,post-types-list,sections-list}` and `sek-pro-docs-*` (4).

**Shortcode:** `sek_newsletter_signup` (DemoShortcodes.php:40, plus the demo fixture `starterkit-showcase.json:185`).

**Post types and taxonomies:** none in the plugins. The e2e mu-plugin registers `sek_e2e_test`, `sek_e2e_test_tabs`, `sek_descent_test` and the shortcode `sek_e2e_fixture_shortcode` (test-only; 140+ occurrences).

### 7. Script and style handles; localized objects

**Free handles:** `sek-editor-script`, `sek-editor-style`, `sek-editor-style-{n}`, `sek-fonts`, `sek-admin-chrome`, `sek-yoast-integration`, `sek-yoast-integration-style(-n)` (AssetLoader.php:44,54,89,116,164,177; ESM filter at free main:264).

**Pro handles:**
- `sekpro-editor-script`, `sekpro-editor-style(-n)`, `sekpro-admin-chrome`, `sekpro-global-sections-list(-style-n)`, `sekpro-section-usage-list(-style-n)`, `sekpro-sections-list-usage-button(-style-n)`, `sekpro-mass-migration-admin(-style-n)`, `sekpro-usage-rebuild`, `sekpro-global-sections-edit`.
- See Pro AssetLoader:86,95,155 and AdminPages:482-918; ESM filters at Pro main:194-224.
- Pro also **dequeues the free handles** `sek-editor-script` / `sek-editor-style(-n)` (Pro AssetLoader:46-62) and enqueues the shared `sek-fonts` (:130).
- About 222 occurrences in total, 72 in shipped code. WordPress-derived ids `sek-editor-script-js` / `sekpro-*-js` appear in tests.

**Localized objects:** only Pro calls `wp_localize_script`. It uses a **fourth, legacy 3-letter prefix, `wcp`**:

| Object | Localized at | Read by |
|---|---|---|
| `wcpGlobalSectionsList` | Pro AdminPages:620 | Nothing (dead) |
| `wcpSectionUsageList` | :716 | Nothing (dead) |
| `wcpSectionsListUsageButton` | :814 | Nothing (dead) |
| `wcpMassMigration` | :919 | `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:147`; 37 occurrences including 30 in e2e specs and `scripts/check-package.mjs:156` (Tier A) |

The free plugin hands data over through inline `<script type="application/json" data-config|data-cms|data-field-types|data-sek-preview>` tags, not window globals.

### 8. JS/TS side

**Window globals the bundles define:**
- `window.sekCurrentValues` (App.tsx:26-32,82; read at yoast/index.ts:96; 14 occurrences)
- `window.__sekPreviewCleanup` (preview.ts:159-173,427; set on the **front-end** preview page)
- `window.__googleMapsCallback__`, `window.gm_authFailure`, `window.google`. These come from the third-party **@vis.gl/react-google-maps 1.7.1** (`src/libraries/google-maps-api-loader.ts:146,160`), bundled into `dist/assets/GoogleMapsProvider-*.js:169-178`.
- `window.onbeforeunload` is core.

**Window globals the bundle reads but the theme defines:** `window.sekInit` and `window.sekDestroy` (preview.ts:62-69,158-163). Sage defines them at `resources/js/app.js:135,139`; docs-site render-pipeline.mdx:153 and plugin `docs/live-preview-theme-guide.md` document them (43 and 29 occurrences).

**Test-only globals:** `__sekCapturedPostMessages__`, `__sekPatchedPostMessage__` (e2e).

**Other JS reads:**
- REST `sek/v1` strings (50 in src) and `/sek-preview/` (6 in src).
- `sek_config_path` input id; `sek_gs_*` field names in Pro `admin/global-sections-edit.js`.
- No JS reads `_sek_data` (comments only), the nonce names, or the handles.

### 9. Consumers outside the plugins

| Area | Occurrences / files | What is there |
|---|---|---|
| theme: starterkit-classic | 138 / 21 | `sek_text` ×87, `sek()` + guards ×15, the theme's own `sek_image*` / `sek_resolve_*` / `sek_static_map`, `sek/render_global_section`, `\SEK\SectionRenderer`, `_sek_data`. `$sekAttr` ×31 is separate |
| theme: starterkit | 123 / 23 | `sek_text` ×85, helpers, `sek/render_mode` (app/filters.php), `sek_download_url`, `function_exists('sek')` notice (app/setup.php:171), `$_sek_data`. Composer name `sek/starterkit` |
| theme: sage | 56 / 11 | `sek_text` ×20, helpers, `window.sekInit` / `sekDestroy` definitions, `sek/render_mode`, `$_sek_data` |
| free `starter/` (ships; copied into user themes) | 78 / 3 | `sek_text`, `sek()->imageTag` (sek-hero.php:84), `sek_render_sections` (page-templates/sek-starter-template.php:19), file-scope `$sek_starter_*` vars (50 occurrences; the PrefixAllGlobals sniff will check these). Handles `sek-hero` / `sek-feature-highlights` are section names |
| free `demo-content/` | 3 / 2 | `sek_newsletter_signup` tag; `sek-hero` handles |
| free `docs/` (stripped from the ZIP) | 28 / 1 | |
| `cli/` (sources and the bundled `cli/sek.js`) | 0 | Only `.sek.yml` and the `sek` command, both out of scope |
| free plugin PHPUnit | 847 / 41 | |
| Pro PHPUnit | 576 / 20 | |
| `tests/` (e2e) | 477 / 25 | Must change: `_sek_data` 85, `sek/v1` 63, `wcpMassMigration` 30, `sek_data` 29, `sek_section_usage` 14, `sek/theme_directory` 7, handles 5, `SEKPro\` 4. The rest is test-only: `sek_e2e_*` CPTs, env vars, the mu-plugin `tests/e2e/mu-plugin/sek-e2e-fixtures.php` |
| docs-site | 84 / 17 | Main pages: render-pipeline.mdx 19, render-sections-template-tag.mdx 11, your-first-section 9, handles-and-blade 8, demo-sections.mdx:81 (quotes the page.php replacement), install.mdx, mass-migration.mdx, astro.config.mjs:86 (sidebar label). `$sekAttr` adds about 24 |
| docs-site `docs-links.json` | 0 | Only paths and keys (`DocsLinks:sekYml`). Expected to be byte-stable |
| marketing-site | 0 identifiers | Only `--sek-*` CSS variables and "SEK" prose; `kit/README.md` has prose only. **But** the committed `public/downloads/starterkit-kit.zip` is built from the two starterkit themes by `scripts/build-kit-zip.mjs` and must be rebuilt |
| readme.txt (free) | 7 | Lines 20, 21, 76, 78, 84, 92, 94 (`_sek_data`, `sek_render_sections()`, `sek/render_mode`). Pro readme: 0 |
| `.pot` files | 0 identifiers in msgids | `#:` references carry line numbers |
| wporg-assets | 0 identifiers | SVG comments mention token names only |
| phpcs configuration | none | There is no `phpcs.xml(.dist)` and no repo-level `plugin-review.xml`. Prefixing comes from Plugin Check's bundled checks |

### 10. Tooling that hard-codes the prefix

- `scripts/plugin-check.sh`:
  - `MARK_RE='section-editor-kit|SEK\\|sek_'` at :62, used at :439 to attribute debug-log lines. It will miss both `SEKEditor\` and `sekeditor_`.
  - Smoke checks at :287-393 hard-code `\SEK\StarterInstaller`, `\SEK\Core\…`, `function_exists('sek')` / `function_exists('sek_render_sections')`, `apply_filters('sek/theme_directory')`, `SEK_PLUGIN_DIR`, `\SEK\DemoDescriptor` and `_sek_demo_content`.
- `scripts/export-docs-links.mjs:358`: regex `define\(\s*'SEK_DOCS_BASE_URL'` throws if the constant is renamed.
- `scripts/pro-test-build.mjs:57`: regex on `define('SEK_PRO_VERSION'`.
- `scripts/check-package.mjs:156`: `TIER_A_IDENTIFIERS` includes `wcpMassMigration`, plus `sekGlobalSectionsRow` / `sekSectionsListRow` (:157-158, dataset keys of the `data-sek-*` attributes). The Tier B allowlist lines carry no prefix.
- Inline composer fixtures in `scripts/check-package(-pro).test.ts` (listed in section 2).
- Release runbooks extract with sed: `operations/release-free.md:68-90`, `release-pro.md:34,61,267-338`, `release-wporg-svn.md:203,518-540`. `dev-environment.md:14-56` and `accounts.md:509` reference `sekp_fs`.
- Makefile:42 (help text `_sek_data`), :146 (`WP_TESTS_LOAD_SEK_PRO`). `CONTAINER_PREFIX := sek_$(SITE)` and the docker container and project names (`sek_free_*`, `sek-premium`) are dev-only and can stay.
- Gitignored dev mu-plugin `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/*.php:13-23` uses `sekp_fs` and `sekp_fs_loaded`.

### 11. Edge cases

- **String-built names:**
  - Table names are built as `$wpdb->prefix . 'sek_…'` (4 in free code, 14 in Pro code, plus tests).
  - Handles are built as `'sek-editor-style-' . $index`, and the Pro `-style-` variants the same way.
  - The transient is `NOTICE_TRANSIENT_PREFIX . userId`.
  - Admin URLs are built as `admin_url('admin.php?page=sek-config&…')`.
  - `StarterInstaller::PAGE_PHP_REPLACEMENT` (:55) is PHP source written into a theme's page.php (`sek_render_sections`, `$sek_out`). StarterInstallerTest:503 and docs demo-sections.mdx:81 pin it.
- **Regexes:** tests match `data-sek-preview` and `name="sek_config_data"` / `sek_starter_edit_page_php` (AdminPagesTest:1234,3290; ConfigFormHandlerTest:607; PreviewControllerTest:1032).
- **Fixtures and serialized data:** no PHP-serialized `sek` strings anywhere. JSON fixtures carry only the shortcode tag and the `sek-hero` handles.
- **i18n:** no msgid contains a prefixed identifier; only brand text ("SEK", `.sek.yml`, `page.php.sek-backup`).
- **Things that look like prefixes but are internal:** the JSON sentinels `$sekWrapper` (ConfigTransformer:57) and `__sek_global_sections` (Pro RestController:2830), and the schema `$id` `https://schemas.sek/…`.

### Things you need to decide (not covered by the rule)

**Pro mapping is not uniform today.** Each item needs an explicit target:
- `SEK_PRO_*` → `SEKEDITORP_*` or `SEKEDITORPRO_*`
- `sekpro-*` handles
- `sek-pro-*` and plain `sek-*` page slugs
- `sek-pro-docs-*` help-tab ids
- `wcp*` window globals (three of the four are unused and could be dropped instead)
- the Pro tables and migration hooks that use the free prefix
- whether REST is shared or split

**Adjacent surfaces** I would treat like CSS classes unless you say otherwise:
- 6 distinct `data-sek-*` attributes
- DOM CustomEvents and postMessage types `sek:init|destroy|update|status|scroll`
- localStorage key `sek-selector-view`
- HTML element ids
- the `$sekAttr` template variable (179 occurrences; theme render contract)
- custom headers `SEK requires at least:` / `SEK tested up to:`
- file names (`sek-section.blade.php`, `inc/sek-required.php`, `sek-starter-template.php`)
- the `packages/sek-core` directory and package name
- `window.sekInit` / `sekDestroy`. These are a theme-facing global contract, so a rename would be `sekeditorInit` / `sekeditorDestroy`.

**Theme-owned `sek_*` helpers:** the themes are not reviewed by wp.org. Rename them to `sekeditor_*` or a theme prefix (`starterkit_*`) so the old prefix doesn't linger.

### Blast radius by area (in-scope identifiers only)

| Area | Occurrences | Files |
|---|---|---|
| Free plugin code | 341 | 29 |
| Free starter / demo-content / readme | 78 / 3 / 7 | |
| Free plugin docs | 28 | |
| Free plugin tests | 847 | 41 |
| Pro plugin code | 321 | 19 |
| Pro plugin tests | 576 | 20 |
| packages/sek-core | 8 | 6 |
| JS src | 80 | 21 |
| JS tests | 72 | 16 |
| e2e `tests/` | 477 | 25 |
| Themes: classic / starterkit / sage | 138 / 123 / 56 | 21 / 23 / 11 |
| docs-site | 84 | 17 |
| marketing-site | 0 | (plus the ZIP rebuild) |
| scripts | 68 | 11 |
| operations | 91 | 6 |
| docker | 39 (mostly env vars and containers) | |
| Misc (README.md, features-summary.md, plans, vite config, Makefile, package.json, site/config) | about 35 | |

These counts leave out page slugs (348), `$sekAttr` (179) and `data-sek-*`.

### Risks

1. **Plugin Check's prefix check is effectively off today and will switch on.** Prefix_Scanner (`plugin-check/includes/Scanner/Prefix_Scanner.php:548-556`) drops candidate prefixes shorter than 4 characters, so `sek` is discarded and PrefixAllGlobals runs with no prefixes. The last report (`build/pcp-report.json`) shows pass A as "empty".
   - After the rename, a namespace candidate always counts (`reset($incidences)==='namespace'`, :530), so `sekeditor` will be detected and enforced. The match is case-insensitive, so `SEKEDITOR_`, `SEKEditor\` and `sekeditorp_` also pass.
   - Any leftover unprefixed global (starter `$sek_starter_*`, `$GLOBALS` slots, fired hooks, constants, functions) becomes a gating ERROR in `plugin-check.sh`. That makes it a good final check for leftovers, once `MARK_RE` and the smoke checks are updated.
   - Pro has a file-scope unprefixed `$applyEsmTag` at Pro main:183. The sniff would flag it if Pro were ever scanned.
2. **Composer:** the lock's sek-core autoload block, the path reference, and the dev `autoload_psr4` / `autoload_static` files must all be regenerated. The release packager never runs `composer update`; the classmap smoke check catches a stale map.
3. **Files guarded by freshness checks:**
   - `make check-pot` diffs against a fresh regeneration. Line-number references and the 1.0.1 version bump mean both `.pot` files must be regenerated.
   - `docs-links.json` should not change, but its generator regex must change.
   - Schema, tokens and design-contract freshness are unaffected (no prefixes).
   - The dist freshness rule in check-package rebuilds dist, so the JS changes are fine.
   - The Tier A denylist must follow the `wcpMassMigration` rename, or the premium-leak check quietly gets weaker.
4. **Free and Pro must move together.** The Pro guard reads `SEK_VERSION`; Pro uses free classes, handles, `sek_docs_url`, hooks and `SEK\Core` contracts; free reads `SEK_PRO_PLUGIN_URL`. Bump `SEK_PRO_REQUIRES_SEK_VERSION` and the custom headers to 1.0.1. Both plugins still say 1.0.0 (headers and `SEK_VERSION`).
5. **Themes fail quietly, not fatally.** Un-updated themes hit their `function_exists('sek')` fallback or notice paths. Commit the theme edits before rebuilding the marketing ZIP: the builder refuses when the theme trees are dirty.
6. **Dev and e2e environments:** tables are created and the rewrite rule flushed only on activation, so reactivate both plugins. Existing `_sek_data` content becomes invisible (fine with zero users). The e2e seeding uses the meta key and table names directly.
7. **Third-party globals:** `__googleMapsCallback__` / `gm_authFailure` come from a library (gm_authFailure is a name Google requires). Renaming would need patch-package or a custom loader. Plugin Check does not scan JS globals.
8. **Freemius:** `sekp_fs` was generated by the Freemius dashboard. Renaming it is safe, but the docs and the gitignored mu-plugin reference it. `WP_FS__section-editor-kit-pro_SECRET_KEY` is slug-based and does not change.

