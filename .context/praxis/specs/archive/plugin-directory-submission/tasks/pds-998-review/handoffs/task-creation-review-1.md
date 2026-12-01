# Review: Phase 998 (Closure fix) task prompts, `pds-998-1` and `pds-998-review`

Spec: `.context/praxis/specs/plugin-directory-submission` (SPEC). The review is read-only and was run against HEAD `66d1b357`. At that HEAD the working tree shows `tasks/index.yaml` modified and both task folders untracked.

Abbreviations used for prompt files:
- **G** = `pds-998-1/generator/prompt.md`
- **E** = `pds-998-1/evaluator/prompt.md`
- **D** = `pds-998-1/documentation/prompt.md`
- **R** = `pds-998-review/review/prompt.md`
- **HD** = `pds-998-review/review/human-decision.md`
- **RF** = `pds-998-review/review/review-fix.md`
- **RD** = `pds-998-review/documentation/prompt.md`

---

## Live-tree fact table

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 998-1 | G:15 | Maker's answer is at `human-decision-result-1.md:7-21` | `sed -n '9p;21p'` | TRUE. The quote is at :9 and the H1 disposition row at :21 |
| 2 | 998-1 | G:17 | Root `.env` holds `VITE_GOOGLE_MAPS_KEY` | `rg -o '^[A-Z_]+=' .env` (key names only) | TRUE. It is the only key |
| 3 | 998-1 | G:17 | Nothing reads `VITE_GOOGLE_MAPS_KEY` | `rg -n VITE_GOOGLE_MAPS_KEY src packages vite.config.ts; echo SWEEP_DONE` | TRUE (exit=1) |
| 4 | 998-1 | G:17 | `b930f1ff` is skt-2-2, which moved the Maps key to runtime `cmsData` | `git log -1 b930f1ff` | TRUE |
| 5 | 998-1 | G:17, G:99 | `HistoryContext.tsx:7-8` reads `VITE_HISTORY_LIMIT` and `VITE_COALESCE_WINDOW_MS`, and these are the only `VITE_` reads in `src` | `rg -n 'import\.meta\.env\.VITE_' src` | TRUE |
| 6 | 998-1 | G:99 | Production defaults are 100 and 500 | `sed -n 7,8p HistoryContext.tsx` | TRUE |
| 7 | 998-1 | G:25 | full-spec-review H1 is at about lines 75-99 | `rg -n '^###' reviews/full-spec-review.md`; `sed 73,101p` | TRUE |
| 8 | 998-1 | G:27 | Determinism promise at `package-free.mjs:85-96`; snapshot comment at `:99-106` | `sed -n 80,110p` | TRUE |
| 9 | 998-1 | G:29 | go-live `project-plan.md:261` is gl-2-3's identical-sha check | `sed -n 261p` | TRUE |
| 10 | 998-1 | G:33 | pds-review-full recorded `deviations_recorded: []` | `rg deviations documentation-result-1.md` | TRUE |
| 11 | 998-1 | G:33 | Commit `66d1b357` did not touch package-free, check-package*, `src/index.css` or `vite.config.ts` | `git show --stat 66d1b357 -- . ':!.context'` | TRUE |
| 12 | 998-1 | G:33 | The review-fix changed one line, `FREE/readme.txt:61` | same | TRUE but incomplete. It also changed `FREE/includes/ConfigFormHandler.php` (+7) and `ConfigFormHandlerTest.php` (+42), and that PHP ships in the ZIP (see L2) |
| 13 | 998-1 | G:33 | Baseline sha `1a669ee5…0067`, 411 files, Version 1.2.0 | `sha256sum build/section-editor-kit.zip`; `unzip -Z1 … \| rg -v '/$' \| wc -l`; `rg Version:` | TRUE (also 474 entries) |
| 14 | 998-1 | G:36 | `index.css:4` is `@import 'tailwindcss/theme.css' layer(theme);` | `cat -n src/index.css` | TRUE |
| 15 | 998-1 | G:37 | `:6-8` holds a nested `@tailwind utilities` inside `.sek-editor, .sek-admin` | same | TRUE |
| 16 | 998-1 | G:38 | `:12-16` holds five `@source not` lines | same | TRUE |
| 17 | 998-1 | G:40 | `index.css` is the only stylesheet with a Tailwind directive; `main.tsx:4` imports it | `rg -l '@tailwind\|@import .tailwindcss' src -g '*.css'`; `rg index.css src/main.tsx` | TRUE |
| 18 | 998-1 | G:41 | tailwindcss, @tailwindcss/vite, /node and /oxide are all at 4.1.18 | `node -p` on package-lock | TRUE |
| 19 | 998-1 | G:41 | `lib.js` parses `source(none)` and quoted `source("…")` on `@tailwind utilities`, with no nesting guard | `rg -o` in `node_modules/tailwindcss/dist/lib.js` | TRUE. It reads `if(I==="none"){S=I;continue}`. Nesting guards exist only for `@plugin`, `@config`, `@utility`, `@source` and `@custom-variant` |
| 20 | 998-1 | G:75 (implicit) | `@source` lines can go anywhere | `lib.js`: "`@source` cannot be nested" | TRUE as an observation. They must stay top-level, and the prompt does not say so (L1) |
| 21 | 998-1 | G:77 | There is a comment above the sources to rewrite | `cat -n src/index.css` (lines 9-17) | **FALSE.** Lines 9-11 are two `@import`s and a blank line; there is no comment above `:12-16` |
| 22 | 998-1 | G:42 | `.ignore` re-includes `!/docs-site/` and `!/marketing-site/` | `cat .ignore` | TRUE |
| 23 | 998-1 | G:44 | `SOURCE_STATUS_PATHS` is at `:188-197` with the eight listed entries | `sed -n 180,200p` | TRUE |
| 24 | 998-1 | G:44 | It is not exported | `rg -n '^export'` | TRUE |
| 25 | 998-1 | G:45 | Used at `:352-353` and `:695-698`; the end comparison throws (`:792`) | `rg -n 'SOURCE_STATUS_PATHS\|sourceStatusSnapshot'`; `sed 785-800` | TRUE. `:792` is `const endStatus`; the throw is at :794 |
| 26 | 998-1 | G:46 | The ten existing exports are as listed | `rg -n '^export'` | TRUE |
| 27 | 998-1 | G:47 | `check-package.mjs` imports the four named symbols | `sed -n 55,60p` | TRUE |
| 28 | 998-1 | G:47 | Nothing else mirrors the list | `rg -n SOURCE_STATUS_PATHS scripts` | TRUE. Only `package-free.mjs` matches |
| 29 | 998-1 | G:47 | `check-package.test.ts:20` is `import * as packager` | `sed -n 18,22p` | TRUE |
| 30 | 998-1 | G:49 | `vite.config.ts:6` imports feature-flags, which reads profiles at `feature-flags.ts:85` and `:109-110` | `cat -n`; `sed 80,115p` | TRUE |
| 31 | 998-1 | G:50 | The config is `defineConfig(({ command }) => …)` | `cat -n vite.config.ts` | TRUE (line 23) |
| 32 | 998-1 | G:51 | There is no `envDir` key | same | TRUE |
| 33 | 998-1 | G:53 | Vite 7.3.6 types `envDir?: string \| false` | `rg envDir node_modules/vite/dist/node/index.d.ts` | TRUE (:3322) |
| 34 | 998-1 | G:98 | Open question: does `VITE_*` in the process environment still reach a build when `envDir: false`? | `rg -A30 'function loadEnv('` in `vite/dist/node/chunks/config.js` | It does (:9417 copies every `process.env` key with the `VITE_` prefix unconditionally; `getEnvFilesForMode` returns `[]` for `false`). So the guard is required (M1) |
| 35 | 998-1 | G:54 | Root tracked `tsconfig.json`, `tsconfig.app.json` and `tsconfig.node.json` exist | `git ls-files 'tsconfig*.json'` | TRUE |
| 36 | 998-1 | G:54 (omission) | Implied: the build is only `vite build` | `node -p` on `package.json` scripts | TRUE as an observation: `build` = `tsc -b && vite build`, and the prompt does not mention `tsc -b` (L3) |
| 37 | 998-1 | G:55, D:41 | The `SNAPSTART` node (~:38) and the pds-3-review changelog entry list the snapshot paths | `rg -n` on `release-pipeline.md` | TRUE. The key-point bullet at :114 also lists them and is not named (M3) |
| 38 | 998-1 | G:67 | `FREE/dist` and `PRO/dist` are gitignored | `git check-ignore -v` | TRUE (the plugin `.gitignore` has `dist/`) |
| 39 | 998-1 | G:68 | About 1,314 class selectors at pds-review-full | — | UNVERIFIABLE (depends on the extractor and needs a build) |
| 40 | 998-1 | G:85 | The CSS imports `tw-animate-css`, `shadcn/tailwind.css` and `tailwindcss/theme.css` | `cat -n src/index.css`; `rg '@source\|@tailwind'` on the imported files | TRUE. Neither imported file carries `@source` or `@tailwind` |
| 41 | 998-1 | G:84 | The `rollupOptions.input` entries are under `src/` | `cat -n vite.config.ts` | TRUE |
| 42 | 998-1 | G:131 | `docs-site/src` exists and docs-site is clean | `test -d`; `git -C docs-site status --porcelain` | TRUE |
| 43 | 998-1 | G:158, E:52, R:97 | Vitest: 137 files, 2,272 tests | `review-fix-result-1.md:171` | TRUE (recorded) |
| 44 | 998-1 | G:161, E:55, R:95 | Free 853 tests, 8,258 assertions, 1 skipped (AssetLoaderTest yoast); premium 317 tests, 1,659 assertions | `review-fix-result-1.md:163`; `full-spec-review.md:800` | TRUE |
| 45 | 998-1 | G:161 | 10 `wp_is_block_theme` notices | `full-spec-review.md:800` | TRUE. Recorded on the 849-test run; not restated for the 853 run |
| 46 | 998-1 | G:163 | The BYPASSED list is exactly `section-editor-kit.php:31` | `sed -n 31p` | TRUE (`SEK_DOCS_BASE_URL` = localhost) |
| 47 | 998-1 | G:164 | `make` reports failure as 2; `bash scripts/plugin-check.sh` gives the 1/2 split | `Makefile:196` help text | TRUE |
| 48 | 998-1 | G:165-166 | Teardown uses `docker/free-site/docker-compose.yml` services `php-cli` and `mysql` | `rg 'php-cli:\|mysql:'` | TRUE |
| 49 | 998-1 | G:167, E:61 | Projects `spot-check-free` and `spot-check-premium` exist | `rg "name: '" playwright.config.ts` | TRUE (:68, :77) |
| 50 | 998-1 | G:167, R:99 | 25 passed + 2 skipped; 33 passed | `review-fix-result-1.md:178-179` | TRUE |
| 51 | 998-1 | G:178 | `notes.package-free` restates the snapshot list | `node -p` on commands.json | TRUE |
| 52 | 998-1 | G:9 | node-build-script's example probe is `focus:not-sr-only` | `node-build-script.md:57` | TRUE |
| 53 | 998-1 | G:152 | `general.md` has a "do not run tests or validation checks" boundary | `general.md:431` | TRUE |
| 54 | 998-1 | G:60 | The `isAccessible` startup race happened at closure | full-spec-review appendix G, row 1 | TRUE |
| 55 | 998-1 | G:136 | Before the fix Vite reads `.env.local`, which is gitignored | `getEnvFilesForMode`; `git check-ignore -v .env.local` | TRUE (`*.local`). `git status` cannot see the probe's residue; the prompts check the file directly, which is correct |
| 56 | 998-1 | E:40 | HEAD's `index.css` has `@source not "../site"` exactly once | `rg -c -F` | TRUE |
| 57 | 998-1 | E:89 | `marketing-site/src` exists | `test -d` | TRUE |
| 58 | 998-1 | E:103 | Subprocess sweep hits fall only in the header-comment block | five `rg -n -F` patterns | TRUE. Hits at :135 and :140, inside the discipline comment at :133-146 |
| 59 | 998-1 | E:103 | No `.env*` file ships in the ZIP | `unzip -Z1 … \| rg -F .env; echo SWEEP_DONE` | TRUE (exit=1) |
| 60 | 998-1 | TCR:31 | `browser` is a project convention, not a commands.json key | `node -p` on validation keys | TRUE |
| 61 | 998-1 | D:38 | The H1 token is at `session-033.md:125`, with one copy | `rg -n -F '[pds-review-full → pds-998-1]'` | TRUE |
| 62 | both | D:39, R:131 | The open-note sweep returns 7 lines now and 6 after the flip (the exact set listed) | `rg -n 'COORDINATION-NOTE \(open' progress spec.md` | TRUE |
| 63 | 998-1 | D:41 | `SNAPSTART` text reads "plugin, packages/, … package*.json" | `sed -n 38p` | TRUE |
| 64 | 998-1 | D:35, RD:19 | `current_phase` is 999 and `next_task` is pds-998-1 | `rg current_phase\|next_task tasks/index.yaml` | TRUE |
| 65 | both | D:36, RD:33 | AVL: A2, A4, A6 Confirmed; A1, A3, A5, A7 closed-with-deferral | `rg '^\| A[0-9]' spec.md` | TRUE |
| 66 | review | R:13 | `31a93f9d` is `.context`-only, with an empty product diff over `7d620d3d..c0ac9950` | `git log -1`; `git diff --stat … -- . ':!.context' \| wc -l` → 0 | TRUE |
| 67 | review | R:26 | Sign-off 6 is at HD-result :58 | `sed -n 58p` | TRUE |
| 68 | review | R:77 | pds-review-full's § Closure re-proof is at about lines 89-112 | `sed -n 80,118p` | TRUE (heading :89, step 12 :110) |
| 69 | review | R:84 | The go-live drift checks print nothing | `git log --oneline 31a93f9d..HEAD \| rg '\[gl-'`; docs-site likewise | TRUE (both exit=1 today) |
| 70 | review | R:90-101 | Expected values for steps 1-12 | full-spec-review appendix G; `review-fix-result-1.md` | TRUE |
| 71 | review | R:107 | The free URL is `https://free.sek.dev.tom-hopkins.com` | `node -p wordpress.free` | TRUE |
| 72 | review | R:109-112 | `browser-testing.wp-login-flow` and `.screenshot` exist; the flag is `--full` before an absolute path | `node -p` | TRUE |
| 73 | review | R:116 | Starter screen slug is `sek-starter-install` (hidden page) | `AdminPages.php:18` | TRUE |
| 74 | review | R:117 | `sek-config-edit` is reached from `sek-config`'s edit links | `AdminPages.php:259` | TRUE |
| 75 | review | R:121, HD:6 | Each screen loads `dist/assets/main-*.css` and has a `.sek-admin` element showing Tailwind utilities | `section-editor-kit.php:205-212`; `AdminPages.php:465`; `rg sek-admin src site/.../includes` | **FALSE.** The starter screen enqueues only `assets/admin-chrome.css` (no bundle, no Tailwind). The config editor wraps in `.sek-editor`. `.sek-admin` is added only by premium islands that the free build omits |
| 76 | review | R:137, RD:21 | `pds-final` depends on `[pds-review-full, pds-998-review]` | `sed tasks/index.yaml` | TRUE |
| 77 | review | R:138, RD:24 | spec.md § Implementation Phases has no Phase 998 row | `sed -n 66,77p spec.md` | TRUE |
| 78 | review | R:138, RD:24 | pds-final's generator sets every phases row to `complete` or `superseded` | `rg -n -i 'row\|status' pds-final/generator/prompt.md` | **FALSE.** The live prompt only reads the table, which ":17 … may not have been maintained". The every-row rule exists in the `create-next-tasks/SKILL.md:201` and `create-tasks` routes but was never back-ported to this already-created prompt |
| 79 | review | RD:24 | Rows 1-6 exist with columns `# \| Phase \| Description \| Status \| Depends \| Plan` | `sed spec.md` | TRUE (rows 1-5 still read `pending`) |
| 80 | review | RD:23 | `follow-up.md` exists as the go-live hand-off; add "one bullet in existing style" | `rg '^## \|^### ' follow-up.md` | TRUE. The style is ambiguous: `###` items, plus bullets under Process Notes (L9) |
| 81 | review | RF:29 | The review-fix template has the "Post-closure-audit source changes" (a)/(b) rule | `review-fix.md:157` | TRUE |
| 82 | review | HD:10 | The Closure-Phase Sidebar applies to full-spec reviews only | `human-decision.md:117-119` | TRUE |
| 83 | 998-1 | index | validations `[type-check, …, browser]`, unchanged from the review-fix | `sed tasks/index.yaml`; `review-fix-result-1.md` | TRUE |
| 84 | both | index | Lessons arrays (998-1: 7 ids, 998-review: 4 ids) | `git diff tasks/index.yaml` | TRUE |
| 85 | 998-1 | manifest | The single evaluator-selection rule picks `prompt.md` | `composition-diagram.md:1143` | TRUE |
| 86 | 998-1 | G:98 (implicit) | An env guard will not block normal gate runs | `env \| rg -o '^VITE_'` | TRUE (no `VITE_*` in the agent environment) |
| 87 | 998-1 | G:63-64 | Capturing `main-*.css` covers all Tailwind output | `ls */dist/assets/*.css`; `head massMigrationAdmin-*.css` | TRUE. Premium's second CSS file, `massMigrationAdmin-*`, is plain CSS from `mass-migration.css`, not Tailwind |
| U1 | 998-1 | G:128 | S0 will differ from `1a669ee5…` | needs `package:free` | UNVERIFIABLE (expected) |
| U2 | 998-1 | G:97, R:62 | Vitest calls the config with `command: 'serve'`, so a build-only `envDir` leaves it unaffected | needs a run | UNVERIFIABLE. Generator to confirm with Vitest green plus a one-line check |
| U3 | 998-1 | G:41 | `source(none)` on the nested directive works end to end with `@source` | needs a build | UNVERIFIABLE (the generator's Step 3 covers it) |
| U4 | 998-1 | G:54 | Whether Vite's transform reads `tsconfig.app.json` (tsconfck, solution-style references) | needs reading Vite source or a mutation | UNVERIFIABLE (generator to establish) |
| U5 | 998-1 | G:129, E:87 | Oxide scans a `.txt` probe in `src/` | the oxide binary's ignored-extension strings show `lock`, `sass`, `scss`, `styl`, `log` but no `txt` | UNVERIFIABLE (likely true; the positive control decides) |
| U6 | 998-1 | G:168, E:39, E:107 | The baseline tree is clean apart from the task's own edits (task creation committed before dispatch) | `git status --short` today: `tasks/index.yaml` M, two task folders untracked | UNVERIFIABLE (orchestrator state) |

**93 facts checked: 83 true, 3 false, 7 unverifiable.**

---

## Findings

### High

- **H1. The review's browser-check criteria do not fit either free-site screen** (R:121; HD:6 runbook inherits this). R:121 requires every screen to show `dist/assets/main-*.css` returning 200 and Tailwind utilities on a `.sek-admin` element. The live code does not match:
  - The starter install screen is a plain PHP page that gets only `enqueueAdminChrome()` → `assets/admin-chrome.css` (`section-editor-kit.php:205-212`). It never loads the Tailwind bundle.
  - The config editor (`sek-config-edit`) loads the bundle but wraps it in `<div class="sek-editor">` (`AdminPages.php:465`).
  - `.sek-admin` is added only by premium admin islands (`src/admin/*/main.tsx`), which the free build omits.

  The reviewer will either record a false "unstyled / main CSS missing" result, which R:149 lists as REQUEST_CHANGES material, or improvise. **Fix:** give each screen its own criterion:
  - starter screen: `admin-chrome.css` returns 200, the Bitter title renders, no console errors;
  - config editor: `main-*.css` returns 200, and a computed style on a Tailwind-classed descendant of `.sek-editor` applies.

  Note that the starter screen does not exercise the Tailwind change at all, so the config editor is the screen that matters. Optionally add a free post-edit screen that has a SEK config.

- **H2. The closure paperwork relies on a pds-final step that does not exist** (R:138, RD:24; fact #78). Appendix C and RD both justify adding a lone `998 | complete` row because "pds-final's generator must set every row". The live `pds-final/generator/prompt.md` does not do that; it says the column "may not have been maintained". If nothing changes, the spec closes with rows 1-5 `pending` beside a `998 complete` row, and the review files this under "Observations (no action)". **Fix:** have Appendix C read `pds-final/generator/prompt.md` and raise a numbered finding if the every-row instruction (`create-next-tasks/SKILL.md:201`) is missing, so review-fix adds it to the pds-final prompt. Alternatively, have RD set all rows consistently.

- **H3. The review's "before" build can leave pre-fix CSS on the dev sites during the browser checks** (R:53, focus area 2, vs Appendix A/B). The reviewer is told to restore `src/index.css` from before pds-998-1, build free and premium, then restore the file. Nothing orders this relative to Appendix A, and nothing requires a rebuild afterwards. If it runs after Appendix A step 8 (the last `build:premium`/`build:free`), the step 10 Playwright runs and the Appendix B browser check exercise the old, unfixed CSS. The `cmp`/`git status` proof cannot catch this, because `dist/` is gitignored. The evaluator avoids the hazard (E:37, "Do this first"); the review prompt does not. **Fix:** require the focus-area-2 swap before Appendix A step 1. Or require rebuilding both trees after the restore and checking that `main-*.css` names match the after-build names.

- **H4. The generator is told to rewrite a comment that does not exist** (G:77; also `tasks/pds-998-1.md:29` "Update the comment"; fact #21). This is High only because the rubric makes every FALSE fact High; the actual consequence is minor. The agent will simply add the comment. **Fix:** change "Rewrite" to "Add a comment above the `@source` block".

### Medium

- **M1. The env guard should be mandatory, and the prompt should give the answer it already has** (G:98, E:96, R:63). Installed Vite 7.3.6 `loadEnv` copies every `process.env` key with the `VITE_` prefix even when `envDir` is `false` (`config.js:9417`; `getEnvFilesForMode` returns `[]`). Two consequences:
  - The `package:free` fail-closed guard is required, not conditional. G:98's "a loud warning instead of a refusal is acceptable" would let an environment `VITE_*` value ship in a public ZIP, which contradicts the maker's option (a).
  - `check:package`'s freshness rebuild inherits the same environment, so a polluted dist would match a polluted rebuild.

  **Fix:** state the finding, make the guard mandatory, and either ask for the same guard in `check-package.mjs` or record why it is not needed.

- **M2. The "clean build" baseline for the `.env.local` comparison is never recorded.** G:136 and E:95 compare `sha256sum FREE/dist/assets/*` with "the clean build's". No step records that list. E:53 saves only `main-*.css`, and between E Phase 1 step 4 and 2d, `FREE/dist` is rebuilt by `check:package`, `package:free` and the control build. **Fix:** record `sha256sum FREE/dist/assets/* > <scratch>/clean-dist.sha` right after a clean `npm run build:free` that runs immediately before the probe.

- **M3. The diagram update misses a second copy of the snapshot path list** (D:41). `release-pipeline.md:114` (a key-point bullet) also lists the snapshot paths ("`src/`, `public/`, `build-profiles/`, `vite.config.ts`, `package.json`, `package-lock.json`"). D tells the agent to update only `SNAPSTART`, so a stale list survives. The frontmatter `tasks:` list (:8) should also gain `pds-998-1`. **Fix:** name both.

- **M4. The "exactly 6 lines" register check is fragile** (D:39, R:131). D expects exactly 6 open-pattern lines after the flip but does not warn the documentation agent against quoting the literal `COORDINATION-NOTE (open` marker in session-034 prose. pds-review-full's review-fix gave exactly that warning (`review-fix-result-1.md` § Expected post-fix sweep). If the agent quotes the six lines in the session, the review's Appendix C sees more than 6 and raises a spurious finding. **Fix:** add the caveat. Record the self-grep in the handoff, or quote lines without the literal marker in the session.

### Low

- **L1.** G:75: say that `@source` lines must stay top-level. `lib.js` throws "`@source` cannot be nested", so they cannot go inside the `.sek-editor, .sek-admin` block.
- **L2.** G:33 Predecessor Output leaves out that the review-fix also changed `FREE/includes/ConfigFormHandler.php` and its test (L2, 849→853 PHPUnit). That PHP ships, so it also moved the sha, not only `readme.txt:61`.
- **L3.** G:54 and Step 2.1: say that `npm run build` = `tsc -b && vite build`. `tsc -b` reads all three tsconfig files, so they are gate inputs even if esbuild ignores them. This helps the enumeration table.
- **L4.** The evaluator's removed-selector sweep (E:71) and the review's (R:54) use a fixed path list with no catch-all; the generator's (G:113) has one. **Fix:** add "and every path in the generator's `@source` list", plus `PRO/admin/`, both main plugin PHP files and `FREE/demo-content/`.
- **L5.** R does not name 3 of its 4 prescribed lessons (`test-failures-never-out-of-scope`, `playwright-concurrent-dispatch-shared-docker-race`, `host-vs-container-path-discipline`). They arrive only through pds-review-full's steps, and the review's `index.yaml` has no `lessons` dynamic input.
- **L6.** R:77 "preamble and steps 1-12 verbatim" also pulls in text written for pds-review-full: the retry rule pointing at that report's appendix D, the Phase 5 baseline values, and step 1's chained `isAccessible`. **Fix:** add one sentence saying the 998 table and rules override any value or instruction specific to pds-review-full.
- **L7.** R:67 `git log --oneline --grep 'pds-998-1'` can match several commits. Anchor it as `--grep '^\[pds-998-1\]'`, and say "S0/E0 from the final evaluator iteration".
- **L8.** D:41 replaces `standard.md` Step 4's `/mermaid-diagram update` with a direct edit plus `npx --yes @mermaid-js/mermaid-cli` without saying why. pds-4-3, 5-1 and 5-2 set the precedent; one sentence should say so.
- **L9.** RD:23 "append one bullet … in that file's existing style": name the section, either a Process Notes bullet or a new `### G-n` item under go-live.
- **L10.** RD:37 re-carries the three session-033 tokens, but `follow-up.md` says "Closure tokens live in `progress/session-033.md`". Ask for an "original token at session-033.md:122-124" annotation, or update the pointer.
- **L11.** The determinism proof's positive control shows the probe is a Tailwind candidate, but nothing shows the `.context` probe would have been scanned under the old config. The evaluator's Phase 0 swap allows a cheap optional negative control: with HEAD's `index.css`, a `.context` probe appears in `build:free` output.
- **L12.** D:38 says flip to `(closed: pds-998-1)`, while `standard.md`'s checklist form is `(closed: <id>, from <origin>)`. Say explicitly that the task-context form wins, so the reviewer's exact-match check (R:71) holds.

---

## Requirement coverage (`tasks/pds-998-1.md`)

| Requirement | G | E | D | R | Notes |
|---|---|---|---|---|---|
| 1. Restrict sources (allow-list, replace `@source not`, both builds) | Step 1 | 2b | — | Focus 1 | Covered; see H4 and L1 |
| 2. Widen the snapshot (`vite-plugins` plus real inputs, doc comment, mirrors) | Step 2 | 2e | grounding | Focus 3 | Covered; adds the export and `notes.package-free` (good) |
| 3. Selector diff, product-path sweep, explicit restore, counts | Steps 0.4-0.5, 3 | 2a | quotes counts | Focus 2 | Covered; see L4 and H3 |
| 4. Determinism: `.context` and docs-site probes invented at run time, no residue | Step 4 | 2c (marketing-site) | quotes table | Focus 6 and Appendix A | Covered, with an added positive control (good) |
| 5. Cheap Vitest locks, no build | Step 5 | Phase 3 | — | Focus 5 | Covered |
| 6. Docs (`index.css` comment, release-pipeline) | Step 1 | Phase 3 | Diagram | — | Covered; see M3 |
| Gates, strictly sequential, with logfile exit codes | Gates 1-11 | Phase 1 | — | Appendix A | Same order as the task context |
| Register flip `(closed: pds-998-1)` | — | — | Coordination | Focus 7, Appendix C | Covered; see M4 and L12 |
| `.env` isolation (maker item) | Steps 2b, 4b | 2d | grounding | Focus 4 | Covered; see M1 and M2 |
| Review duty 1: diff and evidence | — | — | — | Focus 1-6 | Covered |
| Review duty 2: closure steps 1-12 re-run and sha re-baseline | — | — | — | Appendix A, RD baseline | Covered; see L6 and H3 |
| Review duty 3: browser spot-check | — | — | — | Appendix B, HD runbook | Covered in form, wrong criteria (H1) |
| Review duty 4: token check and sweep | — | — | — | Appendix C | Covered |

---

## Template catalogue usage

**pds-998-1:**
- **Generator:** an adapted `node-build-script.md` § Enumerate, with reasoning. Disciplines 1, 3, 4 and 5 are explicitly marked not applicable; Discipline 2 is kept. The template's H1 example probe is deliberately replaced by run-time probes with a positive control, and the change is flagged for Section 3. `general.md` supplies working discipline, and its no-validation boundary is overridden with a stated reason. Acceptance Reasoning is narrowed to the relevant items. Good adaptation.
- **Evaluator:** an adapted `prompt.md`, with named sections and a justified Phase 0. It is the template's patch round-trip narrowed to one file, with a `cmp`-proven restore. The Playwright-Dispatch Variant, the packaging audit and the no-baseline-pass rule are kept. Baseline-Failure Triage is not referenced, which is acceptable because the no-baseline-pass verdict rule is cited.
- **Documentation:** `standard.md` with its runtime deviation switch. It departs from the template's diagram skill without justification (L8).

**pds-998-review:**
- **Review:** layered on `phase-review.md` by reference.
- **Human decision:** keeps the three-gate structure; the sidebar is correctly declared not applicable.
- **Review-fix:** option (a) only, justified because pds-final is an admin task.
- **Documentation:** `review.md`.

All template choices are recorded in the manifests.

## Evaluator adaptation quality

The evaluator matches the stack and the validations array. `type-check`, `lint`, `test`, both builds, `make test`, `package:free`, `check:package`, `plugin-check` with in-container teardown, and both Playwright projects in sequence are all present in that order. The qualitative work is tuned to the domain: an independent extractor, its own probes in the other nested repo, a different `VITE_` variable, a snapshot audit against installed Vite, and tests that would fail on regression. Gaps are M2 (no recorded baseline), L4 (narrow sweep list) and M1 (it should require the guard, since `VITE_*` provably reaches builds).

## Validations correctness

pds-998-1's array is correct and minimal. Every token resolves in `commands.json`, and `browser` follows the project convention. `check-pot`, `check-wporg-assets` and the docs gates are rightly left out of the task and re-run in Appendix A. pds-998-review's empty `[]` follows the review convention.

## Lesson alignment

The generator embeds all seven prescribed lessons where they act:
- `build-input-set-is-what-the-toolchain-reads`: the "Why" section and the `index.css` comment;
- `refactors-replace`: Step 1;
- `test-failures-never-out-of-scope`: Step 0.3;
- `playwright-concurrent-dispatch-shared-docker-race`: Gates;
- `agent-git-discipline`: Boundaries;
- `verify-framework-specifics-against-installed-source`: the Tailwind and Vite facts;
- `host-vs-container-path-discipline`: cited only in "Lessons applied". It could also be named at gate 9's teardown.

E, D and RF cite their lessons. R is thin (L5).

## Review prompt structural integrity

**Intact.** R defers the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) to the base template verbatim (R:32). Its phase-specific items are Section 1 focus areas (R:45-71). Appendices A-C sit after Section 3 under one `## Phase 998-Specific Analyses` heading (R:41, R:73), before `## Recommendation`. There are no top-level peers and no flattened list. No High finding on structure.

## Context sufficiency

The context is strong. Mode B runtime-read lists include file:line anchors that were verified live. Gaps:
- the `tsc -b` fact (L3);
- the installed-Vite answer on `process.env` (M1);
- the per-screen asset facts for Appendix B (H1);
- the state of pds-final's prompt (H2).

U6 (task creation being committed before dispatch) is an orchestrator precondition that should be confirmed before dispatch.

## Predecessor alignment

The prompts reflect what pds-review-full actually produced:
- no deviations;
- review-fix sha `1a669ee5…0067` (matches the artefact on disk), 411 files, Version 1.2.0;
- PHPUnit 853 free / 317 premium;
- Vitest 137 files / 2,272 tests;
- Playwright 25+2 and 33;
- plugin-check figures V 559, K 3, third-party 490/490, 22 smoke assertions;
- teardown commands;
- the 7→6 register set.

The only gap is that the review-fix's PHP edit is left out (L2).

## Prompt quality concerns

The main ordering and consistency issues are H3, M2, M4 and L6. Otherwise the ordering is sound:
- every prompt forbids running builds, `package:free`, `check:package`, `plugin-check` or Playwright concurrently;
- the evaluator's Phase 0 runs before any gate and stops on a failed restore;
- probes are written to `.context` only while `.context` is not a snapshot path, so the end-of-run comparison does not throw;
- the real `.env` is protected in G, E, R and RF.

The three or four prompts of each task do not contradict each other: probe variables, output dirs and the edit scope all agree.

---

## Overall assessment

**Minor issues: targeted edits, no restructuring.**
- pds-998-1 is ready once H4, M1, M2 and M3 (and M4 in its documentation prompt) are applied.
- pds-998-review needs H1, H2 and H3 fixed before dispatch.

Open findings: **High 4** (H4 counts only under the rubric), **Medium 4**, **Low 12**.
