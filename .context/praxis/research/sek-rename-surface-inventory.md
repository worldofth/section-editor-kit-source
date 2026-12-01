# Research: SEK rename surface inventory

Produced during `sek-brand-application` spec creation (2026-07-09) by a codebase exploration agent. Counts are a snapshot at spec-authoring time; re-verify with live greps at task time (lesson: file-count references go stale).

## Headline

Snapshot totals: ~18,630 case-insensitive `wce` occurrences across 668 tracked files (lockfiles contribute ~7). Two brand prefixes coexist and must BOTH be consolidated into `sek`: `wce`/`WCE` (constants, DB tables, meta keys, REST, CLI, env vars, containers, CSS) and `wpce`/`WPCE` (all cross-plugin hook names, the shared Composer contracts package `wpce-core` with namespace `WPCE\Core\`, and non-standard plugin-header fields). A third fossil stratum is the `cf-` mount class (`cf-section-editor`).

Excluded from the rename (history preserved): `.context/`, `.frameworks/`, `.claude/`, `node_modules`, `dist`, `vendor`, `.git`, `site/web/wp/` (WP core), `site/web/app/cache/`, third-party plugins (`wordpress-seo`, `contact-form-7` — their `cf-` classes are NOT ours).

## Per-stratum inventory

### PHP namespaces / classes / constants
Namespace roots `\WCE\` + `\WCEPro\` (plugins) and `WPCE\Core\` / `WPCE\Pro\` (shared `packages/wpce-core` contracts package). Constants: `WCE_PLUGIN_DIR/URL`, `WCE_VERSION`, `WCE_PRO_PLUGIN_DIR/URL`, `WCE_PRO_VERSION`, `WCE_PRO_REQUIRES_WCE_VERSION`, `WPCE_VERSION`. Global fn `wce()` (`wp-component-editor.php:37`); theme helper fns `wce_image`, `wce_image_url`, `wce_resolve_attachment_id` (`themes/sage/app/helpers.php`). Composer PSR-4 maps in both plugins' `composer.json` plus `packages/wpce-core/composer.json`.

### Hooks (actions/filters)
- `wpce/theme_directory` (filter) — `wp-component-editor.php:24`
- `wpce/register_extensions` (action, registry handshake) — free fires priority 5, pro hooks at 10
- `wpce/render_global_section` (action) — `themes/sage/resources/views/partials/wce-section.blade.php:6`
- `wpce_text_value` (filter) — free SectionRenderer/helpers
- `admin_post_wce_create_config`, `admin_post_wce_save_config` — free `AdminPages.php`

### Post meta keys
`_wce_data` (primary saved values; also in Makefile help string, HiddenInput.tsx, e2e specs), `_wce_preview_sections` (PreviewController).

### REST
Single shared namespace `wce/v1` registered by BOTH plugins' RestControllers. Routes: `/render-content/{id}`, `/clipboard`, `/global-sections`, `/migrations/preview|apply|apply-all`, `/usage/sections-ranked|content-types-ranked|rebuild`, `/shortcodes/registered`, `/sections/`.

### DB tables
`wp_wce_clipboard`, `wp_wce_global_sections`, `wp_wce_section_usage` (declared `$prefix . 'wce_...'` in ClipboardTable.php, GlobalSectionsTable.php, UsageTable.php).

### Nonces
`wce_config_action`, `wce_config_nonce`, `wce_create_config_nonce`, `wce_save_data`, `wce_data_nonce`, `wce_global_sections_action`.

### Text domains / plugin slugs
`wp-component-editor`, `wp-component-editor-pro` — headers + `__()` second args (inconsistently applied on the free side).

### `.wce.yml`
File at `themes/sage/.wce.yml` and `tests/e2e/fixtures/.wce.yml`; loaders `ConfigLoader.php:16`, `ConfigFileManager.php:29`, `cli/lib/config.js:5` (`CONFIG_FILENAME`).

### CSS / DOM / JS globals
- Mount class `cf-section-editor` (+ `__root`, `--preview-active`) — echoed by `MetaBox.php:41,78`, mounted by `main.tsx:20`, styles scoped in `index.css:5,56,64,93`; internal `cf-input`.
- `wce-preview-error` (theme partial), `wce-mass-migration__*` BEM block (`src/admin/mass-migration/mass-migration.css`).
- Data attrs: `data-wce-preview`, `data-wce-sections`, `data-wce-global-sections-row`, `data-wce-sections-list-row`.
- JS globals localized from PHP: `wceData`/`wceDataJson`, `wceCurrentValues`, `wceWrapper`, `wceSections`, `wceYmlPath` (HiddenInput.tsx, ConfigFileManager.php, ConfigLoader.php, main.tsx).
- Admin menu slugs: `wce-config`, `wce-config-content-types`, `wce-config-edit`, `wce-pro-section-usage`, `wce-mass-migration`, `wce-global-sections`, `wce-global-sections-edit`. Pro submenus hang off the free `wce-config` slug string.
- Asset handles: `wce-editor-script/style`, `wcepro-*`, `wce-yoast-integration`.

### Build / CLI / npm
`vite.config.ts` (WCE_BUILD_PROFILE gate, entries), `cli/vite.config.js:23` (`fileName: () => 'wce.js'`), `vite-plugins/feature-flags.ts` (+tests, .d.ts), `build-profiles/*.yaml`, root `package.json` (name `wp-component-editor`, scripts set `WCE_BUILD_PROFILE`, lint scripts hardcode plugin paths), `cli/package.json` (name `wce-cli`, binary usage `wce`), bundled copy `plugin/cli/wce.js`.

### Env vars
`WCE_BUILD_PROFILE` (host→Vite), `WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`, `WCE_E2E_FIXTURES_DIR`, `WCE_E2E` (Playwright→docker→mu-plugin; three-layer propagation), `WP_TESTS_LOAD_WPCE_PRO` (Makefile/PHPUnit).

### Docker / Makefile / scripts
Containers `wce_free_nginx|php_fpm|php_cli|mysql`, `wce_premium_*` (docker/*/docker-compose.yml); `Makefile:3` `CONTAINER_PREFIX := wce_$(SITE)` + hardcoded plugin paths; `scripts/worktrees/*.sh`, `scripts/generate-schema.js`, `scripts/post-process-schema.js`, `scripts/lint-config*.js`; `docker/README.md`.

