# Feature: Public Source Launch (indexed sites, a self-updating GitHub plugin, a public source snapshot)

## Problem Statement

Section Editor Kit (SEK) is live but quiet. The marketing site and docs site are deployed behind a noindex header, and the free plugin 1.0.0 is downloadable only from the public release mirror `worldofth/section-editor-kit`, which carries the built artifact and no source. The maker needs public, inspectable proof of a year's work for job hunting: sites that search engines can find, a free plugin that behaves like a maintained product, and a public repo that shows the free source, its build tools, and the AI-driven praxis workflow that built it.

Three things block that today. Pro's editor code is threaded through the shared `src/` behind compile-time flags, so the free source cannot be published without publishing Pro. The plugin's `sek` prefix is three characters, which wp.org's review rules now reject; renaming it after launch would put churn into indexed docs and a public repo, so it is renamed first. And the free plugin has no updater, so a GitHub install never hears about a new release.

This spec takes SEK from quiet to public without wp.org:

- Free and Pro source are separated: free stays in root `src/`, Pro's TypeScript moves to root `pro/src/`, and free's editor gains small registries that Pro registers into.
- Every PHP and PHP-registered identifier moves from `sek` to `sekeditor` (Pro: `sekeditorp` / `SEKEditorPro\`), across both plugins, the themes, the docs and the tests.
- The free packager produces per-channel builds. The GitHub channel carries an `Update URI` and a core-filter updater that reads an `update.json` release asset; the wp.org channel carries neither. Free 1.0.1 ships on the mirror.
- A new public repo, `worldofth/section-editor-kit-source`, is a scripted, fail-closed snapshot of the free source, the build tools and tests, the docs and marketing site sources, and the praxis records, which stand in for git history. It is re-exported at this spec's closure and again after the wp.org-compliance spec.
- Both sites drop noindex, submit their sitemaps to Search Console, verify share previews, and link to the source repo. DMARC is tightened when its reports allow, without holding the spec open.

wp.org submission is out of scope. A successor spec (wp.org compliance: database config mode, no theme writes, default page type, fallback renderer, submission) builds on this one. This spec leaves the codebase ready for it: a wp.org-channel build exists and passes Plugin Check, the prefix is done, and guideline 4 source access is met by the public repo. Freemius is deferred until the wp.org listing is live.

Research for this spec lives in `.context/praxis/research/`: `public-source-export-inventory.md`, `pro-free-source-split.md`, `sekeditor-prefix-rename-surface.md`, `wporg-review-practice.md` and `wporg-rules-gaps.md`. Two further files, `db-config-mode-current-state.md` and `db-config-mode-precedent.md`, were researched in the same session for the successor spec and are not inputs here.

## Decisions Register

These decisions were made by the maker during spec creation (2026-11-24) and are binding for task creation.

| ID | Decision |
|---|---|
| D1 | Two specs. This one launches the sites and the GitHub plugin and publishes the source; the successor makes the plugin wp.org-compliant and submits it. Freemius work waits until the wp.org listing is live. |
| D2 | Pro stays a private, unsold product. It is renamed and kept green on its suites, its `REQUIRES_SEK_VERSION` moves to 1.0.1, and it is not released or uploaded to Freemius. The contact form and mailbox stay as they are. The "all free / Extras / wind down" direction discussed on 2026-11-23 is void. |
| D3 | Source split layout: free stays in root `src/`; Pro's TypeScript moves to root `pro/src/`. Option A: Pro still builds one bundle containing free's source, registering into free's registries before init. No runtime extension bundle. |
| D4 | Free must not contain Pro code. Comments that name Pro history may stay. Free PHP's Pro-aware logic (`getGlobalContentTypeConfig`, the `SEK_PRO_PLUGIN_URL` reads, the hard-coded Pro field-types path) moves behind the existing PHP extension registry and a new editor-data filter. |
| D5 | Rename mapping (table in Data Models). PHP and PHP-registered names only: functions, namespaces, constants, hooks, options, post meta, transients, tables, nonces and form fields, REST namespaces, script/style handles, admin page slugs, the preview route and query vars, and localized JS globals. `sek()` becomes `sekeditor()`. Out of scope: CSS classes and variables, `data-sek-*`, `sek:*` events, `$sekAttr`, `window.sekInit` / `sekDestroy`, file and directory names, `.sek.yml`, the `sek` CLI, the text domains and slugs, and the Google Maps library's own callback. |
| D6 | Pro prefix: `sekeditorp_` (functions, hooks, options, tables), `SEKEditorPro\` (namespace), `SEKEDITORP_` (constants), `sekeditorp/v1` (REST, split from free's `sekeditor/v1`), `sekeditorp-*` (handles, page slugs, help-tab ids). The three dead `wcp*` localized globals are dropped; `wcpMassMigration` becomes `sekeditorpMassMigration`. Theme-owned helpers (`sek_image*`, `sek_resolve_attachment_id`, `sek_static_map`, `sek_download_url`) move to the theme's own prefix. |
| D7 | The rename ships as free 1.0.1. Assume zero users: no data migration for options, post meta or tables. |
| D8 | Channel builds. The free packager takes a channel. `github`: `Update URI: https://github.com/worldofth/section-editor-kit` plus the updater directory. `wporg`: no foreign `Update URI` and no updater code. A future `freemius` channel would carry its own. Plugin Check judges the `wporg` build. |
| D9 | Updater mechanism: core's `update_plugins_github.com` filter, guarded by plugin basename, plus a `plugins_api` filter for "View details". It reads `releases/latest/download/update.json` (no api.github.com), caches in a site transient, fails soft, and validates the package URL. No third-party updater library. |
| D10 | Releases stay on the mirror `worldofth/section-editor-kit`. The source repo is new: `worldofth/section-editor-kit-source`. |
| D11 | The source repo is a snapshot, not the source of truth. The monorepo remains the source of truth. The repo's history is the praxis record, explained in its README; git history is not exported. Commits are one initial snapshot plus one per re-export, authored with the maker's GitHub noreply address. |
| D12 | Export contents follow `public-source-export-inventory.md` with the maker's rulings. Excluded: the jobs spec, framework, dispatch skill, research and `plans/jobs/`; the go-live spec, its research and the go-live topology and jobs diagrams; the `premium-architecture-and-section-tools` spec and its research; `operations/`; the Pro plugin, `pro/`, Pro scripts, Pro e2e tests and fixtures, the premium Docker sites; the discovery files `subjects/wp-component-editor/sessions/dharma-v1.md` and `syntheses/identity.md`; the five audit `baseline/git-stat-recent.txt` files; `public-source-export-inventory.md`. Included: everything else classified INCLUDE, the `release-pipeline.md` diagram, `docs-site/` and `marketing-site/` as plain directories from their own `git ls-files`. `completed.yaml` is filtered to drop the excluded specs' entries. Dev hostnames on the maker's domain are accepted. |
| D13 | Licence: GPL-2.0-or-later for the whole source repo, one root `LICENSE`. Third-party items keep their own licences. |
| D14 | README: story-led. It explains that the praxis records are the history, links both sites, and gives a guided tour through the `live-preview-lifecycle` spec. No wp.org submission details. |
| D15 | Re-export is a designed-for operation: the export runs at the 1.0.1 release, at this spec's closure, and after the successor spec. Paths added since the last run fail closed until classified, and the reproducibility gate compares against the current release for its channel. |
| D16 | Launch scope: `operations/launch.md` Blocks B (noindex off), C (Search Console and sitemaps) and D (share previews), preceded by go-live follow-up L-1 (`*.netlify.app` redirects, `actions/*` to `@v5`). Go-live follow-up W-4 (free release gates) folds into the 1.0.1 release. |
| D17 | DMARC does not hold the spec open. Block E's `quarantine` runs in the launch phase only if 2 to 4 weeks of clean reports exist by then; otherwise it is handed on. `reject` is always handed on. Follow-up records the dates and what to watch for; a problem becomes a new spec. |

## Epistemic Humility

### What We Know (HIGH confidence)

- Pro gating in the editor is one compile-time flag, `__FEATURE_FIELD_GLOBAL_SECTION__`, used in `App.tsx`, `ComponentSelectorModal.tsx` and `FieldRenderer.tsx`, plus four Vite inputs for the Pro admin islands. The two build profiles differ only by `global-sections`. Pro's PHP already lives in its own plugin, and Pro's `AssetLoader` dequeues free's editor handles and enqueues its own full build (`pro-free-source-split.md` §§1–3).
- Free's editor has no JS extension mechanism today. The PHP side has `sek/register_extensions` at priority 5 and `sek/render_global_section` (lesson `wp-cross-plugin-hook-contract`).
- A free-only checkout does not build or test today: the default Vite profile is premium, the default `outDir` is Pro's `dist/`, dev/test defines enable the global-sections flag, shared tests import Pro modules, `export-docs-links` scans Pro's `includes/`, and the e2e global setup requires both Docker sites.
- The rename surface is about 3,500 occurrences across free plugin code (about 340), Pro code (about 320), the three themes (about 320), docs-site (84), JS, e2e and PHPUnit tests, and tooling. Composer's lock autoload block for `sek-core`, the dev autoload files, and both `.pot` files must be regenerated. `plugin-check.sh`, `export-docs-links.mjs`, `pro-test-build.mjs` and the check-package Tier A list hard-code old names (`sekeditor-prefix-rename-surface.md`).
- Plugin Check's prefix scanner discards candidate prefixes shorter than four characters, so it enforces nothing for `sek` today and will enforce `sekeditor` after the rename.
- An `Update URI` pointing anywhere but `wordpress.org/plugins/{slug}` is a severity-9 Plugin Check error that blocks upload; the wp.org importer and update API also refuse it. Code patterns such as `site_transient_update_plugins` are flagged too (`wporg-rules-gaps.md` Q1).
- `update_plugins_{hostname}` fires for every plugin whose `Update URI` shares the hostname. Core reads `version`, `package`, `url`, `tested`, `requires_php` and friends from the callback's return (`wp-includes/update.php` L508–607).
- `releases/latest/download/<asset>` redirects to a signed URL that expires in about an hour, so the `package` field must be the stable `releases/download/{tag}/section-editor-kit.zip`. The 1.0.0 release ZIP unzips to `section-editor-kit/`.
- GitHub releases on the mirror are immutable: every asset, `update.json` included, must be on the draft before publishing.
- The working tree holds untracked secrets and personal files (`.env` with the Freemius secret key, `site/.env`, CVs under gitignored jobs folders, Pro ZIPs in `build/`, Playwright session cookies). An export must start from `git ls-files`.
- `p=none` DMARC went live on 2026-11-18. WordPress 7.2 ships on 2026-12-08.

### What We're Assuming (MEDIUM confidence)

- Option A keeps a single React, context, sonner and query-client instance, because Pro's bundle is one module graph that includes free's source, and Pro's existing Vitest and e2e suites will catch regressions from the split.
- The free build is byte-reproducible from a fresh clone of the export at a different path after a fresh `npm ci`.
- A zero-hit `rg` sweep against an explicit allowlist, plus Plugin Check with prefixes enforced, proves the rename complete.
- `releases/latest/download/update.json` is reliable at core's update-check frequency; asset-download rate limits are unpublished.
- The privacy scan's value list (the maker's email addresses and the values of the `.env` secrets) covers every personal or secret value left in the include set.
- Every bundled asset in the include set (the 12 demo images, the kit ZIP, fonts, the `agent-browser` skill) may be redistributed in a public repo.
- The docs-links contract (`docs-links.json`) stays byte-stable through the rename, because it holds paths and keys, not identifiers.
- Readers accept dangling links into excluded material when the README explains the exclusions.

