---
title: db-config-mode-current-state
spec: public-source-launch
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase, read-only)
---

> Current state of config loading, rendering, preview, filesystem writes and admin screens, mapped for the planned database config mode. Input for the wp.org-compliance spec (spec 2), not this spec.

I mapped how Section Editor Kit works today as background for the DB-mode spec. Nothing was edited. The most important findings:
- Only `.sek.yml` is read. `.sek.yaml` appears nowhere in the codebase.
- The config editor writes to the theme with no `wp_is_file_mod_allowed()` check. Only the setup form and the starter install have that gate.
- The live preview's fragment updates skip any section that has no `templatePath`. That conflicts with the planned fallback rendering.
- The premium plugin builds its own `ConfigLoader` from the theme folder in three places, so it would not see DB configs.

All paths below are relative to `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/` (P) unless they start with `/`.

---

## 1. Config loading

**Bootstrap (P/section-editor-kit.php)**
- Line 96: `new \SEK\ConfigLoader(apply_filters('sek/theme_directory', get_template_directory()))`.
- `sek_bootstrap()` runs when the plugin file is included (line 279). That is before any theme `functions.php` loads, so only mu-plugins or other plugins can filter `sek/theme_directory`. The e2e mu-plugin does exactly that: `/data/projects/wp-component-editor/tests/e2e/mu-plugin/sek-e2e-fixtures.php:136`.
- The same filter is applied again for `ConfigFileManager` (107) and `StarterInstaller` (110).
- `sek/theme_uri` is looked up lazily at getter time (`includes/helpers.php:128-131`, `ConfigLoader.php:112`), so a theme can still filter it.

**Discovery (P/includes/ConfigLoader.php)**
- Constructor (48-88) reads `$themeDir/.sek.yml` only (default argument at line 48).
- The config file name must be a bare filename (53-55). A missing or unparseable root file gives a silent empty loader.
- `sections:` and `postTypes:` are directory paths relative to the theme.
- `loadSections()` (431-470):
  - walks the folder recursively and reads every `.yaml`/`.yml`;
  - keys each config by its YAML `handle`;
  - a duplicate handle shows an admin notice and the last file wins (459-467);
  - a parse error shows an admin notice.
- `loadPostTypes()` (472-493):
  - flat glob of the folder;
  - keyed by **filename stem** (`page.yaml` → `page`).
- Two reserved post-type keys:
  - `main` is the catch-all fallback for every post type (`getConfigForPostType`, 152-165);
  - `global` is the premium global-sections content type (`getGlobalContentTypeConfig`, 184-212) and is excluded from `getPostTypeHandles()` (142-150).

**Caching**
- No persistent cache: every request re-parses all YAML, front end and admin.
- Per-request caches only: the `ConfigLoader` instance arrays (14-15), `MetaBox::$configCache` (`MetaBox.php:13,126-132`), `AdminPages::$fieldTypesCache` (32), and `SectionRenderer::$loadedRecords`.

**Resolution**
- `assemblePostType()` (214-239) swaps string handles for full section configs, recursively through `sections`, `children` and `tabs`:
  - `resolveField` 253-273, `resolveHandles` 275-289;
  - `resolveSectionFields` with a visited set (297-315), `resolveFieldWithVisited` 317-349.
- It keeps `preview`, `previewDebounce` and `migrations`.
- Relative `svgPath` values are resolved against the theme URL via `SvgPathResolver` (110-119).

**Validation**
- At load time, these throw `RuntimeException`:
  - `validateMigrationsConflicts` (510-534), called from inside the constructor;
  - `validateNoSectionsInsideChildren` (355-387);
  - `validateNoGlobalSectionTypes` (401-429).
- The constructor is not wrapped in a try/catch, so a bad migrations block would fatal the bootstrap.
- PHP never checks section or post-type configs against `schemas/section.schema.json` / `post-type.schema.json`.
  - Those schemas are only used by the build-time `npm run lint:config` (`/data/projects/wp-component-editor/package.json:33`) and the dev CLI (`cli/sek.js:5860, 5938, 5984`).
  - Only field-type YAMLs are validated at runtime, with Opis (`AdminPages.php:643-844`).
  - SectionConfig requires `label`, `handle`, `category`, `fields`; `templatePath` is optional.

