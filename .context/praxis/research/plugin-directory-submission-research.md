# Research: WordPress.org Plugin Directory Submission

Research conducted 2026-09-30 during `create-spec` for the `plugin-directory-submission` spec. Five agents ran in parallel: two web/documentation agents (live wp.org rules, Plugin Check tool) and three codebase agents (pro-reference sweep, classic-mode render + demo first-run, distribution/packaging surface). Plus a follow-up empirical check of the free `dist/` for premium-source leakage.

## Live wp.org rules (verified 2026-09-30; guidelines page updated 2026-03-11; current WP 7.1.2)

The Detailed Plugin Guidelines are 18 items. The ones material to this plugin:

Guideline #4 (compiled code) is satisfied *either* by including human-readable source in the plugin *or* by a readme link to the public development location plus build instructions. Source in the ZIP is not required. Only obfuscation/name-mangling is banned; ordinary minification is fine. Because the free build is already `minify: false`, shipping the un-minified source in the plugin satisfies #4 by construction with no external repo required.

Guideline #5 (trialware) forbids functionality locked behind payment/upgrade in the free plugin. Upsells are permitted only if sparing, contextual (ideally the plugin's own settings page), and dismissible (guideline #11). The free plugin must not depend on the paid plugin to function.

Since WordPress 5.8, `Requires PHP` and `Requires at least` are read from the main plugin file header, not readme.txt — both must be authoritative there. Slugs are permanent and unreservable; `section-editor-kit` is trademark-safe (guideline #17 bars only leading with a mark you do not own). Submissions must be complete/finished.

Submission workflow: create a wp.org account (regularly-checked email) → submit a finished ZIP at the Add Your Plugin page → automated scan + human review within ~14 business days with email back-and-forth → on approval, receive SVN access. SVN access comes only after approval.

SVN model: trunk + tags + assets (`branches/` deprecated). The main plugin file must sit at the root of trunk. `Stable Tag` in `trunk/readme.txt` selects the released version; the release ritual is update trunk → `svn cp trunk tags/X.Y.Z` → bump `Stable Tag` → commit together. The `/assets/` directory holds the icon (`icon-128x128`, `icon-256x256`), banner (`banner-772x250` + retina `banner-1544x500`), and `screenshot-N` files mapped to readme Screenshots lines — none of which ship in the ZIP.

readme.txt: short description ≤150 chars; standard sections Description / Installation / FAQ / Screenshots / Changelog / Upgrade Notice; ≤5 tags; run the official readme validator before submitting. `Tested up to` should reflect the current major line.

Sources: developer.wordpress.org/plugins/wordpress-org/{detailed-plugin-guidelines, how-your-readme-txt-works, how-to-use-subversion, plugin-assets, planning-submitting-and-maintaining-plugins}; wordpress.org/plugins/readme.txt; wordpress.org/download/releases.

## Plugin Check (PCP)

The official first-party pre-submission tool (github.com/WordPress/plugin-check, latest 2.1.0), the same engine the directory uses for automated pre-screening. Its `plugin_repo` category is effectively pass-required (zero errors); other categories (security, performance, accessibility, general) are advisory, though several security sniffs are dual-tagged into `plugin_repo`.

Run it in the Docker/WP-CLI flow: `wp plugin check section-editor-kit` (static checks), plus `--require ./wp-content/plugins/plugin-check/cli.php` for runtime checks. Also available as `--format=json`, `--categories=...`, `--ignore-warnings`, `--ignore-codes=...`, and as the `WordPress/plugin-check-action` CI action (point `build-dir` at the built plugin). Run it against the built, deployable tree (dist present, node_modules absent).

Checks most likely to flag this plugin: `direct_db`/`WordPress.DB.PreparedSQL` on the clipboard/usage custom tables (interpolated table names → annotate with justified `phpcs:ignore`); `late_escaping` (shortcode/admin output); `NonceVerification` + `ValidatedSanitizedInput` warnings on REST + importer input (PCP cannot see `permission_callback` statically → justified `phpcs:ignore`); `i18n_usage` (`TextDomainMismatch` — text domain must equal `section-editor-kit`, string literals only; drop redundant `load_plugin_textdomain`); `prefixing` (`sek_` on all public symbols/options/globals/DB keys); `react_usage` (flags patterns that break under WP's React 19); `enqueued_scripts_size` (>293 KB — advisory for a Vite bundle); `localhost` (the `SEK_DOCS_BASE_URL` placeholder); `file_type` (flags `.claude`/`.github`/AI-dev dirs, VCS dirs, stray root markdown); `AlternativeFunctions` (curl → `wp_remote_*`); `write_file` (the importer must not write into the plugin folder — uploads/DB only). Justified inline `phpcs:ignore <sniff> -- <reason>` is accepted by the review team when the underlying code is genuinely safe.

Sources: wordpress.org/plugins/plugin-check; github.com/WordPress/plugin-check (docs/checks.md, docs/CLI.md, phpcs-rulesets/); github.com/WordPress/plugin-check-action; make.wordpress.org/plugins/2024/09/17/introducing-plugin-check-pcp.

## Codebase: pro-reference & phone-home sweep

The free plugin is architecturally standalone and clean of hard coupling, telemetry, and phone-home: zero `wp_remote_*`/curl/`fsockopen`/remote `file_get_contents`, no tracking/license code, no `eval`/`base64`/obfuscation. Superglobals are sanitised (`sanitize_text_field(wp_unslash(...))`) and nonce-checked. `ExtensionRegistryImpl` is a clean extension point, not pro coupling. Every pro reference (`is_plugin_active('section-editor-kit-pro/...')`, `SEK_PRO_PLUGIN_URL` used only inside premium-active branches) is guarded; `SEK_PRO_PLUGIN_URL` is not defined in the free plugin, so no fatal risk.

Review-blocking finding: a premium upsell ships in the free bundle. `ComponentSelectorModal.tsx` always renders a "Global Sections" tab that falls through to `GreyedOutTab` for free users — a locked-feature card with `installProCta` = "Install Section Editor Kit Pro" and a hardcoded `https://example.com/section-editor-kit-pro` link. Both verified present in `dist/assets/main-Bv2AQ_Va.js`. `GreyedOutTab` is used only here.

Should-fix findings: remote Google Fonts load in `AssetLoader.php` (privacy/GDPR — bundle locally); `SEK_DOCS_BASE_URL = http://localhost:4321/` producing broken docs links (`section-editor-kit.php`); an `error_log` in a production path in `AdminPages.php`; the `sek-core` vendor symlink (packaging); `readme.txt` `Tested up to: 6.7` staleness. The `picsum.photos` URLs in `DemoImporter` are stored as attachment metadata only (images sideloaded from the bundled local dir) — harmless.

## Codebase: classic-mode render & demo first-run

Today the plugin carries zero section YAML and zero render templates — 100% of section config and template markup comes from the active theme. `SectionRenderer::renderMode()` reads `apply_filters('sek/render_mode', 'sage')`; only the literal `'classic'` selects the non-Blade path, and only the starter-kit theme registers that filter. `SectionRenderer::resolveTemplateFile()` resolves `templatePath` against the active theme directory only. On a theme with no `.sek.yml` and no `blocks/*.php`, sections render as `sek-preview-error` divs (sage mode calls undefined `view()`; classic mode finds no file). `ConfigLoader` reads only the theme's `.sek.yml`; the plugin's `configs/` holds field-type UI definitions, not section configs. `DemoImporter` seeds content/media only (page + `_sek_data`, tags, an author, sideloaded images, a menu) and degrades to unresolved `@@` tokens when no theme config resolves; it creates no configs or templates.

Making two sections render self-contained requires the plugin to become, for the first time, a self-sufficient source of: plugin-owned section YAML + post-type config, self-contained classic templates (the starter-kit partials depend on theme helpers `icon()`/`sek_image()` and CSS tokens — must be reworked standalone), a plugin-owned config source in `ConfigLoader`, a plugin-owned template-resolution path, a scoped render-mode selection, and a front-end render invocation (none exists today). This is a significant, bounded new surface. Key files: `includes/SectionRenderer.php`, `includes/SectionRenderService.php`, `includes/ConfigLoader.php`, `includes/DemoImporter.php`, `section-editor-kit.php`, `demo-content/`.

## Codebase: distribution & packaging surface

The free and pro plugins build from one shared React source (`/src`); they differ by build profile and their separate PHP `includes/` trees. `build:free` sets `SEK_BUILD_PROFILE=build-profiles/free.yaml` → outputs to the free `dist/`; bare `npm run build` produces the PRO dist, so release tooling must set the env var explicitly. Tree-shaking is two-layer: compile-time `__FEATURE_*__` defines from the YAML profile fold premium branches to `if(false)`, and four premium admin-island entry points are omitted via `!isFreeBuild()`. `free.yaml` disables only `global-sections`; the free bundle is otherwise feature-rich.

Vite is configured `minify: false` + `sourcemap: true` — the shipped JS is un-minified (human-readable, helps guideline #4) but emits 33 `.map` files (~3.8 MB). `dist/.vite/manifest.json` is read at runtime by `AssetLoader.php` and must ship. Both `vendor/` and `dist/` are gitignored, so the artifact must regenerate both. Composer prod deps (`symfony/yaml`, `opis/json-schema`) autoload at runtime; dev deps (phpunit etc.) must be pruned via `composer install --no-dev`. `vendor/section-editor-kit/sek-core` is a symlink to `packages/sek-core` and must be materialised as real files for SVN.

Keep/strip: keep `dist/` (regenerated, maps stripped), `--no-dev` `vendor/`, `includes/`, `configs/field-types/`, `schemas/field-type.schema.json`, `languages/`, `demo-content/`, `assets/admin-chrome.css`, `readme.txt`, the main file. Strip all `.map`, `dist/vite.svg`, `tests/`, `bin/`, `cli/`, `phpunit.xml.dist`, `.phpunit.result.cache`, `docs/`, `composer.*`, `.gitignore`, dev vendor deps, and any AI-dev/VCS dirs.

Existing guarded-generated-artifact discipline to mirror: `bin/generate-pot.sh` + `check:pot`, `generate:schema` + `check:schema`, `generate:tokens` + `check:tokens`, `generate:design-contract` + `check:design-contract` — each a generator plus a side-effect-free recompute-and-diff freshness check. A `package:free` + `check:package` pair should adopt the same shape.

Free-source mirror: pro code is not physically separated in `/src` — it is intermixed and excluded from the free build only by build flags (plus the four omitted admin-island dirs). So a "simple" mirror publishing the shared source would leak premium source; a pro-excised mirror would need a source-pruning transform that does not exist. Because un-minified source-in-plugin already satisfies #4, no mirror is needed for compliance.

## Empirical: premium-source leakage in the free dist

The 33 `.map` files embed `sourcesContent` (full original TypeScript). The main map (`main-Bv2AQ_Va.js.map`) contains the source text of `globalSectionConfig.ts`, `GlobalSectionField`, `GlobalSectionsTab`, the `installProCta`/`globalSectionsUpsell` strings, and the migration engine (`runner.ts`, `migrateSections.ts`, `path.ts`) — so shipping the maps would publish premium/shared source. The admin-island premium paths do not appear in the free maps (separate omitted entries).

The compiled JS itself is premium-*logic*-clean: `__FEATURE_FIELD_GLOBAL_SECTION__` = 0, `useGlobalSectionOrphan` = 0, `MassMigration` = 0 in `main-*.js`. The only premium residue in the compiled JS is the upsell (`installProCta` ×2, the `example.com` link). Conclusion: once the upsell is gated out and the maps are stripped, the shipped artifact contains zero premium code — independent of whether the bundle is minified.

## Decisions taken from this research

Distribution: keep the bundle un-minified, strip all `.map` files, no buildable public source mirror required (source-in-plugin satisfies #4). The public bug-report repo is optional/deferred (the wp.org support forum covers bug reporting). First-run: the plugin bundles two self-contained sections and an install action writes config + templates + render invocation into the active theme via `WP_Filesystem` (ACF Local JSON precedent), preserving the file-config thesis. Upsell removed entirely from the free build. Plugin Check (`plugin_repo` = zero errors) run against the packaged artifact is the mandatory pre-submission gate.