### What We Don't Know (Questions to resolve)

- Whether the suspected `InsertionPoint` / `SectionPickerField` global-section bug is real (`pro-free-source-split.md` §2).
- Whether any docs-site page slug changes with the rename and so needs a redirect.
- Whether the feature-flag build-profile system still earns its keep once global sections are registered at runtime, or collapses to a single free profile.
- How long Search Console takes to accept both sitemaps, and whether the docs subdomain needs its own property beyond the Domain property.
- Whether the DMARC reports will be clean by the launch phase.

### How We'll Learn

- A browser check of the global-sections flow on the premium site before and after the split, and the full free and Pro suites.
- The rename sweep and a Plugin Check run on the `wporg` build.
- PHPUnit tests of the updater against a local `update.json`, then a live check on an installed GitHub-channel 1.0.1.
- The export's three gates on the first real run: privacy scan, ignore-rule parity, reproducibility.
- The launch blocks' live checks, which read served bytes (lesson `live-checks-read-served-bytes`).

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Option A keeps one React/context instance; Pro's suites catch split regressions | Assumed (medium confidence) | Refined | Phase 1 (psl-1-5, psl-1-6; refined at psl-1-review) | One `vendor-react` chunk in Pro's `dist/.vite/manifest.json` (42 entries, `_vendor-react-D9evxmuK.js`, imported by `pro/src/main.tsx` and all four admin islands; re-read at psl-1-6); a Pro `GlobalSectionsTab` `toast.error` (forced fetch failure) rendered in the page's single `[data-sonner-toaster]`, free's `<Toaster/>`, and Pro's orphan effect ran and rendered "This global section was deleted." through free's tree after a delete and reload; Pro Vitest (17 files, 163 tests), Pro PHPUnit (342 tests, 1736 assertions) and the premium Playwright project (33 passed) green, plus the free project (25 passed, 2 designed skips); psl-1-1's before-state and psl-1-5's browser checks across the editor, islands and preview. | Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers. Counterexample: psl-1-5 D1 (the `global-section` schema variant leaving free's generated schemas when the type left free's `FieldType` union) was caught by free's schema-freshness test (`scripts/lint-config.test.ts`), not by a Pro suite. Limits: no Pro-registered effect raises a toast today (the toast proof uses Pro's tab toast, and psl-1-4's probe-effect Vitest covers the effect path), and the free-only-stack Playwright run is unproven in Phase 1. |
| A2 | The free build is byte-reproducible from a fresh clone of the export | Assumed (medium confidence) | Confirmed | Phase 4 (psl-4-2) | psl-4-2's reproducibility gate, run for real with every gate on (`npm run export:source -- --dry-run --keep-stage`, exit 0, at `72fc9c98`; the stage holds the index, which equals HEAD): the stage committed in place (`git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed`, `tracked: 18423` = `files: 18423`), then `git clone`d into a second mkdtemp at a different path (`/tmp/export-source-clone-*`, asserted outside the repo; no `pro/`, no Pro plugin), plain `npm ci` (exit 0) and `npm run build:free` (exit 0) there with no `VITE_*` set; the github 1.0.1 asset downloaded and checked before any read (`reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes`); package-free's own strip applied to the build side only (`isStrippedDistPath`, `SOURCE_MAP_COMMENT_LINE`); exact file-set and byte compare: `dist_files: 36`, `dist_reference_files: 36`, `dist_equal: yes`. The validation token (`npm run export:source -- --dry-run`, a second fresh clone and `npm ci`) printed the same lines. | Confirmed for the free `dist/` only: a fresh clone of the export rebuilds it byte for byte as published in free 1.0.1 (github channel). No ZIP-level equality is claimed: at HEAD the github ZIP differs from the 1.0.1 asset by the unreleased psl-3-review M1 updater fix (`includes/Updater/GitHubUpdater.php`) and psl-4-2b's photo swap (`includes/DemoImporter.php`, `demo-content/images/gallery-03.jpg`), none of them a `dist/` input. `update.json` is not compared (comparable at `f3e071fb` only). No wporg comparison: the wporg 1.0.1 ZIP was never uploaded. |
| A3 | Zero-hit sweep plus Plugin Check prefix enforcement proves rename completeness | Assumed (medium confidence) | Refined | Phase 2 (psl-2-7; limit (4) added at psl-2-review) | A fresh enumeration independent of the inventory (psl-2-1's per-stratum `git ls-files` + `rg -o -i` command) reconciled 1159 distinct forms against psl-2-1's 1141: all 443 departed forms were `row:` forms, 461 arrivals were renamed forms or checker-test row ids, no new residue and no unrenamed residue; `npm run check:prefix` exit 0 (`clean: 0 hits`, 1029 files scanned) and each `--slice psl-2-2` to `psl-2-6` exit 0; the old-slug sweep read 198 hits with 0 uncovered after the F2 allowlist fix (`slug-prefixed-dom-names` extended, `repo-and-site-names` added); the Plugin Check 2.1.0 source read from the installed copy (`Prefix_Scanner.php:551,530,488,503-505,742-761`; `Prefixing_Check.php:110-111`); a planted control (`psl_planted_control_v2` in `includes/helpers.php`, `zzplant_starter_probe_v2` in `starter/sections/sek-hero.php`) reported in A, A_repo, V and V_repo; the real run (`release:free` then `plugin-check.sh`, exit 0) gave no prefix finding in A/A_repo and one accepted harness artefact in V/V_repo (`InvalidPrefixPassed` "sekeditor/theme", `includes/AdminPages.php:1`). | Refined: for PHP globals, the fresh reconciliation (no residue), the zero-hit sweep (exit 0) and enforced Plugin Check prefixes (planted control reported, stock passes A/A_repo 0 first-party items) together prove the rename complete. Limits: (1) Plugin Check judges PHP globals only, so wire names (REST namespaces, handles, slugs, screen ids, window globals, hooks, meta and option keys) rest on the sweep, the cross-plugin checks and the browser pass alone; (2) the harness's vendor-inclusive passes V and V_repo carry one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING because Plugin Check 2.1.0's `Prefix_Scanner` splits candidates on `_` and never on `/`, so the hooks `sekeditor/theme_directory` and `sekeditor/theme_uri` yield the invalid candidate (the maker kept the D5 `sekeditor/*` convention, psl-2-7 decision-1 option (a); documented at `scripts/plugin-check.sh:34-46`), and V also derives the third-party prefixes `composer`, `symfony`, `ctype` and `opis`, which loosens its first-party enforcement while Pass A stays the strict reviewer-faithful check; (3) Plugin Check never judges sek-core's namespaced classes, which only Pass V (prefix sniff) and K reach; (4) Plugin Check's scanner adopts any stem of 4 or more characters that recurs at or above its threshold as a valid prefix (`Prefix_Scanner.php:530,647-658`), so it cannot catch a consistently named residual family such as surviving `sekp_*` or `sek_pro_*` names; the `check:prefix` sweep is the only guard for those, and a planted control must use distinct, unrelated stems per plant or V adopts the plant stem (psl-2-review planted-control run: three plants sharing `zzreview` vanished from V and V_repo; three distinct stems were all reported). |
| A4 | `releases/latest/download/update.json` is reliable at update-check frequency | Assumed (medium confidence) | Refined; closed-with-deferral (behaviour at update-check frequency over time → follow-up.md) | Phase 3 (psl-3-6) | The verifier's `a4_live_fetch:` line and its Phase 3 and Phase 5 steps against the published free 1.0.1 (tag `1.0.1`, published 2026-11-27T09:36:50Z, `immutable: true`, two assets): the stable URL `releases/latest/download/update.json` answered first hop 302, chain 302, 302, 200, and the served file's sha256 `5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950` equals the release asset's digest; the file parses, names `1.0.1`, and its `package` URL answered 302, 200 with a sha256 equal to the ZIP's `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`. A throwaway WordPress 7.1.2 (`scripts/pro-sandbox.sh`, port 8089, Freemius egress HTTP 200) installed `releases/latest/download/section-editor-kit.zip`, then `wp_update_plugins()` after a transient delete read the live `update.json` through the updater and filed `no_update 1.0.1 slug=section-editor-kit` (`wp plugin list --fields=name,version,update` read `update none`), and "View details" rendered the Description and Changelog sections in the browser (screenshots under `tasks/psl-3-6/handoffs/screenshots/`). Teardown was port-probed (curl exit 7). | Refined: the live fetch works end to end through GitHub's redirect chain and the updater (one fetch, one day, status chain 302/302/200, digest equal, `no_update 1.0.1`). Limit: that is one observation, not reliability at core's update-check frequency over weeks, and GitHub's asset-download rate limits are unpublished, so behaviour over time is not observable in this task and is deferred to `follow-up.md` (psl-6-4: watch `update.json` fetch failures on GitHub-channel installs; the updater caches a failure for about an hour and fails soft); reopen as a new spec on evidence of failure. |
| A5 | The privacy scan's value list is complete for the include set | Assumed (medium confidence) | Pending | - | - | - |
| A6 | Every bundled asset in the include set is redistributable under the repo licence | Assumed (low confidence) | Refined | Phase 4 (psl-4-2; inputs psl-4-2a, psl-4-2b) | psl-4-2's asset-licence audit, enumerated from the export stage at `72fc9c98` (18,423 files; binary classes png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3), then by third-party markers and file headers, written to `release-source/THIRD-PARTY.md` (exported as `THIRD-PARTY.md`). Per class: the three plugin woff2 and four ttf fonts under OFL 1.1 (the `OFL-*.txt` and `OFL.txt` files beside them); the twelve demo photos under the Unsplash License, each Picsum record (`https://picsum.photos/id/<id>/info`, fetched 2026-12-01) linking an `unsplash.com/photos/...` page, after psl-4-2b (`72fc9c98`) replaced `gallery-03.jpg` (Picsum 1024, whose record linked only the photographer's site) with Picsum 1059 (Clark Street Mercantile, `https://unsplash.com/photos/vC-GqGbakJo`, record re-fetched 2026-12-01); Bedrock and Sage under MIT (`site/LICENSE.md`, `site/web/app/themes/sage/LICENSE.md`), the starter themes and kit ZIP under MIT (their `style.css` headers), shadcn/ui, Tabler Icons sprites and the `create-vite` logos under MIT (each package's licence and `npm view`), the PostHog loader under posthog-js's Apache-2.0 and MIT; `.claude/skills/agent-browser/` under Apache-2.0 (agent-browser 0.9.1), whose four locally changed files carry a section 4(b) change notice since psl-4-2a (`82b415f0`); every other image, ZIP and SVG first-party (git history, names). | Refined: every bundled asset in the include set may be redistributed in the public repo, but the third-party items are redistributed under their own licences (OFL 1.1, Unsplash License, MIT, Apache-2.0), not under the repo's GPL-2.0-or-later, and `THIRD-PARTY.md` lists each with its licence text; no asset was reclassified `exclude`. Two items needed a fix first (psl-4-2b's photo swap, psl-4-2a's change notices). Limits: the 1,015 `.context` screenshots were classified by directory and name, not viewed one by one; the downloadable kit ZIP and the two starter themes carry no MIT text of their own (only `style.css` headers); the published free 1.0.1 ZIP still carries the old `gallery-03.jpg` until the next free release. A later exclusion only shrinks the include set, so it cannot unsettle this row. |
| A7 | Zero users, so 1.0.1 needs no data migration | Assumed (high confidence) | Confirmed | Phase 3 (psl-3-6) | The verifier's `a7_migration:` line: no migration shipped. The 1.0.1 release adds no upgrade routine (`git diff d7d0ab72..f3e071fb` over the plugin's `includes/` and main file adds no `upgrade`, `db_version`, `version_compare` or `update_option` line; its additions are the `includes/Updater/GitHubUpdater.php` file and rename edits; the `dbDelta` hit is the doc comment of the existing clipboard-table creator under its renamed table) and `SEKEDITOR_VERSION` still feeds only asset cache-busters and Pro's version guards (`release-free.md` Block B). The 1.0.1 changelog entry, served in the sandbox's details modal, says "There is no compatibility layer, so the old names stop working, and anything saved under the old names is not carried over", and the release notes tell a 1.0.0 copy to do one manual update. | Confirmed: free 1.0.1 shipped with no migration routine and said so in its public changelog. Limit: the verify exercised a clean install only, so no upgrade from a 1.0.0 copy was run, and the zero-users premise itself was not measured (it rests on 1.0.0 having been public for about a week). |
| A8 | The docs-links contract stays byte-stable through the rename | Assumed (medium confidence) | Confirmed | Phase 2 (psl-2-3, psl-2-7) | psl-2-3 ran `npm run check:docs-links` after renaming `SEKEDITOR_DOCS_BASE_URL` and the exporter regex: `docs-links.json is up to date`, exit 0; psl-2-7 re-ran it today with the same line and exit 0, `git -C docs-site status --porcelain` empty, and `git -C docs-site log -- src/lib/plugin-links/docs-links.json` shows only `988b048` ([gl-3-4], 2026-10-15), so no commit touched the JSON during Phase 2 (`1c85efb0` to `b23b4f9f`, 2026-11-25). | Confirmed: the exporter's renamed constant and regex regenerate the committed `docs-links.json` byte-for-byte (exit 0 at psl-2-3 and psl-2-7), and the JSON was never edited during the rename. |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Flip a row to a terminal status in the task whose evidence settles it (lesson `flip-avl-row-at-validating-phase-not-closure`)
- Review at each phase review and at `review-spec` invocations
- Final review at closure

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Source split | Free's editor gains registries: field components, selector tabs, internal section lists (filled before reconciliation), editor effect components, and an `extensions` slot in the CMS data fed by a PHP editor-data filter. `main.tsx` splits into a bootstrap that exports `initSectionEditors()` and the registries. Pro's TypeScript (global sections, the upsell, the admin islands) moves to root `pro/src/` with its own entry, Vite config, tsconfig, Vitest config and Tailwind `@source`. Free's Vite config defaults to the free profile and free `dist/`. Free PHP's Pro-aware logic moves behind the PHP registry. The suspected `InsertionPoint` bug is confirmed in the browser and fixed if real. The test and e2e infrastructure tolerates a free-only stack. (Refactor removing the old approach; full suite plus browser evaluation of the free editor, the Pro global-sections flow and live preview.) | pending | - | `project-plan.md` |
| 2 | Prefix rename | Apply the D5/D6 mapping to the free plugin, Pro, `packages/sek-core`, the three themes, `starter/`, `demo-content/`, readmes, PHPUnit, Vitest and e2e tests, and the tooling that hard-codes names. Regenerate Composer locks and autoload, both `.pot` files and the starter-kit ZIP. The completeness gate is a fresh zero-hit sweep against the committed allowlist plus a green Plugin Check run with prefixes enforced (lesson `enumerate-then-reconcile-for-completeness-contracts`). (Large mechanical change in slices; full suite after each slice.) | pending | 1 | `project-plan.md` |
| 3 | Channel builds, updater, free 1.0.1 | The free packager and `check-package` become channel-aware (`github`, `wporg`). The updater lives in its own directory, loaded under a `file_exists` guard, and the `wporg` channel strips it and the header. Release tooling generates and attaches `update.json`. `make plugin-check` runs on the `wporg` build. Go-live W-4's two gates are added (a `vendor-tree` rule for the free `vendor/`, and an inclusion check that fails when a PHP file under `includes/` is missing from the artifact). Versions move to 1.0.1, `Tested up to` is checked against WordPress 7.2, and Pro's `REQUIRES_SEK_VERSION` moves to 1.0.1. Publishing 1.0.1 on the mirror follows `operations/release-free.md` under the irreversible-operation pipeline. | pending | 2 | `project-plan.md` |
| 4 | Public source snapshot | An export script driven by a committed include manifest classifies every path from `git ls-files` and each nested site's `git ls-files`, and fails closed on any unclassified path. It applies the derived-file transforms (filtered `completed.yaml`, a new `.gitignore`, jobs lines removed from `.claude/CLAUDE.md` and `.frameworks/README.md`, root `LICENSE`), runs an in-process privacy scan, checks ignore-rule parity, and runs the reproducibility gate (clone, `npm ci`, free build, byte-compare `dist/` against the current release ZIP for the channel). It reports dangling links without fixing them. The README is written. The maker creates `worldofth/section-editor-kit-source`, and the first push runs under the irreversible-operation pipeline. A documented re-export procedure covers later runs. | pending | 3 | `project-plan.md` |
| 5 | Sites ready for launch | Docs-site pages updated for the rename (render pipeline, template tag, first section, handles and Blade, install, demo sections), with redirects for any changed slug and `check:docs-links` green. "Source on GitHub" links on both sites. Go-live L-1: `*.netlify.app` redirects in both site repos and `actions/*` bumped to `@v5` in the marketing-site purge workflow. The rebuilt kit ZIP committed. Both sites deployed through `operations/site-deploys.md` Blocks A to D. | pending | 2, 4 | `project-plan.md` |
| 6 | Launch | `operations/launch.md` Block B (noindex off), Block C (Search Console Domain property and both sitemaps) and Block D (share previews, re-run). Block E (`quarantine`) only if 2 to 4 weeks of clean reports exist by then. Re-export the snapshot at closure so it carries this spec's records. `follow-up.md` records the DMARC watch list, the re-export rule and the hand-offs to the successor spec. (Maker-run web steps with read-only live checks.) | pending | 5 | `project-plan.md` |

