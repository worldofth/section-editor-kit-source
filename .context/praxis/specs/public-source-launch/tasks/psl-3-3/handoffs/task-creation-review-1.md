# Task-creation review 1: public-source-launch Phase 3 (psl-3-1 … psl-3-review)

Reviewed at HEAD `64fcd909`, 2026-11-26. I made no edits to the repo. One deviation from read-only to declare: I wrote one throwaway file in the session scratchpad (outside the repo) to test the coordination-note regexes against synthetic input. Probes used were `rg`, `sed`, `git log`/`ls-remote`, `node -e` on commands.json, reads of core and Plugin Check source, read-only `curl`/`openssl`, and a read-only `git rev-parse` on the maker's mirror working copy.

## 1. Live-tree fact table

**141 facts checked: 114 true, 12 false, 15 unverifiable. 17 proposed-fix rows: 13 probed true, 4 unprobed.**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 3-1 | gen:17 | HEAD `64fcd909` | `git log --oneline -1` | TRUE |
| 2 | 3-1 | gen:19 | psl-1-5 removed `dist/feature-flags.json` from the required list | read `assertFinalTree` package-free.mjs:775-801 | TRUE |
| 3 | 3-1 | gen:21 | package-pro.mjs imports `git, listFilesSorted, copyRelFiles, readAutoloaderSuffix, lintPhp, isHardExcluded, countByTopLevel, listZipEntriesSorted, ZIP_ENTRY_TIME, SOURCE_MAP_COMMENT_LINE, MAX_BUFFER, resolveContainerRunner, assertVendor, checkClassmap, writeZip` | `sed -n 106,125p scripts/package-pro.mjs` | FALSE (actual: no `listZipEntriesSorted` and no `ZIP_ENTRY_TIME`; it also imports `DISCOVERABLE_CONFIG_PATHSPECS, isStrippedDistPath, PackageFreeError, productionComposerJsonText, viteEnvKeys`. The list was copied from the stale package-free.mjs header at :129-131. check-package-pro.mjs:156 also imports `declaredSymbols, PRODUCTION_COMPOSER_KEYS, productionComposerJsonText, viteEnvKeys` from package-free, which the prompt does not mention) |
| 4 | 3-1 | gen:21 | Pro and pro-test-build call `writeZip` with explicit args | `rg -n 'writeZip\(' scripts/package-pro.mjs scripts/pro-test-build.mjs` (:479, :85) | TRUE |
| 5 | 3-1 | gen:22 | check-package-pro import block at `:138-157` | `sed -n 134,158p` (check-package :138-155, package-free :156, package-pro :157) | TRUE |
| 6 | 3-1 | gen:23 | check-free-source imports `TIER_A_IDENTIFIERS` | `rg -n` check-free-source.mjs:52 | TRUE |
| 7 | 3-1 | gen:24 | the three locked source texts | package-free.test.ts:126-129, :204-216 | TRUE |
| 8 | 3-1 | gen:25 | no `SEKEDITOR_PLUGIN_FILE`, no `includes/Updater/` | `rg`, `ls includes/` | TRUE |
| 9 | 3-1 | gen:26 | today's artifact matches no updater pattern, vendor included | `rg -uu -g '*.php'` with 7 case-sensitive and 4 `-i` patterns on build/section-editor-kit: exit 1 both; positive control `namespace` hits | TRUE |
| 10 | 3-1 | gen:32 | package-free anchors `:1-136, :185-187, :423, :478, :755-772, :775, :807, :842-843, :961-968` | `rg -n` | TRUE |
| 11 | 3-1 | gen:33 | check-package anchors `:1-69, :95-106, :314-336` (not exported), `:573, :695, :832, :91` | `rg -n` | TRUE |
| 12 | 3-1 | gen:34 | test helpers at `:101-145`; clean-tree case asserts `RULE_NAMES` | check-package.test.ts:105-145, :159 | TRUE |
| 13 | 3-1 | gen:35 | plugin-check.sh header `:13`, default `:154` | `sed` (:4 also names the path) | TRUE |
| 14 | 3-1 | gen:36 | `FIXED_PATHS :121-126`; comments `:6, :19, :61` | `rg -n` | TRUE |
| 15 | 3-1 | gen:37 | pro-sandbox header `:32-34`; ZIP passed as an argument | :32-34; `stage_zip` :178-183 | TRUE |
| 16 | 3-1 | gen:39 | four notes name the old layout | node walk: package-free, check-package, plugin-check name the path; release-free names the chain | TRUE |
| 17 | 3-1 | gen:40 | Plugin_Updater_Check method ranges, 8 ERROR + 3 WARNING patterns, case flags | read file: methods :111, :155, :187, :230; patterns :190-197, :233-235 (the stated ranges contain them) | TRUE |
| 18 | 3-1 | gen:40 | the plan's `auto_update_plugin\b` is not the installed pattern | :233 `#auto_update_plugin#` | TRUE |
| 19 | 3-1 | gen:83 | Plugin Check version is read from site/composer.json | site/composer.json:50 `2.1.0`; plugin header 2.1.0 | TRUE |
| 20 | 3-1 | gen:49 | if-pro skips with exit 2 | package.json `release:pro` | TRUE |
| 21 | 3-1 | gen:71 | `checkClassmap` requires every declared class under staged `includes/` to be mapped | package-free.mjs:667-692 | TRUE |
| 22 | 3-1 | gen:71 | the checker imports `classifyTrackedPaths` | check-package.mjs:77 | TRUE |
| 23 | 3-1 | gen:80 | the only accepted `Update URI` is a wordpress.org/w.org slug URL | Plugin_Updater_Check.php:125-131 | TRUE |
| 24 | 3-1 | gen:101 | the updater check reads PHP files only | :77 `filter_files_by_extension($files,'php')` | TRUE |
| 25 | 3-1 | gen:92 | current `release:free` value | `node -e` on package.json | TRUE |
| 26 | 3-1 | gen:111 | F0 == F1-wporg | precondition true (no Updater dir); equality needs a build | UNVERIFIABLE (state-changing; the prompt makes it a stop in Step 5.2) |
| 27 | 3-1 | gen:115 | "any ERROR other than `inlined_react_dom` is a finding" (implied baseline: no other ERROR) | review-fix-result-1.md:104; phase-2-review.md:220, :496 | FALSE (actual baseline: V/V_repo 477 third-party-vendor ERRORs and K/K_repo 3 stub-header ERRORs, all known and outside the gate) |
| 28 | 3-1 | gen:115 | V/V_repo `InvalidPrefixPassed` at `includes/AdminPages.php:1` | plugin-check.sh:34-36 | TRUE |
| 29 | 3-1 | gen:115 | Plugin Check issue #1548 | spec.md:147 | TRUE |
| 30 | 3-1 | gen:110 | "UNCOMMITTED release-input" WARNING | release-free.md:16 | TRUE |
| 31 | 3-1 | eval:26 | sha `0b9781b8…` is recorded at review-fix-result-1.md:103 | `sed -n 103p` | TRUE |
| 32 | 3-1 | eval:26 | no shipped input changed since 64fcd909 | HEAD == 64fcd909 | TRUE |
| 33 | 3-1 | eval:38 | a reverse-channel check fails `main-file` and `source-parity` only | needs the new code | UNVERIFIABLE (future code; the evaluator runs it) |
| 34 | 3-1 | eval:47, :49 | source-parity skips `vendor/` (mutation 4) and fires on a readme change (mutation 6) | compareSource :714-717 | TRUE |
| 35 | 3-1 | eval:68 | planted `Update URI` yields `plugin_updater_detected` in A_repo, exit 1 | plugin-check.sh:60 (slug fixed), gate :52; Plugin_Updater_Check.php:111-144 | TRUE (premise; the run is the evaluator's) |
| 36 | 3-1 | eval:62 (2f) | `rg -F 'build/section-editor-kit'` hits are "a channel path" | the fixed string cannot match `build/github/section-editor-kit` | FALSE |
| 37 | 3-1 | eval:62 | after the task, every hit outside `operations/` is Pro or a channel path | live sweep: release-mirror/README.md:7, diagrams release-pipeline.md:68-148 and go-live-topology.md:46, templates/evaluator/prompt.md:102 | UNVERIFIABLE (future state; the live readers fit none of the prompt's categories, see M7) |
| 38 | 3-1 | doc:21 | release-pipeline.md shows a single artifact path | `rg -n` :68-69, :81 | TRUE |
| 39 | 3-2 | gen:11 | follow-up.md W-4 at `:31-35`, quote | `sed -n 28,40p` | TRUE |
| 40 | 3-2 | gen:29 | Pro header `:20-60`, `ruleVendorTree :467-628`, `COMPOSER_VENDOR_FILES :339-352` | `rg -n` (docblock :467, fn :485, end ~:628) | TRUE |
| 41 | 3-2 | gen:29 | `notes.check-package-pro` has a vendor-tree paragraph | node | TRUE |
| 42 | 3-2 | gen:30 | `cleanTree()` plants a minimal vendor tree | test :122-141 | TRUE |
| 43 | 3-2 | gen:31 | vendor top level, 12 Composer files, 7 packages, 2 `files` autoloads, `vendor/bin/yaml-lint`, header explains bin | `ls`, `node` installed.json, package-free.mjs:23 | TRUE |
| 44 | 3-2 | gen:32 | psr-4 `SEKEditor\\` → `includes/` | composer.json:28-30 | TRUE |
| 45 | 3-2 | gen:51 | 28 PHP files under includes/, 3 under starter/ | `rg --files -uu -g '*.php'` per KEEP dir (others 0) | TRUE |
| 46 | 3-2 | eval:46 | `KEEP_TOP_LEVEL` and `isHardExcluded` are exported | package-free.mjs:299, :400 | TRUE |
| 47 | 3-2 | eval:28-41 | mutation targets exist (`vendor/opis/uri`, `platform_check.php`, `includes/helpers.php`) | `ls` | TRUE |
| 48 | 3-2 | eval:42 | no `includes/Updater/` before psl-3-3 | `ls` | TRUE |
| 49 | 3-2 | gen:67 | `check:package` writes only FREE/dist | main() :878-886 | TRUE |
| 50 | 3-3 | gen:26 | header `:1-14`, constants `:23-25` | `sed` | TRUE |
| 51 | 3-3 | gen:28 | WordPress 7.1.2 at version.php:19 | `sed -n 19p` | TRUE |
| 52 | 3-3 | gen:28 | update.php `:508-600`, filter `:555`, core sets id/plugin/new_version, then `version_compare` | read :505-600 | TRUE |
| 53 | 3-3 | gen:28 | `plugins_api` filter at plugin-install.php:145 | `rg -n` | TRUE |
| 54 | 3-3 | gen:28 | first arg is `false` or another plugin's answer | apply_filters chain :555 | TRUE |
| 55 | 3-3 | gen:31 | AdminPagesTest `:44-72`, HelpersTest `:90-102`, bootstrap on `muplugins_loaded`, phpunit collects `*Test.php` | `sed`/`rg` | TRUE |
| 56 | 3-3 | gen:32 | README § Updates at `:26-28` and its sentence | `cat -n` | TRUE |
| 57 | 3-3 | gen:33 | pro-sandbox subcommands, port 8089, `up` checks api.freemius.com | header :12-34, :58 | TRUE |
| 58 | 3-3 | gen:41 | "View details" needs `slug` in the update data | class-wp-plugins-list-table.php:1269 | TRUE |
| 59 | 3-3 | gen:43 | redirect chain 302, 302, 200 via release-assets (Block P Record) | release-free.md:611; live `curl -sSIL` on the 1.0.0 zip today: 302, 302, 200 | TRUE |
| 60 | 3-3 | gen:43 | `wp_safe_remote_get` follows redirects | class-wp-http.php:191 (5) | TRUE |
| 61 | 3-3 | gen:44 | `filter_input` cannot be driven from PHPUnit | needs a PHP run (no host php, stacks down) | UNVERIFIABLE (the prompt lets the agent pick a seam either way: robust) |
| 62 | 3-3 | gen:45 | tags carry no `v` (release-free.md:19) | `sed` | TRUE |
| 63 | 3-3 | gen:56 | `tests/` is stripped from the artifact | `STRIP_TOP_LEVEL` :319 | TRUE |
| 64 | 3-3 | gen:64 | download.mdx `:42-66` "Updates are manual for now" | `sed` | TRUE |
| 65 | 3-3 | gen:71, eval:20 | "any ERROR other than `inlined_react_dom` is a finding" | as row 27 | FALSE |
| 66 | 3-3 | gen:72, eval:33 | a stub answering only update.json lets `wp_update_plugins()` file SEK | update.php:487-488 returns before the Update URI loop if the api.wordpress.org POST fails | UNVERIFIABLE (needs sandbox egress; the prompt never names the precondition, see M2) |
| 67 | 3-3 | gen:76 | the latest release (1.0.0) has no update.json, so 404 | `curl -sSIL …/latest/download/update.json`: 302 then 404 | TRUE (phrased "as found") |
| 68 | 3-3 | gen:72 | `wp eval "$(cat f)"` reaches WP-CLI as one argument | pro-sandbox.sh:109, :303-307 (`"$@"`) | TRUE |
| 69 | 3-3 | eval:40 | `plugins_api()` is callable in `wp eval` | plugin-install.php is not loaded by wp-settings; psl-3-6 verify adds `require_once` | UNVERIFIABLE (likely fatal; see M2) |
| 70 | 3-3 | eval:53 | dev-site `exec -T php-cli wp eval … --path=…` | compose :60-84 (user 1000), site/wp-cli.yml | TRUE |
| 71 | 3-3 | gen:70 | classmap `rg -c -F 'Updater'` gives no false positive | current classmap exit 1 | TRUE |
| 72 | 3-4 | gen:5 | block contract at operations/README.md `:49-99` | `sed` | TRUE |
| 73 | 3-4 | gen:26 | readme header `:1-9` | `sed` | TRUE |
| 74 | 3-4 | gen:28 | frontmatter `status: proven`, `unrun_blocks: [D, I]` | `head` | TRUE |
| 75 | 3-4 | gen:29 | release-pro.md `:14` and Block F use `build/section-editor-kit.zip` | :14, :247-250 | TRUE |
| 76 | 3-4 | gen:29 | release-wporg-svn.md legacy paths are `:28, :169, :252, :258, :304-306, :325` | `rg -n -F` | FALSE (also :372, :432-434, :445, :493, :549, :552) |
| 77 | 3-4 | gen:29 | README.md:27 is the "Public plugin repo" row | `sed` | TRUE |
| 78 | 3-4 | gen:36 | View details runs `last_updated` through `strtotime()` | plugin-install.php:663 | TRUE |
| 79 | 3-4 | gen:52 | stale `<LAST_RELEASE_COMMIT>` path; `release_commit d7d0ab72…` | release-free.md:25; execute-result-1.md:7 | TRUE |
| 80 | 3-4 | gen:53 | Block F takes the first `sha256` line | release-free.md:277 | TRUE |
| 81 | 3-4 | gen:53 | checker files are already in `inputs` | :264-267 | TRUE |
| 82 | 3-4 | gen:53 | "the two `unzip -Z1 … >` lines" | :283, :295, :312 | FALSE (three) |
| 83 | 3-4 | gen:36 | `git log -1 --format=%cI -- <plugin>` is per-tree deterministic | git semantics; Block D/E commits fall outside the plugin | TRUE |
| 84 | 3-4 | gen:70, eval:35 | `rg -F 'build/section-editor-kit' operations/` "shows only `build/github/…`, `build/wporg/…` and Pro paths" | fixed-string semantics | FALSE (channel paths never match; historical :549 stays) |
| 85 | 3-4 | gen:58 | a letter leaves `unrun_blocks` only after it is followed | README:53 | TRUE |
| 86 | 3-4a | gen:11 | O1 quote | phase-2-review.md:214 | TRUE |
| 87 | 3-4a | gen:11 | last functional change `60e54999` | `git log -- src/integrations/yoast/index.ts` | TRUE |
| 88 | 3-4a | gen:11 | the note is at session-015.md:91 | `sed` | TRUE |
| 89 | 3-4a | gen:19 | 265 lines; IIFE `:216-251`; step 1 `registerPlugin`; step 2 jQuery; binds `YoastSEO:ready` | `wc`, `sed` (binds on `document`) | TRUE |
| 90 | 3-4a | gen:20 | test header lists five behaviours; module-level stubs | test :4-13 | TRUE |
| 91 | 3-4a | gen:21 | `enqueueYoastIntegration :123-185`, `WPSEO_VERSION`, null version, footer, `wp-api-fetch` only | `rg -n` | TRUE |
| 92 | 3-4a | gen:22 | vite `yoastIntegration` entry at `:23-27` | `sed` | TRUE |
| 93 | 3-4a | gen:23 | Yoast version is in the "`wordpress-seo.php` header" | `ls site/web/app/plugins/wordpress-seo/*.php` | FALSE (no such file; `wp-seo.php:11` `Version: 27.6`) |
| 94 | 3-4a | gen:11 | `YoastSEO.app.registerPlugin` does not exist when the module evaluates | post-edit.js: app assigned in a later init; `YoastSEO:ready` fires on `jQuery(window)` after worker init | UNVERIFIABLE (browser; the source is consistent; the live check is mandated) |
| 95 | 3-4a | gen:24, :61 | sections "Plan-Required Live Check With an Absent Precondition" and "Section-Bearing Fixture Discovery" | evaluator/prompt.md:505, :530 | TRUE |
| 96 | 3-4a | gen:25 | `browser-testing.wp-login-flow`, `.dev-site-tls`, `wordpress.free.*`, `notes.wordpress-sites` | node | TRUE |
| 97 | 3-4a | gen:62 | free site browsable as written | `curl` exit 60 (cert expired 2026-10-13); `curl -k` 404 (SEK stacks down, traefik only) | UNVERIFIABLE (stack down; dev-site-tls covers TLS; see L1) |
| 98 | 3-5 | gen:5 | Block B `:61-118`, Block C `:120-136` | `rg -n '^## Block'` | TRUE |
| 99 | 3-5 | gen:11 | `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` at PRO `:94` | `sed -n 94p` | TRUE |
| 100 | 3-5 | gen:25 | `:6, :25, :7, :5, :119`, DocsLinksTest `:126`, PRO `:17/:18`, VersionGateTest `:24/:29/:7`, changelog.mdx one entry | `sed`/`rg` | TRUE |
| 101 | 3-5 | gen:46, eval:16 | `<premium site URL from commands.json → wordpress.premium>` | node: `wordpress.premium` is an object (domain, login-url, admin-url, new-page-url, credentials) | FALSE (a key path written where a value belongs; no front-page URL key) |
| 102 | 3-5 | gen:50 | WordPress 7.2 is scheduled for 2026-12-08 | spec.md:59 | TRUE |
| 103 | 3-5 | gen:52 | the latest is still 7.1.x when it runs | api.wordpress.org today: 7.1.5 | UNVERIFIABLE (future state; the prompt branches on what it reads: robust) |
| 104 | 3-5 | gen:53 | `roots/wordpress` at site/composer.json:41 | `sed -n 41p` (7.1.2) | TRUE |
| 105 | 3-5 | gen:53 | `git diff --quiet -- site/composer.json site/composer.lock` proves the scratch bump restored | `git check-ignore`: site/web/wp is ignored (site/.gitignore:17) | FALSE (installed 7.2 core files stay until a reinstall from the restored lock) |
| 106 | 3-5 | gen:55 | plugin-check.sh records pinned and latest, prints a currency line | :177-192, :697-704 | TRUE |
| 107 | 3-5 | gen:63 | a version-only change rewrites only `Project-Id-Version` | Block C text; schema-generation-invariant header-msgid facet | TRUE |
| 108 | 3-5 | gen:72 | ScriptModuleTagTest `?ver=1.0.0` | :73 | TRUE |
| 109 | 3-5 | eval:32 | `sekeditor()`, `sekeditor_render_sections` exist; old `sek_render_sections` existed | main :46, helpers.php:170; `git log -S` | TRUE |
| 110 | 3-5 | gen:63 | the .pot files are fresh at HEAD | .pot last commit 3bdec705; review-fix-result-1.md:95 `make check-pot` 0 after the last plugin edit | TRUE |
| 111 | 3-5 | gen:46 | premium site browsable | `curl` exit 60 (cert expired 2026-10-11); `-k` 404 (stack down) | UNVERIFIABLE (preflight starts it; prompts use `-k`) |
| 112 | 3-6 | gen:14 | `<MIRROR_WC>` path | gl-7-2 execute-result-1.md:11 | TRUE |
| 113 | 3-6 | gen:22 | gl-7-2 header lines and `## Chapter corrections` | `rg -n` :7-19, :279 | TRUE |
| 114 | 3-6 | gen:31 | Block D reads `section-editor-kit-pro/dist/assets` | pro/vite.config.ts:22 `outDir` is that dist | TRUE (path holds) |
| 115 | 3-6 | gen:31 | Pro changed since d7d0ab72 (long log) | `git log d7d0ab72..HEAD` with the Block D pathspec: 11 commits; `-- pro`: 3 | TRUE (but the pathspec omits `pro/`, see M9) |
| 116 | 3-6 | gen:42 | clone HEAD `7ce46ec9…`, tree `db6e9119…` | `git ls-remote` main = 7ce46ec9; `git -C <MIRROR_WC> rev-parse HEAD^{tree}` = db6e9119 | TRUE (today; prompt says "as found") |
| 117 | 3-6 | gen:44 | `removed:` will be non-zero | needs the run | UNVERIFIABLE (named for the run) |
| 118 | 3-6 | gen:45 | Block I's checks copied from the chapter, including the `mirror files:` count | needs the run; Block I :437 counts with `--cached` | UNVERIFIABLE (see M5: gl-7-2's `mirror_files == files` assertion breaks on a later release) |
| 119 | 3-6 | gen:72 | gl-6-1 runbook-result-1.md has `noreply_email:` and `signing_key_public_path:` | :4-5 | TRUE |
| 120 | 3-6 | gen:72 | Blocks B and C are no-ops, E has nothing to commit | needs the run | UNVERIFIABLE (phrased "expected") |
| 121 | 3-6 | exec:20 | the execute gate's reference names equal the evaluator header names | compare eval:52-66 with exec:20 | TRUE |
| 122 | 3-6 | exec:31, :43 | Block H takes "the chapter's clone branch" | release-free.md:373-383 clones only when `$wc/.git` is absent; the maker's WC has `.git`, HEAD 7ce46ec9, clean | FALSE (the existing-WC path runs: no clone, `fetch` plus HEAD == origin/main) |
| 123 | 3-6 | exec:58 | after Block J, `HEAD~1^{tree}` equals clone_start_tree | Block H requires HEAD == origin/main | TRUE |
| 124 | 3-6 | exec:9 | human-gate rule (i) has a "Maker-run fences" item | human-gate-pipeline.yaml:106, :125 | TRUE |
| 125 | 3-6 | verify:34, :44 | the releases API exposes `immutable` | API today: 1.0.0 `immutable=true`, 1 asset | TRUE |
| 126 | 3-6 | verify:44 | releases are only 1.0.0; ls-remote shows main plus tag 1.0.0 | API and ls-remote | TRUE (today) |
| 127 | 3-6 | verify:92 | `wp transient delete update_plugins --network` clears the site transient | sandbox down | UNVERIFIABLE (run in verify) |
| 128 | 3-6 | verify:93 | `plugins_api` accepts an array of args | plugin-install.php:101-103 casts to object | TRUE |
| 129 | 3-6 | verify:94 | the login path can be read "from the harness header" | pro-sandbox.sh header names only `http://127.0.0.1:8089` (:6, :59) | FALSE |
| 130 | 3-6 | verify:86 | the sandbox is browsable on 8089 | `curl` exit 7 (down); harness file exists, PORT=8089 :58, compose :46 | UNVERIFIABLE (started by the harness) |
| 131 | 3-6 | verify:5, doc:5 | rules (g) and (h) | irreversible-operation-pipeline.yaml:142, :159 | TRUE |
| 132 | 3-6 | doc:26 | A2, A5, A6 stay Pending | spec.md:93-97 | TRUE |
| 133 | 3-6 | eval:36 | "Bespoke Executable Phase, Secret checks" | evaluator/prompt.md:198 | TRUE |
| 134 | review | review:74 | open notes at authoring: psl-4-1, 4-2, 5-1, 6-4, plus task creation | `rg -o` session-015: 8 notes | TRUE |
| 135 | review | review:75 | budget band 6-13 for 32 tasks | index.yaml meta | TRUE |
| 136 | review | review:29-35 | phase-review.md spine and pre-spine headings | `rg -n '^#'` :7, :371, :403, :424, :459, :464 | TRUE |
| 137 | review | hd:13-62 | three gates in review/human-decision.md | template :7, :51, :78 | TRUE |
| 138 | all | index | every validations token exists in `commands.json.validation` (`browser` is the convention token) | node | TRUE |
| 139 | all | various | `notes.check-package-pro`, `notes.wp-eval-file-no-argv`, `browser-testing.dev-site-tls`, `wp-eval-bootstrap-globals` (top level), `docker-db-query.which-database` | node | TRUE |
| 140 | all | index | every lesson in every Phase 3 `lessons` array has a detail file and an index entry | `test -f`, `rg -c` | TRUE |
| 141 | all | 3-4:17, 3-5:18, 3-6 gen:21, exec:23 | the note regexes match the intended tokens | tested on synthetic lines (`→ psl-3-4` also matches `→ psl-3-4a`, harmless) | TRUE |

**Proposed-fix rows**

| P# | For | Proposed text / fact | Result |
|---|---|---|---|
| P1 | H1 | Replace gen:21 with the real list from package-pro.mjs:106-125, plus "check-package-pro.mjs:156 imports `declaredSymbols, PRODUCTION_COMPOSER_KEYS, productionComposerJsonText, viteEnvKeys`", and correct the header at package-free.mjs:129-131 | PROPOSED-PROBED (TRUE) |
| P2 | H2 | Baseline: A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0 (review-fix-result-1.md:104); the gate counts only plugin_repo ERRORs in A_repo, under `vendor/section-editor-kit/` in V_repo, and under `src/` in K_repo (plugin-check.sh:51-52) | PROPOSED-PROBED (TRUE; the wporg-build counts appear only after the build) |
| P3 | H3 | wporg-svn lines `:28, :169, :252, :258, :304-306, :325, :372, :432-434, :445, :493, :549, :552`; "three `unzip -Z1` lines (:283, :295, :312)" | PROPOSED-PROBED (TRUE) |
| P4 | H4 | `rg -n -F 'build/section-editor-kit' operations/ > f; rg -v -F 'section-editor-kit-pro' f` lists only dispositioned historical lines (e.g. wporg-svn :549); presence via `rg -n -e 'build/(github\|wporg)/section-editor-kit' operations/` | PROPOSED-PROBED (TRUE: rg semantics on today's tree) |
| P5 | H5 | front `https://sek.dev.tom-hopkins.com/` (`wordpress.premium.domain`), admin `https://sek.dev.tom-hopkins.com/wp/wp-admin/` (`wordpress.premium.admin-url`), keep `-k` (cert expired) | PROPOSED-PROBED (TRUE) |
| P6 | H6 | "`wp-seo.php` header (`:11`, Version 27.6 at task creation)" | PROPOSED-PROBED (TRUE) |
| P7 | H7 | After restoring the two files, reinstall from the restored lock in the container and prove `sed -n 19p site/web/wp/wp-includes/version.php` reads `$wp_version = '7.1.2';` | PROPOSED-UNPROBED (needs a container composer run) |
| P8 | H8 | Block H on 1.0.1 takes the existing-WC path (`.git` present: no clone, no init; `fetch origin main`; HEAD == origin/main); record the chapter's :400 sentence "the block clones" as a chapter correction | PROPOSED-PROBED (TRUE: maker WC read-only) |
| P9 | H8 | sandbox login `http://127.0.0.1:8089/wp-login.php` (siteurl = BASE_URL, pro-sandbox.sh:255) | PROPOSED-UNPROBED (sandbox down) |
| P10 | M1 | Yoast fires `jQuery(window).trigger("YoastSEO:ready")` after worker init, and assigns `window.YoastSEO.app` earlier in post-edit.js; the existing bind on `document` never receives it; tests trigger on `window` | PROPOSED-PROBED (TRUE: `rg -o` on js/dist/post-edit.js) |
| P11 | M2 | Also answer `api.wordpress.org/plugins/update-check/1.1/` with 200 and body `{"plugins":[],"translations":[],"no_update":[]}`, or prove egress first (update.php:487-488 returns before the Update URI loop on failure; it reads `plugins`, `translations` and `no_update` at :503-505); add `require_once ABSPATH . 'wp-admin/includes/plugin-install.php';` before `plugins_api` | PROPOSED-PROBED (TRUE: source) |
| P12 | M3 | "`For psl-6-4 (follow-up.md):`" in place of "`For psl-review-full:`" | PROPOSED-PROBED (TRUE: project-plan.md:533 gives psl-6-4 the Tested-up-to hand-off) |
| P13 | M4 | Copy each changed `unrun_blocks` into operations/README.md's Chapters table "Not yet run" column (README:9-20); fix the stale path in the Block H Record (release-free.md:404) too | PROPOSED-PROBED (TRUE) |
| P14 | M5 | On a later release, Block I's `mirror files:` = `files` + deleted-but-still-indexed paths, so do not carry gl-7-2 rehearse-mirror.sh:72's equality assertion | PROPOSED-UNPROBED (needs a scratch-repo probe; git `ls-files --cached` lists worktree-deleted index entries) |
| P15 | M6 | Add `rehearsal_clone_start_tree: <hex>` to the printed lines and the generator header; the evaluator copies it to `clone_start_tree` | PROPOSED-PROBED (TRUE: consistent with exec:20, :58) |
| P16 | M9 | Block D step 1 pathspec gains `pro` | PROPOSED-PROBED (TRUE: `git log d7d0ab72..HEAD -- pro` = 3 commits) |
| P17 | M8 | psl-3-3 selects `evaluator/php-cross-source-parity.md`, or the manifest records why not | PROPOSED-PROBED (TRUE: composition-diagram.md:1188 selection rule) |

**How the UNVERIFIABLE rows are covered at runtime.** Prompts already tell the agent to establish rows 26, 33, 94, 103, 111, 117, 120, 127 and 130. Rows 66 and 69 are not named anywhere (M2). Row 118 is named but the prompt is unaware of the later-release count difference (M5). Row 37 is named, but its categories do not fit the live readers (M7). Row 97 is covered by dev-site-tls, but the generator lacks an explicit stack start (L1). Row 61 is phrased robustly ("pick one").

## 2. Requirement coverage

Overall, each task's prompt set covers its plan bullets and the spec's Channel builds / updater requirements and AC 3–4. The handoffs between tasks line up:
- **channelRules fields** (`excludedRelPrefixes`, `headerLine`, `headerAfter`, `requiredPaths`, `forbidUpdaterPatterns`) are named identically in psl-3-1, 3-2, 3-3 and 3-4.
- **Fixture.** Path `FREE/tests/fixtures/update-json/cases.json` and its reason codes are consistent between psl-3-3 and psl-3-4 (gen and eval).
- **update.json fields** follow the Data Models order everywhere.
- **Coordination-note addresses** `[psl-3-1 → psl-3-4]`, `[psl-3-3 → psl-3-4]`, `[psl-3-4 → psl-3-6]`, `[psl-3-4a → psl-3-5]` and `[psl-3-3 → psl-5-1]` are each emitted by one doc step and read by the consumer's regex (row 141).
- **Execute gate.** The psl-3-6 gate reads exactly the evaluator's header names (row 121).

Gaps:
- **M3 (psl-3-5 gen:52, eval:26 vs doc:16 and manifest:11).** The generator and evaluator write `For psl-review-full:`, while the documentation step and the manifest route the Tested-up-to hand-off to `psl-6-4 (follow-up.md)`. The plan's owner is psl-6-4. The doc's "a token for each other `For` line" rule would emit both notes. Fix: P12.
- **M4 (psl-3-4 gen:58-60).** The chapter frontmatter rule is applied, but the README Chapters table, which copies each chapter's status and `unrun_blocks` (README:9-20), is not mentioned. After psl-3-4 the README "Not yet run" column would be stale for release-free, release-pro and release-wporg-svn. The same bullet fixes only the placeholder row's stale archive path. Block H's Record (release-free.md:404) carries the same stale `.context/praxis/specs/go-live/…` path. Fix: P13.
- **M7 (psl-3-1 gen:90-94, eval:62).** The consumer dispositions (edited here / psl-3-4 / out of scope) have no slot for live readers outside scripts and operations:
  - `release-mirror/README.md:7` (monorepo-only maintainer note; outside every Phase 3 boundary);
  - `.context/praxis/diagrams/architecture/release-pipeline.md:68-148` and `go-live-topology.md:46` (the documentation steps');
  - `.context/praxis/templates/evaluator/prompt.md:102` (a template example);
  - `Makefile:196` help text ("needs `npm run package:free` first", which now fails without `--channel`).

  Fix: add a fourth disposition, "doc/diagram/template prose: routed (diagram to this task's documentation step; template to psl-3-review Section 3; release-mirror/README.md to psl-3-4 or allowed here)". Add `release-mirror/README.md` and the Makefile help line to psl-3-1's or psl-3-4's Files list (P4-style sweep).
- **Spec "6 to 12 hours" success TTL.** psl-3-3 fixes 12 h, inside the range. Fine.

## 3. Template catalogue usage

The adaptations are reasoned, not copied:
- node-build-script for psl-3-1, 3-2 and 3-4, with sections named and the non-applicable ones stated;
- general.md for 3-3, 3-4a and 3-5, with both sanctioned exceptions where they apply;
- the irreversible-operation pipeline for 3-6, shaped from gl-7-2;
- the review overlay for psl-3-review.

Every cited section name exists (rows 95, 133, 136; plus Phase Rb :412, Bespoke runtime-integration :923, Read-verify fallback :935, Isolated Sub-Package :251, Subprocess-Injection Audit :1100, PHPUnit `--testdox` php-evaluator :149, Runtime-notice check :218, Admin-notice / hook-registration general.md:370).

The authoring-time departures are recorded in the manifests: requiredPaths turned on by psl-3-4, the fixture in psl-3-3, `release-pro` added to psl-3-1, `docs-build` and `docs-test` added to psl-3-5, documentation on sonnet.

- **M8 (psl-3-3 manifest:6, eval:5).** composition-diagram.md:1188 says pick `evaluator/php-cross-source-parity.md` when the task prescribes cross-source-schema-parity, the validations are PHP-only, and a `@dataProvider` reads a shared fixture. psl-3-3 meets all three (gen:56, :60), yet uses php-evaluator.md without a recorded departure. Fix: P17 (the variant is additive, so "when in doubt php-evaluator" also allows keeping it with a reason).

## 4. Evaluator adaptation quality

- **Mechanical checks match the technology and validations.** psl-3-1, 3-2, 3-4 and 3-4a use prompt.md (type-check and lint present). psl-3-3 and 3-5 use php-evaluator by the selection rule (psl-3-5's `docs-build` is not `build`, and that is justified).
- **The qualitative reviews are tuned.** Examples: the psl-3-1 pattern-by-pattern comparison with the installed source plus a planted Plugin Check control; the psl-3-2 unread-class probes and the accepted `eval()` gap; the psl-3-3 HTTP and validation dimensions; Phase Rb on edited blocks only in psl-3-4; Pro-still-active after real requests in psl-3-5.
- **The psl-3-6 evaluator** reproduces the rehearsal values per rule (c) and audits the script against (a), (b) and (d).
- **H2** (rows 27 and 65) affects the psl-3-1 and psl-3-3 evaluators and generators. Read literally, "any ERROR other than inlined_react_dom is a finding" turns 480 known, ungated ERRORs into findings, which could push the gate towards iterate, or towards the agent deciding on its own to disregard the rule. Fix: P2. State that the gate line's three plugin_repo counts must be 0, and that the ungated V/V_repo and K/K_repo ERROR counts must equal Phase 2's (477 and 3); any other change is a finding.
- **L6 (psl-3-1 eval 2d).** Every `node scripts/check-package.mjs` mutation run triggers the freshness `npm run build:free` (check-package.mjs:878), so the 25+ CLI mutation runs mean 25+ Vite builds. Fix: say so, and allow `inspectPackage` through `node -e` for the rules that do not need source-parity, keeping CLI runs for the source-parity expectations.

## 5. Validations correctness

All tokens exist (row 138). The arrays match what each task touches.

- **L7 (psl-3-4a).** The gates run `build:free` and `build:premium`, but the array is `[type-check, lint, test, browser]`. The evaluator runs both builds anyway; add `build:free` so the selection record and the review's gate list agree.
- psl-3-3 could carry `check-pot` cheaply. The prompt handles strings conditionally, so this is optional.

## 6. Lesson alignment

The prescribed lessons are embedded as concrete steps, not copied text. Examples:
- the gate-scope facet becomes an unread-class probe;
- the strictest comparator becomes `assertSame` authoring;
- the edit-order facet becomes free first, no request in between, then a list read and one real request;
- identity-independent values become `last_updated` from the plugin's commit date;
- pipefail becomes write-then-read everywhere.

- **L3.** Lessons the prompts rely on but the `lessons` arrays omit, so `lessons_applied` will not record them:
  - psl-3-4a lacks `verify-framework-specifics-against-installed-source` (gen:5 depends on it);
  - psl-3-3 lacks `cross-source-schema-parity` (gen:56 cites it);
  - psl-3-6 lacks `pipefail-early-exit-reader` (gen:37 and verify:7 cite it).

  Add each to the task's index entry and doc prompt.

## 7. Review prompt structural integrity

- The psl-3-review prompt defers to phase-review.md and keeps the three-section spine verbatim, in order (review:31), with the pre-spine headers and severity IDs.
- Phase-specific material sits in one `## Phase 3-Specific Analyses` appendix after Section 3 and before the Recommendation (review:77-92). Sign-off points sit under the Recommendation. Nothing is flattened.
- human-decision.md keeps Decisions 1–3 with inline plain-text asks, the REQUEST_CHANGES default, and the routing rule for file-changing sign-off answers.
- review-fix.md leads with release immutability (a defect means 1.0.2 through a fractional phase 3.5).
- **L2.** The release-commit reproduction pathspec at review:62 omits `package.json`, `.gitignore`, `.ignore` (Block F inputs, release-free.md:264-267) and `scripts/build-update-json.mjs` (the update.json producer). The psl-3-1 eval:26 F0 pathspec omits the same three files plus `scripts/package-free.mjs`. Copy Block F's `inputs` array.

## 8. Context sufficiency

- **H6 (psl-3-4a gen:23).** The prompt names a non-existent `wordpress-seo.php`. Fix: P6.
- **L8 (psl-3-4a gen:23).** The example `rg -n -F 'YoastSEO:ready' …/js/dist | head` ends in `head` (the house pipefail rule) and prints whole minified one-line bundles. Use `rg -o '.{160}YoastSEO:ready.{80}' site/web/app/plugins/wordpress-seo/js/dist/post-edit.js > <file>` and read the file.
- **M1 (psl-3-4a gen:19, :34, :48).** The prompt says "the `YoastSEO:ready` jQuery event" without its target. The installed post-edit.js triggers it on `jQuery(window)`, while the existing code binds `jq(document)`. jQuery does not propagate a window-triggered event to document, which also explains O1's "a manual trigger does not help" (combined with the early return). A test that triggers on `document` would encode the bug. Fix: P10, stated as a fact to confirm.
- **L1 (psl-3-4a gen:59).** Gate 3 runs `docker compose … exec` and browses the free site, but the generator has no `make up SITE=free` step (general.md's preflight is tied to `make test`). Both SEK stacks are down today (traefik 404). Add the preflight line.
- **L9 (psl-3-1 eval).** P0 could be cross-checked like F0: psl-2-review recorded Pro `c80e25ba…` unchanged (review-fix-result-1.md:103). Add it as the independent record.
- Every other referenced file, key and section exists (rows 39–41, 95–96, 113, 119, 124, 131–133, 139–140).

## 9. Predecessor alignment

- The Predecessor Output sections reflect the Phase 2 handoffs and the live tree: the session-015 notes, the O1 text, the 0b9781b8 sha, the gl-7-2 header values, the mirror state (7ce46ec9 / db6e9119 confirmed live), the A3 watch points, and the `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` name.
- Later tasks consistently say "plan on what it actually built" and quote the Deviations sections.
- **H1 (psl-3-1 gen:21).** The one predecessor fact that is wrong: the Pro import list. Fix: P1.

## 10. Prompt quality concerns

- **H3 (psl-3-4 gen:29, :53).** The wporg-svn line list misses 9 lines, and "two" unzip lines are three. The live sweep instruction mitigates this, but the list is presented as complete. Fix: P3.
- **H4 (psl-3-1 eval:62; psl-3-4 gen:70, eval:35).** The expected output of `rg -F 'build/section-editor-kit'` can never contain channel paths, and wporg-svn :549 is a historical measurement that should stay. Fix: P4, dispositioning historical record lines as "stays".
- **H5 (psl-3-5 gen:46, eval:16).** `wordpress.premium` is an object, not a URL. Fix: P5.
- **H7 (psl-3-5 gen:53).** A conditional branch (WordPress 7.2 out, scheduled 2026-12-08) would leave 7.2 core installed in the gitignored `site/web/wp` for both dev sites and for plugin-check.sh's `WP_PIN`. The proposed "restore proof" does not prove it. Fix: P7.
- **H8 (psl-3-6 exec:31, :43; verify:94).** Execute expects the clone branch, but with the existing WC the chapter runs neither clone nor init, and the chapter's own prose (:400) is wrong for this case. The verify login path is not in the harness header. Fixes: P8, P9.
- **M2 (psl-3-3 gen:72-77, eval:33-41).** Two problems:
  - The scenarios stub only update.json, but core makes its api.wordpress.org POST first and returns before the Update URI loop if that fails (update.php:487-488). On a sandbox without wordpress.org egress, A, B and E would show "absent" and read as an updater defect, which is a High finding by eval:44.
  - Scenario G calls `plugins_api()` without loading plugin-install.php (psl-3-6 verify:93 does load it).

  Fix: P11.
- **M5 (psl-3-6 gen:45, :47, :63).** On 1.0.1, Block I's `mirror files:` (`ls-files --others --modified --cached`) also counts the removed-but-still-indexed 1.0.0 files. gl-7-2's rehearse-mirror.sh:72 asserted `mirror_files == files`, which is right only on a first release. A generator modelling on it would fail its own rehearsal. Fix: P14. Also say the count is taken at the same point as Block I (after the assembler, before `add -A`).
- **M6 (psl-3-6 gen:42, :50-66; eval:63).** The clone's start tree is printed "as found" but is not one of the fixed greppable lines, yet the evaluator header `clone_start_tree` and execute comparison 3 depend on it. Fix: P15.
- **M9 (psl-3-6 gen:31).** The generator checks Block D's dist path but not Block D step 1's trigger pathspec (`src build-profiles vite-plugins site/web/app/plugins/section-editor-kit-pro`), which omits `pro/` since psl-1-5. Harmless for 1.0.1 (11 commits), but a later release with only `pro/src` changes would skip Tier A. Fix: have the generator record a `For execute:` chapter correction adding `pro` (P16).
- **L4 (psl-3-6 verify:37, :44).** The judgement requires the newest commit's parent to be 7ce46ec9, but the jq never prints parents. Add `.parents[0].sha` to the jq line.
- **L5 (psl-3-6 verify:94).** `--user_pass="$(cat <file>)"` puts the throwaway password in an argv. Use `wp user create … --prompt=user_pass < <file>` (the harness's own stdin pattern, pro-sandbox.sh:255).
- **Git discipline.** No prompt violates agent-git-discipline. Write-capable git appears only inside the asserted scratch dir (psl-3-6) or as `git add -N` (psl-3-3, sanctioned). The shell-hazard lines are present in every step prompt.
- **Observation.** The Plugin_Updater_Check ranges in psl-3-1 gen:40 and manifest:12 start one line before the method signatures (:187, :230). They are labelled "at task creation" and the agent locates by method name, so no change is needed.

## 11. Overall assessment

**Minor issues, which should be fixed before dispatch.** The structure, handoff contracts, template use, gate design and irreversible-release fences are sound and carefully adapted. The open findings are targeted text corrections:
- the High fixes are one-line facts (P1–P9);
- three Mediums would cost an iteration if left: M1 (Yoast event target), M2 (sandbox wp.org precondition and `plugins_api` include) and M5 (mirror-files count);
- M3 and M4 are cross-step consistency fixes.

Open findings: **High 8** (H1–H8), **Medium 9** (M1–M9), **Low 9** (L1–L9).