**Other loaders that bypass the bootstrap instance**
- `ConfigFileManager.php:30-74` re-discovers `.sek.yml` itself (hardcoded name, line 33) to list files with their paths.
- `DemoImporter.php:158-160` builds a loader from the plugin's `starter/sek.yml`.
- Premium builds its own loader:
  - `section-editor-kit-pro/includes/Bootstrap.php:80` (uses the filter);
  - `section-editor-kit-pro/includes/AdminPages.php:353` (no filter);
  - `section-editor-kit-pro/includes/RestController.php:1568` (fallback, no filter).

**Filesystem assumptions**
- `SectionRenderer::resolveTemplateFile()` (`SectionRenderer.php:114-169`):
  - turns a dotted path into `{sek/theme_directory}/a/b.php` (line 138);
  - that is the *config* folder filter and the parent theme (`get_template_directory`), so a child theme's templates are not found;
  - five checks: realpath containment, regular file, `.php` only, plus the two below.
- `isAllowedPath()` (47-64): only the `blocks.` and `sections.` prefixes are allowed (line 11), and a traversal-token check runs.
- `svgPath` is relative to the theme URL.

**Where a DB source plugs in**
- `ConfigLoader`'s public surface is just five getters: `getSection`, `getPostTypeConfig`, `getPostTypeHandles`, `getConfigForPostType`, `getGlobalContentTypeConfig`.
- Data enters only through the constructor into the private `$sections` / `$postTypes` arrays.
- Natural seam: split out "config sources" (a file source from `.sek.yml`, a DB source). They feed raw arrays keyed by handle or post-type key into one loader, and resolution and validation stay unchanged.
- That needs a shared accessor so premium and `DemoImporter` stop calling `new ConfigLoader(...)`.
- `packages/sek-core` (`/data/projects/wp-component-editor/packages/sek-core/src`) only holds the extension-registry, field-type and table contracts. Nothing about config sources.

## 2. Rendering

**Call chain**
- `sek_render_sections()` (`helpers.php:170-183`) → `SectionRenderService::renderPage()` (`SectionRenderService.php:210-237`) → `descendPageFields()` (529-630) → `renderPageInstance()` (658-690) → `callView()` (322-329).
- `callView()` either includes a classic PHP file (`includeClassicTemplate`, 354-371: `$data` and `$sekAttr` in a static closure) or calls Sage's `view()` (328).
- The mode comes from the `sek/render_mode` filter. It defaults to `classic`; only the string `'sage'` selects Blade (`SectionRenderer.php:91-95`). The Sage theme sets it in `themes/sage/app/filters.php:21`.

**How a section finds its template**
- The config's `templatePath` for the matching handle wins; the instance's stored `templatePath` is only the fallback (581, 450).
- An instance whose handle is not in the config is skipped silently (577-579, 440-442).

**When a template is missing**
- Empty or disallowed path: a red dashed error div saying `Template "X" not found or disallowed` (679-681).
- Allowed path but no file: `includeClassicTemplate` throws (357-358) and the output is `Template render failed: …` (687-689).
- These divs show on the **live front end** too, not only in preview.
- In `render()` (the REST/Yoast walk) an empty `templatePath` returns `''` silently (258-260).

**Values**
- `SectionRenderer::getData()` (185-213) returns the preview override if one is set; otherwise it JSON-decodes `_sek_data`.
- `renderPage` returns `''` outside preview when there are no instances, and an empty `<div data-sek-sections>` in preview (232-236).

**Nesting**
- `renderPage` does **not** descend into a section instance (586-597). The parent's template renders its own children, for example `themes/starterkit-classic/blocks/team.php:26` (`$data['members']`) and `blocks/callout.php:17` (`$data['embeddedCta']`).
- `tabs` fields are recursed (599-627).
- `__global_wrapper__` instances fire `do_action_ref_array('sek/render_global_section', …)`; premium listens at `section-editor-kit-pro/includes/Bootstrap.php:116-127` (561-566, 660-677).
- `render()` (`descendFields`, 397-509) used by `POST /sek/v1/render-content` (`RestController.php:119-150, 295-317`) **does** descend and renders each nested instance with its own `templatePath`. Nested children normally have no `templatePath` (`src/types/index.ts:1173-1176`), so they produce `''`.