### Schemas
`schemas/component.schema.json`, `post-type.schema.json`, `field-type.schema.json`. `$id` fields are relative, set in `scripts/post-process-schema.js:14-25`. NOTE: `component.schema.json` is generated from the TypeScript type `SectionConfig` (`scripts/generate-schema.js:9`) — renaming to `section.schema.json` is a semantic alignment (decided: yes).

### Tests / fixtures
Vitest (`src/**/*.test.tsx`, cli/tests, vite-plugins, scripts), Playwright (`tests/e2e/{free,premium}/*.spec.ts`, `tests/e2e/shared/{docker-config,site-config,global-setup}.ts`, `playwright.config.ts`), fixtures (`tests/e2e/fixtures/.wce.yml`, post types `wce_e2e_test`, `wce_e2e_test_tabs`, `wce_descent_test`, kitchen-sink YAMLs), mu-plugins `wce-e2e-fixtures.php` (two copies: `tests/e2e/mu-plugin/` and `site/web/app/mu-plugins/`), PHPUnit namespaces `WCE\Tests`, `WCEPro\Tests`.

### Theme partials / preview
`wce-section.blade.php`, `wce-sections.blade.php` (sage partials); preview URL route `/wce-preview/{postId}/{mode}` (PreviewController, README:220).

## Cross-boundary identifiers (both sides must move in the same task)

