## Session 10 - 2026-11-25T12:52:09Z

### Task: psl-2-3 - Rename slice 2: functions, constants, $GLOBALS slots, starter globals, theme-owned helpers (P8), hard-coded tooling regexes and runbook seds
**Status**: passed
**Complexity**: 8hr

### What was done

The second slice of the prefix rename was implemented, targeting 48 rows from `scripts/prefix-rename/mapping.yaml` assigned to `psl-2-3`. All 48 rows reached zero hits across 105 tracked files after the slice was applied.

The generator wrote a throwaway Node script that imported the checker's own `loadContract`, `listDomainFiles` and `findLineHits` functions and replaced every hit whose row was assigned to `psl-2-3` with the row's new form. This inherent use of the checker's own matcher ensured longest-match resolution (so longer tokens like `sek_text_value`, `SEK_PRO_REQUIRES_SEK_VERSION` and allowlisted forms were each attributed to their own row or left alone) and inherited the allowlist. For three regex rows, hand-set replacement spans were used (`fn-sek` and `fn-sek-runbook-inventory` to change `sek` to `sekeditor`; `tooling-plugin-check-mark-re` to update the inner regex).

The scope (free plugin functions and constants, `$GLOBALS` slots for the section renderer and extension registry, starter variables `$sekeditor_starter_*`, theme helper functions by theme-owned prefix, and tooling regexes) was read from the live mapping, not from examples in the prompt. A dry run printed every old-to-new pair with counts (43 distinct pairs, 8 unresolved `{theme}` sites in SectionRendererTest.php, all intentional per the row notes).

One edit beyond the mapping's mechanical output: `operations/release-wporg-svn.md` prose that said "all prefixed `sek`" became "all prefixed `sekeditor`", since the sentence described the function prefix after the rename.

### Files changed (by stratum)

**Free plugin runtime (15 files)**: `section-editor-kit.php` (constants block, `sekeditor()`, `sekeditor_bootstrap()`, `sekeditor_extension_registry()` functions and the `$GLOBALS['sekeditor_section_renderer']`, `['sekeditor_section_render_service']`, `['sekeditor_extension_registry']` slots, kept in the explicit `$GLOBALS[...]` form), `includes/helpers.php` (function renames), `AdminPages.php`, `AssetLoader.php`, `ConfigLoader.php`, `DemoDescriptor.php`, `DemoImporter.php`, `DocsHelpTabs.php`, `DocsLinks.php`, `PreviewController.php`, `SectionRenderService.php`, `Settings.php`, `StarterInstaller.php` (now contains `sekeditor_render_sections()` in PAGE_PHP_REPLACEMENT), `SvgPathResolver.php`, `readme.txt`.

**Free starter (3 files)**: `starter/sections/sek-hero.php`, `sek-feature-highlights.php`, `starter/page-templates/sek-starter-template.php` (the `$sekeditor_starter_*` file-scope variables and `sekeditor_text()` function calls).

**Free tests (18 files)**: HelpersTest, DocsLinksTest (`test_sekeditor_version_is_1_0_0`), TemplateTagTest, BootstrapTest (`test_sekeditor_returns_*` methods), AdminPagesTest, AdminPagesFieldTypeLoaderTest, AdminChromeEnqueueTest, ConfigLoaderTest, DemoContentHandlerTest, DemoShortcodesTest, DocsHelpTabsTest, PreviewControllerTest, SectionRendererTest (using `sage_resolve_attachment_id` per the row notes), SettingsTest, StarterDemoImporterTest, StarterInstallerTest (pins the PAGE_PHP_REPLACEMENT with new form), StarterSourceRenderTest, CmsInfrastructureTest.

