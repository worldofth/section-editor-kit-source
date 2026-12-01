# Task-Creation Review, round 1 (full): Phase 2 "Prefix rename" (`public-source-launch`)

**Citation key.** Every task file sits under `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/<id>/`:
- `G` = `generator/prompt.md`, `E` = `evaluator/prompt.md`, `D` = `documentation/prompt.md`, `M` = `manifest.yaml`, `TCR` = `handoffs/task-creation-result.md`.
- For psl-2-review: `R` = `review/prompt.md`, `HD` = `review/human-decision.md`, `RF` = `review/review-fix.md`.
- `FREE` = `site/web/app/plugins/section-editor-kit` and `PRO` = `site/web/app/plugins/section-editor-kit-pro`, both under `/data/projects/wp-component-editor/`.

Everything was checked read-only on 2026-11-25 at the working tree's HEAD.

---

## Live-tree fact table

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 2-1 | G:44, M:10 | The plan's `\b(sek\|…)` enumeration misses `_sek_data` (321 occurrences) | `printf 'x _sek_data y\n' \| rg -o '\b(sek\|SEK\|sekp\|sekpro\|SEKPro\|SEK_PRO\|wcp)[A-Za-z0-9_\\/-]*'` (exit 1); `git ls-files -z -- <domain roots> \| xargs -0 rg -o -F _sek_data \| wc -l` | TRUE (325 today, 322 lines; it was 321 at authoring) |
| 2 | 2-1 | G:44 | The same command also misses `_sek_demo_content`, `admin_post_sek_*`, `toplevel_page_sek-*`, `__sekPreviewCleanup`, `wp_sek_clipboard` | `rg -o -F` count for each over the domain | TRUE (14 / 23 / 14 / 5 / 3) |
| 3 | 2-1 | G:47-48 | The boundary-free pattern captures underscore-prefixed forms | `printf 'x $_sek_data admin_post_sek_save\n' \| rg -o -i '[A-Za-z0-9_$\\/.-]*(sek\|wcp)[A-Za-z0-9_\\/.-]*'` | TRUE |
| 4 | 2-1 | G:51, M:10 | About 994 distinct strings | the same pattern over `git ls-files` of the main strata, `sort -u \| wc -l` | TRUE (990) |
| 5 | 2-1 | G:51 | `WCP_GLOBAL` and `setupWcpMassMigration` exist in Pro's tests | `rg -n -F -e WCP_GLOBAL -e setupWcpMassMigration` | TRUE (`pro/src/admin/mass-migration/*.test.tsx`) |
| 6 | 2-1 | G:19 | session-007 has the heading "Phase-1 identifiers for psl-2-1's mapping" with the listed items | `rg -n` heading in `progress/session-007.md` | TRUE (line 78) |
| 7 | 2-1 | G:20 | psl-1-6's handoff has a § "The checker" with Tests and Mutants subsections | `rg -n '^#' tasks/psl-1-6/handoffs/generator-result-1.md` | TRUE (lines 45/62/66) |
| 8 | 2-1 | G:27 | The research file has §11 Edge cases and "Things you need to decide" | `rg -n '^#'` on the research file | TRUE |
| 9 | 2-1 | G:28-30 | The checker scripts, the tests, `execFileAsync` in package-free.mjs and `notes.check-free-source` all exist | `git ls-files --error-unmatch`; `rg -n 'execFileAsync\s*='`; a `node` key read | TRUE (package-free.mjs:174) |
| 10 | 2-1 | G:61 | `SEK_CORE_ARTIFACT_SRC`, `CONTAINER_SEK_CORE` and `SEED_SEK_DATA_VALUES` exist | `rg -l -F` over `git ls-files` | TRUE (check-package.mjs:93, package-free.mjs:190) |
| 11 | 2-1 | G:64 | "A literal `SEK\` substring matches all of [the namespace spellings]" | `git ls-files -z -- <domain> \| xargs -0 rg -o -P 'namespace SEK(Pro)?;' \| wc -l` | **FALSE** (actual: 44 root-namespace declarations, `namespace SEK;` and `namespace SEKPro;`, have no backslash. Neither a `SEK\`/`SEKPro\` row nor the spec's token sweep matches them) |
| 12 | 2-1 | G:65 | String-built names exist: `$wpdb->prefix . 'sek_…'`, `'sek-editor-style-' . $index`, `NOTICE_TRANSIENT_PREFIX` | `rg -n` in the includes | TRUE |
| 13 | 2-1 | G:77 | The kit builder "refuses to run unless `git status --porcelain -- site/web/app/themes/` is clean" | read `marketing-site/scripts/build-kit-zip.mjs:29-34,402-411` | **FALSE** (actual: it writes the ZIP first, then exits 1 if the theme trees are dirty) |
| 14 | 2-1 | G:83 | Each allowlist family, including `__googleMapsCallback__` and `gm_authFailure`, has "one real hit, as `file:line`" | `git ls-files -z \| xargs -0 rg -l -F -e gm_authFailure -e __googleMapsCallback__` | **FALSE** (actual: 0 tracked hits. They exist only in the gitignored `FREE/dist/assets/GoogleMapsProvider-*.js`, and they contain no swept token) |
| 15 | 2-1 | G:83 | `$sekWrapper`, `__sek_global_sections`, `SEK_TIER_A_EOF`, `SEK_MU_PLUGIN_EOF`, `sek-selector-view`, `[SEK]` and the `SEK requires at least` / `SEK tested up to` headers exist | `rg -l -F` each | TRUE (13/1/1/1/2/6/3/3 files) |
| 16 | 2-1 | G:88 | js-yaml is already a dependency | `rg -n js-yaml package.json` | TRUE |
| 17 | 2-1 | M:14, TCR:13 | tsconfig.node.json includes `scripts/*.test.ts`; eslint covers `**/*.{ts,tsx}` | read both configs | TRUE |
| 18 | 2-1 | G:94 | The `check-prefix` token = `npm run check:prefix --` | (future state) | UNVERIFIABLE (future state; psl-2-1 E:9 carries the probe) |
| 19 | 2-1 | E:13 | The full sweep exits 1 (baseline) | (future state) | UNVERIFIABLE (future state; probe carried) |
| 20 | 2-1 | G:102 | `npm run test -- --run scripts/check-prefix-sweep.test.ts` is picked up | `rg -n include vite.config.ts` (`**/*.{test,spec}.{ts,tsx}`) | TRUE |
| 21 | 2-2 | G:27 | The PSR-4 maps: free `SEK\\` and `SEK\\Tests\\`, Pro `SEKPro\\` and `SEKPro\\Tests\\`, sek-core `SEK\\Core\\` | `rg -n 'SEK\|psr-4'` on the three composer.json files | TRUE |
| 22 | 2-2 | G:28 | The free lock's sek-core entry has a relative `dist.url` and `transport-options` `symlink:true, relative:true` | `node` JSON read of `FREE/composer.lock` | TRUE (`../../../../../packages/sek-core`, which resolves to the mounted `/var/www/packages/sek-core`) |
| 23 | 2-2 | G:29 | Pro's string class references sit in `register_activation_hook` | `rg -n register_activation_hook PRO/section-editor-kit-pro.php` | TRUE (lines 97 and 100) |
| 24 | 2-2 | G:29 | String refs exist in PluginActivationTest, check-package(-pro).test.ts, export-docs-links.test.ts, the two e2e specs and the warning-diagnosis md | `rg -c -F 'SEK\'` / `'SEKPro'`; `rg -l -F 'SEKPro\' tests/e2e` | TRUE |
| 25 | 2-2 | G:30 | The themes' `\SEK\SectionRenderer` calls are in sage/starterkit `sek-section.blade.php` and classic `inc/render.php`, `index.php`, `page.php` | `git ls-files -z -- site/web/app/themes \| xargs -0 rg -l -F 'SEK\SectionRenderer'` | **FALSE** (incomplete: also in `sage/app/helpers.php` and `starterkit/app/helpers.php`, so 7 files, not 5) |
| 26 | 2-2 | G:31, M:10 | `MARK_RE='section-editor-kit\|SEK\\\|sek_'` and the listed smoke classes | `rg -n MARK_RE scripts/plugin-check.sh`; lines 321-361 | TRUE (line 62) |
| 27 | 2-2 | M:10 | `SEKEditor\` does not contain `SEK\` | string inspection | TRUE |
| 28 | 2-2 | G:52 | `composer update` can run in free php-cli at the plugin workdir | `rg composer docker/free-site/php/Dockerfile`; compose volumes | TRUE |
| 29 | 2-2 | G:52, TCR:21 | The lock diff is only the sek-core `autoload` block plus `content-hash`, because content-hash "covers the root composer.json, whose map you changed" | `git cat-file -t 0bac7caa…` (not a git object, so `dist.reference` is a config hash of sek-core's composer.json); plan:239 says content-hash does not cover autoload | UNVERIFIABLE (Composer cannot be run read-only. The evidence says `dist.reference` will change and `content-hash` probably will not, the opposite of the prompt) |
| 30 | 2-2 | G:53 | The free compose tmpfs-masks the Pro directory | `rg -n -A2 tmpfs docker/free-site/docker-compose.yml` | TRUE (nginx, fpm, php-cli) |
| 31 | 2-2 | G:54 | Pro's lock has no sek-core entry | `rg -c sek-core PRO/composer.lock` | TRUE (0) |
| 32 | 2-2 | G:55, E:32 | `rg -uu -n -F 'SEK\\' <plugin>/vendor/composer/autoload_psr4.php` proves "no old namespace" in each plugin | the same command on today's (un-renamed) Pro file | **FALSE** (exit 1 already today, because `SEKPro\\` does not contain `SEK\\`. The Pro probe is vacuous) |
| 33 | 2-2 | G:64 | `docker compose … exec -T -w /var/www/html php-cli wp plugin list` works without `--allow-root` | premium compose `user: '1000:1000'` | TRUE |
| 34 | 2-2 | G:66, M:13 | `make check-pot` is a byte diff that includes `#:` refs | Makefile:169-190 (`diff -q`); 172 `#:` lines in free .pot | TRUE |
| 35 | 2-2 | G:69 | The Playwright projects are `spot-check-free` and `spot-check-premium` | `rg -n "name: '" playwright.config.ts` | TRUE |
| 36 | 2-2..7 | G:70 etc. | `--ignore-https-errors` is needed for the dev sites | `curl -sS …/wp/wp-login.php` (cert expired); `openssl … -enddate` | TRUE (both expired: free 2026-10-13, premium 2026-10-11) |
| 37 | 2-2 | TCR:13 | `checkClassmap` exists in package-free.mjs | `rg -n checkClassmap` | TRUE (line 667) |
| 38 | 2-3 | G:26, M:10 | Three predicate copies at priorities 4, 10 and 20, plus the `$required` read | read PRO main lines 122-190 | TRUE |
| 39 | 2-3, 2-7 | 2-3 G:44, 2-3 E:29, 2-7 E:53 | `rg -n 'version_compare' PRO/section-editor-kit-pro.php` shows exactly three predicate copies | that command | **FALSE** (actual: 4 lines, because the comment at line 140 also matches) |
| 40 | 2-3 | G:26 | `Bootstrap::onRegister()` reads `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'` | `rg -n SEK_PRO_PLUGIN_DIR PRO/includes/Bootstrap.php` | TRUE (line 231) |
| 41 | 2-3 | G:24 | The constants, `sek()`, `sek_bootstrap()`, `sek_extension_registry()` and the three `$GLOBALS` slots | `rg -n` in FREE main | TRUE |
| 42 | 2-3 | G:25 | `sek_docs_url` is both a function and a filter | `rg -n sek_docs_url FREE/includes/helpers.php` | TRUE |
| 43 | 2-3 | G:27, M:10 | `PAGE_PHP_REPLACEMENT` carries `sek_render_sections` and `$sek_out`, pinned near `BARE_PAGE_PHP` in StarterInstallerTest | `rg -n` in both files | TRUE (StarterInstaller.php:55, test:503) |
| 44 | 2-3 | G:28, M:10 | The theme helper files, `sek_download_url` in setup.php, `sek_static_map`, `inc/sek-required.php`, content-page.blade.php | `rg -n 'function sek_'`; `ls` | TRUE (`sek_static_map` is also in starterkit/app/helpers.php) |
| 45 | 2-3 | G:29 | The export-docs-links regex and error text; the pro-test-build regex | `rg -n` | TRUE (lines 368-369; 57-59) |
| 46 | 2-3 | G:30 | Block J of release-wporg-svn.md has the "keep `sek()` as public API" text | `rg -n` | TRUE (line 537) |
| 47 | 2-3 | G:61 | The gitignored mu-plugin path; it uses `sekp_fs` and hooks `sekp_fs_loaded` | `ls`; `git check-ignore -v`; `rg -n sekp_fs` | TRUE |
| 48 | 2-3 | G:80, M:10 | docs-site `demo-sections.mdx` pins the old replacement text | `rg -n sek_out docs-site/src/content/docs/getting-started/demo-sections.mdx` | TRUE (line 81) |
| 49 | 2-3 | E:17 | `docs-site/src/lib/plugin-links/docs-links.json` exists | `git -C docs-site ls-files` | TRUE |
| 50 | 2-3 | G:76 | `commands.json` → `classic-theme-testing.sek-data-manual-seed` | `node` key read | TRUE |
| 51 | 2-3 | E:31 | `wp-eval-bootstrap-globals.prefer-eval-file` | `node` key read | TRUE |
| 52 | 2-4 | G:24 | Six `admin_post_sek_` actions; the `sek/register_extensions` fire; Pro's priority-4 listener; `sek/editor_extensions` in MetaBox, AdminPages and Pro Bootstrap at priority 10; the TS comments | `rg -c`, `rg -n` | TRUE (main:170; MetaBox:78; AdminPages:576; Bootstrap:126-129) |
| 53 | 2-4 | G:24 | `sek/render_mode` in the sage and starterkit `app/filters.php`; `sek/render_global_section` in three theme partials | `rg -n`; `rg -l` | TRUE (classic's fire is in `inc/render.php`) |
| 54 | 2-4 | G:24 | Pro `sek_migrations_sweep_chunk(_size)` | `rg -n` | TRUE (lines 1694, 1778) |
| 55 | 2-4 | G:25 | PostMeta, MetaBox `$fieldId`, `MARKER_META_KEY`, `NOTICE_TRANSIENT_PREFIX`, Settings `sek_google_maps`, `share('_sek_data')`, `sek_config_*`, `NEWSLETTER_TAG`, and the fixture's tag | `rg -n` each | TRUE (fixture:185) |
| 56 | 2-4 | G:25 | `sek_starter_edit_page_php` is in `FREE/includes/StarterInstaller.php` | `rg -n -F sek_starter_edit_page_php` | **FALSE** (actual: `FREE/includes/DemoContentHandler.php:147-148`) |
| 57 | 2-4 | G:26, M:9 | The three PHP-emit/JS-read pairs | `rg -n` (bootstrap.test.tsx:65,79; FilePathSync.tsx:15; global-sections-edit.js:41-43 with Pro AdminPages:439-441) | TRUE |
| 58 | 2-4 | G:57, M:11 | Tables are created only by activation hooks | `rg -n 'register_activation_hook\|::install'` outside tests | TRUE |
| 59 | 2-4 | G:28, M:11 | plugin-check.sh's starter smoke reads `_sek_demo_content` twice | `rg -n` | TRUE (lines 373, 393) |
| 60 | 2-4 | G:29 | The Makefile `wp-cli` help cites `_sek_data` | `rg -n` | TRUE (lines 42-44) |
| 61 | 2-4 | G:49 | mysqldump in the mysql container with `$MYSQL_ROOT_PASSWORD` and `$MYSQL_DATABASE` resolved inside | `rg -n MYSQL_ docker/*/docker-compose.yml` | TRUE |
| 62 | 2-4 | E:9 | `wp db query` fails on TLS here | `commands.json` → `docker-db-query.problem` | TRUE (as recorded) |
| 63 | 2-4 | G:58 | psl-1-1's handoff names the page and its global section | `rg -n` in psl-1-1 generator-result-1 | TRUE (page 723, `bdec56db…`) |
| 64 | 2-5 | G:24, M:10 | Pro's RestController has its own `NAMESPACE = 'sek/v1'` | `rg -n "NAMESPACE\s*="` | TRUE (Pro:46, free:29) |
| 65 | 2-5 | G:25 | The handles, Pro's dequeues of free's handles, and the ESM filters | `rg -n -o "'sek(pro)?-…'"`, `wp_dequeue`, `script_loader_tag` | TRUE |
| 66 | 2-5 | G:26 | The screen ids are `toplevel_page_sek-config` and `section-editor-kit_page_sek-…` | `git ls-files -z \| xargs -0 rg -c -F section-editor-kit_page_` | **FALSE** (0 hits. Actual: `config-editor_page_sek-…`, `admin_page_sek-…` and the `load-…` hook forms) |
| 67 | 2-5 | G:27, M:10 | `REWRITE_PATTERN`, `REWRITE_REDIRECT`, the query vars, PreviewPanel.tsx:29, MassMigrationPreviewDialog.tsx `/sek-preview/{postId}/popup` | `rg -n` | TRUE |
| 68 | 2-5 | G:48, M:10, TCR:17 | "The rewrite rule is registered only on activation" | `rg -n registerRewriteRule FREE/section-editor-kit.php` | **FALSE** (registered on every `init`, main:149. Only the flush that persists `rewrite_rules` is activation-only) |
| 69 | 2-5 | G:28 | The window globals in App.tsx, yoast/index.ts and preview.ts | `rg -n` | TRUE |
| 70 | 2-5 | G:28, M:10 | Pro AdminPages localizes four `wcp*` objects; the three dead ones have no reader | `rg -n wcp PRO/includes/AdminPages.php`; `rg -l` of the three names | TRUE (lines 616/712/810/915; only AdminPages) |
| 71 | 2-5 | G:29 | `TIER_A_IDENTIFIERS` holds `wcpMassMigration`, `sekGlobalSectionsRow` and `sekSectionsListRow` (dataset keys); check-free-source imports it | read check-package.mjs:115-165; check-free-source.mjs:52 | TRUE |
| 72 | 2-5 | G:51, M:10 | `orphaned`: 22 hits in 14 files | `rg -o -w -F orphaned src \| wc -l`; `rg -l -w -F orphaned src \| wc -l` | TRUE (22 / 14) |
| 73 | 2-5 | M:11, TCR:13 | The root type-check does not cover pro/ | tsconfig.json references; tsconfig.app.json `include: ["src", …]` | TRUE |
| 74 | 2-5 | G:30 | The docs-site screenshot manifest names admin slugs | `rg -c 'page=sek' docs-site/src/assets/screenshots/manifest.yaml` | TRUE (10) |
| 75 | 2-5 | E:45 | Only sage ships `config/post-types/global.yaml` | `git ls-files \| rg config/post-types/global.yaml` | TRUE |
| 76 | 2-5 | E:23 | The root .gitignore `dist` rule hides the dists from plain rg | `rg -n '^dist' .gitignore` | TRUE |
| 77 | 2-5 | D:17 | The three plan-assigned diagrams (overall-architecture, crud-operations, wordpress-integration-bridge) name the renamed `sek` identifiers that the sweep regex finds | `rg -n -i -o '…(sek\|wcp)…'` on each; `rg -c -i '\bwce'` | **FALSE** (zero `sek` forms. They still carry pre-brand `wce` forms: 31, 13 and 15 lines, e.g. `wce/v1`, `window.wceCurrentValues`, `wce-yoast-integration`) |
| 78 | 2-6 | G:30 | The four named diagrams hit; no other diagram does | `rg -c -i` per diagram; `rg -l` over the tree | TRUE (10/3/6/3; no others) |
| 79 | 2-6 | G:41, TCR:17 | The key names `sek-preview-payload-capture` and `sek-data-manual-seed` exist | `node` key listing | TRUE |
| 80 | 2-6 | G:52, M:11 | `make make-pot` defaults to `SITE=premium` | Makefile:1,157 | TRUE |
| 81 | 2-6 | G:52 | No msgid contains a prefixed identifier | `rg -n -i '<tokens>'` on both .pot files, excluding `#:` | TRUE (only the file name `page.php.sek-backup`) |
| 82 | 2-6 | G:60, M:11 | The builder fails when the theme trees are dirty after packaging | build-kit-zip.mjs:402-411 | TRUE |
| 83 | 2-6 | G:61-63 | marketing-site `build:kit` and `test` scripts; the ZIP path | `rg -n` package.json; `git -C marketing-site ls-files` | TRUE |
| 84 | 2-6 | G:62 | rg treats a file with NUL bytes as binary; `-a` is needed | `printf 'a\0b\nline sek_x\n' \| rg -n -F sek_x` gives "binary file matches"; with `-a` the line prints | TRUE |
| 85 | 2-6 | freshness | The kit ZIP is fresh against its theme inputs | `git -C marketing-site log -1 -- public/downloads/starterkit-kit.zip` (2026-10-15 19:48:02); `git log -1 -- themes/starterkit{,-classic}` (19:47:57) | TRUE |
| 86 | 2-6 | freshness | Both .pot files are fresh at HEAD | `git log -1` dates (free .pot = last free code commit 3bdec705; Pro .pot 11-19 against Pro code 11-24) + phase-1-review:66 `check-pot` PASS after those commits | TRUE |
| 87 | 2-7 | E:32, M:9 | The Plugin Check pin is 2.1.0 and the installed copy plus Prefix_Scanner.php exist | site/composer.json:50; plugin.php `Version: 2.1.0`; `ls` | TRUE |
| 88 | 2-7 | E:32 | The scanner discards prefixes shorter than 4 characters | Prefix_Scanner.php:551 `strlen( $item ) >= 4` | TRUE |
| 89 | 2-7 | M:10, E:34 | Passes A, A_repo, V, V_repo, K, K_repo; the gate counts only plugin_repo ERRORs; the default artifact is `build/section-editor-kit` | plugin-check.sh:7,18-38,141,594-596 | TRUE |
| 90 | 2-7 | M:10, TCR:19 | Whether a PrefixAllGlobals finding is ERROR or WARNING, and whether pcp-report.json carries warnings, is "UNVERIFIABLE at authoring" | `Prefixing_Check.php:108-113` (`$error = false; $severity = 6;`); plugin-check.sh:564-569,650; `node` read of build/pcp-report.json `pass_counts` | **FALSE** (both are verifiable now: prefix findings are always WARNINGs, and the report carries every item of every pass with its `type`. The current report has 79 WARNINGs in V) |
| 91 | 2-7 | E:36 | `ARTIFACT=<absolute scratch path>` is accepted | plugin-check.sh:141-145 | TRUE (needs `make up SITE=free`) |
| 92 | 2-7 | E:62 | The docs-links.json log path | `git -C docs-site log -1 -- src/lib/plugin-links/docs-links.json` | TRUE (988b048) |
| 93 | 2-1/2-5 | 2-5 G:55 | `--include-docs` combines with `--slice` | (future) | UNVERIFIABLE (future state; not stated in psl-2-1's flag spec) |
| 94 | review | R:86 | At authoring the register held three open notes | `rg -n 'COORDINATION-NOTE \((open\|closed)' progress spec.md` | TRUE (three distinct notes, five line-start `(open)` tokens: session-006:111,116 originals plus session-007:144,146,148) |
| 95 | review | D (review):22 | psl-3-1 depends only on psl-2-review | tasks/index.yaml:330 | TRUE |
| 96 | 2-2..2-5 | 2-3 G:43, 2-4 G:49, 2-2 G:52 | The stacks are up when the first `docker compose exec` runs | `curl -k …` gives 404 on both sites; `docker ps` shows no `sek_*` containers | UNVERIFIABLE (run-time state. At review time both sek stacks were down; see M6) |
| 97 | 2-2..2-6 | 2-2 G:84 etc. | The "State for psl-2-N" notes exist for successors | (future) | UNVERIFIABLE (future state) |

**97 facts checked: 80 true, 11 false, 6 unverifiable.**

---

## Findings

### High

**H1. A literal `SEK\`/`SEKPro\` row misses the 44 root-namespace declarations, so `--slice psl-2-2` and the spec token sweep can both reach zero with them still present.** Sites: psl-2-1 G:64, G:93; psl-2-2 E:23; psl-2-7 E:28.
- `namespace SEK;` appears 28 times (FREE includes and tests) and `namespace SEKPro;` 16 times (Pro includes, plus check-package-pro.test.ts:850). None carries a backslash (fact 11).
- **Fix:**
  - psl-2-1 G:64: add "Root namespace declarations carry no backslash: `namespace SEK;` and `namespace SEKPro;`. Give each a `match: regex` row (`namespace SEK;`, `namespace SEKPro;`; do not put `\b` before `namespace`, because check-package-pro.test.ts:850 has `\nnamespace`) owned by psl-2-2."
  - psl-2-1 G:93: add a test plant for this form.
  - psl-2-2 E:23 and psl-2-7 E:28: add `git ls-files -z -- <domain roots> | xargs -0 rg -n -P 'namespace SEK(Pro)?;'`, expecting no hit.
  - Probed: that pattern returns 44 today.

**H2. psl-2-5's staging list omits the theme trees, which breaks psl-2-6's ZIP build.** Site: psl-2-5 D:18.
- psl-2-1 G:77 routes every prose-only row that occurs in a theme file to psl-2-5. psl-2-6 G:60 then stops if `git status --porcelain -- site/web/app/themes/` is non-empty.
- psl-2-5's monorepo list names "both plugins, `src/`, `pro/src/`, `tests/`, `scripts/`, `operations/`" but not `site/web/app/themes/`. psl-2-5 G:17/G:79 also never says its rows include theme prose.
- **Fix:**
  - psl-2-5 D:18: add `site/web/app/themes/`.
  - psl-2-5 G:17: add "your rows include prose-only forms that occur in a theme file (psl-2-1's rule); psl-2-6's kit build needs those theme edits committed by this task".
  - Require the "State for psl-2-6" note (G:79) to list every theme path changed.

**H3. psl-2-7 presents two facts as open ("UNVERIFIABLE at authoring") that the installed source already settles.** Sites: psl-2-7 M:10, TCR:19, E:34, E:36; fact 90.
- `Prefixing_Check::add_result_message_for_file` forces `$error = false; $severity = 6` (Prefixing_Check.php:108-113), so every PrefixAllGlobals finding is a **WARNING**.
- `scripts/plugin-check.sh` therefore exits 0 on a prefix finding.
- pcp-report.json does carry WARNINGs: `passes.<pass>[]` holds each item with its `type`, and `pass_counts` gives ERROR/WARNING totals (plugin-check.sh:564-569,650).
- **Fix:**
  - State in E:34: "In 2.1.0 a prefix finding is a WARNING (Prefixing_Check.php:108-113), so the gate's exit code never shows it. Prove the plant with `node -e` over `build/pcp-report.json`, listing items in `passes.A`/`passes.A_repo` (and `K`/`K_repo` for sek-core) whose `code` starts with `WordPress.NamingConventions.PrefixAllGlobals`."
  - Change E:36 "as a gate failure (exit 1) or as a recorded prefix finding" to "as a recorded WARNING item; exit 0 is expected".
  - Correct M:10 and TCR:19.
  - Apply the same reading to psl-2-review R:70.

**H4. The `version_compare` count check expects three lines but gets four.** Sites: psl-2-3 G:44, psl-2-3 E:29, psl-2-7 E:53.
- `rg -n 'version_compare' PRO/section-editor-kit-pro.php` returns 4 lines, because the comment at line 140 also matches (fact 39). An agent either flags a false failure or miscounts.
- **Fix:** use `rg -n 'version_compare\(' PRO/section-editor-kit-pro.php | rg -v -F '//'`, which returns exactly 3 today (probed). Or say "4 lines: three predicates plus the explanatory comment at ~line 140, which also gets renamed".

**H5. psl-2-2's "no old namespace" autoload probe cannot detect `SEKPro\\`.** Sites: psl-2-2 G:55, psl-2-2 E:32.
- `rg -uu -n -F 'SEK\\'` cannot match `SEKPro\\`. On today's un-renamed Pro `autoload_psr4.php` it already exits 1 (fact 32).
- **Fix:** `rg -uu -n -F -e 'SEK\\' -e 'SEKPro\\' FREE/vendor/composer/autoload_psr4.php PRO/vendor/composer/autoload_psr4.php`, expecting no output. Probed: it returns 5 lines today, so it can fail.

**H6. psl-2-5 states the wrong reason the preview route needs a reactivation.** Sites: psl-2-5 G:48, M:10, TCR:17.
- The rule is registered on every `init` (FREE/section-editor-kit.php:149 → `registerRewriteRule`). Only `flush_rewrite_rules()`, which persists the `rewrite_rules` option, is activation-only (fact 68).
- The prescribed reactivation is still right, but the stated reason misleads a debugger, and `wp rewrite flush` is an equivalent remedy.
- **Fix (G:48):** "The rule is added on every `init`, but WordPress serves it only after `rewrite_rules` is re-flushed, which happens only in `PreviewController::onActivation`. So reactivate both plugins (or run `wp rewrite flush`), or the new route 404s."

**H7. psl-2-5 names a screen-id form that does not exist.** Site: psl-2-5 G:26.
- `section-editor-kit_page_sek-…` has zero occurrences (fact 66). The derived ids are `config-editor_page_sek-…` (sections, content types, global sections, mass migration, `sek-pro-section-usage`), `admin_page_sek-…` (config-edit, starter-install, global-sections-edit) and the `load-<screen id>` hooks.
- The `config-editor_page_` prefix comes from the parent menu title and does not change; only the suffix does.
- **Fix:** replace the example with `toplevel_page_sek-config`, `config-editor_page_sek-*`, `admin_page_sek-*` and `load-…` forms, and note that the `config-editor_page_` prefix stays.

**H8. psl-2-1 says the kit builder refuses to run on dirty trees; in fact it writes the ZIP first.** Site: psl-2-1 G:77.
- The builder writes the ZIP, then exits 1 when the theme trees are dirty (build-kit-zip.mjs:29-34, 402-411; fact 13). The rule it motivates still holds.
- **Fix:** "the builder writes the ZIP and then exits 1 if `git status --porcelain -- site/web/app/themes/` is non-empty (build-kit-zip.mjs:402-411)". psl-2-6 G:60 already says it correctly.

**H9. psl-2-1 requires a real-hit example for two allowlist families that have none.** Site: psl-2-1 G:83.
- `__googleMapsCallback__` and `gm_authFailure` have zero tracked hits. They live only in the gitignored `FREE/dist/assets/GoogleMapsProvider-*.js` and contain no swept token, so no checker hit can ever occur (fact 14).
- **Fix:** "These two come from the third-party maps loader and contain no swept token. Record them in reconciliation.md as `verified-absent` with the dist evidence, or give the rule `example: none (third-party bundle, gitignored)`. Do not invent a `file:line`."

**H10. psl-2-2's list of themes' `\SEK\SectionRenderer` call sites is incomplete.** Site: psl-2-2 G:30.
- `sage/app/helpers.php` and `starterkit/app/helpers.php` also hold the call (7 files, not 5; fact 25).
- **Fix:** add both files, or say "for example", since the mapping and `--slice` are authoritative.

**H11. psl-2-4 puts `sek_starter_edit_page_php` in the wrong file.** Site: psl-2-4 G:25.
- It is a `$_POST` field in `FREE/includes/DemoContentHandler.php:147-148`, tested in DemoContentHandlerTest.php:71 (fact 56), not in StarterInstaller.php.
- **Fix:** move it to the DemoContentHandler entry. Also name the options found there: `sek_starter_demo_page_id`, `sek_starter_demo_version`, `sek_demo_content_page_id`, `sek_demo_content_version`.

**H12. psl-2-5's documentation step will find nothing to update in its three diagrams, which then stay wrong.** Site: psl-2-5 D:17.
- `overall-architecture.md`, `crud-operations.md` and `wordpress-integration-bridge.md` contain no `sek` form. They still name the pre-brand `wce` forms: `wce/v1`, `window.wceCurrentValues`, `wce-yoast-integration`, `wp-component-editor.php` (31, 13 and 15 lines; fact 77).
- The D:17 regex (`sek/v1|…`) returns nothing, so the step concludes "no change", and after Phase 2 the diagrams name neither old nor new identifiers. psl-2-6's token-file sweep (built from `sek` rows) will not catch them either.
- **Fix (D:17):** "These three diagrams still carry pre-brand `wce` identifiers (`rg -n -i '\bwce|wceCurrentValues|wp-component-editor\.php' <diagram>`). Run `/mermaid-diagram update-status <path> outdated` with the reason 'names pre-brand wce identifiers; the sekeditor names are <list>', or update them to the new names." Add the same two diagrams with `wce` hits (`reconciliation-flow.md`, `recursive-nesting.md`) to psl-2-6's report-only list.

### Medium

**M1. The spec token sweep will flag `wcp` inside two package-lock integrity hashes.** Sites: psl-2-7 E:28; psl-2-1 G:57.
- `site/web/app/themes/starterkit/package-lock.json` and `starterkit-classic/package-lock.json` contain lowercase `wcp` inside integrity hashes.
- psl-2-7 requires every token hit to be "covered by an allowlist rule". psl-2-1 tells the generator to give hashes an `out-of-scope` reconciliation disposition, not an allowlist rule, so psl-2-7 raises findings for them.
- **Fix:** in psl-2-1 G:57, "any out-of-scope form that contains one of the spec's literal sweep tokens (`sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-`, `wcp`, case-insensitive for `wcp`) also needs an allowlist rule (e.g. integrity hashes in `package-lock.json`), because the spec's requirement is 'zero hits outside the committed allowlist'". Or have psl-2-7 E:28 accept a reconciliation `out-of-scope` line naming the hit.

**M2. The independent token-file sweeps break on `match: regex` rows.** Sites: psl-2-1 E:29; psl-2-3 E:23; psl-2-4 E:22; psl-2-5 E:23; psl-2-6 G:27 and E:17.
- These sweeps build `-F -f <token file>` from every row's `old`. psl-2-1 G:69 allows `match: regex` rows but never says whether `old` holds the regex or a display literal, so a regex row in an `-F` file silently matches nothing.
- **Fix:** in psl-2-1 G:69, "`old` is always the literal form; a regex row carries its pattern in a separate `pattern` field". In every evaluator, "build the `-F` token file from literal rows only, and run each regex row's `pattern` separately with `rg -n -P -e`". Do this together with H1.

**M3. Rows added after psl-2-1 use task ids that psl-2-1's checker and evaluator do not expect.** Sites: psl-2-1 G:69, G:89, E:23; psl-2-7 G:19; psl-2-review RF:20.
- Later steps add rows with `assigned_task: psl-2-7` (psl-2-7 G:19) and `psl-2-review` (RF:20).
- psl-2-1 E:23 requires every row to be in `psl-2-2 … psl-2-6`, and G:89 makes an unknown `--slice` exit 2. A hard-coded id list would reject the later rows or make them unqueryable.
- **Fix (psl-2-1 G:89 and E:23):** derive the known-slice set from the mapping's distinct `assigned_task` values, accept `psl-2-7` and `psl-2-review`, and keep the exit-2 test for an id absent from the data.

**M4. Nothing stops a row's `new` form from still containing an old form.** Site: psl-2-1 G:69/G:79.
- D6 read literally turns `SEK_PRO_REQUIRES_SEK_VERSION` into `SEKEDITORP_REQUIRES_SEK_VERSION`, which still contains `SEK_VERSION` and the spec token `SEK_`. psl-2-3 would then never reach zero.
- **Fix:** "no row's `new` may contain any row's `old` or any spec sweep token (e.g. `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`). The checker's tests assert it over the committed mapping." psl-2-3 G:55 already defers to the mapping.

**M5. The documentation staging lists name directories, not "every changed path", and miss root files.** Sites: psl-2-2 D:18, psl-2-3 D:18, psl-2-4 D:18, psl-2-5 D:18.
- The slice rule makes slices rename prose in root files: `README.md` (`_sek_data`, `sek_data`) is psl-2-4's, `features-summary.md` (`sek_text()`) is psl-2-3's, and `docker/README.md` and others are possible. None of these lists has root files or `docker/`.
- standard.md Step 5 says to stage "every other monorepo file the task changed", derived from `git status --porcelain`.
- **Fix:** replace each enumeration with "every path `git status --porcelain` lists, except the gitignored mu-plugin, the dev script and dumps, `test-results/` and `build/`". Keep the nested-repo lists separate.

**M6. Docker calls happen before any `make up`.** Sites: psl-2-2 G:52 (§3.2); psl-2-3 G:43 (§2.1); psl-2-4 G:49 (§3.1); psl-2-5 G:64.
- Each runs `docker compose … exec` or `make ps` before any `make up`. At review time both sek stacks were down (traefik 404; fact 96).
- `make up` makes no request to WordPress, so it does not break the "no request" rules.
- **Fix:** open each "What to do" with `make up SITE=free && make up SITE=premium` (no `isAccessible` until the no-request window closes).

**M7. No slice runs `lint:config`, although the Phase 1 review asked for it.** Sources: phase-1-review.md:491 and session-007's "Added by review-fix" paragraph: "every rename slice runs `npm run check:schema` and `lint:config`".
- `check:schema` was added; `lint:config` appears in no Phase 2 prompt (`rg -l lint:config tasks/psl-2-*` is empty), although `lint-config` exists in commands.json.
- **Fix:** add `npm run lint:config` and `npm run lint:config:field-types` to the gates of psl-2-2 to psl-2-5 and psl-2-7 (and to their validations as `lint-config`, `lint-config-field-types`). Or record the departure, with a reason, in each manifest and the psl-2-review decided scope.

**M8. Independent sweeps over the whole tracked tree will raise false Highs on files outside the checker's domain.** Sites: psl-2-2 E:23, psl-2-3 E:23, psl-2-4 E:22, psl-2-5 E:23.
- They run `git ls-files -z | xargs -0 rg …` and call any hit outside `scripts/prefix-rename/` and `.context/` a High.
- Tracked files outside the plan's domain carry row forms: `plans/rest-security-hardening.md` (`sek/v1`, `_sek_data`, `sek_section_usage`), plus `cli/`, `vite-plugins/`, `playground/` and `site/config/environments/development.php` (`SEK_` forms).
- **Fix:**
  - Restrict the sweep to the checker's domain roots (read from the script's domain constant), or class "outside the checker's documented domain" as an informational residual routed to psl-2-6 / psl-2-7.
  - In psl-2-1 G:53/G:87, name `plans/`, `cli/`, `vite-plugins/`, `playground/` and `site/config/` explicitly as strata to enumerate and disposition, in the domain or among the unread classes.

**M9. psl-2-2's expected Composer lock diff is likely wrong.** Sites: psl-2-2 G:52, E:30; TCR:21.
- The free lock's sek-core `dist.reference` is not a git object (`git cat-file -t` fails). It is Composer's path-repo config hash, so it changes when `packages/sek-core/composer.json` changes.
- The plan (project-plan.md:239) says content-hash does not cover `autoload`. Fact 29 is unverifiable here.
- "Any other change is reverted" would push the generator to hand-revert `dist.reference`.
- **Fix:** "Expected: the sek-core entry's `autoload` block and `dist.reference`. `content-hash` may stay unchanged (Composer does not hash `autoload`). Never hand-edit the lock; `composer validate --no-check-publish` decides freshness." Correct TCR:21.

**M10. The template's status-flip clause conflicts with the mapping schema.** Sites: psl-2-2 G:5, psl-2-3 G:5, psl-2-4 G:5, psl-2-5 G:5.
- These prompts follow refactor.md § Ledger-Authorised Rename Sub-Variant, which says "Flip each owned row's status to `done` and update the ledger's Sweep Record" (refactor.md:94).
- psl-2-1's mapping has no `status` field or Sweep Record, and the staging lists stage `mapping.yaml` only "if a row was added".
- **Fix:** add to each slice "The `status`/Sweep Record clause does not apply: the mapping has no status field, and `check:prefix -- --slice` counts are the record. Never edit existing rows." Weigh it for refactor.md in the review's Section 3.

**M11. psl-2-1 omits node-build-script's unread-class probes.** Site: psl-2-1 G:87, G:93.
- node-build-script.md § Paired Release-Gate Checker Shape requires one planted mutation per unread class the header lists, with the expected outcome. psl-2-1 asks for the header list (G:87) but no such plant (G:93).
- **Fix:** add "for each class the header lists as unread (`.context/`, `docs-site/` without `--include-docs`, `plans/`, binaries…), plant an old form and record the expected outcome: no hit, justified because …". Mirror it in E:27.

**M12. psl-2-7's checker-independent sweep covers only the nine spec tokens, not the spec's "old slugs, routes and handles".** Site: psl-2-7 E:28.
- Hyphen forms (`sek-config*`, `sek-help-resources`, `sek-starter-install`, `sek-docs-*`, `sek-pro-*`, `sek-preview/`, `sek-editor-script`, `sek-fonts`, `sek-admin-chrome`, `sek-yoast-integration`) are only covered by the checker itself.
- **Fix:** add a second independent sweep of the Data Models' slug, route and handle literals (exact-literal `rg -n -F`), reading CSS-class collisions as allowlisted hits with their rule named.

### Low

- **L1.** Two commit subjects exceed standard.md's 72-character limit: psl-2-3 D:18 (74) and psl-2-5 D:18 (73). Shorten, for example `[psl-2-3]: refactor - Rename functions, constants, globals` and `[psl-2-5]: refactor - Rename REST, handles, slugs, route, globals`.
- **L2.** psl-2-1 D:18 uses `feat` for an internal gate. standard.md's selector maps internal tooling to `chore`.
- **L3.** psl-2-review R:52 (decided scope item 8) omits `test-pro` on psl-2-5 (psl-2-5 M:11) and on psl-2-7 (plan list). Make the list complete.
- **L4.** psl-2-review R:86 and D:29 say the register "held three open notes". The register has five line-start `(open)` tokens for three distinct notes (session-006:111,116 originals; session-007:144,146,148). Say "three distinct notes (five tokens: two originals, three re-carries)".
- **L5.** Lesson arrays don't match prompt practice:
  - psl-2-4 and psl-2-5 write "State for psl-2-N" notes, but `sequential-single-file-reshape` (plan § Lesson Suggestions: "every slice") is not in their arrays.
  - psl-2-6 G:21 cites `handoff-runtime-read`, which is not in its array.
  - Add them, or drop the citations.
- **L6.** psl-2-4 edits TypeScript (`src/components/FilePathSync.tsx`, `src/editor/bootstrap.test.tsx`, comments in `src/contexts/CmsContext.tsx` and `pro/src/globalSections/globalSectionsExtension.ts`) with no `type-check`/`lint` gate. The edits are string-only and low risk, but run `npm run type-check && npm run lint` as an extra generator gate. Adding them to validations would flip the evaluator to `evaluator/prompt.md`.
- **L7.** psl-2-2 E:25: `git diff -U0 | rg '^[-+]' | rg -i 'sek'` produces thousands of lines after a namespace rename. Add `| rg -v 'SEKEditor'` so only non-namespace changes remain to read.
- **L8.** psl-2-2 to psl-2-5 E:15: the "total = baseline − slice baselines" formula breaks when a slice adds a straggler row. Add "adjusted by any rows a slice added (from their handoffs)".
- **L9.** psl-2-3: `scripts/pro-test-build.mjs` has no test, so its renamed regex (line 57) is never exercised. In E Phase 3, add a read-only `node -e` that applies the new regex to `PRO/section-editor-kit-pro.php` and prints the match.
- **L10.** psl-2-4 G:49: `mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD"` prints the insecure-password warning. Use `sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot "$MYSQL_DATABASE"'`, the form plugin-check.sh:74 already uses.
- **L11.** psl-2-1 G:90 does not say how `--include-docs` hits print their path. psl-2-5 G:55 greps for `docs-site/src/assets/screenshots/manifest.yaml`, so require a `docs-site/` prefix.
- **L12.** psl-2-7 G:46 sends a "misread, no change" generator result to `next_step: evaluator`. Rule (b) reserves `next_step: documentation` for a nothing-to-do exit. Re-verifying is defensible, but record the departure in psl-2-7 M.

---

## Requirement coverage

- **Requirement 1 (zero hits outside the allowlist across the domain).**
  - psl-2-1 builds the mapping, the gate and the reconciliation. Slices 2-2 to 2-6 drive `--slice` to zero, and psl-2-7 proves it.
  - Gaps: H1 (root namespace declarations), M12 (psl-2-7's independent sweep omits slugs, routes and handles), M1 (hash noise).
  - The docs-site stratum is deferred to psl-5-1 (tasks/index.yaml note, psl-2-7 E:24, R:99 MET-PROVISIONALLY cap). That is sound and recorded.
- **Requirement 2 (Plugin Check reports no prefix finding).** psl-2-7 Phase 3 covers it, with a plant and a real run. H3 makes the evidence path concrete. Judging on today's single build is acknowledged (R:100).
- **Requirement 3 (Free and Pro move together).** Covered:
  - psl-2-3 handles the version gate's edit order and the three copies (fix the count, H4);
  - psl-2-4 builds a fire/listen table;
  - psl-2-5 builds the route table, dequeues and Tier A;
  - psl-2-7 Phase 5 and the review re-check all of it.
- **Requirement 4 (regenerated artefacts).** psl-2-2 does Composer (fix the expectations, M9); psl-2-6 does the `.pot` files and the ZIP (H2 affects the ZIP's precondition).
- **Testing Strategy.**
  - Pro Vitest and e2e run per slice (test-pro on 2-2 to 2-5 and 2-7).
  - The gates line (sweep, Plugin Check, `check:docs-links`, `check-pot`, classmap) is covered.
  - The Phase-1 review's `lint:config` request is not (M7).
- **Recorded departures:**
  - *Slice ownership rule* (psl-2-1 M:11). Sound: it makes `--slice` zero meaningful. It shifts prose edits into the slices, which raises M5's staging risk.
  - *Run-time-frozen inventory for psl-2-6* (psl-2-6 M:9). Sound: predecessors change the inventory.
  - *No psl-2-6 row in a theme file* (psl-2-1 G:77). Sound and verified against the builder (wording H8). The downstream commit is broken by H2.
  - *MARK_RE's namespace alternative moves to psl-2-2* (psl-2-2 M:10). Sound and verified (fact 26): `SEKEditor\` does not contain `SEK\`.

## Template catalogue usage

- **Generators:**
  - psl-2-1 adapts node-build-script with check-free-source's conventions, with reasons given. It misses the unread-class probes (M11).
  - psl-2-2 to psl-2-5 use refactor.md's rename sub-variant faithfully: the cross-check is adapted to the boundary-free form, and the atomic groups are named from the live tree. The status-flip clause conflicts with the mapping schema (M10).
  - psl-2-6's mechanical-sweep adaptation, with the inventory frozen as the first step, is reasoned and recorded.
  - psl-2-7 uses general.md with refactor disciplines, sound for evaluator-first.
- **Evaluators:**
  - Sw1, Sw2, Sw4 and Sw5 are re-aimed sensibly. Replacing Sw3 with the gate's own counts (psl-2-2 E:5) is justified.
  - The Playwright-Dispatch Variant and Bundle Freshness sections are cited by name and apply.
- **Documentation:**
  - standard.md is used with the runtime switch kept.
  - The haiku/sonnet choices fit the register work (AVL flips and diagrams on sonnet).
- **Review:** an overlay on phase-review.md with the spine deferred, plus human-decision and review-fix adaptations. Not copied blindly.

## Evaluator adaptation quality

- **The selection rule (composition-diagram.md:1173) is applied correctly everywhere:**
  - psl-2-1 (no PHP gate) → `evaluator/prompt.md`;
  - psl-2-2, 2-3, 2-4, 2-7 (`php-test`, no type-check/lint/build) → `php-evaluator.md`;
  - psl-2-5 (type-check, lint, builds) → `evaluator/prompt.md`;
  - psl-2-6 (`check-pot`, no TS gates) → `php-evaluator.md` with its PHP and browser phases dropped, and the drop recorded.
- **Mechanical checks match each validations array.** Using `bash scripts/plugin-check.sh` instead of the `make plugin-check` token is deliberate and correct (shell-hazards 5).
- **Qualitative review is tuned to the domain:** the version-gate predicates, the fire/listen tables, the route table, the dist sweeps with `rg -uu -g '!*.map'`, the direct DB reads and the theme fallback detection. Weak spots are H4, H5 and M8.

## Validations correctness

- Every token exists in commands.json → `validation`, except `check-prefix`, which psl-2-1 creates before psl-2-2's evaluator runs. `browser` is the documented convention (tasks/index.yaml notes).
- **Widenings:** test-pro, check-pot and check-schema on the PHP slices; release-free and plugin-check on psl-2-4 (it changes the smoke's meta key); type-check-pro and check-free-source on psl-2-5; type-check and lint on psl-2-1. Each is justified and recorded in its manifest.
- **Gaps:** `lint-config` (M7). psl-2-4 has TS edits but no type-check (L6).

## Lesson alignment

Each prescribed lesson is turned into a concrete step:
- `enumerate-then-reconcile`: the boundary-free enumeration and committed reconciliation (2-1) and the fresh re-run (2-7).
- `detector-must-not-contain-its-own-token`: a data-driven checker plus a self-scan; the token-list-reuse facet becomes the `orphaned` re-measure.
- `one-mutant-per-asserted-attribute`: mutants per rule.
- `subprocess-injection-via-args-array`: an audit `rg` per process call.
- `composer-path-repo-install-follows-the-lock`: the lock diff read (refine with M9).
- `wp-cross-plugin-hook-contract`: the edit order is written as numbered steps.
- `plugin-main-file-is-not-global-scope`: `$GLOBALS` kept explicit.
- `string-rename-breaks-value-asserting-e2e-specs`: the changed-value sweep before dispatch.
- `negative-enqueue-assertion-discipline`: pairs kept.
- `verify-framework-specifics-against-installed-source`: the installed Prefix_Scanner (strengthen per H3).
- `scanner-default-ignores-hide-first-party-code`: ignore layers per pass.
- `flip-avl-row-at-validating-phase-not-closure`: A8 evidence recorded at psl-2-3 and flipped at psl-2-7, with a `git diff` quote.

`mysql-temporary-table-reopen` on psl-2-4 applies only weakly (a rename adds no self-join), but it is embedded harmlessly. For array gaps, see L5.

## Review prompt structural integrity (psl-2-review)

- **Spine:** R:31 requires `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations` and `## Section 3: Template Catalogue Recommendations` verbatim and in order, plus the pre-spine headers and Observations.
- **Appendix:** phase items sit in one `## Phase 2-Specific Analyses` appendix after Section 3 (R:90-101), not as flattened peers.
- **human-decision.md:** keeps three sequential gates (HD:13/60/68), the default REQUEST_CHANGES, the routing rule and plain-text asking.
- **review-fix.md:** keeps the replace-not-workaround notes and the 2.5-phase route.
- **Coordination notes:** listed from the register as found, framed "at authoring" without a hard-coded expected state (R:86). The wording on the note count needs L4.
- **Remaining fixes:** H3 should also be applied to R:70; L3 to R:52.

## Context sufficiency

Mode B runtime-read lists are rich and almost entirely accurate (80 of 97 facts true). Each slice carries its predecessors' handoffs, the mapping, the baseline and "State for" notes.

Missing context:
- the namespace-declaration form (H1);
- the WARNING severity (H3);
- the stale `wce` diagrams (H12);
- the out-of-domain strata (M8);
- the Composer reference behaviour (M9).

## Predecessor alignment and cross-task consistency

- **Phase 1 inputs:** session-007's identifier list, psl-1-6's checker shape and psl-1-1's live-reproduction content all exist as cited (facts 6, 7, 63).
- **`--slice` usage:** cumulative and consistent (2-2 alone; 2-3 adds 2-2; 2-4 adds 2-2 and 2-3; 2-5 adds 2-2 to 2-4; 2-6 the whole domain).
- **MARK_RE ownership:** consistent (2-2 the namespace alternative, 2-3 `sek_` → `sekeditor_`).
- **The mu-plugin:** split consistently (2-3 `sekp_fs`, 2-4 `sekp_fs_loaded`). Each intermediate state agrees with Pro's live names.
- **Note targets:** consistent (2-1 → 2-5 `orphaned`, closed by 2-5's documentation; 2-3 → 5-1; 2-5 → 5-1; 2-6 → review; 2-7 → 5-1; 2-7 re-carries 2-6's note).
- **Commit formats:** consistent (L1, L2).
- **Breaks:**
  - the psl-2-5 theme staging (H2);
  - `assigned_task` ids beyond 2-6 (M3);
  - the staging enumerations (M5).

## Prompt quality concerns

- **Shell hazards are handled well:** each prompt has the shell-hazards opener, `**/`-anchored `-g` globs, `xargs` output read rather than its exit code, no `head` ending a pipe in a fenced command, no `=`-led words, quoted `?` URLs and a function for the TLS flag.
- **Placeholders** (`<absolute task folder>`, `<scratchpad>`, `{orchestrator will substitute}`) are intentional.
- **Ambiguities:**
  - where a regex row's pattern lives (M2);
  - whether `--include-docs` combines with `--slice` (fact 93; state it in psl-2-1 G:89-90);
  - how docs-site hit paths print (L11).

---

## Overall assessment

**Minor issues at the design level, but not ready to dispatch until the High findings are fixed.**
- The phase structure, the slice ownership rule, the template choices, the evaluator selection and the validations are sound.
- Most Highs are one-line factual corrections: H4, H6, H7, H8, H9, H10, H11.
- Five need small additions:
  - H1: namespace-declaration rows and probes;
  - H2: psl-2-5 theme staging;
  - H3: Plugin Check WARNING-severity evidence path;
  - H5: Pro autoload probe;
  - H12: stale `wce` diagrams.

**Open findings: 12 High, 12 Medium, 12 Low.**
