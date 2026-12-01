# Task-creation review 2 (delta): public-source-launch Phase 3 (psl-3-1 … psl-3-review)

Reviewed at HEAD `64fcd909` on 2026-11-26. This is a delta review: it covers the round-1 findings and the hunks in `scratchpad/diff-r1.patch` plus each task's "Revisions after review" section. I edited nothing in the repo. Two throwaway probes ran in the session scratchpad, outside the repo:
- a scratch git repo (`scratchpad/p14`) to test Block I's `mirror files:` command;
- one GitHub commits-API response (`scratchpad/commits.json`) to test the verifier's jq.

Every other check was read-only: `rg`, `sed`, `git log`/`ls-remote`/`rev-parse`, `node -e` on commands.json, reads of core, jQuery, WP-CLI-harness and template source, and one read-only `curl`.

## 1. Prior-finding verification

| ID | Status | Evidence |
|---|---|---|
| H1 | RESOLVED | psl-3-1 gen:21 lists exactly package-pro.mjs:106-125's 18 imports, `:479`, pro-test-build `:25`/`:85`, check-package-pro.mjs:156's four names, and asks for the stale header (package-free.mjs:127-136) to be corrected. |
| H2 | RESOLVED | psl-3-1 gen:117 and eval:69, psl-3-3 gen:71 and eval:20: the gate's three counts (plugin-check.sh:51-52) are judged, plus the ungated baseline from review-fix-result-1.md:104. |
| H3 | RESOLVED | psl-3-4 gen:29 has all 16 svn lines (`:549` kept as historical); gen:53 says three `unzip -Z1` lines at `:283/:295/:312`. |
| H4 | RESOLVED | psl-3-1 gen:90 and eval:62, psl-3-4 gen:29, gen:71 and eval:35: the `rg -v -F 'section-editor-kit-pro'` filter plus a channel-path regex. Optional hardening in R2-L9. |
| H5 | RESOLVED | psl-3-5 gen:46 and eval:16: literal `https://sek.dev.tom-hopkins.com/` and `/wp/wp-admin/`, cited to `wordpress.premium.domain` and `.admin-url`, with `-k`. |
| H6 | RESOLVED | psl-3-4a gen:23: `wp-seo.php` `:11`, `Version: 27.6`. |
| H7 | RESOLVED | psl-3-5 gen:53: three-step restore, a container reinstall flagged `UNPROBED:`, and the version.php proof; eval:26 reads version.php. Eval wording issue in R2-L3; restore method in R2-L4. |
| H8 | RESOLVED | psl-3-6 exec:31, exec:43 (existing-WC path and a chapter correction for the Record and the `:400` prose); verify:94 (`/wp-login.php`, flagged `UNPROBED:` with a `wp option get siteurl` check). |
| M1 | RESOLVED | psl-3-4a gen:24 (window-vs-document stated as a fact to confirm), gen:35, gen:49, gen:54 (window case and document mutant); eval:18 and eval:32. Test-case wording in R2-L7. |
| M2 | RESOLVED | psl-3-3 gen:72, gen:76, gen:77 and eval:33, eval:40, eval:41: the wordpress.org update-check stub, kept in scenario H, and `require_once … plugin-install.php`. |
| M3 | RESOLVED | psl-3-5 gen:52, gen:98 and eval:26 now say `For psl-6-4 (follow-up.md):`; this matches doc:16 (unchanged) and manifest:11. |
| M4 | **REGRESSED** | The README table (gen:61, eval:43) and the Block H Record `:404` fix (gen:59) are correct. The added chapter-wide sweep runs over all of `operations/`, and eval:35 requires it to print nothing. That cannot happen inside psl-3-4's Boundaries. Counted once, as R2-H1. |
| M5 | RESOLVED | psl-3-6 gen:45, eval:24 and exec:20. The `UNPROBED` premise is now probed true (row 75). Polish in R2-L2. |
| M6 | RESOLVED | psl-3-6 gen:42, gen:57, gen:94 → eval:32 and eval:64 `clone_start_tree: <rehearsal_clone_start_tree hex>` → exec:20 and exec:58 (comparison 3). Consistent end to end. |
| M7 | RESOLVED (named readers) | psl-3-1 gen:92-95 (Makefile:196 and release-mirror/README.md:7 edited here; routed-prose and historical dispositions), gen:123 Boundaries, doc:21-22, eval:62. The same hunk introduced new gaps: R2-M1 and R2-M2. |
| M8 | RESOLVED | psl-3-3 eval:5 (php-cross-source-parity.md, inapplicable blocks named), manifest:6 and :14, task-creation-result:9 and :27. Polish in R2-L5. |
| M9 | RESOLVED | psl-3-6 gen:31, eval:33, exec:41 (a `For execute:` chapter correction). Count wording in R2-L1. |
| L1 | RESOLVED | psl-3-4a gen:61 and eval:13: `make up SITE=free` and `make isAccessible SITE=free`. |
| L2 | RESOLVED | psl-3-1 eval:26 (the F0 pathspec equals `SOURCE_STATUS_PATHS`); psl-3-review review:62 (Block F `inputs` plus `scripts/build-update-json.mjs`). |
| L3 | RESOLVED | index.yaml:408, :442, :476; psl-3-3 gen:88 and doc:13; psl-3-4a gen:76 and doc:14; psl-3-6 gen:77 and doc:21. |
| L4 | RESOLVED | psl-3-6 verify:37: `parent=\(.parents[0].sha // "none")`. |
| L5 | RESOLVED | psl-3-6 verify:94: `--prompt=user_pass < <file>`. |
| L6 | RESOLVED | psl-3-1 eval:40 and psl-3-2 eval:24: pure-API rows; CLI runs only for CLI rules. |
| L7 | RESOLVED | index.yaml:436, psl-3-4a eval:9, manifest. |
| L8 | RESOLVED | psl-3-4a gen:23: bounded `rg -o` written to a file. |
| L9 | **UNRESOLVED (incomplete)** | psl-3-1 eval:19 adds the `c80e25ba` cross-check, but its staleness pathspec covers only three of Pro's inputs. Fix: R2-P4. |