**Pro runtime (5 files)**: `section-editor-kit-pro.php` (Freemius block `sekeditorp_fs()` and `global $sekeditorp_fs`, constants, three version predicates), `includes/AdminPages.php` (`sekeditor_extension_registry` reader, `SEKEDITORP_PLUGIN_DIR`), `AssetLoader.php`, `DocsHelpTabs.php` (`sekeditor_docs_url`), `Bootstrap.php`.

**Pro tests (4 files)**: `VersionGateTest` (`sekeditorp_requires_sekeditor_version`), `BootstrapTest` (registry calls), `AssetLoaderTest`, `DocsHelpTabsTest`.

**Themes (46 files)**: sage (8 files: `app/helpers.php` with `sage_` prefix, 6 block views, 2 partials), starterkit (19 files: `app/helpers.php`, `app/setup.php`, 14 block views, 1 partial, 2 YAML comments with `starterkit_` prefix), starterkit-classic (19 files: `inc/helpers.php`, `inc/sek-required.php`, `index.php`, `page.php`, 13 block templates, 2 YAML comments with `starterkit_classic_` prefix).

**Scripts (6 files)**: `scripts/plugin-check.sh` (`MARK_RE='section-editor-kit|SEKEditor\\|sekeditor_'` and smoke checks for `function_exists('sekeditor')`, `sekeditor_render_sections`), `scripts/export-docs-links.mjs` (regex now reads `SEKEDITOR_DOCS_BASE_URL`), `scripts/export-docs-links.test.ts`, `scripts/pro-test-build.mjs` (`SEKEDITORP_VERSION` regex), `scripts/pro-sandbox.sh`, `scripts/check-package-pro.test.ts`.

**E2E (1 file)**: `tests/e2e/mu-plugin/sek-e2e-fixtures.php` (`$sekeditor_env_path`).

**Runbooks and docs (7 files)**: `operations/release-free.md` (Block B `sed` extracts), `operations/release-pro.md` (`sed` for `SEKEDITORP_VERSION`), `operations/release-wporg-svn.md` (function names, Block J inventory, reply sentence updated), `operations/dev-environment.md` (mu-plugin source and Freemius line), `operations/accounts.md`, `docker/README.md`, `features-summary.md`.

The untracked dev mu-plugin `/data/projects/wp-component-editor/site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/sek-dev-hide-fs-activation-notice.php` was edited directly (not committed): `function_exists('sekp_fs')` and `sekp_fs()->add_filter(...)` became `sekeditorp_fs`, and the description header now says `sekeditorp_fs`. The hook `add_action('sekp_fs_loaded', ...)` was left unchanged (psl-2-4 row `hook-sekp-fs-loaded`). The same file's text is mirrored in `operations/dev-environment.md` (tracked), which the sweep renamed to match.

### Check prefix counts

| Run | Before | After |
|---|---|---|
| `npm run check:prefix -- --slice psl-2-3` | 773 hits in 105 files | 0 hits |
| `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3` | 773 (psl-2-2 already 0) | exit 0, `clean: 0 hits` |
| `npm run check:prefix` (whole domain) | 3270 hits | 2497 hits in 181 files, exit 1 (expected); 3270 - 773 = 2497 ✓ |
| Per-slice after | psl-2-4: 1166, psl-2-5: 1325, psl-2-6: 6 | unchanged |

### Version gate: edit sequence

1. **Before any edit**: `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version` returned both plugins as `active 1.0.0`. Existing containers were already running.

2. **One edit set, no request in between**: The substitution script wrote every file (free and Pro main files, every caller and test) in a single process, with no WordPress boot before all PHP was edited.

3. **Predicate count**: `rg -n 'version_compare\(' site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php | rg -v -F '//'` returned exactly three lines (124, 164, 182), each `!defined('SEKEDITOR_VERSION') || version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')`.

4. **After**: `wp plugin list` returned both plugins as `active 1.0.0`. Made real requests: `make isAccessible SITE=free` returned HTTP 200, `SITE=premium` returned HTTP 200.

5. **PHP syntax**: `php -l` over every changed non-Blade PHP file under `site/`: no errors.

