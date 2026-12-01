# psl-2-5 generator result (iteration 1)

Rename slice 4: REST namespaces (Pro split), handles, admin slugs and screen ids, help-tab ids, the preview route and query vars, window globals, the dropped `wcp*` localizations, the starterkit Composer name, and the docs-site screenshot manifest. All 73 `assigned_task: psl-2-5` rows of `scripts/prefix-rename/mapping.yaml` (74 with the row added here) are at zero hits. 112 tracked files changed in the monorepo (1261 insertions, 1302 deletions) plus 1 in `docs-site` (12 and 12). Nothing staged or committed. The dev databases are untouched (no stored data changed in this slice).

## What was implemented

Predecessors read live: psl-2-4 `generator-result-1.md` (its "State for psl-2-5"), psl-2-3 and psl-2-2 through the same lookup, and the live `mapping.yaml` (scope came from `assigned_task === 'psl-2-5'`, not the prompt's examples).

Method, as psl-2-3 and psl-2-4: a throwaway scratchpad script (`apply5.mjs`, not committed) imports the checker's own `loadContract`, `listDomainFiles` and `findLineHits`, takes every hit whose row is `psl-2-5`, and replaces exactly that span with the row's `new` form. This inherits the checker's longest-match resolution and its allowlist (CSS classes, `data-sek-*`, DOM ids, `sek:*` events stay). Three special cases in the script: the bare `rest-sek-v1` row takes `sekeditorp/v1` in Pro files (`site/.../section-editor-kit-pro/**`, `pro/src/**`, `tests/e2e/premium/**`) and `sekeditor/v1` elsewhere (the row's own note); the `{theme}` placeholder takes the owning theme's prefix (`starterkit_classic`); the two `*-family-prose` regex rows keep the literal `*` that follows the span. Drop rows were not substituted (done by hand, below). Dry run printed every distinct `old -> new` pair per top-level directory before the apply run.

## Pre-substitution cross-check