## 2. Live-tree fact table (changed hunks only)

**88 facts checked: 77 true, 5 false, 6 unverifiable. 9 proposed-fix rows, all probed true.**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 3-1 | gen:21 | package-pro.mjs imports these 18 names at `:106-125` | `sed -n 106,125p scripts/package-pro.mjs` | TRUE |
| 2 | 3-1 | gen:21 | `writeZip({parentDir, rootName, outZip})` is called with explicit args at `:479` | `rg -n 'writeZip' scripts/package-pro.mjs` | TRUE |
| 3 | 3-1 | gen:21 | pro-test-build imports `writeZip` at `:25` and calls it at `:85` | same rg | TRUE |
| 4 | 3-1 | gen:21 | check-package-pro.mjs:156 imports `declaredSymbols, PRODUCTION_COMPOSER_KEYS, productionComposerJsonText, viteEnvKeys` | `sed -n 150,158p` | TRUE |
| 5 | 3-1 | gen:21 | package-free header `:127-136` is stale: it names `listZipEntriesSorted` and `ZIP_ENTRY_TIME` and omits five imports | `rg -n 'Shared with the Pro packager'` (:127); `sed -n 120,140p` | TRUE (the five: `DISCOVERABLE_CONFIG_PATHSPECS, isStrippedDistPath, PackageFreeError, productionComposerJsonText, viteEnvKeys`) |
| 6 | 3-1 | gen:90 | the fixed string can never match `build/github/section-editor-kit` | `printf 'x build/github/section-editor-kit/ y' \| rg -c -e 'build/section-editor-kit($\|[^-])'` exits 1; substring absent by construction | TRUE |
| 7 | 3-1 | gen:90, eval:62 | `rg -v -F 'section-editor-kit-pro'` on the fixed-string hits leaves exactly the free legacy readers | today 60 lines, equal to the anchored regex count (60); no line holds both a free legacy path and a Pro path | TRUE (today; see R2-L9) |
| 8 | 3-1 | gen:90 | a third pass `rg -n --hidden -F 'package:free' …` finds prose that runs `package:free` with no channel | ran it | TRUE (the command works) |
| 9 | 3-1 | gen:92-96 | the dispositions cover every hit of the three passes | read the third-pass hits | FALSE (no slot for: `commands.json` `validation.package-free` / `validation.check-package` (`:26` region), which will fail without a channel and which Boundaries (gen:123, "the four notes' prose") forbid editing; templates `generator/general.md:462`, `product-docs-content.md:33`, `composition-diagram.md:1267`; comments `src/index.css:25`, `eslint.config.js:19`, `.gitignore:58`. R2-M1) |
| 10 | 3-1 | gen:92 | `Makefile:196` help text says "needs `npm run package:free` first" | `sed -n 194,198p Makefile` | TRUE |
| 11 | 3-1 | gen:92 | the recipe itself is unchanged by a help-only edit | Makefile:197 `@bash ./scripts/plugin-check.sh` | TRUE |
| 12 | 3-1 | gen:92 | `package:free` "now fails without a channel" | gen:69 prescribes the required channel | UNVERIFIABLE (future code, prescribed in the same prompt; phrased as a consequence) |
| 13 | 3-1 | gen:92 | release-mirror/README.md:7 names `build/section-editor-kit/`; it is not copied to the mirror and changes no release byte | `sed -n 5,8p`; FIXED_PATHS `templateDir` = `release-mirror/.github` (assemble-release-mirror.mjs:121-126); not in `SOURCE_STATUS_PATHS` | TRUE |
| 14 | 3-1 | gen:94 | the diagrams release-pipeline.md and go-live-topology.md carry legacy free lines | `rg -n -F` (release-pipeline 6 free lines, :68-148; go-live-topology :46) | TRUE |
| 15 | 3-1 | gen:94 | templates/evaluator/prompt.md:102 names `build/section-editor-kit/` as an `rg -uu` example | `sed -n 102p` | TRUE |
| 16 | 3-1 | gen:94 | templates change only through a review's Section 3 | review/phase-review.md:13 (Section 3 = Template Catalogue Recommendations) | TRUE |
| 17 | 3-1 | gen:117, eval:69 | the gate counts plugin_repo ERRORs in A_repo, under `vendor/section-editor-kit/` in V_repo and under `src/` in K_repo (`plugin-check.sh:51-52`) | `sed -n 47,52p scripts/plugin-check.sh` | TRUE |
| 18 | 3-1 | gen:117, eval:69 (also 3-3 gen:71, eval:20) | baseline A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0 at review-fix-result-1.md:104 | `sed -n 104p` | TRUE |
| 19 | 3-1 | eval:19 | Pro sha256 `c80e25ba…` recorded at review-fix-result-1.md:103 | `sed -n 103p` | TRUE |
| 20 | 3-1 | eval:19 | `git log 64fcd909..HEAD -- PRO pro scripts/package-pro.mjs` shows whether a Pro input changed | `rg -n -A18 'PRO_SOURCE_STATUS_PATHS = ' scripts/package-pro.mjs` (:198-215) | FALSE (Pro's inputs also include `scripts/package-free.mjs, src, public, build-profiles, vite-plugins, vite.config.ts`, three `tsconfig*.json`, `package.json, package-lock.json, .gitignore, .ignore`) |
| 21 | 3-1 | eval:26 | the F0 pathspec equals the packager's `SOURCE_STATUS_PATHS` | package-free.mjs:249-265 | TRUE |
| 22 | 3-1 | eval:26 | …which is Block F's `inputs` minus the checker files | release-free.md:265-268 | TRUE |
| 23 | 3-1 | eval:40 | each CLI run rebuilds `FREE/dist` (`check-package.mjs:878-886`) | `sed -n 870,900p` (:881 `execFileAsync('npm', ['run','build:free'])`) | TRUE |
| 24 | 3-1 | eval:40 | "several minutes per run" | — | UNVERIFIABLE (timing; harmless) |
| 25 | 3-1 | eval:40 | the pure-API snippet reads `{name, status, hits}` from `inspectPackage(dir, options)` | `result()` :561-565; `inspectPackage` :573 | TRUE |
| 26 | 3-1 | eval:40 | `source-parity` is a CLI rule | `CLI_RULE_NAMES` :106 | TRUE |
| 27 | 3-1 | eval:62 | every remaining legacy line fits one of the listed dispositions, and "a script … still naming the legacy path is a High finding" | per-file count of the `rg -v` output | FALSE (`scripts/assemble-release-mirror.test.ts:69` is a comment about the test's own scratch fixture (`join(root,'build','section-editor-kit')` :81-82). It fits no disposition, the generator may not edit it (gen:123), and 2f would call it High. R2-M2) |
| 28 | 3-1 | eval:62 | new paths are present in `scripts/ package.json commands.json Makefile` | future state | UNVERIFIABLE (future; package.json scripts use `--channel=`, and the Makefile help may name no path, see R2-L6) |
| 29 | 3-1 | doc:21 | go-live-topology.md `:46` is the free release step's output path | `rg -n -F` | TRUE |
| 30 | 3-1 | doc:22 | the staging list adds `Makefile` and `release-mirror/README.md`, matching Boundaries | gen:123 | TRUE |
| 31 | 3-2 | eval:24 | `vendor-tree` is a pure rule; `inclusion` and `source-parity` are CLI rules | psl-3-2 gen:37, gen:47; `CLI_RULE_NAMES` :106 | TRUE |
| 32 | 3-3 | eval:5 | php-cross-source-parity.md is selected by its composition-diagram rule | composition-diagram.md:1188 | TRUE |
| 33 | 3-3 | eval:5 | it inherits php-evaluator.md whole | template :7-23 | TRUE |
| 34 | 3-3 | eval:5 | the named blocks exist (test-case enumeration, no-fixture-case-hardcoded, sentinel reason-string set, briefed container-path, pin-sentence, cross-plugin import) | `rg -n '^#'` template :83, :95, :55, :140, :39, :107 | TRUE (Type-set membership :69 is not dispositioned: R2-L5) |
| 35 | 3-3 | eval:5 | `/var/www/html/web/app/plugins/section-editor-kit/...` resolves in php-cli | docker/free-site/docker-compose.yml:75 `../../site:/var/www/html` | TRUE |
| 36 | 3-3 | gen:72, eval:33 | core POSTs to update-check, then returns early on failure or non-200 (`update.php:472-488`) | `sed -n 465,510p` (:472 post, :487-489 return) | TRUE |
| 37 | 3-3 | gen:72 | it reads `plugins`, `translations` and `no_update` (`:501-505`) | same | TRUE |
| 38 | 3-3 | gen:72 | the stub's array shape (`headers, body, response{code,message}, cookies, filename`) satisfies `wp_remote_retrieve_*` | WP_Http response shape | TRUE |
| 39 | 3-3 | gen:72 | "any URL containing `api.wordpress.org/plugins/update-check/`" catches both the https call and the http fallback | update.php:464 `$url = 'http://api.wordpress.org/plugins/update-check/1.1/'`, :469 https, :484 http retry | TRUE |
| 40 | 3-3 | gen:77, eval:40 | WP-CLI does not load plugin-install.php | `rg` wp-settings.php: no hit; wp-admin/includes/admin.php requires: no plugin-install.php; `plugins_api` defined only at plugin-install.php:100 | TRUE (core bootstrap; WP-CLI internals not on disk, and `require_once` is harmless either way) |
| 41 | 3-3 | gen:77, eval:40 | `plugins_api` accepts an array | plugin-install.php:101-103 | TRUE |
| 42 | 3-3 | gen:71, eval:20 | the ungated counts equal the Phase 2 baseline | as row 18 | TRUE |
| 43 | 3-3 | gen:88, doc:13 | the lessons array adds `cross-source-schema-parity` | index.yaml:408 | TRUE |
| 44 | 3-3 | manifest:6, :14; tcr:9 | the evaluator template switch is recorded | read | TRUE |
| 45 | 3-4 | gen:29 | svn legacy lines are `:28, :169, :252, :258, :304-306, :325, :372, :432-434, :445, :493, :552`, plus `:549` | `rg -n -F` (16 lines) | TRUE |
| 46 | 3-4 | gen:29 | `:549` is a dated measurement | `sed -n 549p` ("the build present on 2026-10-16") | TRUE |
| 47 | 3-4 | gen:53 | three `unzip -Z1 … > "$tmp/zip-entries.txt"` lines at `:283, :295, :312` | `rg -n 'unzip -Z1'` | TRUE |
| 48 | 3-4 | gen:59 | the Block H Record carries the stale `specs/go-live/` path at `:404` | `rg -n -F 'specs/go-live/' operations/` | TRUE |
| 49 | 3-4 | gen:59 | the target `.context/praxis/specs/archive/go-live/…` exists | `ls` gl-7-2 execute-result-1.md; `specs/go-live` absent | TRUE |
| 50 | 3-4 | gen:59 | "Sweep **the chapter** … (`rg -n -F 'specs/go-live/' operations/`)" | ran it | FALSE (the command sweeps the whole folder: besides release-free.md :26 and :404 it prints launch.md:26, release-pro.md:27, accounts.md:25, :26, :29, :130, :502) |
| 51 | 3-4 | eval:35 | after the task, `rg -n -F 'specs/go-live/' operations/` prints nothing | Boundaries gen:76 (accounts.md and launch.md are not editable; release-pro.md is limited to build paths, gen:61) | FALSE (unreachable without breaking Boundaries: R2-H1) |
| 52 | 3-4 | eval:35 | `specs/go-live/` cannot match `specs/archive/go-live/` | `printf …archive/go-live… \| rg -c -F 'specs/go-live/'` exits 1; positive control 1 | TRUE |
| 53 | 3-4 | gen:61, eval:43 | the README Chapters table (`:9-20`) has Status and "Not yet run" columns and copies the frontmatter | `sed -n 1,30p operations/README.md` (:9 header, :20 copy rule) | TRUE |
| 54 | 3-4 | gen:71, eval:35 | after edits, only `:549` remains | the other 33 free hits today are current-procedure lines (read each) | UNVERIFIABLE (future state; consistent today) |
| 55 | 3-4a | gen:23 | `wp-seo.php:11` `Version: 27.6` | `sed -n 11p` | TRUE |
| 56 | 3-4a | gen:23 | the bundles are minified one-line files | `rg -c ''` post-edit.js = 7 lines | TRUE |
| 57 | 3-4a | gen:24 | Yoast fires `jQuery(window).trigger("YoastSEO:ready")` after worker init | `rg -o '.{100}YoastSEO:ready.{60}'` → `.then(()=>{jQuery(window).trigger("YoastSEO:ready")})` | TRUE |
| 58 | 3-4a | gen:24 | the bridge binds `jq(document).on('YoastSEO:ready', …)` | src/integrations/yoast/index.ts:228 | TRUE |
| 59 | 3-4a | gen:24 | an event triggered on window does not reach a document handler | site/web/wp/wp-includes/js/jquery/jquery.js:8600 (`!isWindow(elem)` guards the propagation path, so the path is window only) | TRUE |
| 60 | 3-4a | gen:61, eval:13 | `make up SITE=free` / `make isAccessible SITE=free` exist and tolerate an expired certificate | Makefile:5, :87-92 (`curl -sk`) | TRUE |
| 61 | 3-4a | eval:9 | validations `[type-check, lint, test, build:free, browser]` | index.yaml:436 | TRUE |
| 62 | 3-4a | eval:18 | the bounded `rg -o` extraction shows the trigger | ran it | TRUE |
| 63 | 3-4a | gen:76, doc:14 | the lessons add `verify-framework-specifics-against-installed-source` | index.yaml:442; lesson file exists | TRUE |
| 64 | 3-5 | gen:46, eval:16 | `https://sek.dev.tom-hopkins.com/` = `wordpress.premium.domain`; `/wp/wp-admin/` = `.admin-url` | `node -e` on commands.json | TRUE |
| 65 | 3-5 | eval:16 | front page 200, admin a 302 to login | stacks down (no sek containers) | UNVERIFIABLE (runtime; the step reads it) |
| 66 | 3-5 | gen:52 | psl-6-4 writes follow-up.md, including the Tested-up-to hand-off | project-plan.md:533; spec.md:240 | TRUE |
| 67 | 3-5 | gen:53 | `roots/wordpress` is pinned `7.1.2` at site/composer.json:41 | `sed -n 38,44p` | TRUE |
| 68 | 3-5 | gen:53 | core lives in gitignored `site/web/wp` (`wordpress-install-dir`) | composer.json:68; `git check-ignore -v` → site/.gitignore:17 | TRUE |
| 69 | 3-5 | gen:53 | both dev sites and plugin-check.sh read that core | both composes mount `../../site`; plugin-check.sh:164 reads version.php | TRUE |
| 70 | 3-5 | gen:53, eval:26 | version.php:19 reads `$wp_version = '7.1.2';` | `sed -n 19p` | TRUE |
| 71 | 3-5 | gen:53 | `docker compose … exec -T -w /var/www/html php-cli composer install --no-interaction` reinstalls core from the lock | static only: composer in image (php/Dockerfile:35); Makefile:31 uses the same form; site/composer.json has no install scripts | UNVERIFIABLE (state-changing; prompt carries `UNPROBED:` plus the version.php read) |
| 72 | 3-6 | gen:31 | Block D step 1 pathspec is `src build-profiles vite-plugins …section-editor-kit-pro` | release-free.md Block D fence | TRUE |
| 73 | 3-6 | gen:31 | 11 commits without `pro`, 3 under `pro` alone, since d7d0ab72 | `git log --oneline d7d0ab72..HEAD -- <pathspec> \| wc -l` = 11; `-- pro` = 3; pathspec plus `pro` = 11 | TRUE (but "run it with `pro` added" gives 11, not 3: R2-L1) |
| 74 | 3-6 | gen:42 | the clone starts at `7ce46ec9`, tree `db6e9119` | `git ls-remote`; `git -C /data/projects/section-editor-kit-mirror rev-parse HEAD HEAD^{tree}` | TRUE (today; "as found") |
| 75 | 3-6 | gen:45, eval:24, exec:20 | on a later release `mirror files:` = `files:` + deleted-but-indexed paths | scratch repo: 3 committed, 1 deleted, 1 modified, 2 new → `ls-files --others --modified --cached --exclude-standard \| sort -u` lists the deleted file | TRUE (probe; also counts any file written inside the clone, see R2-L2) |
| 76 | 3-6 | gen:45 | Block I's Pass says the equality holds "on a clean first release" | release-free.md:437 | TRUE |
| 77 | 3-6 | gen:45 | gl-7-2 rehearse-mirror.sh asserted `mirror_files == files` | :72 assertion; measured at :56, before `add -A` at :61 | TRUE |
| 78 | 3-6 | exec:31, :43 | with `.git` present, Block H skips clone and init and checks origin, local config, clean tree, `fetch origin main`, HEAD == origin/main | release-free.md:375-398 | TRUE |
| 79 | 3-6 | exec:43 | the Record asks "which `ls-remote` branch ran (empty remote or clone)"; the prose names only those two | :404, :400 (the :358 intro mentions "checks the existing one") | TRUE |
| 80 | 3-6 | exec:43 | `<MIRROR_WC>` exists with `.git` and is clean | `test -d …/.git`; `status --porcelain --ignored` empty; 416 files = 416 tracked | TRUE |
| 81 | 3-6 | verify:37 | `.parents[0].sha // "none"` is valid on the commits API | `curl` commits API → `7ce46ec9… parent=none verified=true` | TRUE |
| 82 | 3-6 | verify:94 | the harness passes the admin password on stdin at `:255` | pro-sandbox.sh:255-256 | TRUE |
| 83 | 3-6 | verify:94 | the `wp` subcommand forwards stdin to WP-CLI | `wp)` :303-308 → `wpx` → `cli()` :108 `dc run --rm --no-deps -T -q cli`; `need_up` :170-175 reads no stdin; same path as :255 | TRUE (static) |
| 84 | 3-6 | verify:94 | login is `http://127.0.0.1:8089/wp-login.php` | :58-59 BASE_URL; :248 `$BASE_URL/wp-admin/install.php` (WordPress at the root); :255 `--url="$BASE_URL"` | TRUE (static; runtime `siteurl` check carried) |
| 85 | 3-6 | gen:57, :94; eval:32, :64; exec:20, :58 | `rehearsal_clone_start_tree` → `clone_start_tree` → comparison 3 | read all four | TRUE (consistent) |
| 86 | 3-6 | gen:77, doc:21 | the lessons add `pipefail-early-exit-reader` | index.yaml:476 | TRUE |
| 87 | review | review:62 | Block F `inputs` at task creation = plugin, packages, package-free, check-package and its test, src, public, build-profiles, vite-plugins, vite.config.ts, three tsconfigs, package.json, package-lock.json, .gitignore, .ignore | release-free.md:265-268 | TRUE |
| 88 | all | index.yaml | each lessons/validations diff matches its prompt text | index.yaml:408, :436, :442, :476 against the prompts | TRUE |

**How the UNVERIFIABLE rows are covered.** Rows 12 and 54 are future states the same task creates, and the prompts phrase them as targets. Row 24 is timing only. Row 28 is a future state; R2-L6 makes it explicit. Row 65 is read at runtime in the step. Row 71 carries an explicit `UNPROBED:` flag and a version.php check.

## 3. Adopted-fix re-probe list

| Fix | Adopted at | Round-1 mark | Re-probe now |
|---|---|---|---|
| P1 | 3-1 gen:21 | PROPOSED-PROBED | TRUE (rows 1-5) |
| P2 | 3-1 gen:117, eval:69; 3-3 gen:71, eval:20 | PROPOSED-PROBED | TRUE (rows 17-18) |
| P3 | 3-4 gen:29, :53 | PROPOSED-PROBED | TRUE (rows 45-47) |
| P4 | 3-1 gen:90, eval:62; 3-4 gen:29, :71, eval:35 | PROPOSED-PROBED | TRUE (rows 6-7); optional hardening R2-P7 |
| P5 | 3-5 gen:46, eval:16 | PROPOSED-PROBED | TRUE (row 64) |
| P6 | 3-4a gen:23 | PROPOSED-PROBED | TRUE (row 55) |
| P7 | 3-5 gen:53 | PROPOSED-UNPROBED | Flagged `UNPROBED:` with a runtime check (the version.php read), so compliant. Static probe now: composer is in the php-cli image (Dockerfile:35); Makefile:31 uses the same `exec -w /var/www/html php-cli composer` form; site/composer.json has no install scripts; plugin-check.sh:164 reads version.php. The run itself stays unprobed (state-changing). |
| P8 | 3-6 exec:31, :43 | PROPOSED-PROBED | TRUE (rows 78-80) |
| P9 | 3-6 verify:94 | PROPOSED-UNPROBED | Flagged `UNPROBED:` with `wp option get siteurl`, so compliant. Static probe now TRUE (row 84). |
| P10 | 3-4a gen:24, :35, :49, :54; eval:18 | PROPOSED-PROBED | TRUE (rows 57-59, including the jQuery source) |
| P11 | 3-3 gen:72, :76, :77; eval:33, :40, :41 | PROPOSED-PROBED | TRUE (rows 36-41) |
| P12 | 3-5 gen:52, :98; eval:26 | PROPOSED-PROBED | TRUE (row 66) |
| P13 | 3-4 gen:59, :61; eval:43 | PROPOSED-PROBED | README table and `:404`: TRUE. The adopted text goes beyond P13 with an all-`operations/` sweep and a "prints nothing" gate: FALSE (rows 50-51, R2-H1). |
| P14 | 3-6 gen:45; eval:24; exec:20 | PROPOSED-UNPROBED | Flagged `UNPROBED:` in gen:45. **Probed now: TRUE** (row 75, scratch repo). The flag may be dropped; see R2-L2 for a probe-derived caveat. |
| P15 | 3-6 gen:42, :57, :94; eval:32, :64 | PROPOSED-PROBED | TRUE (row 85) |
| P16 | 3-6 gen:31; eval:33; exec:41 | PROPOSED-PROBED | TRUE, with count wording in R2-L1 (row 73) |
| P17 | 3-3 eval:5; manifest:6 | PROPOSED-PROBED | TRUE (rows 32-34) |

No unflagged unprobed adoption was found.

**Fix texts proposed in this round**

| P# | For | Proposed text / fact | Result |
|---|---|---|---|
| R2-P1 | R2-H1 | psl-3-4 gen:59 and eval:35 use `rg -n -F 'specs/go-live/' operations/release-free.md`, which must print nothing after `:26` and `:404` are fixed. The other chapters' hits (launch.md:26, release-pro.md:27, accounts.md:25, :26, :29, :130, :502) go into a `For psl-3-review:` line (or a coordination note to a handbook-maintenance owner). Do not widen psl-3-4's Boundaries. | PROPOSED-PROBED (TRUE: today release-free.md has exactly :26 and :404; the seven others are outside gen:76's scope) |
| R2-P2 | R2-M1 | psl-3-1 adds a disposition: `commands.json` `validation.package-free` and `validation.check-package` (values `npm run package:free` / `npm run check:package`) are edited here to a channel form (e.g. `npm run package:free -- --channel=wporg`, `npm run check:package -- --channel=wporg`), with Boundaries widened to "the four notes' prose and those two validation values". Comments that only name the script (`src/index.css:25`, `eslint.config.js:19`, `.gitignore:58`) stay. Template mentions (`general.md:462`, `product-docs-content.md:33`, `composition-diagram.md:1267`) become `For psl-3-review:` lines where they tell a reader to run it with no channel. | PROPOSED-PROBED (TRUE: those keys exist under `validation`; no Phase 3–4 task lists either token, `rg` index.yaml) |
| R2-P3 | R2-M2 | Add a disposition "a test's own scratch-fixture layout stays: `scripts/assemble-release-mirror.test.ts:69` (the fixture is built under its own temp root, `:81-82`)", and make 2f accept it. | PROPOSED-PROBED (TRUE) |
| R2-P4 | L9 | psl-3-1 eval:19's staleness log uses Pro's `PRO_SOURCE_STATUS_PATHS` (package-pro.mjs:198-215): `site/web/app/plugins/section-editor-kit-pro scripts/package-pro.mjs scripts/package-free.mjs pro src public build-profiles vite-plugins vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json package.json package-lock.json .gitignore .ignore` | PROPOSED-PROBED (TRUE) |
| R2-P5 | R2-L1 | "Record three counts: the chapter's pathspec (11 at task creation), the pathspec plus `pro` (11: every `pro` commit since d7d0ab72 also touches the old pathspec) and `-- pro` alone (3, the commits a `pro`-only release would miss)" | PROPOSED-PROBED (TRUE: 11 / 11 / 3) |
| R2-P6 | R2-L2 | Write the ` D` status file under `$scratch/`, never inside `$scratch/mirror`, and also check `mirror files: = files: + removed:` | PROPOSED-PROBED (TRUE: the probe's own list file inside the repo was counted; assembler `removed` counts every pruned file outside `.git`, assemble-release-mirror.mjs:276-298, which equals the deleted tracked files on the clean clone (the maker's WC: 416 files = 416 tracked, nothing ignored)) |
| R2-P7 | R2-L9 | Replace the two-step filter with one anchored regex: `rg -n -e 'build/section-editor-kit($\|[^-])' …` | PROPOSED-PROBED (TRUE: 60 = 60 whole-tree, 34 = 34 in `operations/`; does not match a channel path or `-pro`) |
| R2-P8 | R2-L3 | psl-3-5 eval:26: "version.php equals the `roots/wordpress` pin in `site/composer.json` (`7.1.2` at task creation), unless the maker approved a committed dev-stack bump" | PROPOSED-PROBED (TRUE: composer.json:41 = version.php:19) |
| R2-P9 | R2-L4 | psl-3-5 gen:53: before the bump, copy `site/composer.json` and `site/composer.lock` to the scratch dir; restore by copying them back, then run `git diff --quiet` | PROPOSED-PROBED (TRUE: plain file copy; no git write needed) |

## 4. New findings (changed hunks only)

**R2-H1 (psl-3-4 eval:35, gen:59; regression of M4): the go-live sweep gate cannot pass.**
- The evaluator requires `rg -n -F 'specs/go-live/' operations/` to print nothing.
- Today that command also hits launch.md:26, release-pro.md:27 and accounts.md:25, :26, :29, :130, :502.
- psl-3-4's Boundaries (gen:76) exclude launch.md and accounts.md, and gen:61 limits release-pro.md to build paths.
- gen:59 says "sweep **the chapter**" but gives the folder-wide command.

The result is one of two bad outcomes: a forced `iterate`, or the generator edits files outside its Boundaries to satisfy the gate.

Fix: R2-P1. Scope both lines to `operations/release-free.md`, and route the other seven hits with a `For psl-3-review:` line.

**R2-M1 (psl-3-1 gen:90-96, gen:123): the new third sweep's hits have no dispositions.**
- The `package:free` pass surfaces `commands.json` `validation.package-free` and `validation.check-package`. Their values break once the channel is required, and Boundaries allow only "the four notes' prose".
- It also surfaces three templates and three code comments. None of these fits "edited here", "routed prose" (diagrams and template `:102` only), "historical" or "out of scope".

Expect an avoidable iteration, or edits outside the Boundaries.

Fix: R2-P2.

**R2-M2 (psl-3-1 eval:62, gen:90-96): a test-fixture comment would be judged High.**
- `scripts/assemble-release-mirror.test.ts:69` names `build/section-editor-kit/` for the test's own temp fixture. It survives the `rg -v` filter.
- The new 2f rule calls any script still naming the legacy path a High finding.
- The generator may not edit the file (gen:36 "only if it asserts FIXED_PATHS"; Boundaries gen:123) and has no disposition for it.

Fix: R2-P3.

**R2-L1 (psl-3-6 gen:31, eval:33): Block D counts.** "Run the log a second time with `pro` added … (11 commits without `pro`, 3 under `pro` alone)": the run as described prints 11, not 3. The evaluator's "confirm both counts" then compares mismatched numbers. Fix: R2-P5.

**R2-L2 (psl-3-6 gen:45): mirror-files cross-check.** "Lines starting ` D`, written to a file first" does not say where. A file inside `$scratch/mirror` is itself counted by `--others` (the probe showed this). The assembler's `removed:` is a ready independent cross-check. Fix: R2-P6, and drop the `UNPROBED:` flag (premise probed).

**R2-L3 (psl-3-5 eval:26): pin check.**
- "A 7.2 core left installed is a High finding" contradicts gen:53's "if the maker has approved a committed dev-stack bump, follow that instead".
- `7.1.2` is hard-coded where the pin is the source of truth.

Fix: R2-P8.

**R2-L4 (psl-3-5 gen:53): restore method.** "Restore the two files" names no method. The git rules forbid `git stash`, and `git checkout --` is not sanctioned in the prompt. Fix: R2-P9.

**R2-L5 (psl-3-3 eval:5, :15-16): template blocks not fully placed.**
- The template's Type-set membership verification (`php-cross-source-parity.md:69`) is neither applied nor declared N/A.
- The mandatory briefed container-path check is only in the intro, not a numbered Phase 1 step before `make test` (:16).

Fix: one N/A line for Type-set (no typed set is prescribed), and insert the `ls -la` as Phase 1 step 2a.

**R2-L6 (psl-3-1 eval:62): new-path presence check.** The presence regex runs over `package.json` and `Makefile`, which may legitimately hold no `build/<channel>/` path: package.json uses `--channel=`, and the help text may name `release:free`. Fix: name the files where a hit is required (`scripts/package-free.mjs` or `check-package.mjs` default, `plugin-check.sh` default, `assemble-release-mirror.mjs` FIXED_PATHS, the `commands.json` notes). For package.json and Makefile, require the `--channel=` / `release:free` form instead.

**R2-L7 (psl-3-4a gen:49): the document-only test case has no clear outcome.** The case "asserts the bridge does not depend on it" has no defined expectation. With a bounded poll, or a fix that binds both targets, a document trigger may still register. The window case plus the document-binding mutant (gen:54) already pin the regression. Fix: state the expectation (fake timers not advanced: a document-only trigger alone does not register), or drop the case.

**R2-L8 (psl-3-review review:74; follows psl-3-1 doc:21 and psl-3-6 gen:108): review's expected-note list.** The list omits notes addressed to psl-3-review, such as `[psl-3-1 → psl-3-review]` for the template example at `templates/evaluator/prompt.md:102`, and psl-3-6's `For psl-3-review:` lines. Fix: add psl-3-review to the expected addressees, and say the template-example note becomes a Section 3 Specific Recommendation.

**R2-L9 (psl-3-1 gen:90, eval:62; psl-3-4 gen:29, :71, eval:35): `rg -v` filter robustness (optional).** The filter hides any future line that names both a free legacy path and a Pro path. None exists today (row 7). Fix: R2-P7.

**Cross-step consistency checks (no finding):**
- psl-3-6's clone-start-tree chain is consistent (row 85).
- psl-3-5's psl-6-4 routing is consistent across gen:52/:98, eval:26, doc:16 and manifest:11.
- psl-3-3's template switch is reflected in manifest:6 (with :14 marked superseded) and task-creation-result:9/:27.
- The index.yaml lessons and validations diffs match each prompt (row 88).
- The psl-3-1 doc's `For psl-3-review:` token rule matches the generator's output list (gen:142).

## 5. Overall assessment

**Nearly ready. One High blocks dispatch of psl-3-4; fix it and the two Mediums before dispatch.** The round-1 fixes are accurate on the live tree:
- 23 of 26 findings are resolved;
- every adopted fact re-probes true;
- both unprobed adoptions (P7, P9) carry an explicit `UNPROBED:` flag and a runtime check;
- P14's premise is now probed true.

What remains:
- **R2-H1**, the M4 regression: the go-live path gate cannot pass inside psl-3-4's Boundaries. It is a one-line scope fix.
- **Two Mediums (R2-M1, R2-M2)**: gaps in the dispositions table that M7's widened sweep exposes in psl-3-1.
- **Lows**: wording or robustness only.

Open counts:
- **High 1**: R2-H1 (= M4 REGRESSED, counted once).
- **Medium 2**: R2-M1, R2-M2.
- **Low 10**: L9 (UNRESOLVED) and R2-L1 to R2-L9.