## 3. Preview (P/includes/PreviewController.php)

**Routing and auth**
- Rewrite rule `sek-preview/(\d+)/(full|fragments|popup)` (11-25), registered on `init` (`section-editor-kit.php:149`).
- Activation adds the rule and flushes (27-36).
- Handled on `template_redirect` (45-130), which runs before `template_include`, so template filters do not apply.
- Checks: logged in, `X-WP-Nonce` for `wp_rest`, `edit_post`.

**Full mode** (132-158)
1. `setupPostContext` (338-369).
2. `SectionRenderer::setOverride`.
3. `renderTemplate` (406-425):
   - Classic: `renderClassicTemplate` (502-522) runs `locate_template()` over: the assigned page-template slug, then `page.php`, `singular.php`, `index.php` (or `single.php`/`singular.php`/`index.php` for other post types), and buffers it with `load_template()`.
   - Sage: `locateSageView` plus `view()->share('_sek_data')`.
4. `injectDetectionWarnings` (669-694).
5. `injectPreviewScripts`, which splices tags in at `</body>` (303-331).

**Fragments mode** (559-630)
- Each entry needs `id` **and a client-supplied `templatePath`**; entries without one are skipped (571-573).
- The path goes through `isAllowedPath` (575), then `renderFragmentView` → `SectionRenderService::renderSection` (650-660).
- If the template doesn't print its own `data-section-id`, the output is wrapped and a warning is returned (594-607).
- The client sends `templatePath` from the stored section (`src/hooks/usePreview.ts:189-200`).

**Popup mode** (premium mass migration): 191-301.

**What the preview client needs**
- `src/components/PreviewPanel.tsx:21-30` builds `{site}/sek-preview/{id}/full`, which needs rewrite rules (pretty permalinks).
- `src/preview/preview.ts:50,194,263` needs a `[data-sek-sections]` element in the page whose direct children carry `data-section-id`.

**Why preview fails without theme setup today**
- No config: the editor itself is not rendered (`MetaBox.php:29-31, 63-68`).
- Config exists but the theme template never calls `sek_render_sections()`: there is no `[data-sek-sections]` container, so fragment updates have nowhere to go, and a console warning is logged per section. The post content is also stale, because editor support is removed.
- Block theme: `locate_template` finds no PHP template (twentytwentyfive ships only `templates/*.html`), `renderTemplate` returns `''` (516-517), and the iframe is blank.
- Missing section templates: error divs.
- Plain permalinks: `/sek-preview/` would not route. This is inferred from the code; I did not test it.
- The plugin has no `template_include`, `the_content` or `register_block_template` hook to supply its own template.

## 4. Every filesystem write

| file:line | Call | What it writes | Feature |
|---|---|---|---|
| `includes/ConfigFileManager.php:222`, `:226` | `wp_mkdir_p`, `file_put_contents` | Section or post-type YAML into the theme's config folders | Config editor save (`ConfigFormHandler.php:95,102`) |
| `ConfigFileManager.php:241` | `wp_delete_file` | Deletes a theme YAML | List "Delete" (`AdminPages::handleAction` 1596-1605) |
| `ConfigFileManager.php:283`, `:286` | `wp_mkdir_p`, `file_put_contents` | Duplicate YAML (`{name}-copy`) | List "Duplicate" (`AdminPages` 1607-1618) |
| `ConfigFileManager.php:307`, `:311` | `wp_mkdir_p`, `rename` | Moves a YAML when its path changes | `ConfigFormHandler.php:98-99` |
| `includes/AdminPages.php:1108-1118` | `@file_put_contents` | Theme `.sek.yml` | Manual setup form `handleCreateConfig` (1057-1147), hooked at `section-editor-kit.php:140` |
| `AdminPages.php:1137`, `:1141` | `wp_mkdir_p` | Sections and post-types folders in the theme | Same |
| `includes/StarterInstaller.php:879-888` | `WP_Filesystem()` init | — | Starter install |
| `StarterInstaller.php:511` | `put_contents` (`writeFile`) | Used at 206 (starter files), 221 (`page.php.sek-backup`), 232 (edited `page.php`), 376 (restore on uninstall), 849 (rollback) | Starter install, page.php edit |
| `StarterInstaller.php:828` | `mkdir` | Folders | Starter install |
| `StarterInstaller.php:359`, `380`, `864` | `delete` | Starter files | Uninstall, rollback |
| `StarterInstaller.php:406`, `871` | `rmdir` | Folders | Uninstall, rollback |
| `includes/DemoImporter.php:414-428` | `wp_tempnam` + `copy()` + `media_handle_sideload` | Images into **uploads** (not the theme) | Showcase and starter demo |
| `cli/sek.js:5852,5868,5877` | `mkdirSync`, `writeFileSync` | `add-section`: YAML + `.blade.php` into the theme | Dev CLI |
| `cli/sek.js:5945,5947` and `:5992` | `mkdirSync`, `writeFileSync` | `add-type` / `edit-type` YAML | Dev CLI |

