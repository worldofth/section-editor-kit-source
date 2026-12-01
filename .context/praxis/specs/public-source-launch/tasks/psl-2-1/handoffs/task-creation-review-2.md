# Task-creation review, round 2 (delta): Phase 2 "Prefix rename" (`public-source-launch`)

**How to read the citations.** Paths are relative to `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/<id>/`. The letter codes are the same as round 1:
- `G` = generator prompt
- `E` = evaluator prompt
- `D` = documentation prompt
- `M` = manifest
- `TCR` = task-creation-result
- `R` = psl-2-review's review prompt
- `FREE` / `PRO` = the two plugin directories

Line numbers are for the current files. Every check was read-only, on 2026-11-25.

## Prior-finding verification

| ID | Status | Evidence (file:line) |
|---|---|---|
| H1 | RESOLVED | 2-1 G:79 (regex rows for `namespace SEK;` / `namespace SEKPro;`, no `\b`), G:133 (test plant), E:27, E:35; 2-2 G:31, G:74, E:26; 2-7 E:31. One side effect: the probe also matches the mapping file itself (R2-M2). |
| H2 | RESOLVED | 2-5 G:17-20 (theme prose rows are in scope), G:92 (the "State for psl-2-6" note lists theme paths), D:20-22 (stages `site/web/app/themes/` and checks it against `git status`), E:41 |
| H3 | REGRESSED | The WARNING-severity fact is now correct (2-7 E:45, M:10, TCR:20, R:78). But the adopted fix, which was round 1's own proposed wording, tells the evaluator to look for first-party prefix items only in passes A, A_repo, K and K_repo, and to treat pass V as third-party noise (2-7 E:47, E:49-50, G:31). In today's report, A and A_repo are empty and all 66 first-party items sit in V and V_repo. See R2-H1. |
| H4 | RESOLVED | 2-3 G:48, E:32; 2-7 E:66. `rg -n 'version_compare\(' … \| rg -v -F '//'` prints exactly lines 124, 164 and 182 (probed). |
| H5 | RESOLVED | 2-2 G:77, E:30. It uses both `-e 'SEK\\' -e 'SEKPro\\'` and prints 5 lines today. |
| H6 | RESOLVED | 2-5 G:61, G:74 (step 6), E:40, M:10, TCR:15 |
| H7 | RESOLVED | 2-5 G:32, E:42 |
| H8 | RESOLVED | 2-1 G:106; psl-2-review TCR:25 |
| H9 | RESOLVED | 2-1 G:119 (`example: none` / `verified-absent`), E:26 |
| H10 | RESOLVED | 2-2 G:30 lists all 7 files |
| H11 | REGRESSED | 2-4 G:25-28. `sek_starter_edit_page_php` is now correctly placed in `DemoContentHandler.php`. But the fix also adds four options to that file, and they live in `DemoDescriptor.php` (this repeats round 1's proposed text). The same error is in 2-4 TCR:26 and M:16. See R2-H2. |
| H12 | RESOLVED | 2-5 D:18-19; 2-6 G:38, G:85, E:22, D:12-15; R:61, R:96, HD sign-off |
| M1 | RESOLVED | 2-1 G:80, E:25; 2-7 E:30 |
| M2 | RESOLVED | 2-1 G:89-96 (`old` is always literal; regex rows carry a `pattern`), E:28; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-6 E:17, G:27 (one broken sentence, R2-L1) |
| M3 | RESOLVED | 2-1 G:125, E:29 (plants a `psl-2-7` row) |
| M4 | RESOLVED | 2-1 G:98, G:133, E:28 |
| M5 | RESOLVED | 2-2 D:13-19; 2-3 D:13-21; 2-4 D:13-21; 2-5 D:20-22 |
| M6 | RESOLVED | 2-2 G:38; 2-3 G:35; 2-4 G:40; 2-5 G:45 |
| M7 | RESOLVED | index.yaml (2-2, 2-3, 2-4, 2-5, 2-7); each E Phase 1; each G gate list; R:52-59 |
| M8 | RESOLVED | 2-1 G:65-67, E:30; 2-2 E:23-28; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:33. Reading the domain from the checker depends on a constant psl-2-1 never requires (R2-M1). |
| M9 | RESOLVED | 2-2 G:57-63, E:34-39, M:11, TCR |
| M10 | RESOLVED | 2-2/2-3/2-4/2-5 G:5; 2-1 G:134 |
| M11 | RESOLVED | 2-1 G:133, E:35 |
| M12 | RESOLVED | 2-7 E:32 |
| L1 | RESOLVED | 2-3 D:13 (58 characters), 2-5 D:20 (65 characters) |
| L2 | RESOLVED | 2-1 D:18 |
| L3 | RESOLVED | R:52-59. A small inconsistency with 2-5 M remains (R2-L2). |
| L4 | REGRESSED | R:94 and 2-review D:29 now say "two originals in session-006, three re-carries in session-007". In fact session-007:148 is an original (new) note (round 1's wording was wrong). See R2-H3. |
| L5 | RESOLVED | index.yaml lessons for 2-4, 2-5, 2-6; 2-4 G:91; 2-5 G:88; 2-6 G:81, D |
| L6 | RESOLVED | 2-4 G:79, E:17 |
| L7 | UNRESOLVED | 2-2 E:30. The adopted filter `rg -v 'SEKEditor'` drops only the `+` lines; every `-` line holding `SEK\` survives (simulated). See R2-H4. |
| L8 | RESOLVED | 2-2 E:15; 2-3 E:15; 2-4 E:15; 2-5 E:15 |
| L9 | RESOLVED | 2-3 G:78 (step 5b), E:44 |
| L10 | RESOLVED | 2-4 G:58 (dump), G:69 (restore) |
| L11 | RESOLVED | 2-1 G:127, E:35 |
| L12 | RESOLVED | 2-7 G:46, M:18 |

**Tally: 31 RESOLVED, 1 UNRESOLVED (L7), 3 REGRESSED (H3, H11, L4).** Each of these four is tracked as one new finding below (R2-H1 to R2-H4) and counted once.

## Live-tree fact table (changed hunks)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 2-1, 2-2 | 2-1 G:79, E:27; 2-2 G:31 | `namespace SEK;` 28 and `namespace SEKPro;` 16 (44 lines). The Pro test occurrence is inside a string at check-package-pro.test.ts:850. | `git ls-files -z \| xargs -0 rg -n -P 'namespace SEK(Pro)?;' \| rg -v '^\.context/'` (count, split, and lines outside includes/tests) | TRUE (44 = 28 + 16; :850 is `'<?php\nnamespace SEKPro;…'`) |
| 2 | 2-1 | G:79 | A `\b` before `namespace` fails after a literal `\n` | string inspection (`n` then `n`: both are word characters, so no boundary) | TRUE |
| 3 | 2-1, 2-7 | 2-1 G:80, E:25; 2-7 E:30 | Lowercase `wcp` inside integrity hashes in the starterkit and starterkit-classic lockfiles | `rg -c -i wcp` on both (tracked) | TRUE (2 lines each) |
| 4 | 2-1 | G:65 | `plans/`, `cli/`, `vite-plugins/`, `playground/`, `site/config/` are tracked trees | `git ls-files -- <d> \| wc -l` | TRUE (17/18/4/107/3) |
| 5 | 2-1 | G:65 | `plans/rest-security-hardening.md` names `sek/v1`, `_sek_data` and the usage table | `rg -o -F` | TRUE (3/2/1) |
| 6 | 2-1 | G:65 | `site/config/environments/development.php` and others name `SEK_` forms | `git ls-files -z -- site/config cli vite-plugins playground \| xargs -0 rg -n -o 'SEK_[A-Z_]+'` | TRUE (development.php:15; `SEK_BUILD_PROFILE` in vite-plugins) |
| 7 | 2-1, review | 2-1 G:106; review TCR:25 | The kit builder writes the ZIP, then exits 1 on dirty theme trees | `sed -n 400,412p marketing-site/scripts/build-kit-zip.mjs` | TRUE |
| 8 | 2-1 | G:119 | `__googleMapsCallback__` and `gm_authFailure` have zero tracked hits in the domain; they exist only in the gitignored GoogleMapsProvider dist | `git ls-files -z \| xargs -0 rg -l -F …`; `ls FREE/dist/assets` | TRUE (5 tracked hits, all under `.context/`; 2 dist files) |
| 9 | 2-1 | G:127 | Example `docs-site/src/assets/screenshots/manifest.yaml:410` names a slug | `sed -n 410p` | TRUE (`page=sek-config`) |
| 10 | 2-1..2-5 | 2-1 G:134; 2-2..2-5 G:5 | refactor.md's sub-variant says "Flip each owned row's status to `done` and update the ledger's Sweep Record" | `rg -n 'Sweep Record' templates/generator/refactor.md` | TRUE (line 94) |
| 11 | 2-1 | G:133 | node-build-script.md requires unread-class probes | `rg -n -i unread` | TRUE (lines 85, 126) |
| 12 | 2-1 | G:125 | `--slice` combines with `--include-docs` | (future) | UNVERIFIABLE (future state; probe carried in 2-1 E:35) |
| 13 | 2-2..2-5, 2-7 | 2-2 E:23; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:28 | The domain roots can be read from `scripts/check-prefix-sweep.mjs`'s "domain constant" | 2-1 G:123 read: no named constant is required | UNVERIFIABLE (future state; not mandated, see R2-M1) |
| 14 | 2-2 | G:30 | Seven theme files hold `\SEK\SectionRenderer` | `git ls-files -z -- site/web/app/themes \| xargs -0 rg -l -F 'SEK\SectionRenderer'` | TRUE (7, as listed) |
| 15 | 2-2 | G:77, E:30 | The two-pattern autoload probe printed 5 lines before the rename | `rg -uu -n -F -e 'SEK\\' -e 'SEKPro\\' FREE/…/autoload_psr4.php PRO/…/autoload_psr4.php` | TRUE (5 lines) |
| 16 | 2-2, 2-7 | 2-2 G:74; 2-7 E:31 | After the rename, the namespace probe over the domain roots "prints nothing" / "Expect no hit" | Derived from 2-1 G:79/G:91: `scripts/prefix-rename/mapping.yaml` (under the `scripts/` root) holds `namespace SEK;` as `old` and `pattern` | UNVERIFIABLE (future state). It will hit mapping.yaml and reconciliation.md; see R2-M2. |
| 17 | 2-2 | G:60, E:36, M:11 | The free lock's sek-core `dist.reference` is a path-repo config hash, not a git commit | lock read (`0bac7caa…`); `git cat-file -t` gives "could not get object info"; not equal to the sha1 of composer.json | TRUE (inferred) |
| 18 | 2-2 | G:62 | "The plan records that the hash does not cover `autoload`" | project-plan.md:249 | TRUE (the plan says it for Pro's lock; Composer's content-hash omits `autoload` generally) |
| 19 | 2-2 | E:36 | `dist.url` is relative and `transport-options` are symlink/relative | lock read | TRUE |
| 20 | 2-2..2-5 | §0 in each G | `make up` makes no request to WordPress | `rg -n -A2 '^up:' Makefile` (`docker compose up -d`) | TRUE |
| 21 | 2-3, 2-7 | 2-3 G:48, E:32; 2-7 E:66 | The filtered `version_compare\(` probe prints exactly 3 lines; a comment near line 140 also matches the bare pattern | both commands | TRUE (124/164/182; comment at 140) |
| 22 | 2-3 | G:78, E:44 | `scripts/pro-test-build.mjs` has no test, and its regex targets the Pro version `define` | `git ls-files 'scripts/pro-test-build*'`; `sed -n 50,62p`; PRO main:93 | TRUE |
| 23 | 2-4 | G:25-28 | `DemoContentHandler.php` holds `NOTICE_TRANSIENT_PREFIX` and the `$_POST` field `sek_starter_edit_page_php`, tested in DemoContentHandlerTest.php | `rg -n -F` | TRUE (32; 147-148; test:71) |
| 24 | 2-4 | G:27; TCR:26; M:16 | `DemoContentHandler.php` holds `sek_starter_demo_page_id`, `sek_starter_demo_version`, `sek_demo_content_page_id`, `sek_demo_content_version` | `rg -n -F -e … FREE/includes` | **FALSE** (they are in `FREE/includes/DemoDescriptor.php:82-83,109-110` as `versionOption:` / `pageIdOption:` arguments; zero hits in DemoContentHandler.php) |
| 25 | 2-4 | G:29 | `StarterInstaller.php` holds the `sek_starter_install` option | `rg -n -F` | TRUE (`OPTION` :43; also `FILE_MOD_CONTEXT` :48) |
| 26 | 2-4 | G:58, G:69 | `scripts/plugin-check.sh` uses the `MYSQL_PWD` form | `rg -n MYSQL_PWD scripts/plugin-check.sh` | TRUE (line 74) |
| 27 | 2-4 | G:79 | The four TS files exist and carry `sek` strings | `git ls-files --error-unmatch`; `rg -c sek` | TRUE (2/7/1/1) |
| 28 | 2-4 | G:79, E:17 | `npm run type-check:pro` exists | package.json read | TRUE |
| 29 | all | index.yaml, E/G gates | `lint-config` / `lint-config-field-types` tokens exist and map to `npm run lint:config(:field-types)` | `node` read of commands.json → `validation`, package.json `scripts` | TRUE |
| 30 | 2-5 | G:61, E:40, M:10, TCR:15 | The rule is added on every `init` (main:149) and flushed only in `PreviewController::onActivation` | `rg -n registerRewriteRule\|onActivation`; `rg -n flush_rewrite_rules` (outside vendor/dist/tests) | TRUE (main:149, main:73, PreviewController.php:34 is the only flush) |
| 31 | 2-5 | G:61, G:74 | `wp rewrite flush` re-flushes `rewrite_rules` | WP-CLI core `rewrite` command (not executed; stacks down) | TRUE |
| 32 | 2-5 | G:32, E:42 | Screen-id forms: `toplevel_page_sek-config`, `config-editor_page_sek-…`, `admin_page_sek-…`, plus `load-…` hooks; no `section-editor-kit_page_` | `git ls-files -z \| xargs -0 rg -o -F <form> \| rg -v '^\.context' \| wc -l` | TRUE (14/59/56; load- 4/23/10; 0) |
| 33 | 2-5 | G:32, E:42 | The `config-editor_page_` prefix comes from the parent menu title | AdminPages.php:59-63; Strings.php:101 (`'Config Editor'`) | TRUE |
| 34 | 2-5 | E:42 | The `rg -n -F -e 'config-editor_page_sek-' -e 'admin_page_sek-' FREE PRO tests` probe can fail and later pass | run today; string inspection after the rename | TRUE (115 lines today; `…_page_sekeditor-` does not contain `…_page_sek-`) |
| 35 | 2-5, 2-6, review | 2-5 D:18; 2-6 G:38, E:22, M; R:61 | `wce` line counts are 31/13/15/4/10 in the five diagrams, no other diagram hits, and the three architecture diagrams have no `sek` | `rg -c -i '\bwce\|wceCurrentValues\|wp-component-editor\.php'` per file and over the tree; `rg -c -i sek` on the three | TRUE |
| 36 | 2-5 | D:19 | The two preview diagrams name `sek` forms | `rg -c 'sek-preview\|sek_preview\|__sekPreviewCleanup'` | TRUE (3 each) |
| 37 | 2-4..2-6 | index.yaml; 2-4 G:91; 2-5 G:88; 2-6 G:81, D | `sequential-single-file-reshape` and `handoff-runtime-read` exist, and the index arrays match the prompts | lessons/index.yaml; `ls` the detail files; diff of the arrays | TRUE |
| 38 | 2-7, review | 2-7 E:45, M:10, TCR:20; R:78 | `Prefixing_Check::add_result_message_for_file` forces `$error = false; $severity = 6` (E: 108-113; M: 109-113) | `sed -n 95,120p …/Plugin_Repo/Prefixing_Check.php` | TRUE (function 108-113; the assignments are on 110-111) |
| 39 | 2-7, review | 2-7 E:47; R:78 | pcp-report.json has `passes.<pass>[]` items with `type` and `code`, plus `pass_counts` ERROR/WARNING totals | `node` read of build/pcp-report.json | TRUE (6 passes; item keys file/line/column/type/code/message/docs) |
| 40 | 2-7 | E:47 | PrefixAllGlobals codes start with `WordPress.NamingConventions.PrefixAllGlobals` | `node` distinct codes | TRUE (5 codes) |
| 41 | 2-7 | E:47, E:49, E:50; G:31 | First-party prefix items appear in passes A/A_repo (artifact) and K/K_repo (sek-core); pass V holds only third-party diagnostics | `node` per-pass count of PrefixAllGlobals items, excluding `vendor/` other than `vendor/section-editor-kit/`; `path_forms` | **FALSE** (A and A_repo are empty in today's report (`path_forms.A = "empty"`). The 66 first-party PrefixAllGlobals WARNINGs (includes/ 37, main file 7, starter/ 17, vendor/section-editor-kit/ 5) are all in V and V_repo. K and K_repo have 0.) |
| 42 | 2-7 | E:49 | An `ARTIFACT` run needs the free stack up | plugin-check.sh:15 | TRUE |
| 43 | 2-7 | E:40 | The scanner floor is `strlen( $item ) >= 4` | Prefix_Scanner.php:551 | TRUE |
| 44 | 2-7 | E:32 | The listed slug/route/handle literals exist in the domain | `git ls-files -z \| xargs -0 rg -o -F -- <s> \| rg -v '^\.context\|^docs-site' \| wc -l` | TRUE (all 12 non-zero; the spec's Data Models names the handles only generically as `sek-*`) |
| 45 | 2-7 | G:46, M:18 | Rule (b) reserves `next_step: documentation` for a nothing-to-do exit | base/evaluator-first-pipeline.yaml:20-25 | TRUE |
| 46 | review | R:94; D:29 | Five open tokens = "two originals in session-006, three re-carries in session-007" | `rg -n 'COORDINATION-NOTE \((open\|closed)'`; session-007:140-148 heading "Re-carried and new notes"; psl-1-review documentation-result-1.md:62 "(new)" | **FALSE** (three originals: 006:111, 006:116, 007:148; two re-carries: 007:144, 007:146) |
| 47 | review | R:54 | test-pro was in the plan for psl-2-5 and psl-2-7 | project-plan.md:290 ("Vitest both builds"), :309 (`npm run test:pro`) | TRUE (2-5 M:11 still calls it a widening; R2-L2) |
| 48 | review | R:45-61; M (review) | Ten decided-scope items | `rg -n '^[0-9]+\. '` | TRUE |
| 49 | all | index.yaml vs each E, M, TCR | The validations arrays agree | extraction and diff | TRUE (manifests keep the pre-round array in older lines and the new array in the round-1 line) |
| 50 | 2-2..2-5 | D staging | `test-results/` and `build/` are gitignored, so they never appear in `git status` | `git check-ignore -v` | TRUE (.gitignore:35, :59) |
| 51 | 2-2 | E:30 | `… \| rg -i 'sek' \| rg -v 'SEKEditor'` drops "the expected namespace changes" | `printf -- '-use SEK\\Foo;\n+use SEKEditor\\Foo;\n' \| rg '^[-+]' \| rg -i sek \| rg -v SEKEditor` | **FALSE** (the `-use SEK\Foo;` line survives; about 352 `SEK\` lines in the domain today would remain) |
| 52 | 2-1..2-5 | D commit subjects | Subjects are at most 72 characters | `wc -c` | TRUE (58/65/66/69/69/65) |
| 53 | 2-5 | D:18 | The maker decided "mark outdated, not rewrite" for the `wce` diagrams | `rg -n -i wce progress/ spec.md project-plan.md` (no hit) | UNVERIFIABLE (the decision is recorded only in task files) |
| 54 | review | R:61 | psl-2-5 marks three diagrams outdated and psl-2-6 counts all five | (future) | UNVERIFIABLE (future state; probe carried in 2-6 E:22) |
| 55 | 2-1 | E:35, G:133 | The unread-class plants report "no hit" | (future) | UNVERIFIABLE (future state; probe carried) |

**55 facts checked: 46 true, 4 false, 5 unverifiable.**

## New findings (changed hunks only)

### High

**R2-H1. psl-2-7 looks for Plugin Check prefix findings in the wrong passes, so "no prefix finding" can pass wrongly. This is the regression of H3.**
- **Sites:** 2-7 E:47 (the `node -e` reads `passes.A`, `passes.A_repo`, `passes.K`, `passes.K_repo` only), E:49 (the plant "must appear … (step 1's `node -e`)"), E:50 ("first-party code (the artifact in passes A and A_repo; `sek-core` in passes K and K_repo) … Third-party `vendor/` items in pass V are diagnostic output"), 2-7 G:31 (which inherits E's reading).
- **What the live report shows:**
  - Today's `build/pcp-report.json` has `pass_counts.A = {ERROR:0, WARNING:0, total:0}` and `path_forms.A = "empty"`, and the same for A_repo.
  - Pass V is vendor-inclusive: it scans the whole artifact, not only `vendor/` (plugin-check.sh:31-33). V holds all 66 first-party PrefixAllGlobals WARNINGs: includes/ 37, section-editor-kit.php 7, starter/ 17, vendor/section-editor-kit/ 5. V_repo is identical.
- **Consequences:**
  - The real run (step 4) would read zero items and declare "no prefix finding" even with first-party findings present.
  - The plant (step 3) would most likely show up only in V, so the evaluator would report "enforcement not proven" and A3 would stall.
- **Fix (E:47, E:49-50, G:31; adjust the wording of R:78 to match):** "Read every pass. A PrefixAllGlobals item is first-party unless its `file` is under `vendor/` but not under `vendor/section-editor-kit/`. Pass V is vendor-inclusive and also covers `includes/`, `starter/` and the main file. Record `path_forms` and explain any pass whose form is `empty`; at task creation, A and A_repo were empty and every first-party prefix item was in V and V_repo." Probe:
  ```
  node -e 'const r=require("./build/pcp-report.json"); for (const [k,v] of Object.entries(r.passes)) { const p=v.filter(i=>(i.code||"").startsWith("WordPress.NamingConventions.PrefixAllGlobals") && !(i.file.startsWith("vendor/") && !i.file.startsWith("vendor/section-editor-kit/"))); console.log(k, p.length); }'
  ```
  Today it prints A 0, A_repo 0, V 66, V_repo 66, K 0, K_repo 0. The `file` paths are relative in V and K; if A ever emits absolute paths, strip the stock plugin root first, as plugin-check.sh's `$rel` does.

**R2-H2. psl-2-4 puts the four starter and demo options in the wrong file. This is the regression of H11.**
- **Sites:** 2-4 G:27; 2-4 TCR:26; 2-4 M:16.
- **Live tree:** the options are named arguments in `FREE/includes/DemoDescriptor.php:82-83` (`sek_demo_content_version`, `sek_demo_content_page_id`) and `:109-110` (`sek_starter_demo_version`, `sek_starter_demo_page_id`). DemoContentHandler.php has none of them.
- **Fix:**
  - G:27: move the bullet to a new `FREE/includes/DemoDescriptor.php` entry: "the starter and demo options, passed as `versionOption:` / `pageIdOption:` arguments (lines 82-83, 109-110)".
  - Correct TCR:26 and M:16 to match.
  - The DB-rename script's option list is read from the mapping, so only the runtime-read pointer is wrong.

**R2-H3. The coordination-note register is described wrongly. This is the regression of L4.**
- **Sites:** R:94 and psl-2-review D:29 both say "two originals in session-006, three re-carries in session-007".
- **Live tree:** session-007:148 `[psl-1-review → psl-5-1]` is an original. Its heading at session-007:142 reads "Re-carried and new notes", and psl-1-review's documentation-result-1.md:62 marks it "(new)". The re-carries are 007:144 and 007:146 only.
- **Fix (both sites):** "three distinct open notes, as five line-start tokens: three originals (session-006:111, session-006:116, session-007:148) and two re-carries (session-007:144, :146)". D:29's "citing its newest token" instruction stays as it is.

**R2-H4. psl-2-2's Sw5 diff filter does not do what the prompt says. L7 is still open.**
- **Site:** 2-2 E:30.
- **The problem:**
  - `git diff -U0 | rg '^[-+]' | rg -i 'sek' | rg -v 'SEKEditor'` keeps every removed line, because `-use SEK\Foo;` contains no `SEKEditor`. So the prompt's claim "the filter drops the expected namespace changes" is false (simulated).
  - About 352 `SEK\` lines in the domain would still have to be read, and a sibling form changed on a namespace line could still hide in the noise.
  - Impact is friction, not a wrong verdict. It is High only under the false-fact rule.
- **Fix (probed):**
  ```
  git diff -U0 | rg '^\+[^+]' | rg -i 'sek' | rg -v -F 'SEKEditor'
  ```
  This reads the added lines that do not carry the new namespace, so any renamed sibling form (for example a `SEKEDITOR_…` constant) prints. Then confirm the `-` and `+` line counts match per file.

### Medium

**R2-M1. Every independent sweep reads "the domain roots from `scripts/check-prefix-sweep.mjs`'s domain constant", but psl-2-1 never requires such a constant.**
- **Sites:** 2-2 E:23; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:28; 2-2 G:74.
- 2-1 G:123 describes the domain only as "the fixed domain from §1's strata" with exclusions as named rules. A checker that builds its pathspecs inline leaves five evaluators guessing.
- **Fix (2-1 G:123):** "Keep the domain in one top-level exported constant (for example `DOMAIN_ROOTS`: the pathspecs passed to `git ls-files`, root files included). State it in `notes.check-prefix`. Every slice evaluator reads its independent-sweep roots from it."
- Add a matching check to 2-1 E (for example in Phase 3's Self-containment area).

**R2-M2. The namespace probe and psl-2-7's independent sweeps will hit psl-2-1's own data files.**
- **Sites:** 2-2 G:74 ("prints nothing"); 2-7 E:30 (check 1: "each hit must be covered by an allowlist rule"), E:31 (check 2: "Expect no hit"), E:32 (check 3).
- **Why they will hit:** `scripts/prefix-rename/` sits under the `scripts/` domain root. Its `mapping.yaml` holds every old form, including `namespace SEK;` as both `old` and `pattern` (2-1 G:79, G:91), and `reconciliation.md` lists every form.
- **Result:** the generator gate can never print nothing, and psl-2-7 would log hundreds of "no rule covers it" findings. (psl-2-2 E:28 and the 2-3 to 2-5 evaluators already treat `scripts/prefix-rename/` as an excluded path; these sites do not.)
- **Fix:** add a pathspec exclusion to each command, for example `git ls-files -z -- <domain roots> ':(exclude)scripts/prefix-rename/' | xargs -0 …`. Probed: `git ls-files -- scripts ':(exclude)scripts/*.test.ts'` drops 64 files to 50. Or state "hits under `scripts/prefix-rename/` are expected (the checker's data)".

### Low

- **R2-L1.** 2-6 G:27 has a broken sentence: "…because a regex in a `-F` file matches nothing. and write the result into your handoff…". Join it: "…matches nothing. Write the result into your handoff under 'Frozen inventory'…".
- **R2-L2.** R:54 says test-pro for psl-2-5 was "carried in the plan", which is right per project-plan.md:290 ("Vitest both builds"). But 2-5 M:11 (unchanged) lists `test-pro` among "Validations widened". Pick one wording, for example amend 2-5 M:11 to "type-check-pro, check-pot, check-schema and check-free-source widened; test-pro per the plan's 'Vitest both builds'".
- **R2-L3.** The Prefixing_Check line range differs: 2-7 E:45 says 108-113 and 2-7 M:10 says 109-113. Use "108-113 (the assignments are on 110-111)" in both.

## Overall assessment

**Minor issues: close to ready.** All 36 round-1 findings were addressed. 31 are fully resolved, with correct live-tree facts (44 namespace declarations, the 5-line autoload probe, the 3-line predicate filter, the 7 theme files, the screen-id forms, rewrite-on-`init`, the `wce` counts, `MYSQL_PWD`, the lint-config tokens, lockfile hashes, the out-of-domain trees). The validations and lessons arrays are consistent across index.yaml, the prompts, the manifests and the task-creation results.

What still blocks dispatch:
- **R2-H1** is the only gate-correctness issue. psl-2-7 would read empty passes and certify "no prefix finding". It is a one-paragraph fix plus the probe above.
- **R2-H2, R2-H3 and R2-H4** are one-line factual corrections. Three of the four regressions come from round 1's own proposed fix text: the H3 pass list, the H11 option location and the L4 note count.
- **R2-M1 and R2-M2** are short additions that prevent avoidable iterations at psl-2-2 and psl-2-7.

**Open findings (each issue counted once): 4 High (R2-H1 to H4, which cover the regressed H3, H11 and L4 and the unresolved L7), 2 Medium (R2-M1, R2-M2), 3 Low (R2-L1 to L3).**