## Requirements

### Source split

- Free `src/` contains no Pro code: no Pro modules, no Pro-only strings, no Pro-only type members, no flag that exists only to gate Pro. Comments may name Pro history.
- `npm run build`, `npm run type-check`, `npm run lint` and `npm test` pass in a scratch copy with `pro/` and the Pro plugin deleted, and the default build is the free build into the free plugin's `dist/`.
- Pro builds from `pro/src/` plus free `src/` as one module graph, and keeps its current behaviour: the Global Sections tab, the global-section field, orphan reconciliation, the four admin islands and the upsell path. Pro's Vitest and e2e suites pass.
- Registration happens at module load, before `initSectionEditors()` reconciles, so a page saved with global sections round-trips under Pro and degrades to preserved `lostValues` stubs without Pro, as today.
- Free PHP learns about extensions only through the PHP registry and the editor-data filter; it reads no Pro constant or Pro path.

### Prefix rename

- Every in-scope identifier follows the mapping in Data Models. Outside the committed allowlist, a sweep for `sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-`, `wcp` and the old slugs, routes and handles returns zero hits across the free and Pro plugins, `packages/`, themes, `src/`, `pro/src/`, tests, scripts, readmes and docs-site.
- Plugin Check on the `wporg` build reports no prefix finding.
- Free and Pro move together: Pro's version guard, hooks, REST calls and handles agree with free after the rename.
- The `.pot` files, the Composer locks and autoload, and the kit ZIP are regenerated and their freshness gates pass.