- **Starter install details**
  - The file map is at `fileMap()` (523-537): `.sek.yml`, `sections/sek-hero.{yaml,php}`, `sections/sek-feature-highlights.{yaml,php}`, `post-types/page.yaml`, `sek-starter-template.php`.
  - The optional `page.php` edit replaces the bare `the_content();` with `PAGE_PHP_REPLACEMENT` (55, `editPagePhpSource` 653-718).
  - It is driven by `DemoContentHandler::handleInstallStarter` (126-189), `handleRemoveStarter` (204-264) and `rollBackStarterInstall` (290-310).
  - Its install record is the `sek_starter_install` option (263, 414, 420).
- **Dev tooling is not shipped.** `cli/`, `bin/` (`generate-pot.sh`, `install-wp-tests.sh`), `tests/` and `docs/` are excluded by `/data/projects/wp-component-editor/scripts/check-package.mjs:384-392`.
- **Premium** makes no filesystem writes; it only creates `dbDelta` tables (`UsageTable.php`, `GlobalSectionsTable.php`).
- **`wp_is_file_mod_allowed` checks exist only in two places:**
  - `StarterInstaller.php:564` (context `sek_starter_install`, plus a `get_filesystem_method === 'direct'` check at 559 and the block-theme probe at 550-556);
  - `AdminPages.php:1048-1051, 1077` (context `sek_create_config`).
  - **`ConfigFileManager`, `ConfigFormHandler` and `AdminPages::handleAction` have no such check.**

## 5. Admin screens

**Menus**
- `AdminPages::registerMenu` (57-136):
  - Sections list, `sek-config`: `renderSectionsPage` 217-291;
  - Post Types list, `sek-config-content-types`: `renderContentTypesPage` 293-350;
  - Help, `sek-help-resources`: 361-394;
  - hidden editor, `sek-config-edit` under `options.php`: `renderEditPage` 407-425 → `renderEditorPage` 427-624;
  - hidden `sek-starter-install`: 112-124 and 1253-1384.
- Settings (Google Maps only), `sek-config-settings`: `Settings.php:76-86`.

**Sections and Post Types lists**
- Plain PHP tables built from `ConfigFileManager::listSections()` / `listPostTypes()`.
- Sections show handle, label, category and file path. Post types show filename and path only, because the identity is the filename.
- Edit / Duplicate / Delete are GET links with a nonce, handled by `handleAction` (1565-1619), which writes to the filesystem.
- Section rows carry `data-sek-sections-list-row` (276-279) for the premium usage-button island (`src/admin/sections-list/main.tsx`, `vite.config.ts:114`).
- With no `.sek.yml`, both lists show `renderEmptyState()` (963-981): the starter card plus the create-config form.
- The Sections page also shows `renderStarterInstalledPanel` (1421-1439) and `renderDemoContentPanel` (showcase import, 1194-1237).

**Editor page**
- A PHP `<form>` posting to `admin-post.php` with `action=sek_save_config`. Inside it is a React island:
  - `.sek-editor` root;
  - `data-config`: hardcoded meta-forms (section 509-563, content type 472-505);
  - `data-field-types`: `{fieldTypes, sections: listSections()}` (567-568);
  - `data-cms` with `postId: 0` (593-612);
  - hidden `sek_config_data` (614).
