# Generator: psl-2-5 — Rename slice 4: REST namespaces (Pro split), script and style handles, admin page slugs and screen ids, the preview route and query vars, window globals

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator executing one slice of a ledger-authorised total rename that crosses PHP, TypeScript and the e2e suite. Follow `.context/praxis/templates/generator/refactor.md` § Ledger-Authorised Rename Sub-Variant (the `assigned_task` column is your authorisation contract; PHP-emit/JS-read pairs are atomic; the pre-substitution cross-check is mandatory) and its § How to Work and § Boundaries. One clause does not apply: the sub-variant's "flip each owned row's status to `done` and update the ledger's Sweep Record". This mapping has no status field and no Sweep Record; the `check:prefix -- --slice` counts are the record. Never edit an existing row; only add a row for a straggler. You run the slice's gates yourself; the evaluator re-runs them.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `DOCS` = `docs-site` (a nested repo; commit with `git -C docs-site …`).

## Why this task exists

Spec D5/D6: free's REST routes move to `sekeditor/v1`, and Pro's routes split onto their own `sekeditorp/v1`. Free `sek-*` handles become `sekeditor-*` and Pro `sekpro-*` handles become `sekeditorp-*`. The admin page slugs (`sek-config*`, `sek-help-resources`, `sek-starter-install`; Pro's `sek-pro-*` and Pro's plain `sek-*`), the screen ids WordPress derives from them and the help-tab ids follow. The preview route `sek-preview/…` and its query vars move to `sekeditor-preview/…` and `sekeditor_preview_*`. The window globals `sekCurrentValues` and `__sekPreviewCleanup` become `sekeditorCurrentValues` and `__sekeditorPreviewCleanup`. Pro's three dead `wcp*` localizations are dropped, and `wcpMassMigration` becomes `sekeditorpMassMigration`. These are wire names: each one is written on one side of the PHP↔JS boundary and read on the other.

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lesson `handoff-runtime-read`):

- **psl-2-1**: `scripts/prefix-rename/mapping.yaml`. **Your scope is exactly the rows with `assigned_task: psl-2-5`**, authoritative over this prompt's examples. That includes:
  - the `drop: true` rows;
  - the `scripts/check-package.mjs` Tier A row;
  - every prose-only form that occurs in a theme file under `site/web/app/themes/`. psl-2-1's rule routes those here, because psl-2-6 rebuilds the kit ZIP and needs the theme edits **committed by this task** with clean theme trees. The allowlist, the baseline counts, and the slice rule (you rename every occurrence of your rows across the sweep domain, prose included). psl-2-1's Coordination notes: renaming a Tier A entry re-opens `check:free-source`'s `orphaned` exclusion measurement (lesson `detector-must-not-contain-its-own-token`, token-list-reuse facet).
- **psl-2-2**, **psl-2-3**, **psl-2-4**: the earlier slices (namespaces, functions and constants, hooks and stored names; the dev databases now hold `_sekeditor_data` and the renamed tables), their "State for psl-2-5" notes, rows they added, and their deviations.

Read the current state of every file below before changing it. Line numbers are advisory; locate by identifier.

## Read first (runtime-read list)