### Channel builds and the updater

- The packager builds `github` and `wporg` channels from the same tree. The check gate asserts per channel: `github` has the header and the updater directory; `wporg` has neither and no updater code pattern.
- The updater hooks `update_plugins_github.com` and returns `$update` unchanged for any other plugin file. It caches the parsed `update.json` in a site transient (6 to 12 hours, bypassed on `force-check`), caches a failure for about an hour, uses a short timeout, and returns `false` on any failure. It validates `version` as semver and `package` as https, host `github.com`, path starting `/worldofth/section-editor-kit/releases/download/`.
- A `plugins_api` filter answers `plugin_information` for the plugin's slug, so "View details" works. Description and changelog pass through `wp_kses_post`.
- Free 1.0.1 is published on the mirror with `section-editor-kit.zip` and `update.json` attached before publishing. A GitHub-channel install of 1.0.1 shows no update and a working "View details".
- Plugin Check on the `wporg` build is green apart from the known `inlined_react_dom` false positive (severity 5, Plugin Check issue #1548).

### Public source snapshot

- The export contains exactly the classified include set (D12) plus its derived files. An unclassified path stops the export before anything is written.
- The privacy scan reads each sensitive value in memory, scans every byte of the export (including binaries), prints nothing but counts, and fails on any hit (lesson `secret-value-checks-run-in-process`).
- Ignore-rule parity: the exported `.gitignore` keeps every root rule that hides secrets and personal files and drops the rules that would ignore `docs-site/` and `marketing-site/` (lesson `nested-repo-extraction-inheritance-breaks`).
- The reproducibility gate passes: a fresh clone of the export, `npm ci`, the free build, and a byte-compare of `dist/` against the release ZIP for its channel.
- The README tells the build story, states that the praxis records are the history and why git history is absent, lists what is excluded and why, links both sites and the mirror, and tours the `live-preview-lifecycle` spec. It gives build and test instructions that work from a clean clone.
- The export is re-runnable: a documented procedure, the same gates on every run, and a new commit on the source repo for each run.

### Sites and launch

- Docs-site reflects the renamed API; any changed page slug redirects; `check:docs-links` and docs-site's own tests pass.
- Both sites link to the source repo, and the README links back.
- Both `*.netlify.app` hosts redirect to the custom domains.
- Both sites serve without the noindex header, both sitemaps are accepted in Search Console, and share previews render for the representative pages.

## Architecture Overview

**The editor seam.** Free's `src/` gains a bootstrap module that exports `initSectionEditors()` and a small set of module-level registries: field components (replacing the hard-coded maps in `FieldRenderer`), selector tabs (replacing the hard-coded Global Sections tab in `ComponentSelectorModal`), internal section lists (replacing the hard-coded `__globalWrapper` injection in `main.tsx` and `App.tsx`), and editor effect components rendered inside the provider tree (replacing the flag-gated orphan-reconciliation hook call). The CMS context gains an `extensions` record fed by a PHP filter on the editor's data, replacing `isPremiumActive` and `globalSectionsEnabled`. Free's entry calls init; `pro/src/main.tsx` registers, then calls init. Because Pro's build includes free's source as one module graph, React, the contexts, sonner and the query client stay single instances. Pro continues to replace free's handles, as today. The four admin islands move to Pro's build unchanged, since they mount their own roots.

The internal section-list registry feeds reconciliation. It therefore inherits the recursive-descent contract through `reconcileFields`: section instances are found by recursing the config tree by the `sections` / `children` / `tabs` discriminators, never by enumerating paths, and no new descent is written (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`).

Alternatives considered: a runtime extension bundle that reuses free's bundle through a window SDK or import map (rejected for now as large and hazard-prone; the same registries would be its API, so it stays open), and moving folders while keeping compile-time flags (rejected because free source would still name Pro modules).

**The rename.** The mapping table is a committed artefact that both the rename and its completeness sweep read, together with the allowlist of out-of-scope tokens. The rename lands in green slices (for example: free PHP and its tests; Pro PHP and its tests; JS and e2e; themes, `starter/` and docs-site), each leaving the suites green, with the sweep and Plugin Check as the closing gate.

**Channel builds.** The channel is an input to `package-free.mjs` and `check-package.mjs`. The updater is a self-contained directory under the free plugin's `includes/`, loaded from the main file under a `file_exists` guard, with the `Update URI` header written by the packager for the `github` channel. The `wporg` channel removes both, so one source tree produces both artifacts. The release tooling builds `update.json` from the plugin header and readme changelog.

**The export.** It follows `package-free.mjs`'s fail-closed shape. A committed manifest classifies every path; the script walks `git ls-files` for the monorepo and for each nested site, stops on any unclassified path, stages into a scratch directory outside the repo, applies the derived-file transforms, runs the privacy scan and ignore-rule parity, then runs the reproducibility gate on a clone of the staged tree. Only then does it commit to a working copy of the source repo. The first push uses the irreversible-operation pipeline (prepare, rehearse, gate, execute, verify). Alternatives considered: a filesystem copy (rejected: it leaks untracked secrets), a filtered git history (rejected: the history carries Pro code and personal data, and the praxis records are the chosen history), and redaction inside included specs (rejected in favour of whole-spec exclusion).

## Data Models

**Rename mapping (free).**

| Today | Becomes |
|---|---|
| `sek()` | `sekeditor()` |
| `sek_*` functions, `sek_*` filters | `sekeditor_*` |
| `SEK\`, `SEK\Core\`, `SEK\Migrations\`, `SEK\Tests\` | `SEKEditor\`, `SEKEditor\Core\`, `SEKEditor\Migrations\`, `SEKEditor\Tests\` |
| `SEK_*` constants | `SEKEDITOR_*` |
| `sek/*` hooks | `sekeditor/*` |
| `admin_post_sek_*` actions | `admin_post_sekeditor_*` |
| `_sek_data`, `_sek_demo_content` meta | `_sekeditor_data`, `_sekeditor_demo_content` |
| `sek_*` options, transients, Settings API group and section | `sekeditor_*` |
| `{prefix}sek_clipboard` table | `{prefix}sekeditor_clipboard` |
| `$GLOBALS['sek_*']` slots, `$_sek_data` shared view variable | `sekeditor_*`, `$_sekeditor_data` |
| `sek_*` nonce actions and fields, form field names, file-mod contexts | `sekeditor_*` |
| REST `sek/v1` (free routes) | `sekeditor/v1` |
| `sek-*` script and style handles | `sekeditor-*` |
| `sek-config*`, `sek-help-resources`, `sek-starter-install` page slugs; `sek-docs-*` help-tab ids | `sekeditor-*` |
| `sek-preview/…` route, `sek_preview_*` query vars | `sekeditor-preview/…`, `sekeditor_preview_*` |
| `window.sekCurrentValues`, `window.__sekPreviewCleanup` | `window.sekeditorCurrentValues`, `window.__sekeditorPreviewCleanup` |
| `sek_newsletter_signup` shortcode | `sekeditor_newsletter_signup` |

**Rename mapping (Pro).** `sekp_*` and `sek_migrations_sweep_*` to `sekeditorp_*`; `SEKPro\` to `SEKEditorPro\`; `SEK_PRO_*` to `SEKEDITORP_*`; `sekpro-*` handles and `sek-pro-*` / Pro `sek-*` page slugs and help-tab ids to `sekeditorp-*`; Pro REST routes to `sekeditorp/v1`; `{prefix}sek_global_sections` and `{prefix}sek_section_usage` to `{prefix}sekeditorp_global_sections` and `{prefix}sekeditorp_section_usage`; `sekp_fs` / `sekp_fs_loaded` to `sekeditorp_fs` / `sekeditorp_fs_loaded`; `wcpMassMigration` to `sekeditorpMassMigration`, and the other three `wcp*` objects dropped.

**Allowlist (unchanged by design).** CSS classes and variables; `data-sek-*` attributes; `sek:*` events and postMessage types; the `sek-selector-view` localStorage key; `$sekAttr`; `window.sekInit` / `sekDestroy`; the `SEK requires at least` / `SEK tested up to` headers; file and directory names (including `packages/sek-core` and its Composer package name); `.sek.yml`; the `sek` CLI; text domains and slugs; the Google Maps library's `__googleMapsCallback__` and `gm_authFailure`; dev-only environment variables, Docker container and project names, and e2e-only post type and shortcode keys.

**`update.json`** (attached to every mirror release from 1.0.1):

| Field | Meaning |
|---|---|
| `version` | the release's semver |
| `package` | `https://github.com/worldofth/section-editor-kit/releases/download/{tag}/section-editor-kit.zip` |
| `url` | the release page or marketing site |
| `tested`, `requires`, `requires_php` | from the plugin header and readme |
| `last_updated` | release date |
| `sections.description`, `sections.changelog` | from the readme |
| `sha256` | optional digest of the package |

**Export manifest** (committed in the monorepo, never exported): path globs classified `include` or `exclude`, each with a reason; the privacy-value sources (environment keys to read from `.env` and literal patterns, never values); the derived-file transforms; and the channel and release the reproducibility gate compares against.

## Testing Strategy

- Vitest: the registries (registration before reconcile; Pro-absent degradation to `lostValues`; selector-tab visibility; field-component lookup), the bootstrap split, and the free-only test suite with no Pro imports.
- Pro's Vitest and e2e suites after the split and after each rename slice; free's e2e suite on a free-only stack.
- Browser checks (agent-browser on the Docker sites): the free editor, Pro's Global Sections tab and field including insertion between sections, the four Pro admin islands, and live preview.
- PHPUnit: the updater's basename guard, transient caching and `force-check`, fail-soft returns, package and version validation, the `plugins_api` response shape; the editor-data filter; channel packaging rules.
- Script tests: the packager and check gate per channel; the export script (an unclassified path fails closed, a seeded secret is caught in a binary file, transforms apply, ignore parity holds).
- Gates: the rename sweep, Plugin Check on the `wporg` build, `check:docs-links`, `check-pot`, the classmap check, and the export's reproducibility gate.
- Live checks for the 1.0.1 release, the first push, and each launch block, reading served bytes.

## Acceptance Criteria

- In a scratch copy with `pro/` and the Pro plugin removed, the free build, type-check, lint and unit tests pass, and the free bundle contains no Pro identifiers.
- Pro's suites pass, and the global-sections flow works in the browser, including insertion between sections.
- The rename sweep returns zero hits outside the allowlist, and Plugin Check on the `wporg` build reports no prefix finding and no error other than `inlined_react_dom`.
- Free 1.0.1 is published on the mirror with `update.json`; an installed GitHub-channel copy reports no update and shows "View details"; the `wporg` build contains no updater code and no foreign `Update URI`.
- `worldofth/section-editor-kit-source` is public, its export passed all three gates, and its README meets the requirements above.
- Both sites serve without noindex, link to the source repo, redirect their `*.netlify.app` hosts, have both sitemaps accepted in Search Console, and render share previews.
- The closure re-export ran and carries this spec's records.
- `follow-up.md` records: the DMARC `quarantine` and `reject` steps with their earliest dates and what a clean report looks like; the re-export rule for the successor spec; and the hand-offs to the successor spec (go-live W-1 to W-3, Contributors with the real wp.org username, `uninstall.php`, the readme source and build section, the `Tested up to` check at submission).

## Review Triggers

- After Phase 1, to reality-test A1 before the rename builds on the new layout.
- After the first export run, to settle A2, A5 and A6.
- When three or more tasks deviate from plan.
- At each phase review and the full-spec review.
- On maker request.