- The section form has a free-text **Template Path** field (513) and a **File Path** `_filePath` field (534-539); the content-type form has File Path at 476-481.
- `src/components/FilePathSync.tsx` copies `_filePath` into `#sek_config_path`.
- Save path: `ConfigFormHandler::handleSubmission` (24-116) → `ConfigTransformer::editorToConfig` (139) → `ConfigFileManager` write/rename. YAML is dumped with `Yaml::dump(…, PHP_INT_MAX, 2, DUMP_COMPACT_NESTED_MAPPING|DUMP_EMPTY_ARRAY_AS_SEQUENCE)` (`ConfigFileManager.php:225`), which export can reuse.
- Field-type configs come from `configs/field-types/*.yaml`, plus premium's (`loadFieldTypes` 643-711).
- **No REST endpoints for config CRUD.** Everything is `admin-post` or GET actions. The REST routes (`RestController.php:59-174`) are clipboard, `render-content` and `shortcodes/registered` only.
- Enqueue gating by screen id: `section-editor-kit.php:195-256`; the list and starter screens get only the admin chrome (211-219).

**What changes if the source becomes the DB**
- Replace `ConfigFileManager` with a repository keyed by handle or ID.
- The editor loads by ID instead of `path`; drop `_filePath` and `FilePathSync`.
- Add a "source" column (DB vs theme, with theme rows read-only or "copy to DB").
- Add import (upload or paste YAML) and export (download).
- Change what the Template Path field means.
- Give the content-type form an explicit key or post-type field, since the identity is the filename today.
- Handle renames affect `_sek_data` instances (keyed by handle) and the premium usage index.

## 6. How configs attach to post types, and `_sek_data`

**Post-type attachment**
- The config is chosen only by WordPress post type: `getConfigForPostType($post->post_type)` with fallback to `main`. Page templates play no part, and the plugin registers none (no `theme_page_templates` filter).
- Edit-screen takeover:
  - `MetaBox::register` on `add_meta_boxes` removes `editor` support (`MetaBox.php:21-34`; `section-editor-kit.php:187-189`);
  - `MetaBox::render` on `edit_form_after_title` (57-119; 191-193) — this is not a real `add_meta_box`;
  - `use_block_editor_for_post` returns false for configured types (48-55; 176-185);
  - assets are enqueued only when `hasConfig` (228-231).
- A `main.yaml` takes over every post type that has an edit screen.

**`_sek_data` storage**
- `register_post_meta('', '_sek_data', string, single, show_in_rest false, auth edit_posts)` (`PostMeta.php:24-34`).
- Saved on `save_post` (36-117):
  - nonce `sek_data_nonce`; autosaves and revisions skipped;
  - users with `unfiltered_html` get the raw JSON stored verbatim (85-88);
  - everyone else goes through `SectionDataSanitizer::sanitize()` with the post type's config fields, or `conservativeSanitize()` if there is no config (98-116).
- `load()` returns `'{}'` by default (119-124).
- Shape: a values record keyed by top-level field handle. Section instances are `{id, handle, templatePath, values, order?, lostValues?}` (`src/lib/sectionsDataLayer.ts:232-237`).
  - `templatePath` **is stored** for root sections and refreshed by reconciliation (`src/types/index.ts:1404-1407`); see `demo-content/fixtures/starter-demo.json`.
- `_wp_page_template` is set only by `DemoImporter` (128) for the starter page.

## 7. First run, activation, uninstall

- **Activation:** only `register_activation_hook(…, PreviewController::onActivation)` (`section-editor-kit.php:73`; `PreviewController.php:27-36`). It adds the rewrite rule, flushes, and runs `ClipboardTable::install()` (`dbDelta` for `wp_sek_clipboard`, `ClipboardTable.php:30-50`).
- **Missing lifecycle pieces:**
  - no deactivation hook;
  - no `uninstall.php` or `register_uninstall_hook`;
  - no DB-version or upgrade routine (the table is created only on activation);
  - no activation redirect or welcome screen.