Owned files: the 107 files with a `psl-2-5` hit (`files5.txt`). `rg -oiIN '[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*'` over them, lowercased and `sort -u`: **580 distinct case-insensitive forms before, 579 after**. `comm -13 before after` gave only forms that contain `sekeditor` (no new form lacks it), and no `wcp` form survives. Forms that look like the rows and stay (confirmed untouched in the diff): `sek-preview-error` (CSS class), `data-sek-preview`, `data-sek-*`, `sek:*` events, `sek-selector-view`, `sekInit`/`sekDestroy`, `sekGlobalSectionsRow` / `sekSectionsListRow` dataset keys, DOM ids `sek-section-usage-list`, `sek-mass-migration-admin`, `sek-pro-rebuild-button`, `sek-pro-rebuild-progress`, `sek-global-sections-edit-form`, `sek-gs-save-error`, classes `sek-editor`, `sek-editor__root`, `sek-empty-state`, `sek-demo-newsletter`. The route row is the path form: `sek-preview-error` was not touched while all 40 `sek-preview` route hits moved. Whole-domain total before this slice 1331 (psl-2-4's recorded figure), after 6 (psl-2-6 only).

## Route table (cross-source mirror: PHP registration and every caller)

| Route | Namespace before | after | PHP side | Callers (all moved in the same edit) |
|---|---|---|---|---|
| `/clipboard`, `/clipboard/{id}` | `sek/v1` | `sekeditor/v1` | free `RestController` | `src/` apiFetch (7), free tests, e2e free specs |
| `/render-content/{postId}` | `sek/v1` | `sekeditor/v1` | free `RestController` | `src/` (5), free tests |
| `/shortcodes/registered` | `sek/v1` | `sekeditor/v1` | free `RestController` | `src/` (3), free tests |
| `/usage/rebuild`, `/usage/sections-ranked`, `/usage/content-types-ranked` | `sek/v1` | `sekeditorp/v1` | Pro `RestController` | `pro/src` usage and mass-migration islands, Pro tests, e2e premium |
| `/sections/{handle}/usage` | `sek/v1` | `sekeditorp/v1` | Pro `RestController` | `pro/src` UsageListPopup, Pro tests |
| `/migrations/preview`, `/apply`, `/apply-all` | `sek/v1` | `sekeditorp/v1` | Pro `RestController` | `pro/src` mass-migration, Pro `RestEndpointsTest`, e2e premium |
| `/global-sections` (+ `/resolve`, `/{id}`, `/{id}/usage`) | `sek/v1` | `sekeditorp/v1` | Pro `RestController` | `pro/src` global-sections extension, Pro tests, e2e |
| `restRoot` bare joins (`rest_url('sek/v1/')` x4 in Pro `AdminPages`; Pro `RestEndpointsTest::get_routes`; `pro/src` mass-migration test fixtures; `tests/e2e/premium/kitchen-sink.spec.ts` comments) | `sek/v1` | `sekeditorp/v1` | Pro | the islands |
| Free `NAMESPACE` constant and docblocks (3 hits) | `sek/v1` | `sekeditor/v1` | free | |
| Pro `NAMESPACE` constant + docblock (`sek-pro/v1`) | `sek/v1` | `sekeditorp/v1` | Pro | the docblock sentence "does NOT introduce a sek-pro/v1" was rewritten by hand (it became false) |

Live proof: `wp eval` listing of `rest_get_server()->get_routes()` on the premium site shows `sekeditor/v1` with clipboard, render-content, shortcodes only, and `sekeditorp/v1` with usage, sections, migrations and (on a theme with `global.yaml`) global-sections. Browser: the Section Usage and Mass Migration islands fetched `https://sek.dev.tom-hopkins.com/wp-json/sekeditorp/v1/usage/sections-ranked`; the editor resolved the global-section reference name "PSL diagnostic global" through `sekeditorp/v1`. Only a free route (`/clipboard`) lives in `sekeditor/v1`; no free caller was moved to `sekeditorp/v1` and no Pro caller left on `sekeditor/v1` (the checker attributes every route-qualified span by row, and the Pro/free split of the bare row is by plugin path).

## Handle table

| Handle (old -> new) | PHP side | Other side |
|---|---|---|
| `sek-editor-script` / `-style` (+ `-style-{n}`, WordPress-derived `-js`/`-css` ids) -> `sekeditor-editor-*` | free `AssetLoader`, ESM `script_loader_tag` filter in free main file | Pro dequeue calls, Pro `AssetLoaderTest`, e2e, `section-editor-warning-diagnosis.md` |
| `sek-fonts`, `sek-admin-chrome`, `sek-yoast-integration` (+ style siblings) -> `sekeditor-*` | free `AssetLoader` | Pro `AssetLoader` use of `sek-fonts`, tests |
| `sekpro-editor-script/-style`, `sekpro-admin-chrome` -> `sekeditorp-*` | Pro `AssetLoader`, Pro main-file ESM filters | tests |
| `sekpro-global-sections-list`, `-global-sections-edit`, `-section-usage-list`, `-sections-list-usage-button`, `-mass-migration-admin`, `-usage-rebuild` -> `sekeditorp-*` | Pro `AdminPages` | Pro `AdminPagesTest`, e2e |
| `test_sekpro_` method names -> `test_sekeditorp_` | Pro PHPUnit | |

Live: the free editor page emits `sekeditor-editor-style-css`, `sekeditor-fonts-css`, `sekeditor-editor-script-js` and no `sek-*` or `sekpro-*` id. The premium editor page emits `sekeditor-fonts-css`, `sekeditorp-editor-style-css`, `sekeditorp-editor-script-js`, `freeEditorScript: false`, exactly one module bundle (`dist/assets/main-J_BPAy3B.js`): Pro's dequeue of free's renamed handle still hits.

## Page slug, screen id, help-tab table

Slugs: `sek-config` -> `sekeditor-config`, `-content-types`, `-edit`, `-settings` likewise; `sek-help-resources`, `sek-starter-install` -> `sekeditor-*`; Pro `sek-global-sections(-edit)`, `sek-mass-migration` -> `sekeditorp-*`; `sek-pro-section-usage` -> `sekeditorp-section-usage`; `sek-pro-licence` -> `sekeditorp-licence` (Freemius `menu.slug` and parent-slug uses, Pro main file); snake test names (`sek_config`, `returns_sek_global_sections`, `with_sek_highlighting`). Screen ids: `toplevel_page_sekeditor-config`, `config-editor_page_sekeditor-config-{content-types,settings}`, `config-editor_page_sekeditorp-{global-sections,mass-migration,section-usage}`, `admin_page_sekeditor-{config-edit,starter-install}`, `admin_page_sekeditorp-global-sections-edit` (the `config-editor_page_` and `admin_page_` prefixes unchanged), each also in its `load-<screen id>` hook; `non_sek_hook` / `non_sek_screen` PHPUnit names -> `non_sekeditor_*`. Help-tab ids: `sek-docs-*` -> `sekeditor-docs-*`, `sek-pro-docs-*` -> `sekeditorp-docs-*`. Both sides of each: `add_menu_page`/`add_submenu_page`, `admin_url('admin.php?page=…')` builds, screen-id comparisons, `load-` hooks, `global-sections-edit.js` fallback URL, the PHPUnit asserts, e2e `goto` URLs.

Live (agent-browser, both sites): every renamed page loads at its new slug with body class `toplevel_page_sekeditor-config` / `config-editor_page_…` / `admin_page_…` as expected, and each old slug (`sek-config`, `sek-global-sections`, `sek-pro-section-usage`, `sek-mass-migration`, `sek-starter-install`, `sek-help-resources`) returns "Sorry, you are not allowed to access this page." On premium, the four Pro islands mount at their new slugs: Global Sections list (row "PSL diagnostic global", Edit | Usage | Delete), Section Usage (ranked table), the usage button on the config editor (11 Usage buttons for 11 rows), Mass Migration (tabs, "Rebuild Index", handle dropdown). Free site has no `sekeditorp-global-sections` page (not allowed), as designed.

## Preview route and query vars

`PreviewController` `REWRITE_PATTERN = 'sekeditor-preview/(\d+)/(full|fragments|popup)'`, `REWRITE_REDIRECT = 'index.php?sekeditor_preview_post_id=$matches[1]&sekeditor_preview_mode=$matches[2]'`, `registerQueryVars`, the `home_url('/sekeditor-preview/…')` fragment URL; JS side `PreviewPanel.tsx`, `MassMigrationPreviewDialog.tsx`, `src/preview/preview.test.ts`, `PreviewPanel.test.tsx`, PHPUnit and e2e. `_sek_r` cache-buster -> `_sekeditor_r`.

**Reactivation (to make WordPress serve the rule):** free site: `wp plugin deactivate section-editor-kit`, `activate section-editor-kit`. Premium site: deactivate Pro, deactivate free, activate free, activate Pro. I used reactivation, not `wp rewrite flush`. `wp rewrite list` then showed `sekeditor-preview/(\d+)/(full|fragments|popup)` -> `index.php?sekeditor_preview_post_id=$matches[1]&sekeditor_preview_mode=$matches[2]` on both sites. Live: with the iframe's `contentWindow.fetch` patched (commands.json `sek-preview-payload-capture` snippet), editing a heading POSTed `https://sek.dev.tom-hopkins.com/sekeditor-preview/982/fragments` (premium, 200, body grew 1058 -> 1081 bytes with the new text) and `https://free.sek.dev.tom-hopkins.com/sekeditor-preview/544/fragments` (free, 200, 1384 -> 1404 bytes). The request body carried the edited value (`"heading":"PSL25 roundtrip heading"`).

## Window globals (cross-language mirror)

| Global | Writer / PHP side | Reader / other side |
|---|---|---|
| `sekCurrentValues` -> `sekeditorCurrentValues` | `src/App.tsx` (declares and writes) | `src/integrations/yoast/index.ts`; tests |
| `__sekPreviewCleanup` -> `__sekeditorPreviewCleanup` | `src/preview/preview.ts` (window type and use) | tests |
| `wcpMassMigration` -> `sekeditorpMassMigration` | Pro `AdminPages::enqueueMassMigrationScript` `wp_localize_script` | `pro/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (type + read), `MassMigrationPreviewDialog.test.tsx`, `MassMigrationPage.test.tsx`; e2e `mass-migration-admin.spec.ts`, premium specs (30 e2e hits); `scripts/check-package.mjs` `TIER_A_IDENTIFIERS` |
| `WCP_GLOBAL` -> `SEKEDITORP_GLOBAL`, `setupWcpMassMigration` -> `setupSekeditorpMassMigration` | | pro test locals |

Live: editor page `typeof window.sekeditorCurrentValues` = `"object"` (keys `page_tabs`), `typeof window.sekCurrentValues` = `"undefined"`, `typeof window.__sekeditorPreviewCleanup`/old both `"undefined"` before a preview unmount (the cleanup is set on the preview iframe's window, so the page-level probe cannot show it; the vitest `preview.test.ts` asserts it). The Mass Migration island read `sekeditorpMassMigration` (its page rendered and fetched through `sekeditorp/v1`).

## Dropped localizations

Deleted outright in `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`: the `wp_localize_script` calls for `wcpGlobalSectionsList` (on `sekpro-global-sections-list`), `wcpSectionUsageList` (on `sekpro-section-usage-list`), `wcpSectionsListUsageButton` (on `sekpro-sections-list-usage-button`), each with its inline `$cmsData` array (`restRoot`, `nonce`, `adminUrl`) and its explanatory comment, then the stranded blank line before each method's closing brace (46 lines removed). There was no separate data-builder function: each `$cmsData` was a three-key inline array used only by its one localize call.

**Proof they were unused:** `rg -n 'wcp|Wcp|WCP'` over the tracked tree (excluding vendored and built trees) listed these three names only on the three `wp_localize_script` lines of `AdminPages.php`; no reader appears in `pro/src/`, `src/`, `tests/e2e/`, the PHPUnit tests, or `dist/` (both built bundles carry no `wcp` string after the rebuild). The islands take REST context from `wpApiSettings` via `wp-api-fetch`, and the three pages still mount and fetch after the removal (live above). After the edit `rg -n 'wcp|WCP'` over the tree shows no `wcp` form outside the mapping, allowlist, reconciliation and reconcile tooling (and `package-lock` integrity hashes, allowlisted).

## Tier A change and the `check:free-source` re-measure

`scripts/check-package.mjs` `TIER_A_IDENTIFIERS`: `'wcpMassMigration'` became `'sekeditorpMassMigration'` (by the row; line 156). `scripts/check-package-pro.test.ts` (which names it) moved with it. The free ZIP's premium-leak check therefore still searches for a name that exists in Pro. Re-measure: `npm run check:free-source` exit 0 (`clean: 277 files scanned, 0 hits`); `rg -o -w -F orphaned src | wc -l` = **22** hits, `rg -l -w -F orphaned src | wc -l` = **14** files, identical to the `EXCLUDED_TOKENS` evidence string (`orphaned`, 22 whole-identifier hits in 14 free files). I re-read all 22 hits: every one is generic free reconciliation or `lostValues` prose or tests (bootstrap, types, migrations runner, sectionsDataLayer, EditorStateContext, InactiveFieldsPanel, ClipboardCard, HiddenInput), none names a Pro module. The evidence comment needed no edit; the exclusion is still valid.

## Starterkit Composer package name (maker decision, 2026-11-25)

1. `scripts/prefix-rename/mapping.yaml`: added the `psl-2-5` row `theme-starterkit-composer-name` (`old: 'sek/starterkit'`, `new: 'sekeditor/starterkit'`, `class: tooling`, `match: literal`, note citing the maker decision). `scripts/prefix-rename/allowlist.yaml`: deleted the `starterkit-composer-name` rule. Before the edit to the theme, `npm run check:prefix -- --slice psl-2-5` printed exactly `site/web/app/themes/starterkit/composer.json:2: sek/starterkit [theme-starterkit-composer-name psl-2-5]` and `psl-2-5: 1 hit`. After: 0.
2. `site/web/app/themes/starterkit/composer.json` line 2 now `"name": "sekeditor/starterkit"`.
3. Lock: compose file `docker/free-site/docker-compose.yml` has the `php-cli` service mounting `../../site` at `/var/www/html`; `composer --version` in the container: **Composer version 2.9.5 2026-01-29** (PHP 8.2.30). Before the update `composer validate --no-check-publish` exited 2 ("lock file is not up to date", as the prompt predicted: the hash was stale before my edit). `composer update --lock --no-install` ran, `composer validate --no-check-publish` then reported `./composer.json is valid` (exit 0). The lock diff held the `content-hash` line (`44f6472675bed6bac3a6361872f8cc0e` -> `f7e05e7109b32ca9f10b733e29962140`) **and a second change**: `vlucas/phpdotenv` v5.7.0's `source.url` and `dist.url` moved to `github.com/phpdotenv/phpdotenv` (a Packagist metadata drift, no version moved). Per the prompt (any other change is a stop: restore and record) I restored the lock with `git checkout -- composer.lock`, then hand-applied only the composer-computed `content-hash` line; `composer validate --no-check-publish` then exits 0 again and `git diff` shows exactly that one line (no `plugin-api-version` change). See D2.
4. `reconciliation.md` hand edits (reconcile.mjs not run): the `` `sek/starterkit` `` line now `row:theme-starterkit-composer-name`; Disposition summary `allow` 467, `row` 470; the dated sentence added under the summary with the R5-L2 wording. The header "Do not edit by hand" line is untouched. See D1.

## docs-site screenshot manifest

`docs-site/src/assets/screenshots/manifest.yaml`: 12 lines (9 `source.url` values plus 3 comment/description mentions): `sek-config` x3, `sek-config-edit`, `sek-pro-section-usage`, `sek-mass-migration` x4, `sek-global-sections`, `sek-global-sections-edit`, `sek-starter-install`, to their new slugs. Not committed (nested repo; the documentation step stages it). **Captures that show a URL bar: none.** The slugs appear only as capture-source URLs in the manifest and in YAML comments; the captures are `agent-browser` page-content or hand-cropped region screenshots. I opened `config-editor-section-list.png` and `premium-mass-migration-admin.png`: neither shows a browser frame or URL bar, only page content. No recapture is required; the committed PNGs are unaffected by the slug rename. (The slugs in the PNGs' on-page content, such as the WordPress menu, do not render the slug text.) With `--include-docs`, `--slice psl-2-5` shows no hit in `manifest.yaml`; the five remaining docs-site hits are other pages left for psl-5-1: `docs-site/src/assets/screenshots/RECIPE.md:166` (`sek/v1/usage`), `defining-sections/render-pipeline.mdx:27` (`sek/v1/render-content`), `schema-evolution/mass-migration.mdx:35,67,82` (`sek/v1/migrations`).

## E2E changed-value sweep

Method: `new5.txt` holds the 70 distinct `new` forms of the slice's rows (plus `sekeditor/v1`, `sekeditorp/v1`), and `rg -l -F -f new5.txt tests/e2e` matched 19 files: fixture view `fixtures/views/blocks/kitchen-sink-free.blade.php`; free specs `inactive-fields`, `kitchen-sink`, `migrations-editor`, `migrations-per-page`, `migrations-section-top-of-page`, `spot-check-clipboard-between-pages`, `spot-check-post-type-yaml-save`, `spot-check-section-yaml-save`; premium specs `kitchen-sink`, `mass-migration-admin`, `mass-migration-content-type-scope`, `migrations-content-type-tabs`, `migrations-recursive-descent`, `spot-check-live-preview-fragment-update`, `spot-check-post-type-yaml-save`, `spot-check-relational-dropdown-data-refresh`, `spot-check-section-yaml-save`; and `shared/section-editor-warning-diagnosis.md` (prose). Every spec lies under `tests/e2e/free` or `tests/e2e/premium`, the two projects I dispatched whole.

## Sweep counts

| Run | Before | After |
|---|---|---|
| `npm run check:prefix -- --slice psl-2-5` (default domain) | 1325 hits, 107 files (+1 for the new composer row) | 0 |
| `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5` | | exit 0, `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run check:prefix` (whole domain) | 1331 | **6** hits in 2 files, exit 1 (expected: psl-2-6 only, 6; psl-2-2/3/4/5 0) |
| `npm run check:prefix -- --include-docs --slice psl-2-5` | 18 hits, 5 files | 5 hits in 3 files, none in `manifest.yaml` (psl-5-1's pages) |
| `npm run check:prefix -- --include-docs` | | 79 hits in 18 files (psl-2-6 6, psl-2-5 5 in docs pages, rest psl-5-1 and later) |

## Gates

Each exit read from its own command.

1. `check:prefix` slices 2-2..2-5: exit 0. Full `check:prefix`: exit 1, **6 hits** (psl-2-6 only).
2. `npm run type-check` 0, `npm run lint` 0, `npm run type-check:pro` 0, `npm run test -- --run` 0 (135 files, 2468 tests), `npm run test:pro -- --run` 0 (17 files, 163 tests), `npm run check:free-source` 0 (277 files, 0 hits).
3. `make test` exit 0: free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1` (the existing skip, same as psl-2-2/3/4); Premium `OK (342 tests, 1736 assertions)`, no premium skip (the "skipping premium suite" line in the log is the recipe's echo text, as psl-2-4 noted). `make check-pot` exit 0 (free and Pro `.pot` up to date, no `.pot` change; none of this slice's names are gettext strings). `npm run check:schema` 0, `npm run lint:config` 0 (6 files), `npm run lint:config:field-types` 0 (38 + 1 files).
4. `npm run build:free` 0 (`main-ZxLgxEhh.js`), `npm run build:premium` 0 (`main-J_BPAy3B.js`, islands `globalSectionsList-DLlH6NW8.js`, `sectionUsageList-Bd6r3LSJ.js`, `massMigrationAdmin-BNmhs-2i.js`, `sectionsListUsageButton-BfcY5mXN.js`). Both dists newer than the last `src/`/`pro/src/` edit (`find src pro/src -newer <dist>/.vite/manifest.json` empty). `rg -g '!*.map'` over both `dist/`: the new tokens (`sekeditor/v1`, `sekeditorp/v1`, `sekeditorCurrentValues`, `sekeditor-preview`) present in free `main` and Pro `main` plus the four islands and `GlobalSectionField`/`ShortcodeField`/`GlobalSectionsTab`/`yoastIntegration` chunks; `sek/v1`, `sekCurrentValues`, `sek-preview/`, `wcpMass` absent.
5. `npm run release:free` exit 0 (`OK: every rule passed`), then `npm run release:pro` exit 0 (`OK: every rule passed`), never concurrent.
6. Reactivation as above; `make isAccessible SITE=free` and `SITE=premium`: HTTP 200 each.
7. Playwright sequentially: `npx playwright test --project=spot-check-free --output test-results/psl-2-5-free`: exit 0, 25 passed, 2 skipped (the existing premium-only chains, same as psl-2-3 and psl-2-4). `--project=spot-check-premium --output test-results/psl-2-5-premium`: exit 0, 33 passed.
8. agent-browser: see next section.

One comment-only edit (the Pro `RestController.php` docblock) was made after gate 3; `php -l` in the premium container reports no syntax errors, and the `check:prefix` slice gate was re-run (0 hits). I did not re-run `make test` for it.

## Browser results

Method: `agent-browser close`, then `open … --ignore-https-errors`, login `admin`/`admin`, every `admin.php?page=…` URL quoted. Screenshots (`--full`, absolute paths) in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-5/handoffs/screenshots/`: `premium-editor-loaded.png`, `premium-preview-roundtrip.png`, `free-preview-roundtrip.png`, `premium-sekeditorp-global-sections.png`, `premium-sekeditorp-section-usage.png`, `premium-sekeditorp-mass-migration.png`, `premium-sekeditor-config.png`.

- **Premium editor** (page 723 read-only, then a throwaway page 982 holding a copy of 723's `_sekeditor_data`): handles and globals as in the tables above. Finding: the premium dev site's active theme `starterkit` has no `global.yaml`, so Pro registers no `/global-sections` routes (the Global Section references show "Failed to…" and the REST fetch 404s); this is the pre-existing `$globalConfig === null` gate in Pro `RestController`, not the rename (psl-2-4 hit the same and used `sage`). I switched the premium theme to `sage` for the global-section and save checks and restored `starterkit` afterwards.
- **Premium save round trip + live preview** (throwaway page 982, theme sage): added a Hero section, typed "PSL25 roundtrip heading" into Heading; the iframe POSTed `/sekeditor-preview/982/fragments` (status 200); Save Draft; `wp post meta get 982 _sekeditor_data` contains `PSL25 roundtrip heading`, `_sek_data` is empty (0 bytes). Page deleted (`wp post delete 982 --force`).
- **Free save round trip + live preview** (throwaway page 544, theme starterkit-classic): Hero headline "PSL25 free roundtrip"; two `/sekeditor-preview/544/fragments` POSTs, both 200; `_sekeditor_data` contains it, `_sek_data` empty; page deleted.
- **Admin pages** (both sites): every renamed slug loads, each old slug no longer resolves, the Pro islands mount and call `sekeditorp/v1` (tables above). `sekeditorp-licence` (Freemius) loads at its new slug.
- **Restored**: premium theme back to `starterkit` (`wp theme list` confirms), free theme was never changed (`starterkit-classic`), `agent-browser close` run, both throwaway pages deleted, no committed fixture written.
- Yoast itself is inactive on both dev sites, so the Yoast bridge is evidenced by the writer and reader names (`sekeditorCurrentValues` in `App.tsx` and `integrations/yoast/index.ts`, unit tests green) and the live `typeof` probe, not by a Yoast scan.

## Files changed

Tracked, grouped by stratum (112 in the monorepo, 1 in docs-site):

- Free runtime and tests under `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/`: `section-editor-kit.php`, `includes/` (`RestController`, `AssetLoader`, `AdminPages`, `PreviewController`, `MetaBox`, others), `tests/`.
- Pro runtime and tests under `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/`: `section-editor-kit-pro.php`, `includes/RestController.php`, `includes/AdminPages.php` (also the 46-line localization deletion), `includes/AssetLoader.php`, `includes/Bootstrap.php`, `admin/global-sections-edit.js`, `tests/`.
- TypeScript: `src/` (App.tsx, preview, yoast integration, PreviewPanel, clipboard/render/shortcode callers, tests) and `pro/src/` (mass-migration, usage, global-sections, tests).
- E2E: `tests/e2e/` free, premium and shared specs, `tests/e2e/shared/section-editor-warning-diagnosis.md`.
- Tooling and docs: `scripts/check-package.mjs`, `scripts/check-package-pro.test.ts`, `scripts/prefix-rename/mapping.yaml`, `allowlist.yaml`, `reconciliation.md`, `README.md`, `features-summary.md`, `operations/accounts.md`, `operations/release-pro.md` and the other prose files the sweep touched.
- Themes (three paths): see "State for psl-2-6".
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` (nested repo).
- Untracked: `.../tasks/psl-2-5/handoffs/screenshots/` (new).

## State for psl-2-6

**Theme paths changed by this task (psl-2-6 must confirm these trees are committed and clean before it builds the kit ZIP):**

- `/data/projects/wp-component-editor/site/web/app/themes/starterkit/composer.json` (name `sekeditor/starterkit`)
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit/composer.lock` (`content-hash` line only)
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit-classic/inc/helpers.php` (docblock prose `sek_url()` -> `starterkit_classic_url()`)

No `sage` file changed, no `sage`/`starterkit` runtime PHP or Blade change was needed in this slice (their hooks were psl-2-4's). `git status --short site/web/app/themes` shows exactly those three `M` entries and nothing untracked. The kit ZIP is not rebuilt here.

Other notes for psl-2-6: the three remaining docs-site pages and `RECIPE.md` (five `psl-2-5` hits under `--include-docs`) are psl-5-1's; `commands.json` `browser-testing.sek-preview-payload-capture` still names the old route and `__sekCaptures` in prose (psl-2-6); the unused `wordpress_free` / `wordpress_premium` databases still hold old data names (not read by anything). Premium dev site: `starterkit` theme has no `global.yaml`, so Pro's global-sections routes only register under `sage` (pre-existing). Pro's two `wcp` leftovers in tooling (`allowlist.yaml` / `reconcile.mjs` prose about `wcp`) are tooling, not domain hits.

## Deviations

- D1: **`reconciliation.md` hand-edited, `reconcile.mjs` not run, for the starterkit Composer-name row.** `pre_approved: true` (the prompt: "Do not run `reconcile.mjs` … Edit `scripts/prefix-rename/reconciliation.md` by hand instead, with three edits … Record the hand edit in the deviation"), `budget_counted: false` (the maker's decision of 2026-11-25). The new mapping row `theme-starterkit-composer-name` (`sek/starterkit` -> `sekeditor/starterkit`, `class: tooling`, `assigned_task: psl-2-5`) is a row added beyond the 73 in the mapping; it had exactly one hit before the rename. The evaluator's total arithmetic should read 74 psl-2-5 rows (73 + 1), the allowlist one rule shorter, and the file's Baseline tables as psl-2-1's, taken before this row.
- D2: **Composer lock refresh produced an extra change, so the lock was restored and only the `content-hash` line was hand-applied.** `pre_approved: false`, `budget_counted: true`. `composer update --lock --no-install` (Composer 2.9.5) changed `vlucas/phpdotenv` v5.7.0's `source.url` and `dist.url` to `phpdotenv/phpdotenv` besides the hash; the prompt says any change beyond the `content-hash` line (and `plugin-api-version`) is a stop: restore and record. I restored the lock and applied only the composer-computed hash (`f7e05e7109b32ca9f10b733e29962140`), which `composer validate --no-check-publish` accepts (exit 0). No package version moved. A future refresh that wants the URL move can accept it deliberately.
- D3: **Pro `RestController` docblock rewritten by hand.** `pre_approved: true` (the `rest-sek-pro-v1` row's note: "the split makes the sentence wrong, so psl-2-5 rewrites the docblock with the namespace"), `budget_counted: false`. The mechanical substitution produced "does NOT introduce a sekeditorp/v1 parallel namespace", which is false after the split; replaced by "Pro's routes live in their own sekeditorp/v1 namespace, split from the free plugin's sekeditor/v1 (spec decision D6)."
- D4: **`docs-site` pages other than the manifest left at old names** (RECIPE.md, render-pipeline.mdx, mass-migration.mdx: five `--include-docs` hits). `pre_approved: true` (prompt: "Docs-site pages other than the screenshot manifest are psl-5-1's"), `budget_counted: false`.
- In-scope fixes (not deviations): the three `*-family-prose` regex rows keep the literal `*` after the span; the Pro/free split of the bare `sek/v1` row is by plugin path; the browser checks used the `sage` theme on the premium site temporarily (restored).

## Coordination notes

- psl-2-6 owns the theme-tree check above, `commands.json` prose, and the kit ZIP rebuild; it needs this task's theme edits committed first.
- psl-5-1 owns the five remaining docs-site `--include-docs` hits listed above.
- Interface assumptions: PHP emit and JS read pairs for REST namespace, handles, page slugs, `sekeditorpMassMigration`, `sekeditorCurrentValues` and the preview route are renamed in the same edit set; the bundles were rebuilt before the browser steps.

## Lessons applied

- **string-rename-breaks-value-asserting-e2e-specs**: swept the whole `tests/e2e/` tree by the stable substring of every new value (19 files matched), then confirmed every matched spec lies under `tests/e2e/free` or `tests/e2e/premium` and ran both projects whole (25 passed + 2 skipped, 33 passed).
- **bundle-rebuild-precondition-for-typescript-regressions**: `npm run build:free && npm run build:premium` before any browser step; checked `src/`/`pro/src/` has nothing newer than the dists, and content-grepped the island chunks (`globalSectionsList-*`, `sectionUsageList-*`, `massMigrationAdmin-*`, `sectionsListUsageButton-*`) for `sekeditorp/v1` present and `sek/v1` absent, not just `main-*`.
- **negative-enqueue-assertion-discipline**: the renamed PHPUnit enqueue tests keep their paired positive and negative assertions (`AdminChromeEnqueueTest::test_nothing_enqueues_on_non_sekeditor_screen_edit_php`, Pro `AssetLoaderTest::…does_not_enqueue_on_non_sekeditor_hook`), only names and screen ids changed; in-browser the non-target pages (`sekeditor-config-settings`, `sekeditor-help-resources`) show no editor/admin-chrome handle.
- **cross-source-schema-parity**: listed each wire name with its PHP and TS sides in the route, handle, slug and window-global tables above and confirmed every pair matches (live: PHP-emitted ids and URLs read by the browser; `rg` for any leftover old form returns only allowlisted DOM ids).
- **handoff-runtime-read**: read psl-2-4's `generator-result-1.md` ("State for psl-2-5") and the live `mapping.yaml`; took scope from the 73 `assigned_task: psl-2-5` rows (the prompt's lists were advisory, e.g. `sek-pro-licence`, `test_sekpro_`, `_sek_r` came from the mapping).
- **sequential-single-file-reshape**: the two main plugin files, both `AdminPages.php`, both `AssetLoader.php` and the Pro `RestController` were edited by earlier slices; I read psl-2-4's "State for psl-2-5" first, used the checker's row-driven span replacement so earlier slices' forms stay untouched, and wrote "State for psl-2-6" above.