### Validations

- `npm run check:prefix`: exit 0 (clean: 0 hits on psl-2-2 and psl-2-3)
- `make isAccessible SITE=free`: HTTP 200
- `make isAccessible SITE=premium`: HTTP 200
- `make test`: exit 0 (Free: 872 tests, 8280 assertions, 1 skip; Premium: 342 tests, 1736 assertions)
- `npm run test -- --run`: exit 0 (135 files, 2468 tests)
- `npm run test:pro -- --run`: exit 0 (17 files, 163 tests)
- `npm run check:docs-links`: exit 0 (see A8 evidence)
- `make check-pot`: exit 0 (free and Pro `.pot` up to date)
- `npm run check:schema`: exit 0
- `npm run lint:config`: exit 0
- `npm run lint:config:field-types`: exit 0
- `npm run release:free`: exit 0 (`OK: every rule passed`)
- `bash scripts/plugin-check.sh`: exit 0 (`gate result: pass`, all counters 0, smoke PASS bootstrap-ran)
- Playwright: `--project=spot-check-free`: exit 0, 25 passed, 2 skipped; `--project=spot-check-premium`: exit 0, 33 passed

### A8 evidence (psl-2-3)

A8: "The docs-links contract stays byte-stable through the rename."

Command and result:
```
$ npm run check:docs-links
> node scripts/export-docs-links.mjs --check
[export-docs-links] /data/projects/wp-component-editor/docs-site/src/lib/plugin-links/docs-links.json is up to date.
exit=0
```

The checker reads `SEKEDITOR_DOCS_BASE_URL` through the renamed regex in `scripts/export-docs-links.mjs` and compares its output with the committed `docs-links.json`. `git -C docs-site status --porcelain -- src/lib/plugin-links/docs-links.json` returned nothing (byte-identical). The JSON is byte-stable through the rename. This evidence is recorded here for psl-2-7, which will flip A3 and A8 together. Both rows stay Pending for now.

### Browser results

Screenshots (absolute paths, `--full`): `free-starterkit-classic-frontend.png`, `free-starterkit-frontend.png`, `premium-sage-frontend.png`, `premium-sage-seeded-frontend.png` (in task `handoffs/screenshots/`).

**starterkit-classic (free site, originally active theme)**: post 4 "Fieldwork" at `/starterkit-showcase/` holds `_sek_data` with 12 sections. The page renders 12 `<section>` elements and the hero headline once. The guard `function_exists('sekeditor')` is true (confirmed by `wp eval`), so this is the renamed sections path, not `the_content()` fallback.

**starterkit (free site, temporarily activated)**: same page renders 12 `<section>` elements and the hero headline once (HTTP 200). Theme restored to starterkit-classic.

**sage (premium site, temporarily switched from starterkit)**: The showcase page uses starterkit handles, which sage has no templates for (2 `<section>` elements, no match). A throwaway page was seeded with sage-compatible sections (header-5 and cta-1, with `_sek_data` envelopes via `update_post_meta` with `wp_slash(wp_json_encode(...))`): page 892 `psl-2-3-sage-seed` rendered both sections through sage's `sekeditor_text()` and `sage_image()`, showing all custom field values. The fallback marker was absent. After verification, the page was deleted.

**Restoration**: both active themes returned to their starting values; `git status -- site/web/app/themes` shows only the edited tracked files, no untracked files. `agent-browser close` run. Final `make isAccessible` on both sites: HTTP 200.

### Lessons Applied

- **wp-cross-plugin-hook-contract**: The edit order in §2 (read plugin state before, write both predicates in one process, count predicates after) ensured the version guard stayed intact. The three `version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')` predicates were written together with their constant definitions, then verified after a real WordPress request on both sites with both plugins active.