- **Onboarding** is just the Sections empty state (`AdminPages.php:963-981`) and the Help hub.
- **Data left behind (none of it is cleaned up):**
  - options: `sek_starter_install`, `sek_demo_content_version`, `sek_demo_content_page_id`, `sek_starter_demo_version`, `sek_starter_demo_page_id` (`DemoDescriptor.php:82-83, 109-110`), `sek_google_maps`;
  - transient: `sek_demo_notice_{uid}`;
  - meta: `_sek_data`, `_sek_demo_content` markers on posts, terms and users, `_wp_page_template`;
  - table: `wp_sek_clipboard`.
- **First-run flow (`.context/praxis/diagrams/architecture/first-run-install-flow.md`):**
  1. Empty state → hidden confirm screen built from `StarterInstaller::plan()`.
  2. Blockers (read-only, `DISALLOW_FILE_MODS`, block theme, existing files, already installed) fall back to the manual create-config form.
  3. Confirm → `WP_Filesystem` writes → optional `page.php` edit → manifest.
  4. `DemoImporter::import(DemoDescriptor::starter())`, using a loader on the bundled `starter/sek.yml` because the bootstrap loader cannot see files written in the same request; a failed import rolls back.
  5. Every outcome redirects, because the bootstrap `ConfigLoader` caches the old state.
  6. The front end renders through `sek-starter-template.php` → `sek_render_sections()`; preview honours the assigned page template; removal is hash-checked.

## 8. Block themes

- Not supported.
  - `readme.txt`: "Classic themes only" (lines 27-29) and the FAQ (82-84).
  - The only block-theme code is the starter blocker probe (`StarterInstaller.php:550-556`).
- No hook into page rendering:
  - **no `the_content` filter**, **no `template_include`**, no `theme_page_templates`, no `register_block_template`;
  - `template_redirect` is used only by the preview.
- `the_content` appears only in comments, `PAGE_PHP_REPLACEMENT`, and the starter template's fallback call.
- The starter template uses `get_header()`/`get_footer()`, which only work in classic themes.
- Because the plugin requires WordPress 6.7, `register_block_template()` is available.
- A `the_content` filter would reach both classic `page.php` and block `core/post-content`.

## 9. Bundled folders

- **`configs/field-types/*.yaml`** (37 files): the config editor's per-field-type forms. Not section configs; they stay as they are.
- **`starter/`** — this is the realistic set of "example configs":
  - `sek.yml` (`sections: sections`, `postTypes: post-types`);
  - `post-types/page.yaml`: `preview: true`, `previewDebounce: 500`, one `content` sections field allowing `[sek-hero, sek-feature-highlights]`;
  - `sections/sek-hero.yaml` (text, wysiwyg, image, link, block-padding, hidden) with a self-contained PHP template `sek-hero.php` (scoped CSS, `sek_text`, `sek()->imageTag`, `$sekAttr`);
  - `sections/sek-feature-highlights.yaml` (text, repeater{text, textarea}, hidden) with `sek-feature-highlights.php`;
  - both sections use `templatePath: sections.<handle>`;
  - `page-templates/sek-starter-template.php` (`Template Name: SEK Starter`).
- **`demo-content/`**:
  - `fixtures/starter-demo.json`: a `content` array with `sek-hero-1` and `sek-feature-highlights-1`, using the `@@att:hero` image token;
  - `fixtures/starterkit-showcase.json`: under `page_tabs.content_tab.content`, 12 top-level instances (`hero` … `callout`, all `blocks.*`), with nested `team-member` children and an embedded `cta`. It depends on the starterkit **theme's** 13 section configs, which the plugin does not ship, so it cannot become a bundled example;
  - `images/`: 12 JPGs plus `manifest.yaml`.
- `DemoShortcodes` registers `sek_newsletter_signup` for the showcase.
- **`schemas/`**: field-type, section and post-type JSON schemas, generated by `scripts/generate-schema.js`.

## 10. Architecture diagrams (`.context/praxis/diagrams/`)