- REST: `FREE/includes/RestController.php` (`private const NAMESPACE = 'sek/v1'`), `PRO/includes/RestController.php` (its own `NAMESPACE = 'sek/v1'`, which this slice splits to `sekeditorp/v1`); every JS caller in `src/` and `pro/src/` (`apiFetch({ path: '/sek/v1/…' })`, `restRoot` joins); e2e specs and helpers; PHPUnit route assertions.
- Handles: `FREE/includes/AssetLoader.php` (`sek-editor-script`, `sek-editor-style` and its `'sek-editor-style-' . $index` siblings, `sek-fonts`, `sek-admin-chrome`, `sek-yoast-integration` and its style siblings), the ESM `script_loader_tag` filter in `FREE/section-editor-kit.php`; `PRO/includes/AssetLoader.php` (its own `sekpro-*` handles, its dequeues of free's handles, its use of `sek-fonts`) and Pro's ESM filters in `PRO/section-editor-kit-pro.php`.
- Page slugs, screen ids and help tabs:
  - the `add_menu_page`/`add_submenu_page` calls in `FREE/includes/AdminPages.php` and `PRO/includes/AdminPages.php`;
  - every `admin_url('admin.php?page=sek-…')` build;
  - screen-id comparisons, which take three forms: `toplevel_page_sek-config`; `config-editor_page_sek-…` for the submenu pages (sections, content types, global sections, mass migration, `sek-pro-section-usage`); and `admin_page_sek-…` for the hidden pages (config-edit, starter-install, global-sections-edit). Each also appears in a `load-<screen id>` hook. The `config-editor_page_` prefix comes from the parent menu's title and does not change; only the slug part after it does;
  - help-tab ids (`sek-docs-*`, `sek-pro-docs-*`);
  - Freemius's `menu.slug` in Pro's main file;
  - the PHPUnit tests that assert screen ids (about 30 hits at research time).
- The preview route: `FREE/includes/PreviewController.php` (`REWRITE_PATTERN = 'sek-preview/(\d+)/(full|fragments|popup)'`, `REWRITE_REDIRECT` with `sek_preview_post_id` and `sek_preview_mode`, `registerQueryVars`), `src/components/PreviewPanel.tsx` (builds `${base}/sek-preview/${postId}/full`), `pro/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (POSTs to `/sek-preview/{postId}/popup`), and their tests (`src/preview/preview.test.ts`, `src/components/PreviewPanel.test.tsx`).
- Window globals: `src/App.tsx` (declares and writes `window.sekCurrentValues`), `src/integrations/yoast/index.ts` (reads it), `src/preview/preview.ts` (`__sekPreviewCleanup` on its window type); `PRO/includes/AdminPages.php` (`wp_localize_script` of `wcpGlobalSectionsList`, `wcpSectionUsageList`, `wcpSectionsListUsageButton`, `wcpMassMigration`), Pro's readers of `wcpMassMigration` under `pro/src/admin/mass-migration/` and their tests (which also use `WCP_GLOBAL` and `setupWcpMassMigration`; follow the mapping for those), and the e2e specs that read it.
- `scripts/check-package.mjs` `TIER_A_IDENTIFIERS` (it lists `wcpMassMigration`; `sekGlobalSectionsRow` and `sekSectionsListRow` are `data-sek-*` dataset keys and stay, per the allowlist). `scripts/check-free-source.mjs` imports this list (`EXCLUDED_TOKENS` holds `orphaned` with measured evidence).
- `DOCS/src/assets/screenshots/manifest.yaml`: entries that name admin page slugs.
- `.context/praxis/config/commands.json` → `browser-testing.sek-preview-payload-capture` (the iframe fetch-capture snippet; its prose names the old route until psl-2-6) and `browser-testing.click-hang`.
- `.context/praxis/diagrams/preview/initial-load-sequence.md` (the preview handshake, for orientation).

## What to do

### 0. Bring the stacks up

`make up SITE=free && make up SITE=premium`. The reactivation and the browser steps need the containers. `make up` makes no request to WordPress.

### 1. Pre-substitution cross-check

Enumerate the distinct case-insensitive forms in the files you will touch and diff them against the mapping. Confounders that look like your rows and stay (allowlist): the CSS class `sek-preview-error`, the `data-sek-preview` attribute and every other `data-sek-*`, `sek:*` events and postMessage types, the `sek-selector-view` localStorage key, `window.sekInit` / `sekDestroy`, CSS classes such as `sek-section`, the dataset keys `sekGlobalSectionsRow` / `sekSectionsListRow`, file names. The route row is the path form (`sek-preview/` and `/sek-preview/`), never a bare `sek-preview` that also matches the CSS class. Each handle and slug row is an exact literal. Record the cross-check.

### 2. The rename, by atomic group

Each group moves in one edit set, PHP and every reader together:

- **Free REST** to `sekeditor/v1`: the namespace constant, every JS `path`, every e2e request, every PHPUnit route.
- **Pro REST split** to `sekeditorp/v1`: Pro's constant and every caller of a Pro route (global sections, usage, migrations) in `pro/src/`, `PRO/admin/`, e2e and tests. A caller of a Pro route left on `sekeditor/v1` 404s; a caller of a free route moved to `sekeditorp/v1` 404s too. Build a table of every route with its namespace before and after, and check every caller against it.
- **Handles**, free and Pro, including Pro's dequeues of free's handles (a dequeue of an old name silently stops dequeuing, so free's editor and Pro's both load) and the ESM filters' handle comparisons.
- **Page slugs**, screen ids, `admin_url` builds, help-tab ids, Freemius `menu.slug`, and the docs-site screenshot manifest's slugs (a docs-site edit; record which captures show a URL bar, since recapture is required only where a capture shows an old slug).
- **The preview route and query vars**: `REWRITE_PATTERN`, `REWRITE_REDIRECT`, `registerQueryVars`, `PreviewPanel.tsx`, `MassMigrationPreviewDialog.tsx`, their tests. The rule is added on every `init` (`FREE/section-editor-kit.php` calls `registerRewriteRule`). But WordPress serves it only after the `rewrite_rules` option is re-flushed, and that happens only in `PreviewController::onActivation`. So after the PHP edit, on both dev sites, either reactivate both plugins (premium: Pro off, free off, free on, Pro on) or run `wp rewrite flush`. Otherwise the new route 404s. Record which you used.
- **Window globals**: `sekCurrentValues` writer and the Yoast reader; `__sekPreviewCleanup`; the three dead `wcp*` localizations deleted outright (with their now-unused PHP data builders, if nothing else reads them; prove "unused" with `rg`); `wcpMassMigration` renamed in PHP, in Pro's readers and tests, in e2e, and in `TIER_A_IDENTIFIERS`.

**The starterkit Composer package name (maker decision, 2026-11-25).** psl-2-1 allowlisted `"sek/starterkit"` (`site/web/app/themes/starterkit/composer.json:2`, rule `starterkit-composer-name`) and raised it as `decision: needed`; the maker chose the rename. It is a theme-tree edit, so it lands here, committed with the other theme edits before psl-2-6 rebuilds the kit ZIP:

1. In `scripts/prefix-rename/mapping.yaml`, add a `psl-2-5` row: `id: theme-starterkit-composer-name`, `old: 'sek/starterkit'`, `new: 'sekeditor/starterkit'`, `class: tooling`, `match: literal`, with a note citing the maker decision. Delete the `starterkit-composer-name` rule from `scripts/prefix-rename/allowlist.yaml`. Do not run `reconcile.mjs`: mid-phase it reports every already-renamed form (and psl-2-1's own checker and test files, untracked when it ran) as UNRESOLVED, exits 1, and overwrites psl-2-1's baseline tables. Edit `scripts/prefix-rename/reconciliation.md` by hand instead, with three edits: on the `` `sek/starterkit` `` form line (line 1123 at task creation), change the disposition from `allow:starterkit-composer-name` to `row:theme-starterkit-composer-name`; in the Disposition summary, change `allow` 468 to 467 and `row` 469 to 470; and add one dated sentence under the summary citing the maker decision of 2026-11-25. Record the hand edit in the deviation. Before the rename, `npm run check:prefix -- --slice psl-2-5` reports this row with exactly one hit (no other row covers the span: `prose-bare-sek-slash` requires a non-word character after `/`). Record the row as a deviation with `pre_approved: true` and `budget_counted: false` (the maker's decision), so the evaluator's total arithmetic can adjust for it.
2. Change the `name` in `site/web/app/themes/starterkit/composer.json` to `sekeditor/starterkit`.
3. Refresh the lock's `content-hash`, which covers the root package name: `docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html/web/app/themes/starterkit php-cli composer update --lock --no-install`, then the same `exec` with `composer validate --no-check-publish`, which must not report the lock as out of date. The free compose file mounts `site/` at `/var/www/html`; confirm the `php-cli` service name in that file before running, and record `composer --version` from the container. The lock is already stale before your edit: its `content-hash` is the hash of the theme's earlier `sek/fieldwork` composer.json (the theme was renamed without a lock refresh), so `composer validate` reports it out of date even before the rename; do not attribute that to the rename. `git diff -- site/web/app/themes/starterkit/composer.lock` shows only the `content-hash` line, plus `plugin-api-version` if the container's Composer differs from the lock's 2.9.0; any other change (a package version moved) is a stop: restore the lock and record it.

**The Tier A list must follow the rename**, or the premium-leak check quietly weakens: `check-package.mjs` would search free's ZIP for a name that no longer exists anywhere. Then re-measure `check:free-source`'s exclusion: run `npm run check:free-source`, `rg -o -w -F orphaned src | wc -l` (hits) and `rg -l -w -F orphaned src | wc -l` (files), and confirm the `EXCLUDED_TOKENS` evidence string (`orphaned`, 22 whole-identifier hits in 14 free files at psl-1-6, the same two counts at task creation on 2026-11-25) still matches. Re-read the hits too: an exclusion is valid only while every hit is generic free code. Update the evidence comment if the count changed, and record the re-measure.

### 3. Sweep to zero

`npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5` exits 0, and `npm run check:prefix -- --include-docs --slice psl-2-5` shows no hit in `docs-site/src/assets/screenshots/manifest.yaml` (other docs-site pages are psl-5-1's). Record the counts. A row-less straggler gets a new mapping row with `assigned_task: psl-2-5` and is recorded as a `budget_counted: true` deviation.

## Gates you run yourself (sequential)

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5` (exit 0); `npm run check:prefix` (record the total).
2. `npm run type-check`, `npm run lint`, `npm run type-check:pro`, `npm run test -- --run`, `npm run test:pro -- --run`, `npm run check:free-source`.
3. `make test` (both suites, no premium skip line), `make check-pot` (regenerate with `make make-pot` if stale, reading the diff), `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`.
4. `npm run build:free && npm run build:premium` **before any browser step** (lesson `bundle-rebuild-precondition-for-typescript-regressions`: the browser runs the bundle, not the source). Confirm both dists are newer than the last `src/` or `pro/src/` edit.
5. `npm run release:free`, then `npm run release:pro` (never concurrently).
6. Reactivate both plugins, or run `wp rewrite flush`, on both sites (above). Then `make isAccessible SITE=free`, `make isAccessible SITE=premium`.
7. Playwright **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`). First sweep `tests/e2e/` for every renamed value as a stable substring (REST paths without their route suffix, handle stems, slug stems, `sek-preview/`, the window-global names; lesson `string-rename-breaks-value-asserting-e2e-specs`); every matched spec must run. `npx playwright test --project=spot-check-free --output test-results/psl-2-5-free`, then `--project=spot-check-premium --output test-results/psl-2-5-premium`.
8. agent-browser on both sites (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`; quote every `admin.php?page=…` URL, `browser-testing.admin-url-quoting`): the page editor loads with its renamed handles (`document.querySelectorAll('script[id^="sekeditor-"]')` or the enqueued `<link id>`/`<script id>` tags) and no old handle; a save round trip (read back `_sekeditor_data`); **live preview**: the iframe POSTs to `/sekeditor-preview/<id>/…` and renders (capture with `commands.json` → `browser-testing.sek-preview-payload-capture`, patching the iframe's `contentWindow.fetch`); the **Yoast bridge** reads `window.sekeditorCurrentValues` (evaluate `typeof window.sekeditorCurrentValues` in the editor page, and that `window.sekCurrentValues` is undefined); every renamed admin page loads at its new slug, and an old slug no longer resolves. On the premium site: the four Pro islands mount (Global Sections list, Section usage, the usage button on the config editor, Mass migration, at their new slugs), Pro's REST calls go to `sekeditorp/v1` (read one request's URL in the network log or with a fetch patch), and only one editor bundle loads (Pro's dequeues still hit free's renamed handles). Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/`.

## Boundaries

- Rename only `psl-2-5` rows. Docs-site pages other than the screenshot manifest are psl-5-1's.
- Never stage or commit (the documentation step builds the monorepo and docs-site staging lists); never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[string-rename-breaks-value-asserting-e2e-specs, bundle-rebuild-precondition-for-typescript-regressions, negative-enqueue-assertion-discipline, cross-source-schema-parity, handoff-runtime-read, sequential-single-file-reshape]`. Read each detail file. `sequential-single-file-reshape`: read psl-2-4's "State for psl-2-5" note for the current shape of the files every slice edits, and write your own "State for psl-2-6". `negative-enqueue-assertion-discipline`: PHPUnit enqueue tests that change handle names keep their paired positive and negative assertions, and the negative still runs on a non-target screen under the renamed screen ids. `cross-source-schema-parity`: the REST route table and the window-global names are cross-language mirrors; list each name with its PHP and TS sides and confirm they match.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the cross-check; the route table (route, namespace before and after, every caller); the handle, slug and window-global tables with both sides; the dropped localizations and the proof they were unused; the Tier A change and the `check:free-source` re-measure; the docs-site manifest edit and the captures that show a URL bar; the reactivation; the e2e changed-value sweep; the sweep counts; the `## Gates` section; the browser results; a "State for psl-2-6" note that lists every theme path you changed (psl-2-6 checks those trees are committed and clean before it builds the kit ZIP); a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

From `handoffs/task-creation-review-5.md` (round 5, approved):

- **R5-L2.** Make the dated sentence you add under `reconciliation.md`'s Disposition summary say: "Hand-edited by psl-2-5 on <date> for the maker decision of 2026-11-25 (`reconcile.mjs` is not rerun mid-phase; see psl-2-5's deviation). The per-stratum checker hits and the Baseline table are psl-2-1's, taken before row `theme-starterkit-composer-name`; under the current contract theme-starterkit, the full domain and `--slice psl-2-5` (with and without `--include-docs`) each read one more." Leave the file's header line ("Do not edit by hand …") unedited. "Record the hand edit in the deviation" means the row's deviation described in the next sentence.
- **R5-L3.** The lock's `plugin-api-version` (2.9.0) is Composer's plugin-API version, not the release `composer --version` prints. A `plugin-api-version` line in the lock diff is acceptable when the container's Composer has a different plugin API; record `composer --version` either way.