| Identifier | Boundary |
|---|---|
| `cf-section-editor` (+`__root`) | PHP ↔ JS (MetaBox echoes, main.tsx mounts) |
| `wceData` / `wceCurrentValues` / `wceWrapper` / `wceYmlPath` | PHP ↔ JS (localized ↔ consumed) |
| `wce/v1` + routes | PHP ↔ JS ↔ e2e specs |
| `_wce_data`, `_wce_preview_sections` | code ↔ database |
| `wp_wce_*` tables | code ↔ database |
| `wpce/register_extensions`, `wpce/render_global_section`, `wpce/theme_directory`, `wpce_text_value` | plugin ↔ plugin ↔ theme |
| `WCE_VERSION` / `WCE_PRO_REQUIRES_WCE_VERSION` + `Requires Plugins: wp-component-editor` header | free ↔ pro handshake (autoload-fatal hazard) |
| `WPCE\Core\Contracts\ExtensionRegistry` + `wpce-core` pkg | package ↔ both plugins' autoloaders |
| `WCE_BUILD_PROFILE` | host env ↔ Vite ↔ PHP feature flags |
| `WCE_E2E_FIXTURES*` | host ↔ container ↔ mu-plugin (three layers) |
| `wce_free_*` / `wce_premium_*` + `CONTAINER_PREFIX` | host (Makefile/scripts) ↔ docker |
| `.wce.yml` | PHP ↔ config file ↔ CLI |
| `wce-config` menu slug | free registration ↔ URL ↔ pro submenu parent |
| `wce` CLI binary / `wce.js` | npm bin ↔ bundled plugin copy |

## Cross-plugin handshake detail (atomic-change zone)

Concentrated in `wp-component-editor-pro.php`: `Requires Plugins: wp-component-editor` header (line 12); custom header fields `WPCE requires at least:` / `WPCE tested up to:` (lines 13-14, string-parsed); `WCE_PRO_REQUIRES_WCE_VERSION` vs `WCE_VERSION` version guard DUPLICATED BY DESIGN at priority-10 (autoload safety) and priority-20 (user-visible deactivation) with an extensive comment block that names old identifiers throughout (must be rewritten coherently, not find-replaced); `\WCEPro\Bootstrap` `use`s `WPCE\Core\Contracts\ExtensionRegistry` loaded by the FREE plugin's autoloader; pro vendors `vendor/wp-component-editor/wpce-core/`.

## Surprises a naive sweep would miss

1. `component.schema.json` generated from `SectionConfig` — filename decision, not mechanical.
2. The `wpce` stratum entirely (hooks, package, custom header fields) if sweeping only `wce`.
3. Prose docs: `README.md`, `ARCHITECTURE.md:3`, `features-summary.md`, `docker/README.md`, `tests/e2e/shared/*.md` regression notes.
4. User-facing strings: `"WCE Config Editor Setup"` (`AdminPages.php:787`), `"No .wce.yml configuration file was found..."` (788), `".wce.yml created successfully..."` (949).
5. Makefile help string embeds `_wce_data`.
6. `[WCE]` / `[WCE Preview]` console-log prefixes (MassMigrationPage.tsx:311, preview/preview.ts).

## User-facing "component" vocabulary (strings must change; code identifiers exempt)

Plugin display names and descriptions (both headers + pro `Bootstrap.php:86`); `"WCE Config Editor"` / `"Config Editor"` menu (AdminPages.php:37-38); `"WCE Config Editor Setup"` H1 (787); `"Install WP Component Editor Pro"` (GreyedOutTab.tsx:7, ComponentSelectorModal.tsx:293); `"Add Component"` (AddComponentButton.tsx:29, ComponentSelectorModal.tsx:193); `"No components added yet"` (empty states); `"Insert component at position N"` / `"Add Button component"` aria-labels (InsertionPoint.tsx:58,69,~72; ComponentListItem.tsx:41; ComponentGridItem.tsx:43); `"Component preview"` alt (ComponentSelectorModal.tsx:329); inline-badge tooltip "…stored in this component…" (ComponentCard.tsx:183); `"Choose a size for the component"` (RadioField sample); CLI help "Scaffold a new section component" (cli/bin.js:9, add-section.js:10). React identifiers (`ComponentCard`, `AddComponentButton`, `src/components/`…) KEEP their names per the code-vs-brand-surface boundary.