- **`first-run-install-flow.md`:** the flow in §7. Everything in it except the importer is theme-writing. Its points about "two config sources, one importer" and "redirect after every outcome" carry over to a DB import.
- **`wordpress-integration-bridge.md`:** about Yoast. The only DB-relevant point is that `POST render-content` shares the render primitive with preview, so fallback HTML has to come out of `render()` as well.
- **`overall-architecture.md`:**
  - `MetaBox` and `AdminPages` mount the same React editor (`data-config`, hidden input, root); the config editor runs with `postId 0`;
  - reconciliation happens once, before mount;
  - its public-render branch documents the Blade partial recursion for `__global_wrapper__`. It still uses old `wce-*` names.
- **`recursive-nesting.md`:**
  - the editor recursion chain `TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer`;
  - path format `[index, handle, …]`;
  - two children modes; recursion stops naturally;
  - the public side recurses through the same partial for globals.
- **`preview/initial-load-sequence.md`:**
  - the full POST sends the whole editor state;
  - override is request-scoped (`isPreviewContext`);
  - templates self-mark with `$sekAttr` (no plugin wrapper);
  - `preview.ts` is spliced in, not enqueued;
  - a post ID is required.
- **`preview/live-update-cycle.md`:**
  - debounced updates; fragment mode by default, full reload for `triggersPreviewRefresh` fields;
  - set-based mutations on the direct children of `[data-sek-sections]`;
  - `sekInit`/`sekDestroy` lifecycle; detection-with-fallback warnings.

---

## What must be removed

**Starter / demo install**
- `includes/StarterInstaller.php`, all of it, including the `page.php` edit.
- Its wiring in `section-editor-kit.php`: 109-115, 143-144, and the screen gate at 214-216.
- In `AdminPages`:
  - the starter submenu (112-124);
  - `filterAdminTitle` (151-164);
  - the starter branches of `filterParentFile` / `filterSubmenuFile`;
  - every starter method from 1239-1543.
- `DemoContentHandler`: `handleInstallStarter`, `handleRemoveStarter`, `rollBackStarterInstall`, `renderStarterNotice`, and the `starter_*` notices.
- `starter/page-templates/sek-starter-template.php` and `starter/sek.yml`.
- `DemoDescriptor::starter()`'s `pageTemplate`, `configDir` and `configFile` need reworking.

**Manual setup form**
- `renderEmptyState`'s form, `renderCreateConfigForm`, `handleCreateConfig`, `validateDirectoryPath`, `isCreateConfigFileModAllowed`, `CREATE_CONFIG_FILE_MOD_CONTEXT`.
- The `admin_post_sek_create_config` hook (`section-editor-kit.php:140`).

**Config editor file writes**
- `ConfigFileManager::writeFile/deleteFile/duplicateFile/renameFile` (and probably the class).
- File handling in `ConfigFormHandler`.
- File-based `AdminPages::handleAction`.
- The `_filePath` field and `FilePathSync.tsx`.

**Strings, docs and tests**
- About 90 `Strings` keys: `starter*`, `configSetup*`, `sectionsDirectory*`, `postTypesDirectory*`, `directoryPath*`, `createConfig*`, `sekYml*`, `couldNotWriteSekYml`, `demoImportUnavailableWhileStarterInstalled`.
- `readme.txt` lines 11-29 and 37-100.
- Docs-site pages for demo sections and the install path.
- Tests: `StarterInstallerTest`, `StarterSourceRenderTest`, `StarterDemoImporterTest`, the starter parts of `DemoContentHandlerTest`, the write tests in `ConfigFileManagerTest`, `ConfigFormHandlerTest`, the create-config tests in `AdminPagesTest`, and the e2e `spot-check-*-yaml-save` specs.

**Existing installs**
- The starter section `.php` templates either get re-homed or are dropped in favour of fallback HTML (see the risks below).
- An upgrade path is needed for sites that already have the `sek_starter_install` option and theme files.

## What must change

- **`ConfigLoader`:** a source abstraction (DB plus the optional theme `.sek.yml`); a decision on `.sek.yaml`; merge and precedence rules; tolerant load with validation moved to import/save time; persistent caching.
- **Bootstrap:** build a shared loader through a public accessor; premium uses it in its three places.
- **`SectionRenderService`:**
  - fallback HTML per field type in `renderPage()`, `render()` and fragments;
  - template lookup by handle, relative to the active theme root;
  - fallback instead of the public error div.