- **plugin-main-file-is-not-global-scope**: The three `$GLOBALS['sekeditor_*']` slot keys were renamed with their readers (helpers, `AdminPages`, Pro's `BootstrapTest`) in one pass, keeping the explicit `$GLOBALS[...]` form. No bare `global $sekeditor_...` was introduced. Pro's `global $sekeditorp_fs` is the pre-existing Freemius form, only renamed.

- **sequential-single-file-reshape**: `scripts/plugin-check.sh` and both main plugin files are shared with psl-2-2 and psl-2-4. The psl-2-2 "State for psl-2-3" section was read before editing. The "State for psl-2-4" section below records what changed and what still remains old in each shared file.

- **handoff-runtime-read**: The predecessors' handoffs were read (`psl-2-1/handoffs/generator-result-2.md` for the mapping baseline, `psl-2-2/handoffs/generator-result-1.md` for the namespace state). The scope came from the live mapping rows, not from the prompt's examples (examples like `sek_static_map` and `SEK_CORE_ARTIFACT_SRC` have no psl-2-3 row, so they were left untouched).

- **flip-avl-row-at-validating-phase-not-closure**: The `npm run check:docs-links` command and exit 0 result are recorded above under "A8 evidence (psl-2-3)" for psl-2-7 to use when flipping A8. This task records the evidence but does not flip the row.

### Coordination Notes

COORDINATION-NOTE (closed: psl-5-1): [psl-2-3 → psl-5-1] `docs-site/src/content/docs/getting-started/demo-sections.mdx` pins the old `PAGE_PHP_REPLACEMENT` text including `$sek_out`, plus `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` name the old function and filter names (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`). A docs page showing a theme helper takes `starterkit_*` per row notes. `npm run check:docs-links` does not validate these pages, so the drift is out-of-scope for psl-2-3; docs-site is a nested repo owned by psl-5-1. (deferred: docs-site is a nested repo; psl-2-3 edits only the main repo)

COORDINATION-NOTE (closed: psl-2-6, from psl-2-3): [psl-2-3 → psl-2-6] `.context/praxis/config/commands.json` lines ~146–147 and ~165 (`sek_bootstrap()`, `sek()`, `sek_extension_registry()` under `wp-eval-bootstrap-globals`), and `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`, `plugin-main-file-is-not-global-scope.md` and others name `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION`. These are praxis files owned by psl-2-6's documentation sweep. (deferred: praxis config and lessons are out-of-scope for the main repo rename; psl-2-6 owns the praxis stratum) (closed for the commands.json items: lines 146, 147 and 165 now read sekeditor_bootstrap(), sekeditor() and sekeditor_extension_registry(); the lessons items are re-carried to psl-2-review in session-013)

### State for psl-2-4

**Free `section-editor-kit.php`, Pro `section-editor-kit-pro.php`**: constants, `sekeditor()`, `sekeditor_bootstrap()`, `sekeditor_extension_registry()`, the three `$GLOBALS['sekeditor_*']` slots and Pro's `sekeditorp_fs` block are now new-form. Still old (yours): hook names `sek/register_extensions`, `sek/editor_extensions`, `sek/theme_uri`, `sek/theme_directory`, `sekp_fs_loaded`, `admin_post_sek_*`, `_sek_data` meta, options, nonce names, REST namespace.

**`includes/helpers.php`**: `sekeditor_text`, `sekeditor_render_sections`, `sekeditor_docs_url` (the function and the filter of the same name are one string, so the filter hook name `sek_docs_url` was renamed here too), `sekeditor_compose_shortcode_value`, `sekeditor_theme_uri` are new-form. The hook `sek_text_value` is still old.

**`scripts/plugin-check.sh`**: `MARK_RE` is final; the six smoke class names carry psl-2-2's namespace; remaining `sek_*` forms (options, meta) are yours.

**Themes**: helpers and their callers are final; remaining `$sek_data`, `$_sek_data`, `sek_text_value` view-data and filter forms are yours.

---