- **`SectionRenderer::resolveTemplateFile` / `isAllowedPath`:** a new base folder (stylesheet vs template directory) and a new prefix policy.
- **`PreviewController`:**
  - fragments resolve the template server-side by handle and accept sections with no template;
  - the full page must contain `[data-sek-sections]` even when the theme doesn't call the template tag;
  - block-theme template resolution (`get_query_template` / template canvas instead of `locate_template`).
- **Page-template mechanism:** the plugin's own default page type and template (`theme_page_templates` + `template_include` for classic, `register_block_template` for block themes, or a `the_content` filter).
- **Admin:** `AdminPages` lists and editor, `ConfigFormHandler` (DB save), import and export, `ConfigTransformer` reused.
- **Settings:** a toggle for the default page type.
- **Lifecycle:** activation or first admin load seeds the examples once (flag option, multisite-aware); a new `uninstall.php`.
- **Demo:** `DemoImporter` / `DemoContentHandler` create a demo page with no theme writes.
- **Docs and tests:** `MetaBox` (no change apart from the config source), `readme.txt`, `DocsLinks`, the e2e mu-plugin.

## Main design risks and unknowns

1. **Recursive descent contract (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`).**
   - Today `renderPage` stops at each instance and the parent template renders its nested `sections`/`children`.
   - A fallback renderer has to recurse itself, driven by config discriminators (`sections`/`children`/`tabs`, and repeater rows as `DemoImporter::remapFields` does), not hardcoded paths.
   - Mixed cases need a rule: a theme template parent with a fallback child, and a fallback parent with a templated child. Nested children have no `templatePath` today.
   - `render()` (REST/Yoast), `SectionDataSanitizer`, `DemoImporter`, and premium `SectionDescent`/`SectionWalker`/`UsageIndexer` all walk the resolved tree. DB configs must resolve to identical trees.
2. **The fragments path depends on the client.** It skips sections with an empty `templatePath` (`PreviewController.php:571`) and trusts the stored or client value. Fallback sections would never update live.
3. **Preview "right after install".**
   - It needs a saved post, a container element, pretty-permalink routing (the plain-permalink failure is my inference), and a template that works on block themes.
   - Classic preview currently renders only through the theme's PHP templates, and the preview handler runs at `template_redirect`.
4. **Source conflicts.**
   - The same handle or post-type key in the DB and the theme; whether theme configs are editable.
   - Duplicate handles currently show a notice and the last one wins.
   - The `main` catch-all and `global` reserved keys need DB equivalents.
   - Post-type identity is the filename today, so the DB needs an explicit key. Turning off the default page type must not orphan existing `_sek_data`.
5. **Fatal on bad data.** Load-time `RuntimeException`s (migrations conflicts, sections inside children) would fatal the bootstrap if invalid YAML were imported. Validation belongs at import time; the section and post-type schemas exist, but PHP doesn't use them yet.
6. **Code-editor rule.** The free-text Template Path is the one place an admin can point at files. Keep realpath containment and `.php`-only, and decide between dotted (`blocks.x`) and theme-relative paths (the spec says relative to the theme root, matched by handle). Sage uses Blade view names.
7. **Bootstrap timing.** `ConfigLoader` is built at plugin include time. Options and custom tables are safe to read then; a CPT-based store queried before `init` is fragile. A theme can't filter `sek/theme_directory`, and the template folder is the parent theme today.
8. **Premium coupling.**
   - Three direct `new ConfigLoader(...)` calls.
   - `global.yaml` gating for global sections.
   - The usage table is keyed by handle; mass migration uses `getPostTypeHandles()`.
   - Global sections store `templatePath` in their rows, so fallback-rendered globals need the same by-handle lookup.
9. **Smaller items:**
   - the base URL for relative `svgPath` in DB configs;
   - YAML is re-parsed on every request today, so store parsed arrays and avoid autoloading large options;
   - stored `templatePath` in `_sek_data` goes stale;
   - uninstall policy for DB configs and the existing orphaned options;
   - the e2e suite depends heavily on file configs through the mu-plugin filter;
   - unknown whether 1.0.0 is already live with starter installs that need migrating.

