# Code Review: public-source-launch - Phase 2: Prefix rename

## Summary

Phase 2 renamed every PHP and PHP-registered `sek` identifier to the D5/D6 mapping (`sekeditor` for free, `sekeditorp` / `SEKEditorPro\` / `SEKEDITORP_` for Pro, the P8 theme prefixes for theme helpers) across both plugins, `packages/sek-core`, the three themes, `starter/`, `demo-content/`, the PHPUnit, Vitest and e2e suites, tooling and runbooks. It did so in five row-driven slices behind a committed contract: `scripts/prefix-rename/mapping.yaml` (197 rows), `allowlist.yaml` (27 rules), `reconciliation.md` and the `check:prefix` gate (psl-2-1). psl-2-7 closed the phase with a fresh enumeration, a zero-hit sweep, Plugin Check with a planted control, and the A3/A8 flips.

This review re-ran every gate independently, and every count and bundle hash equals the evaluators' records. It also re-proved completeness without the mapping: a boundary-free, case-insensitive enumeration over all 21,192 tracked files of the monorepo and both nested repos found no uncovered sweep token or old slug in the domain. Plugin Check enforcement was re-proven with my own plants, and the free/Pro contract was checked by hook table, REST callers, dequeues and the Tier A list. Both sites were exercised in the browser across three themes, the four Pro islands and a global-section insertion. Both dev databases were read, and the `.pot` files, Composer locks, autoload maps, release artifact and kit ZIP were verified.

The rename is complete and sound. Free and Pro agree on every renamed name, and no data was lost. Ten items remain:
- **H1.** An allowlist rule hides two test-only PHP identifiers outside its spec family.
- **M1.** The shared DB-query recipe that caused psl-2-4's lost pre-rename backup is still wrong.
- **L1 to L8.** Records and wording: an unrecorded A3 limit that the planted control surfaced, stale `commands.json` prose, two stale namespace docblocks, live template and lesson examples, diagram status and renders, and a missing handoff file.

One pre-existing product defect surfaced during the browser pass: the Yoast bridge never registers on Yoast 27.6. It is not a Phase 2 regression. It is recorded under Observations, with a sign-off question for the human.

## Changes Overview

Phase range: `3bdec705` (psl-1-review) to `860b16ab` (psl-2-7). Outside `.context/`: 271 files changed, +7,780 / -3,488. Inside `.context/`: 209 files, +15,643 / -89 (task folders, handoffs, sessions, diagrams).

| Commit / area | Changes | Assessment |
|---|---|---|
| `7b0dfbfc` [psl-2-1] mapping, allowlist, reconciliation, `reconcile.mjs`, `check-prefix-sweep.mjs` + test, `package.json` | 7 files, +4,314 | PASS. One rule over-reaches (H1). `notes.check-prefix` has stale state sentences (L3). |
| `1c85efb0` [psl-2-2] namespaces `SEK\` → `SEKEditor\`, `SEKPro\` → `SEKEditorPro\`, Composer autoload, free lock | 135 files, ±471 | PASS. The lock keeps its relative `dist.url` and `symlink: true`. Two stale prose mentions of the namespace remain (L4). |
| `7a8f8c23` [psl-2-3] functions, constants, `$GLOBALS` slots, starter globals, P8 theme helpers, tooling regexes, runbook seds | 105 files, ±673 | PASS. Three version predicates written in one process. `MARK_RE` final. |
| `8f42fc0f` [psl-2-4] hooks, meta, options, transients, tables, nonces, form fields, shortcode, Blade data; dev DB rename | 117 files, ±1,079 | PASS. Both dev DBs are clean. The pre-rename backup missed the live DBs (D1), and its root cause is still in `commands.json` (M1). |
| `e77fcb8b` [psl-2-5] REST split, handles, slugs, screen ids, preview route and query vars, window globals, Tier A | 112 files, +1,262 / -1,303 | PASS. The plan's live Yoast check was substituted with static evidence (Observation O1). |
| `b23b4f9f` [psl-2-6] prose, diagrams, `commands.json` prose, `.pot` regeneration (byte-identical) | 2 files outside `.context` | PASS. `commands.json:173` is stale (L2). Diagram renders were not run (L7). |
| `860b16ab` [psl-2-7] completeness gate, F2 allowlist fix, harness note, A3/A8 | 3 files outside `.context` | PASS. The A3 limit list misses a scanner behaviour (L1). |
| `cd3116fe`, `5137ef2c` [ce] task folders (out-of-pipeline sweep hits) | `.context/` only | PASS. `git show --stat <sha> -- . ':!.context'` is empty for both. |
| docs-site `a80ed71` [psl-2-5] screenshot manifest slugs | 1 file, ±12 | PASS. The only docs-site change, as decided. |
| marketing-site `6739371` [psl-2-6] starter-kit ZIP | 1 binary (244,244 → 244,556 bytes) | PASS. 167 entries, 0 old forms. |

Out-of-pipeline sweep:
- `git log --oneline 3bdec705..HEAD | rg -v '\[psl-'` lists only the two `[ce]` task-creation commits.
- `git -C docs-site log --since=2026-11-24` and `git -C marketing-site log --since=2026-11-24` each list one `[psl-2-*]` commit and nothing else.

## Validation Results

All gates ran sequentially from one script, each exit code read off its own command, after `make up` and `make isAccessible` on both sites (all exit 0). Logs are in the review scratchpad.

| Check | Status | Notes (review value; evaluator value where recorded) |
|---|---|---|
| `npm run check:prefix` | PASS (exit 0) | `clean: 0 hits (1029 files scanned, 31 binary skipped)`, the same as psl-2-6 and psl-2-7 |
| `npm run check:prefix -- --include-docs` | exit 1, expected | 73 hits in 16 files (1149 scanned, 64 binary). By slice: psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. Identical to psl-2-7's psl-5-1 inventory. |
| Type-check (`type-check`, `type-check:pro`) | PASS | both exit 0 |
| Lint | PASS | exit 0 |
| Tests (Vitest free) | PASS | 135 files, 2468 tests (= psl-2-2 to psl-2-7) |
| Tests (Vitest Pro) | PASS | 17 files, 163 tests |
| `make test` | PASS | free 872 tests, 8280 assertions, 1 existing skip; premium suite ran: `OK (342 tests, 1736 assertions)` |
| `check:free-source` | PASS | 277 files, 0 hits |
| `check:docs-links` | PASS | `docs-links.json is up to date` |
| `check:schema`, `lint:config`, `lint:config:field-types` | PASS | schemas up to date; 39 and 6 files; 38 and 1 files |
| `make check-pot` | PASS | both `.pot` byte-identical to a fresh regeneration (`diff -q`, Makefile:177,185) |
| Build (`build:free`, `build:premium`) | PASS | `main-ZxLgxEhh.js` and `main-J_BPAy3B.js`, the hashes psl-2-5 and psl-2-7 recorded |
| `release:free`, `release:pro` | PASS | `OK: every rule passed`, 0 `BYPASSED` lines. Free zip sha256 `33dc886d…`, Pro `c80e25ba…`. |
| `bash scripts/plugin-check.sh` (real) | PASS (exit 0) | A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0 (identical to psl-2-7). Every smoke line `SMOKE PASS`, teardown complete. |
| Plugin Check planted control | PASS | Three plants with distinct stems, all reported (Appendix A(c)). |
| Playwright `spot-check-free` → `test-results/psl-2-review-free` | PASS | 25 passed, 2 skipped (by design) |
| Playwright `spot-check-premium` → `test-results/psl-2-review-premium` | PASS | 33 passed |
| `composer validate --no-check-publish` (free plugin, starterkit theme) | PASS | both exit 0 |
| agent-browser, both sites | PASS | see "Browser pass" below; 12 screenshots in `tasks/psl-2-review/handoffs/screenshots/review-*.png` |

**Browser pass** (`agent-browser close`, `--ignore-https-errors` on the first open, `browser-testing.wp-login-flow`, quoted admin URLs):
- **Free save round trip** (throwaway page 570, starterkit-classic). Added a Hero section and edited the headline. The iframe's patched fetch captured `POST /sekeditor-preview/570/fragments` with status 200 and the edited headline in the body. After Update, `_sekeditor_data` holds the headline and `_sek_data` has 0 rows. The editor loads `sekeditor-editor-script` (`main-ZxLgxEhh.js`), the `sekeditor_data` and `sekeditor_data_nonce` fields, `window.sekeditorCurrentValues` and the iframe's `__sekeditorPreviewCleanup`. The old globals are `undefined`.
- **Themes on free.** starterkit-classic renders the Fieldwork page's 12 sections and page 570's section. starterkit, switched in, renders the same 12 sections and the headline. The theme was restored to starterkit-classic.
- **Starter install and remove** (free, gitignored throwaway classic theme `psl2rev-classic`). `admin.php?page=sekeditor-starter-install` loads with body class `admin_page_sekeditor-starter-install`.
  - Install posts `action=sekeditor_install_starter` and writes `.sek.yml`, `sections/`, `post-types/` and `sek-starter-template.php`. It creates the options `sekeditor_starter_install`, `sekeditor_starter_demo_page_id` and `sekeditor_starter_demo_version`, and no `sek_starter*` option. The demo page (572) is marked `_sekeditor_demo_content = starter` and renders 2 sections.
  - "Remove demo install", then "Confirm and remove", posts `action=sekeditor_remove_starter`. The options, the page, the files and every starter marker are gone.
  - The theme was restored, and the throwaway theme and its `theme_mods_` option were deleted.
- **Yoast bridge** (free, Yoast 27.6 activated for the check, then deactivated):
  - `sekeditor-yoast-integration` enqueues `yoastIntegration-iRYBSC_d.js`. The bundle names `sekeditorCurrentValues` once and `sekeditor/v1/render-content` once, with 0 old forms.
  - `wp.apiFetch({path:'/sekeditor/v1/render-content/570', data:{values: window.sekeditorCurrentValues}})` returns HTML containing the saved headline.
  - Re-evaluating the module once `YoastSEO.app` exists registers `WPComponentEditor` and the bridge POSTs `/sekeditor/v1/render-content/4`. The rename's share is proven.
  - On a normal page load the bridge never registers. This is pre-existing (O1).
- **Premium** (Pro active before and after the requests; throwaway page 1030 on starterkit). `sekeditorp-editor-script` (`main-J_BPAy3B.js`) loads and free's `sekeditor-editor-script` is absent, so the dequeue hits. Preview `POST /sekeditor-preview/1030/fragments` returns 200 with the headline. The save stores `_sekeditor_data`, `_sek_data` has 0 rows, and the front end renders it.
- **Four Pro islands at the new slugs:**
  - `sekeditorp-section-usage`: body `config-editor_page_sekeditorp-section-usage`; fetches `sekeditorp/v1/usage/sections-ranked`.
  - `sekeditorp-mass-migration`: `window.sekeditorpMassMigration` = `{restRoot, nonce, adminUrl}`; no `wcp*` global; fetches `sekeditorp/v1/usage/sections-ranked`.
  - `sekeditor-config` usage button: a click fetches `sekeditorp/v1/sections/job-listing/usage`.
  - Under sage (the `global.yaml` gate), `sekeditorp-global-sections` lists 1 row, and `sekeditorp-global-sections-edit` mounts with fields `sekeditorp_gs_action`, `sekeditorp_gs_id`, `sekeditorp_gs_list_url` and `sekeditorp_global_section_data`.
  - The old slug `sek-global-sections` answers "Sorry, you are not allowed to access this page."
- **Global-section insertion** (sage, throwaway page 1032). Call to Action, then Hero Header, then "Insert section at position 2", the Global Sections tab and "PSL diagnostic global". After save, stored order is `cta`, `__global_wrapper__` (`reference.unique_id bdec56db…`), `header-5`. After reload the editor shows the same order with the reference intact and not orphaned, and the front end renders 3 sections.
- **Restoration.** The premium theme is back on starterkit. Pages 570, 1030 and 1032 are deleted, and the 5 usage-index rows my saves created were removed (113 rows, as found). Yoast is inactive, and `git status` shows only this review's files.

**Dev databases** (`wp eval-file` with `$wpdb`, `commands.json` `docker-db-query.fallback-1-wp-eval`). The sites read `DB_NAME=wordpress_free_showcase` and `wordpress_premium_showcase`.
- No old meta key in postmeta, usermeta or termmeta.
- No old option or transient. The one `sek` option name is `theme_mods_sek-rf-child`, a theme directory name.
- `_sek_data` rows: 0 on both.
- Tables: free `wp_sekeditor_clipboard` (1 row). Premium `wp_sekeditor_clipboard` (0), `wp_sekeditorp_global_sections` (1) and `wp_sekeditorp_section_usage` (113).
- psl-2-4's evaluator verified its four dumps (sizes and `-- Dump completed` footers) before it passed.
- No credential appears in any handoff or session: `rg -i 'mysql8|password|-p…'` over `tasks/psl-2-*/handoffs` and `progress/session-01*` finds only `$MYSQL_ROOT_PASSWORD`/`MYSQL_PWD` references.

## What's Good

- **The checker as the substitution engine.** psl-2-3 to psl-2-6 each drove their rename with a throwaway script that imported the checker's own `loadContract` and `findLineHits` and replaced exactly each hit span. Each slice reached 0 in one apply run, with no cross-slice bleed. The longest-match attribution and the allowlist were inherited, not re-implemented. This is the clearest win of the phase.
- **Data-driven gate.** `check-prefix-sweep.mjs` holds no token. Every token lives in committed YAML, the contract directory is excluded from its own domain (`EXCLUDED_PATHS`), and subprocesses go through one `execFileAsync('git', [...])` call site.
- **Boundary-free enumeration.** It was used at psl-2-1, re-run at psl-2-7 (1159 forms against 1141; all 443 departed forms `row:`), and it caught the F2 allowlist gap that a pass/fail sweep would have hidden.
- **Version gate discipline** (psl-2-3). Pro's three `version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')` predicates (`section-editor-kit-pro.php:124,164,182`) were written with their constants in one process, and Pro stayed active through the edit.
- **Wire-contract parity** (psl-2-5). The REST split is clean: every Pro caller is on `sekeditorp/v1`, every free caller on `sekeditor/v1`, and `/sek/v1/*` and `/sekeditor/v1/global-sections` answer `rest_no_route`. The three dead `wcp*` localizations were deleted, not renamed.
- **Plugin Check evidence read from source.** psl-2-7's line references into the installed 2.1.0 source are all correct: `Prefix_Scanner.php:488,503-505,530,551,632,647,673,681,746` and `Prefixing_Check.php:110-111`. The harness note at `scripts/plugin-check.sh:34-46` is accurate.
- **Generated artefacts.** They regenerated byte-identically where nothing should change: both `.pot` files, and the schemas, which needed no regeneration.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). Every numbered finding, at every severity, is a change review-fix makes by default; items that need no change go under Observations (no action).

### Critical (C)

None.

### High (H)

**H1. The `dev-environment-variables` allowlist rule hides two e2e PHP identifiers that are not environment variables.**

`scripts/prefix-rename/allowlist.yaml` rule `dev-environment-variables` has the pattern `\bWP_TESTS_LOAD_SEK_PRO\b|\bSEK_E2E_\w+|\bSEK_BUILD_PROFILE\b`. Its own reason says that `SEK_E2E_*` "also covers the e2e mu-plugin's SEK_E2E_FIXTURES_DIR constant and SEK_E2E_Post_Search_Handler class, which never ship". Both are PHP global identifiers in the tracked mu-plugin `tests/e2e/mu-plugin/sek-e2e-fixtures.php`:
- the constant is defined at `:14` and read at `:137` and `:209`, and named in `tests/e2e/free/spot-check-section-yaml-save.spec.ts:80`;
- the class is declared at `:166-167` and instantiated at `:181`.

The spec's Allowlist paragraph keeps only "dev-only environment variables … and e2e-only post type and shortcode keys". A PHP constant and a PHP class are neither, and the Phase 2 goal includes tests. The slices treated this same file as in scope: psl-2-3 renamed its global `$sek_env_path` to `$sekeditor_env_path` (`:13`). So the file now mixes a renamed global with an unrenamed constant and class, and the closing sweep cannot see the two names. No maker decision covers them: psl-2-1 wrote the reason, and its evaluator accepted the rule set without singling them out. They never ship, but the Phase 4 export publishes `tests/e2e/`. The prompt's rule makes this High: an allowlist rule covers in-scope identifiers.

- **Fix:**
  1. Rename `SEK_E2E_FIXTURES_DIR` to `SEKEDITOR_E2E_FIXTURES_DIR` (4 sites) and `SEK_E2E_Post_Search_Handler` to `SEKEDITOR_E2E_Post_Search_Handler` (3 sites).
  2. Add two `mapping.yaml` rows (class `constants` and `globals`, `assigned_task: psl-2-3`, so `--slice` keeps working), so `check:prefix` enforces them.
  3. Narrow the rule's middle alternative to the two real environment variables, `\bSEK_E2E_FIXTURES(?:_PATH)?\b`, and drop the sentence about the constant and class from its reason.
  4. Hand-edit `reconciliation.md` for the two forms and add a dated note (the sanctioned psl-2-5/psl-2-7 pattern).
  5. Gates: `npm run check:prefix` (0), `npm run test -- --run scripts/check-prefix-sweep.test.ts` (the "no rule matches a row's old form" and "every example is real" contract tests), then both Playwright projects in sequence. The mu-plugin is the free e2e fixture loader.
- **Opt-out alternative for the human:** keep the names, and add "e2e mu-plugin constants and classes" to the spec's Allowlist paragraph with a dated maker-decision line, so the rule's reach is decided, not inferred.

### Medium (M)

**M1. The shared DB recipe still points at the database the sites do not use, the root cause of psl-2-4 D1.**

`.context/praxis/config/commands.json` `docker-db-query.fallback-2-mysql-direct` tells agents to read `MYSQL_DATABASE (default wordpress_premium / wordpress_free)` and query it directly. The dev sites read `DB_NAME` from `docker/<site>-site/.env`: `wordpress_free_showcase` and `wordpress_premium_showcase` (`docker/free-site/.env:2`, `docker/premium-site/.env:2`). psl-2-4 followed the recipe's form, dumped the unused databases, and renamed the live ones without a before-dump (D1, budget-counted). Its generator, evaluator and documentation step each asked for the recipe to be fixed. Nobody fixed it.

The unused databases still hold every old key and table (D1's own note). So a reader who follows the recipe today sees pre-rename data and would conclude the rename failed. A later write task would edit the wrong database.

- **Fix:** rewrite `fallback-2-mysql-direct` (and the `fallback-1` example's prose) to:
  - name `DB_NAME` from `docker/<site>-site/.env` as the authority, confirmed with `wp eval 'echo DB_NAME;'`;
  - query `"${MYSQL_DATABASE}_showcase"` with `MYSQL_PWD="$MYSQL_ROOT_PASSWORD"` (the warning-free form `plugin-check.sh` uses);
  - state that `wordpress_free` and `wordpress_premium` are unused leftovers that still carry pre-rename names.

  Add one `backup-before-write` line: dump the `DB_NAME` database before any agent-side write, and confirm the dump's `-- Dump completed` footer.

### Low (L)

**L1. A3's limit list omits a scanner behaviour the planted control exposed: Plugin Check adopts any repeated stem as a prefix.**

My first planted control used three plants that shared the stem `zzreview` (a function in `includes/helpers.php`, a constant in `starter/sections/sek-hero.php` and a global in `vendor/section-editor-kit/sek-core/src/Support/ArrayRegistry.php`). Passes A and A_repo reported the two they reach. V and V_repo reported none of the three: with three incidences in V's pool, `zzreview` cleared `calculate_minimum_prefix_quantity` (`Prefix_Scanner.php:647`) and became an accepted prefix (`:530`). A re-run with three unrelated stems reported every plant in every pass that reaches its file (A/A_repo 2, V/V_repo 3 plus the accepted F1 item, K/K_repo 1).

So Plugin Check cannot prove the absence of a residual family whose stem is 4 or more characters and that recurs at or above the threshold. Surviving `sekp_*` (`sekp` passes `:551`) or `sek_pro_*` names would read as "prefixed". Only the 3-character `sek` is guaranteed to be rejected. A3's evidence is still sufficient, because the sweep covers those families, but the record should say so.

- **Fix:** add limit (4) to A3's Outcome cell in `spec.md`: "Plugin Check's scanner adopts any stem of 4 or more characters that recurs at or above its threshold as a valid prefix (`Prefix_Scanner.php:530,647-658`), so it cannot catch a consistently named residual family such as surviving `sekp_*` or `sek_pro_*` names; the `check:prefix` sweep is the only guard for those (psl-2-review planted-control run)." Status stays `Refined`.

**L2. `commands.json:173` still names the old function prefix in the Plugin Check debug-log attribution** (open note `[psl-2-6 → psl-2-review]`, `session-014.md:122`).

The `notes.plugin-check` prose says "any new line naming the slug/SEKEditor\\\\/sek_ is an artifact line". The harness matches `sekeditor_`: `scripts/plugin-check.sh:75` `MARK_RE='section-editor-kit|SEKEditor\\|sekeditor_'`.

- **Fix:** change `sek_` to `sekeditor_` in that sentence. The review-fix flips the note's token at `session-014.md:122` (and the older copy at `session-013.md:106`) to `(closed: phase-2-review)`.

**L3. `notes.check-prefix` describes the pre-closure state.**

"The full sweep exits 1 until psl-2-7 closes the rename" and "each slice's evaluator runs … (and `--include-docs`) and expects 0" are no longer true. The full domain exits 0, and `--include-docs` exits 1 with 73 docs-site hits until psl-5-1. The note also never names `js-yaml` or the checker's exported helpers, which four Phase 2 steps rediscovered (Process Observations).

- **Fix:** replace the state sentences with: "Since psl-2-6 the full domain exits 0; `--include-docs` exits 1 (73 hits in docs-site) until psl-5-1 closes that stratum." Add: "Scratch scripts load the YAML with `js-yaml` (not `yaml`) and reuse the exported `loadContract`, `findLineHits`, `allowSpans` and `listDomainFiles`. The regex rows use variable-length lookbehinds that `rg -P` cannot compile."

**L4. Two shipped free docblocks still name the old namespace.**
- `FREE/includes/helpers.php:5`: "These helpers are intentionally outside the SEK namespace".
- `FREE/includes/SectionDataSanitizer.php:37`: "It lives in the **free** plugin (`SEK` namespace)".

The namespace has been `SEKEditor` since psl-2-2. Both files ship in the release artifact and the public export. The checker allowlists the bare brand word `SEK`, so it cannot see them.

- **Fix:** change both to `SEKEditor`. These are comments, so neither the `.pot` nor any test changes. Re-run `npm run release:free` to confirm.

**L5. Live praxis instructions and lesson rules still use old identifiers** (open notes `[psl-2-6 → psl-2-review]` templates half, `session-014.md:118`, and `[psl-2-3 → psl-2-review]`, `session-014.md:120`).

Rewrite only the lines an agent would execute or follow as a rule. Keep dated origin stories as history (Section 3 lists every file group).
- **Templates:**
  - `templates/evaluator/prompt.md:512`: `fetch('/wp-json/sek/v1/global-sections'` becomes `/wp-json/sekeditorp/v1/global-sections`.
  - `templates/evaluator/prompt.md:529, :532, :534`: `_sek_data` becomes `_sekeditor_data`.
  - `templates/generator/general.md:261, :266`: `_sek_data` becomes `_sekeditor_data`.
  - `templates/generator/provisioning-runbook.md:31`: `_sek_data` becomes `_sekeditor_data`.
  - `templates/evaluator/php-evaluator.md:271`: `_sek_demo_content` becomes `_sekeditor_demo_content`.
- **Lessons:**
  - `lessons/wp-cross-plugin-hook-contract.md:22, :24`: `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION` become `SEKEDITOR_VERSION` and `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`.
  - `lessons/wp-cross-plugin-hook-contract.md:50`: `sek_extension_registry()` becomes `sekeditor_extension_registry()`.
  - `lessons/index.yaml:177`: the same two constants in the summary.
- **Fix:** the edits above, plus one dated "(identifiers updated for the psl Phase 2 rename, 2026-11-25)" clause per lesson. The review-fix flips both tokens (and the older copies at `session-013.md:102,104`) to `(closed: phase-2-review)`. The note's diagram half is L6.
- **Opt-out per file group** is a sign-off point.

**L6. Two pre-brand diagrams read `implemented` while their bodies name files and hooks that no longer exist** (the diagram half of `[psl-2-6 → psl-2-review]`).
- `architecture/reconciliation-flow.md` (status `implemented`) names `partials/wce-section.blade.php` (`:218`, `:272`) and `wce-sections.blade.php` (`:253`). The files are `sek-section.blade.php` and `sek-sections.blade.php`.
- `architecture/recursive-nesting.md` (status `implemented`) draws `wce-sections.blade.php` (`:164`), a "WCEPro Bootstrap.php listener" (`:168`) and `data-wce-global-sections-row` (`:200`). The hook is `sekeditor/render_global_section`, and the attribute is `data-sek-global-sections-row`.

psl-2-5 marked the other three `wce` diagrams `outdated`. These two were counted but left `implemented`, so a reader cannot tell they are stale.

- **Fix:** front matter only. Set `status: outdated` and `updated: 2026-11-25`, and add a changelog entry: "names pre-brand `wce` files and hooks (e.g. `wce-section.blade.php`, `wpce/render_global_section`); the current names are `sek-section.blade.php` and `sekeditor/render_global_section`; rewrite deferred (psl-2-review sign-off)". No fence change. The rewrite of all five is a sign-off point.

**L7. The Mermaid renders for the four fence-edited diagrams were never run.**

psl-2-3, psl-2-4 and psl-2-6 edited fences in `first-run-install-flow.md`, `release-pipeline.md`, `preview/initial-load-sequence.md` and `preview/live-update-cycle.md`. Their documentation steps recorded "render not run (left to the main thread)", and no step ran it. I read the fence diff (`git diff 3bdec705..HEAD -- <diagram>`). Every change is an identifier swap inside an existing quoted node label, participant alias or message text (`/sek-preview/{id}/full` → `/sekeditor-preview/{id}/full`, `sek_install_starter` → `sekeditor_install_starter`, `$_sek_data` → `$_sekeditor_data`). No node id, edge, quote or special character was added. The parse check therefore rests on my read.

- **Fix:** the main thread runs `npx --yes @mermaid-js/mermaid-cli -i <diagram> -o <scratch>/<name>.svg` for the four files and records each exit code in the review-fix result. The dispatched review-fix does not run it, because the classifier denies mermaid-cli there.

**L8. psl-2-2's documentation result was never written, though its handoff index records it complete.**

`tasks/psl-2-2/handoffs/index.yaml` lists `documentation-result-1.md` (`status: complete`, 2026-11-25T12:35:50Z). The file does not exist, and `git log --all -- <path>` is empty. Every other Phase 2 index entry resolves to a file. Session 9 and `process-reflection-documentation.md` exist, so the step ran.

- **Fix:** write `tasks/psl-2-2/handoffs/documentation-result-1.md` as a short reconstruction headed "Reconstructed at psl-2-review (2026-11-25); the original was not written". It points to `progress/session-009.md`, commit `1c85efb0`, the D1 entry and the two coordination notes (now closed). Leave the index entry as it is.

### Observations (no action)

- **O1. The Yoast bridge never registers on a normal page load (pre-existing, not a Phase 2 regression).** With Yoast 27.6 active on free, `YoastSEO.app.pluggable.plugins` lists only `replaceVariablePlugin` and `addFeaturedImagePlugin` after two loads, and no `render-content` request fires. A manual `YoastSEO:ready` trigger does not help. The bootstrap IIFE (`src/integrations/yoast/index.ts:216-251`) returns at its step-1 feature detect, because `YoastSEO.app.registerPlugin` does not exist yet when the deferred ESM module evaluates. Re-importing the module after Yoast is ready registers `WPComponentEditor` and posts `/sekeditor/v1/render-content/4`. So the rename's share works, and only the timing is broken. `git diff 3bdec705..HEAD -- FREE/includes/AssetLoader.php` shows only the rename in `enqueueYoastIntegration()`, and the module's last functional change is `60e54999` (wpi-4-2). psl-2-5's plan asked for a live check of the bridge. Its generator substituted static evidence because Yoast was inactive (`generator-result-1.md:126`) and recorded no deviation, so the defect went unseen (Section 3 Rec 8). It ships in free 1.0.1 unless fixed. A token is needed so it is not lost. Unless the human folds a fix into Phase 3 (sign-off point), the documentation step writes `COORDINATION-NOTE (open): [psl-2-review → psl-6-4 (follow-up.md)] src/integrations/yoast/index.ts — the bridge's bootstrap bails before YoastSEO.app exists, so it never registers on Yoast 27.6 (deferred: pre-existing product defect outside the rename; psl-6-4 records it in follow-up.md for the backlog)`.
- **O2. A3 stays `Refined`, and A8 stays `Confirmed`. Both are supported.**
  - A3: my re-runs reproduce every cited count, and the cited lines exist: `Prefix_Scanner.php:488,503-505,530,551,742-761`, `Prefixing_Check.php:110-111`, `plugin-check.sh:34-46`.
  - A8: `check:docs-links` exits 0, `git -C docs-site status --porcelain` is empty, and `git -C docs-site log -- src/lib/plugin-links/docs-links.json` shows only `988b048` (gl-3-4).
  - A7 is `Pending`, and psl-2-4's A7 note exists (`psl-2-4/handoffs/documentation-result-1.md:48`). A2 and A4 to A6 are `Pending`.
  - The only A3 change is L1's added limit.
- **O3. Plugin Check V/V_repo `InvalidPrefixPassed` "sekeditor/theme".** This is the maker-accepted artefact (psl-2-7 `decision-1.md`, option (a)). I re-read the cause in the installed source: `:673` folds `-` and `\` to `_`, and `:681` explodes on `_`, never on `/`. K and K_repo's three ERRORs are stub-header artefacts (`sek-core-check.php` Description and License, missing `readme.txt`) and sit outside the gate. No `inlined_react_dom` item appears.
- **O4. The unused `wordpress_free` and `wordpress_premium` databases still carry pre-rename keys and tables.** No code reads them (D1). The fix to the recipe that misleads readers is M1. Dropping them is optional maintenance.
- **O5. Out-of-mapping `sek` spellings left by design.** The starter demo page slug `sek-starter-demo` (`DemoDescriptor.php:99`) is a post slug, not an admin page slug, so D5 does not cover it. The other residue is outside the spec's rename scope:
  - `theme_mods_sek-rf-child`: a theme directory name;
  - DOM ids such as `#sek-section-usage-list` and `sek-create-config-blocked`;
  - CSS classes;
  - template-scope locals (`$sek`, `$sekData`, `$sek_e2e_e`);
  - `--sek-*` design tokens;
  - test harness globals (`__sekCapturedPostMessages__`).
- **O6. Pro's usage index keeps rows for force-deleted posts.** Pro registers no delete hook, so rows remain until a rebuild. This is pre-existing and Pro-only. I removed the 5 rows my throwaway pages created, so the count is back to 113.
- **O7. The deviation-budget review trigger fired.** Four Phase 2 tasks carry budget-counted deviations (psl-2-1 D1, psl-2-2 D1, psl-2-4 D1, psl-2-5 D2), against the spec trigger "three or more tasks deviate from plan". `meta.deviation_tracking` reconciles exactly:
  - `current_count: 7` = psl-1-4 D2, psl-1-5 D1, psl-1-6 D1, psl-2-1 D1, psl-2-2 D1, psl-2-4 D1, psl-2-5 D2;
  - `sanctioned_count: 7` = psl-1-1 D1, psl-1-4 D1, psl-2-4 D3, psl-2-5 D1, D3, D4, psl-2-7 D1;
  - psl-2-4 D2 is a valid uncounted descriptive entry;
  - `tasks_with_deviations` is complete.

  The spec rate is 7 counted in 13 implementation tasks (5.4 per 10 against the expected 3). This review is the trigger's review. None of the four deviations changed the plan, and two (psl-2-2 D1 and psl-2-4 D1) trace to environment facts the task-creation fact tables missed (Section 3 Rec 3), so no re-plan is needed.

### Process Observations

#### Common Friction Points

- **Wrong YAML module for scratch scripts** (`require('yaml')`; the checker uses `js-yaml`): psl-2-1 evaluator (twice), psl-2-5 evaluator, psl-2-6 evaluator and psl-2-6 generator. Four tasks rediscovered the same fact (L3, Rec 4).
- **Pro's Global Sections pages and routes exist only under a theme with `global.yaml` (sage)**:
  - psl-2-2 generator, which caused deviation D1;
  - psl-2-4 evaluator, a 403 on first open;
  - psl-2-5 generator, three probes;
  - this review needed the same switch.
  It is not in `commands.json` (Rec 4).
- **The mapping's regex rows cannot run under `rg -P`** (variable-length lookbehind): psl-2-6 generator and evaluator. Both fell back to the checker's JS matcher.
- **`/mermaid-diagram` is not invocable from a dispatched documentation step**: psl-2-5 documentation (five diagrams hand-edited), psl-2-6 documentation. The renders then fell through to nobody (L7, Rec 6).
- **The zsh string-variable command prefix (shell hazard 2) recurred despite the hazard file**: psl-2-5 generator and psl-2-4 evaluator.
- **Dev-infrastructure facts assumed, not read**: psl-2-4's database name (D1) and psl-2-5's composer lock refresh drift (D2). Both premises sat in the task-creation fact tables as TRUE or unprobed (Rec 3).

#### Effective Patterns

- **Reusing the gate's exported matcher** (`loadContract`, `findLineHits`, `allowSpans`, `listDomainFiles`). Generators used it to substitute (psl-2-3 to psl-2-6). Evaluators and psl-2-7 used it to attribute and to produce before/after comparisons. Each slice reached 0 in one run, with no sibling-row bleed.
- **"State for psl-2-N" sections in each generator handoff** (`sequential-single-file-reshape`). Every successor read them first, so the shared files (both main plugin files, both `AdminPages.php`, `plugin-check.sh`) were edited row by row without clobbering.
- **The evaluator-first pipeline on psl-2-7.** The uncounted assessment found F1 (decision-class) and F2 (mechanical) before any generator work. The maker's decision was a single orchestration wait.
- **Sequential gate runs with exit codes read off each command, and absolute screenshot paths.** No phase step lost a gate result to a pipe or a relative path.

#### Prompt Improvement Recommendations

- Name `js-yaml`, the checker's exports and the `rg -P` limit in `notes.check-prefix` (L3), and cite it from prefix-rename prompts. Evidence: psl-2-1, psl-2-5 and psl-2-6 evaluator reflections; psl-2-6 generator reflection.
- Put the premium `global.yaml` theme gate, with the switch-and-restore recipe, into `commands.json` `browser-testing`. Evidence: psl-2-2, psl-2-4 and psl-2-5 reflections, and psl-2-2 D1 (Rec 4).
- Documentation prompts that say `/mermaid-diagram update` must name the route-file fallback and carry the render to the main thread as a tracked item. Evidence: psl-2-5 and psl-2-6 documentation reflections (Rec 6).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (index) | Self-reported (session) | Code evidence | Verdict |
|---|---|---|---|---|
| psl-2-1 | enumerate-then-reconcile, detector-must-not-contain-its-own-token, one-mutant-per-asserted-attribute, subprocess-injection-via-args-array | all four (session-008) | `reconciliation.md` carries the boundary-free per-stratum command and 1304 lines. `check-prefix-sweep.mjs` holds no token, and its test assembles planted forms from parts (F1 fix). 23 mutants were killed. One `execFileAsync('git', [...])` call site (`:337`); `rg` finds no `execSync`, `spawn` or `shell: true`. | Confirmed |
| psl-2-2 | composer-path-repo-install-follows-the-lock, host-vs-container-path-discipline, sequential-single-file-reshape, handoff-runtime-read, test-failures-never-out-of-scope | all five (session-009) | The lock was regenerated by `composer update section-editor-kit/sek-core` and keeps its relative `dist.url`, `symlink: true` and `relative: true` (re-read here). The "State for psl-2-3" section exists. | Confirmed |
| psl-2-3 | wp-cross-plugin-hook-contract, plugin-main-file-is-not-global-scope, sequential-single-file-reshape, handoff-runtime-read, flip-avl-row-at-validating-phase-not-closure | all five (session-010) | Three predicates (`:124,164,182`) and Pro active before and after. `$GLOBALS['sekeditor_*']` explicit slots, no bare `global`. A8 evidence recorded for psl-2-7. | Confirmed |
| psl-2-4 | string-rename-breaks-value-asserting-e2e-specs, playwright-spec-multi-layer-assertion-shape, mysql-temporary-table-reopen, fixture-isolation-for-round-trip-tests, handoff-runtime-read, sequential-single-file-reshape | all six (session-011) | Both Playwright projects ran whole, and throwaway fixtures were cleaned up. Two prescriptions were nominal: no Playwright spec was authored (the multi-layer shape was applied to agent-browser round trips), and no temporary table was involved (`mysql-temporary-table-reopen` is claimed as "no reopen errors"). | Confirmed, with 2 over-prescriptions |
| psl-2-5 | string-rename-breaks-value-asserting-e2e-specs, bundle-rebuild-precondition-for-typescript-regressions, negative-enqueue-assertion-discipline, cross-source-schema-parity, handoff-runtime-read, sequential-single-file-reshape | all six (session-012) | 19 changed-value e2e files, both projects whole. Dists newer than sources, with the same hashes as today. Paired positive and negative enqueue assertions (131/131). Route, handle and global parity tables. | Confirmed |
| psl-2-6 | schema-generation-invariant, git-listed-packagers-ship-only-tracked-files, cross-source-schema-parity, handoff-runtime-read | all four (session-013) | `.pot` regenerated through `make make-pot` (byte-identical, confirmed by `check-pot`). Theme tree clean before `build:kit`, and the ZIP listed and swept. | Confirmed |
| psl-2-7 | enumerate-then-reconcile, verify-framework-specifics-against-installed-source, scanner-default-ignores-hide-first-party-code, flip-avl-row-at-validating-phase-not-closure, test-failures-never-out-of-scope | all five (session-014) | The fresh enumeration caught F2. Every scanner line reference is correct against the installed 2.1.0. A3 and A8 were flipped in-task. | Confirmed |

The lessons were effective in three places:
- `enumerate-then-reconcile-for-completeness-contracts` found the F2 coverage gap at psl-2-7, which a pass/fail sweep could not see.
- `wp-cross-plugin-hook-contract`'s version-gate edit order kept Pro active through psl-2-3's constant rename.
- `handoff-runtime-read` plus `sequential-single-file-reshape` kept five slices from colliding in shared files.

No non-prescribed lesson was violated. The only lesson-adjacent miss is `fixture-isolation`'s sibling concern in O6: Pro's usage index outlives deleted fixtures. psl-2-4's evaluator noticed it, and it is pre-existing.

### Suggested Actions

- **Amend `enumerate-then-reconcile-for-completeness-contracts` with a boundary facet; increase its weight from 4 to 5.**
  - **The facet:** a `\b`-anchored enumeration pattern cannot see any form where the stem follows a word character (`_sek_data`, `$_sek_data`, `admin_post_sek_*`, `toplevel_page_sek-*`, the inner `SEK_` of `SEK_PRO_REQUIRES_SEK_VERSION`). Write the enumeration boundary-free (`[A-Za-z0-9_$\\/.-]*(stem)[A-Za-z0-9_\\/.-]*`, case-insensitive), and probe it with a planted underscore-prefixed form before trusting a count.
  - **Execution bore it out.** Task creation found the plan's own `\b` command blind to 325 `_sek_data`, 23 `admin_post_sek_*` and 14 `toplevel_page_sek-*` occurrences (`task-creation-review-1.md` facts 1 and 2). psl-2-1 built the contract on the boundary-free form. psl-2-7 re-ran it and caught F2. This review's independent run (1092 distinct domain forms) agrees.
  - **Weight:** load-bearing in two tasks and the review.
- **Amend `detector-must-not-contain-its-own-token` with a data-driven-gate facet.**
  - **The facet:** moving every token into committed data (`mapping.yaml`, `allowlist.yaml`) and excluding the data directory from the gate's own domain (`EXCLUDED_PATHS`) keeps the checker clean. Identifiers derived from the data still re-import the token: row ids such as `slug-sek-config`, and test names. psl-2-1's evaluator F1 was exactly this (a row id spelling `sek-config` in the test file), fixed by assembling ids from parts and adding a literal self-scan test.
  - **Wording:** "data-driven gates relocate the token; they do not remove it from tests and ids".
- **Amend `scanner-default-ignores-hide-first-party-code` with a derived-prefix facet; increase its weight from 2 to 3.**
  - **The facet:** Plugin Check infers the plugin's prefixes from its own code. A planted control whose plants share a stem of 4 or more characters is adopted as a prefix once it clears `calculate_minimum_prefix_quantity` (`Prefix_Scanner.php:647-658`), and the plants vanish from the vendor-inclusive passes. Use distinct, unrelated stems per plant.
  - **The completeness corollary:** the scanner cannot prove the absence of a consistently named residual family with a 4+ character stem (`sekp_*`, `sek_pro_*`). Only the sweep can.
  - **Evidence:** this review's first plant run against the second. psl-2-7 happened to use distinct stems.
- **No new lesson for the dump-first dev-database rename. Put it in `commands.json` (M1).** The failure was a wrong shared recipe, not a missing principle: psl-2-4 did dump first, from the recipe's database. A recipe line (`DB_NAME` authority plus `backup-before-write`) prevents the recurrence where every DB-touching prompt reads it.
- **Correct the identifiers in `wp-cross-plugin-hook-contract`** (L5). The rule text names constants that no longer exist. Rewrite the rule lines and keep the origin stories.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **psl-2-1** (`node-build-script.md`, 11 customisations).
  - The intent (a data-driven gate plus a boundary-free reconciliation) was delivered.
  - Friction traced to prompt ambiguity: "one disposition per form" against context-split bare words became D1 (share-split lines), and the self-scan wording did not say whether row ids count (F1).
  - Validations were right, with `type-check` and `lint` widened.
  - The over-reaching allowlist rule (H1) passed both evaluator rounds. Prompt Phase 2 asked to audit "every rule", but not whether a rule's examples include PHP identifiers outside its spec family.
- **psl-2-2** (`refactor.md`, ledger sub-variant).
  - Faithful.
  - The prompt's warning about `MARK_RE` was correct, but the file-level baseline did not say which line belonged to which row (generator reflection).
  - D1 (the sage theme gate) was an unrecorded environment fact.
  - The documentation step lost its result file (L8).
- **psl-2-3** (`refactor.md`). Faithful. The version-gate edit order worked as written. The prompt omitted that the host has no `php` binary and that Fieldwork renders nothing under sage (generator reflection).
- **psl-2-4** (`refactor.md`).
  - Faithful on the code side.
  - The DB backup step inherited the wrong database from `commands.json` (D1, M1).
  - Two prescribed lessons did not fit the task shape (Section 2).
  - The starter flow needed a throwaway classic theme, which the prompt anticipated (D3, pre-approved).
- **psl-2-5** (`refactor.md`, the widest wire contract). Faithful and well evidenced. Two gaps:
  - The lock-refresh premise was unprobed and drifted (D2).
  - The plan's live Yoast check was replaced by static evidence without a deviation entry (O1, Rec 8).
- **psl-2-6** (`mechanical-sweep.md`).
  - Its inventory could only be frozen at run time, because predecessors changed it. The template has no variant for this (Rec 2).
  - The generator also had to discover that diagram frontmatter history must be skipped.
- **psl-2-7** (`evaluator-first-pipeline.yaml` + `general.md`).
  - The best fit of the phase. The assessment pass surfaced F1 and F2 first, and the decision round was clean.
  - The prompt asked which prefixes the scanner detects, but gave no method (evaluator reflection).
- **Prompt-review rounds:** five, against create-next-tasks R1 to R3.
  - Round 1 was full, with a 66-row live-tree fact table and 12 H / 12 M / 12 L findings.
  - Rounds 2 to 4 were deltas that marked every prior finding RESOLVED, UNRESOLVED or REGRESSED: 4 H / 2 M / 3 L, then 2 H / 2 M, then 3 H / 1 M.
  - Round 5 approved with three Lows. The loop stopped correctly once no High or Medium remained.
- **Two loop defects:**
  - **The reviewer's own fix text regressed four times.** Round 1's proposed text became R2-H3 and R2-H2 (H11). Round 2's became R3-H1 (R2-H4). Round 3's became R4-H1. Each was adopted verbatim and then failed against the live tree in the next round.
  - **Load-bearing premises were marked TRUE or left unprobed.** Fact 61 marked `$MYSQL_DATABASE` TRUE because the variable exists, not because it is the database the sites read (psl-2-4 D1). The `global.yaml` theme gate never entered a fact table (psl-2-2 D1). Round 4 fact 21 ("only the `content-hash` line changes") was honestly "needs the run" but went into the prompt as a stop rule (psl-2-5 D2).

  Both are Section 3 findings against the review loop (Rec 3).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| psl-2-1 | templates/base/standard-pipeline.yaml (gen `node-build-script.md`, eval `prompt.md`) | 11 | Two generator iterations and one counted iterate. Share-split reconciliation lines (D1). |
| psl-2-2 | templates/base/standard-pipeline.yaml (gen `refactor.md`, eval `php-evaluator.md`) | 11 | `documentation-result-1.md` missing (L8). |
| psl-2-3 | templates/base/standard-pipeline.yaml (gen `refactor.md`, eval `php-evaluator.md`) | 12 | None. The overlay's "flip notes addressed to psl-2-3" was not done (Rec 5). |
| psl-2-4 | templates/base/standard-pipeline.yaml (gen `refactor.md`, eval `php-evaluator.md`) | 10 | Inbound note not flipped (Rec 5). Backup recipe wrong (M1). |
| psl-2-5 | templates/base/standard-pipeline.yaml (gen `refactor.md`, eval `prompt.md`) | 10 | Diagram status edited by hand (no `/mermaid-diagram`). Live Yoast check substituted. |
| psl-2-6 | templates/base/standard-pipeline.yaml (gen `mechanical-sweep.md`, eval `php-evaluator.md`) | 9 | Inventory frozen at run time, not at task creation. Diagram route applied by hand. |
| psl-2-7 | templates/base/evaluator-first-pipeline.yaml (gen `general.md`, eval `php-evaluator.md`) | 13 | One uncounted assessment and one maker decision, both as designed. |

### Pattern Observations

- **Customisation candidates.**
  - `generator/refactor.md`'s Ledger-Authorised Rename Sub-Variant was customised in all four rename slices (psl-2-2 to psl-2-5) with the same three additions: the slice ownership rule, longest-match attribution, and "use the gate's matcher as the substitution engine".
  - `generator/mechanical-sweep.md` needed a run-time inventory in psl-2-6.
  - Documentation overlays restated Step 3b by hand in every task. Two (psl-2-3, psl-2-4) then did not act on it.
- **Context removal candidates.** None. Each task's context files were read and cited in its handoff.
- **Optional step candidates.** None skipped. The Mermaid render step was skipped in effect in three tasks (L7), because no dispatched step can run it. It needs an owner, not optional status.
- **Handoff format candidates.**
  - The documentation-result handoff is the one format that went missing (L8), with no check catching it. The template's handoff index entry is written before the file.
  - Coordination notes addressed to already-passed owners were "left as found" by three successive documentation steps (psl-2-5, psl-2-6, psl-2-7) until this review.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/generator/refactor.md` § `### Ledger-Authorised Rename Sub-Variant (Total-Rename Phases)`
- **Change**: Add three bullets.
  - (a) **Slice ownership rule**: a row's owning slice renames every occurrence of that row across the whole sweep domain, prose and comments included. A prose-only row belongs to the prose slice, and no prose-slice row may live in a file a later builder requires clean (the theme trees before the kit ZIP).
  - (b) **Longest-match attribution**: when rows overlap (`sek_text` inside `sek_text_value`, `SEK_` inside `SEK_PRO_REQUIRES_SEK_VERSION`), the longest match owns the span, ties go to the earlier start, and per-slice counts must sum to the total.
  - (c) **Substitution engine**: when the ledger has a gate that exports its matcher, drive the substitution through the gate's own matcher, replacing exactly each hit span with the row's `new` value. Dry-run the old→new pair table first. Skip any file's own changelog/frontmatter history. Strip a literal trailing `*` from family-prose rows' `new` form.
- **Evidence**: psl-2-1's prompt had to invent (a) and (b) (`task-creation-review-1.md` H2 and the psl-2-1 manifest). psl-2-3 to psl-2-6 each converged on (c), and each slice reached 0 in one apply run. psl-2-5's generator caught the `*` doubling in its dry run. psl-2-6 rewrote frontmatter history once before learning to skip it.
- **Rationale**: the next total-rename phase (the successor wp.org spec will rename again if any prefix moves) inherits the method instead of re-deriving it four times.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/generator/mechanical-sweep.md` § `## The Contract`
- **Change**: Add a "Run-time-frozen inventory" variant for a sweep whose inventory predecessors change after task creation.
  - The generator freezes the inventory at its own start from a named command (the gate's slice output, or a token-file `rg` over a named pathspec). It records the command, HEAD and per-file counts in its handoff before the first edit.
  - The evaluator re-derives the same inventory from that command against the generator's start HEAD (`git stash` is not allowed; use `git show <HEAD>:<path>` or a scratch worktree) and diffs it against the handoff.
  - Frontmatter history and allowlisted confounders are named as expected residue.
- **Evidence**: psl-2-6 could not be given a frozen inventory at task creation, because psl-2-3 to psl-2-5 changed the four diagrams and `commands.json` after authoring (`task-creation-result.md` and manifest). Its generator froze one at run time (27 diagram spans and 34 `commands.json` spans before), and the evaluator re-ran it. The template's contract item 1 ("neither is re-derived at sweep time") did not fit.
- **Rationale**: it keeps the frozen-inventory guarantee where the inventory cannot exist until run time.

**Recommendation 3** (priority: high)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § Step R1 (live-tree fact table) and § Step R2 (delta re-review)
- **Change**: Two rules.
  - (a) A fact row must test the **load-bearing premise**, not the token's existence. For any environment-dependent step (a database name, a theme gate, a tool's side effects), the check reads what the running system uses: `wp eval 'echo DB_NAME;'`, the gate condition in source, a dry run. A fact that "needs the run" may not become a stop rule in a prompt unless the prompt also says what to do when it fails.
  - (b) **Every fix text the review proposes gets its own fact row**, probed in the same round. Mark it `PROPOSED-PROBED` or `PROPOSED-UNPROBED`. The orchestrator adopts unprobed text only with an explicit flag in the next round.
- **Evidence**:
  - Fact 61 (`task-creation-review-1.md:76`) marked `$MYSQL_DATABASE` TRUE, and psl-2-4 D1 followed.
  - The `global.yaml` theme gate appears in no fact table, and psl-2-2 D1, psl-2-4's evaluator 403 and psl-2-5's three probes followed.
  - Round 4 fact 21 ("needs the run") became psl-2-5's stop rule, and D2 followed.
  - The reviewer's own proposed text regressed in rounds 2, 3 and 4 (R2-H3, R2-H2, R3-H1, R4-H1).
- **Rationale**: two of the phase's four budget-counted deviations and four review rounds trace to unprobed premises.

**Recommendation 4** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` § `browser-testing` (a new key, `premium-global-sections-theme-gate`) and § `notes.check-prefix` (with L3)
- **Change**:
  - Record that Pro registers its Global Sections pages and `/global-sections` routes only when the active theme has `config/post-types/global.yaml`. On the premium dev site that is `sage`, not the default `starterkit`. Give the recipe: `wp theme activate sage`, check, `wp theme activate starterkit`, and confirm with `wp option get stylesheet`.
  - Note that the Fieldwork page (post 4) carries starterkit handles and renders no sections under sage, so sage checks need a seeded `header-5`/`cta-1` page.
- **Evidence**: psl-2-2 generator (D1), psl-2-4 evaluator, psl-2-5 generator, the psl-2-3 generator reflection, and this review.
- **Rationale**: four steps rediscovered the gate.

**Recommendation 5** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md` § Step 3b (inbound sweep, items 1 to 4) and `.context/praxis/templates/documentation/deviation.md` § `#### Inbound sweep: notes addressed to this task (always run)`
- **Change**: Two rules.
  - (a) The inbound sweep result is a required line in the documentation-result handoff: the command, the hit count and each disposition. A task overlay may add to Step 3b but never replaces its inbound command.
  - (b) A step that finds an open note addressed to an owner whose `status` is already `passed` must not leave it "as found". It verifies the surface and closes the note `(closed: <own-task-id>, owner passed)` with evidence, or re-addresses it to the next phase review as `[<origin> → <phase>-review]`.
- **Evidence**: `[psl-2-2 → psl-2-3]` and `[psl-2-2 → psl-2-4]` (`session-009.md:70,72`) were never flipped by their addressees. Both overlays said "Flip a note addressed to psl-2-3 / psl-2-4" (`psl-2-3/documentation/prompt.md:16`, `psl-2-4/…:16`), and neither result records an inbound sweep. psl-2-5, psl-2-6 and psl-2-7 then each wrote "left as found", and this review closed both as resolved-in-phase.
- **Rationale**: a note whose owner has passed has no one left to close it. The rule removes that dead end.

**Recommendation 6** (priority: low)
- **Template**: `.context/praxis/templates/documentation/standard.md` § the diagram step (the `/mermaid-diagram update` instruction)
- **Change**: When the Skill tool does not list `mermaid-diagram`, the step reads `.frameworks/praxis/routes/mermaid-diagram/SKILL.md` and applies its front-matter steps by hand. The step also always emits a line-start `COORDINATION-NOTE (open): [<task> → <phase>-review] <diagram> — fence edited, render not run` for every fence it or its generator changed, so the main-thread render has an owner.
- **Evidence**: the psl-2-5 documentation reflection (five diagrams, about 17 tool calls) and the psl-2-6 documentation reflection. Four fence-edited diagrams reached this review un-rendered with no token (L7). Phase 1 review L1 was the same gap.
- **Rationale**: the render then gets an owner in every phase, not only when a reviewer notices.

**Recommendation 7** (priority: low)
- **Template**: the residue groups psl-2-6 counted under `.context/praxis/templates/` and `.frameworks/`, applied by file group as below
- **Change**: Rewrite live instructions and keep dated history:

  | File group | Lines | Recommendation |
  |---|---|---|
  | `templates/evaluator/prompt.md` | :512 (REST snippet), :529, :532, :534 (`_sek_data` discovery commands) | **Rewrite** (L5). Agents execute these. |
  | `templates/generator/general.md` | :261, :266 (`_sek_data` callsite-map rule) | **Rewrite** (L5). It is a live authoring rule. |
  | `templates/generator/provisioning-runbook.md:31`, `templates/evaluator/php-evaluator.md:271` | meta keys in instructions | **Rewrite** (L5) |
  | `templates/evaluator/prompt.md:134,418,460`, `templates/composition-diagram.md` (3), `templates/generator/refactor.md:136`, `templates/generator/product-docs-content.md:74`, `templates/documentation/deviation.md:212` | origin stories and dated references (pds-*, srf-*, sba-*) | **Keep** as dated history. |
  | `.frameworks/praxis/routes/create-next-tasks/SKILL.md:221` | a dated go-live example (`sek_pro_fs` / `sekp_fs`) | **Keep**. The framework is portable, and the example is history. |
  | `templates/evaluator/prompt-markdown-only.md:274` | the pre-brand `wce-config` in the "current project identifiers" list | **Rewrite** to `section-editor-kit|sekeditor-config` if the human agrees to L5. It is outside the `sek` mapping but stale in the same way. |
  | lessons: rule text in `wp-cross-plugin-hook-contract.md` and `index.yaml:177` | live rules | **Rewrite** (L5) |
  | lessons: origin stories (`negative-enqueue-…`, `mirror-canonical-…`, `trace-docs-…`, `prefer-escaping-…`, `sequential-single-file-reshape`, `plugin-main-file-is-not-global-scope`) | dated history | **Keep** |
- **Evidence**: psl-2-6 generator and evaluator counts (20 lines in 10 files). This review's per-line read classifies 9 lines as live instruction and the rest as history.
- **Rationale**: a future evaluator that copies `evaluator/prompt.md:512` would call a route that no longer exists.

**Recommendation 8** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § the browser-testing phase (and `.context/praxis/templates/generator/general.md` § browser verification)
- **Change**: "A plan-required live check whose precondition is absent (an inactive integration plugin such as Yoast, a theme gate) is run by establishing the precondition and restoring it afterwards. If that is impossible, record it as a deviation (`budget_counted: false`, `notes` naming the substitute evidence). It is never silently replaced by static evidence."
- **Evidence**: psl-2-5's plan named "the Yoast bridge reading `window.sekeditorCurrentValues`" as a browser check (`project-plan.md:290`). The generator substituted a static and `typeof` probe because Yoast was inactive (`generator-result-1.md:126`), and the evaluator accepted it. Activating Yoast for this review showed the bridge never registers (O1), a shipped defect the plan's check would have exposed.
- **Rationale**: a substituted live check hides exactly the integration failures it exists to catch.

---

## Phase 2-Specific Analyses

### Appendix A: Prefix rename closure

Domain enumeration for every verdict below:
- **Command:** `node <scratch>/enum.mjs` over `git ls-files` of the monorepo plus `git -C docs-site ls-files` and `git -C marketing-site ls-files`. Each file is binary-skipped (a NUL byte in the first 8 KB) and matched with `[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*` case-insensitively, with no `\b`. An occurrence counts as an old form if it holds a `sek`/`wcp` that does not begin `sekeditor`.
- **Members:** 21,192 files (1,196 binary) and 47,998 occurrences. The domain stratum (`DOMAIN_ROOTS` minus `EXCLUDED_PATHS`) has 1,092 distinct forms and 5,944 old-stem occurrences.
- **Allowlist:** 4,927 old-stem occurrences sit inside an allowlist span (25 of the 27 rules exercised; `google-maps-library-globals` and `text-domains-and-slugs` hold no `sek` stem).
- **Uncovered:** 1,017 occurrences of 172 distinct forms. None contains a spec sweep token or an old slug, route or handle. They are bare brand text (`SEK`, `sek`), CSS/DOM names (`sek-editor`, `sek-starter-*`, `#sek-section-usage-list`), template-scope locals (`$sek`, `$sekData`), design tokens, test harness globals, and checker-test row ids (full list in the scratch `uncovered-domain.txt`; O5).

**(a) The Phase 2 goal, clause by clause.**

| Clause | Verdict | Evidence (command, member count) |
|---|---|---|
| Every PHP and PHP-registered identifier follows D5/D6 across both plugins, sek-core, themes, `starter/`, `demo-content/`, tests, tooling and runbooks | **UNMET (2 identifiers, H1); MET once H1 lands** | Enumeration above: 172 uncovered distinct forms, 0 in scope. Allowlist audit (the per-rule distinct forms in scratch `covered-domain.txt`): 27 rules. Every covered form is in its rule's spec family except `SEK_E2E_FIXTURES_DIR` and `SEK_E2E_Post_Search_Handler`. |
| A fresh sweep returns zero hits outside the committed allowlist | **MET** | `npm run check:prefix` exit 0, 1029 files. Independent spec-token sweep: 0 uncovered (above). Dist and artifact sweeps: `rg -uu -F -f old-literals.txt -g '!*.map'` over `FREE/dist`, `PRO/dist` and `build/section-editor-kit` gives 0 hits each. Positive controls: `sekeditor` 14, 36 and 476 occurrences. The spec-token and slug regex finds only allowlisted DOM/CSS/data-attribute/schema-host forms. |
| Plugin Check with prefixes enforced reports no prefix finding | **MET (under psl-2-7 decision-1)** | Real run: A/A_repo 0 items, K/K_repo 0 prefix items, V/V_repo 1 maker-accepted `InvalidPrefixPassed` artefact (O3). Enforcement re-proven: distinct-stem plants reported in every pass that reaches each file (A/A_repo 2, V/V_repo 3, K/K_repo 1), with V reaching `starter/` and `vendor/section-editor-kit/sek-core`. |
| Docs-site pages are the one stratum left for psl-5-1 | **MET-PROVISIONALLY** | `--include-docs` gives 73 hits in 16 files, all under `docs-site/`. Owner psl-5-1, token `[psl-2-7 → psl-5-1]` (`session-014.md:104`). |

**(b) Spec § Requirements → "Prefix rename".**

| Bullet | Verdict | Evidence |
|---|---|---|
| 1. Every in-scope identifier follows the mapping; the sweep returns zero hits across both plugins, `packages/`, themes, `src/`, `pro/src/`, tests, scripts, readmes **and docs-site** | **Non-docs strata: UNMET until H1 (2 identifiers), then MET. Docs-site clause: MET-PROVISIONALLY** | Non-docs: (a) rows 1-2. Docs-site: 73 hits in 16 files (1149 files scanned), owner psl-5-1. It is not MET on ownership alone: the hits are live. |
| 2. Plugin Check on the `wporg` build reports no prefix finding | **MET-PROVISIONALLY** | There is no `wporg` channel build until psl-3-1. Judged on today's single build `build/section-editor-kit` (412 files, sha256 `33dc886d…`): A/A_repo 0 prefix items. Phase 3 re-judges it on the `wporg` build. |
| 3. Free and Pro move together | **MET** | See the table below. |
| 4. `.pot` files, Composer locks and autoload, and the kit ZIP regenerated, with freshness gates passing | **MET** | `make check-pot` byte-identical for both. Free lock `sek-core`: `SEKEditor\\Core\\`, `../../../../../packages/sek-core`, `symlink: true`, `relative: true`. Both `autoload_psr4.php` files name only `SEKEditor\\…` / `SEKEditorPro\\…` (3 and 2 entries). Artifact `vendor/section-editor-kit/sek-core/src` is a real directory. `composer validate` exits 0 for free and starterkit. Kit ZIP: 167 entries, 131 files extracted, 0 literal old forms, spec tokens only in a `sha512-` integrity hash and DOM class `sek-preview-error`, `sekeditor_text` ×172, `starterkit_classic_*` helpers present, and `git -C marketing-site log` shows `6739371` [psl-2-6]. |

Free and Pro agreement (bullet 3), item by item:

| Item | Evidence |
|---|---|
| Version predicates | 3 (`PRO/section-editor-kit-pro.php:124,164,182`) read `SEKEDITOR_VERSION` (`FREE/section-editor-kit.php:25`) against `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` (`PRO:94`). Pro is active before and after a real request. |
| Extension hook | `do_action('sekeditor/register_extensions')` fires at `FREE:170` (the priority-5 callback). Pro listens at `PRO/includes/Bootstrap.php:46`, attached by the priority-4 closure `PRO:122-129`. |
| Other hook pairs | `sekeditor/editor_extensions`: 2 fires (`MetaBox:78`, `AdminPages:576`) and 1 listener (`Bootstrap:126`). `sekeditor/render_global_section`: fired in `SectionRenderService:665`, sage and starterkit `sek-section.blade.php:15`, and classic `inc/render.php:93`; listener `Bootstrap:148`. `sekeditor/render_mode`: fired at `SectionRenderer:93`; listeners in sage and starterkit `app/filters.php:21`. `sekeditor/theme_directory`: 8 applies; listener in the e2e mu-plugin. `sekeditor/theme_uri`, `sekeditor_text_value` and `sekeditor_docs_url` have 1 or 2 fires each and no internal listener (public extension points). `sekeditorp_fs_loaded`: fired at `PRO:85`, heard by the gitignored dev mu-plugin. The two `sekeditorp_migrations_sweep_*` hooks are Pro-internal. |
| Form actions | 6 `admin_post_sekeditor_*` actions (`FREE:139-144`) match 6 form `action` values (`AdminPages.php:459,990,1193,1205,1292,1353`). |
| Screen hooks | `load-*` hooks use the renamed screen ids (`FREE/DocsHelpTabs.php:58-61`, `PRO/DocsHelpTabs.php:65-73`), and the body classes are confirmed live. |
| REST namespaces | Free `NAMESPACE = 'sekeditor/v1'` (`RestController.php:29`), Pro `'sekeditorp/v1'` (`:46`). The Pro callers in `pro/src` (non-test) all use `sekeditorp/v1`, and the free callers (`clipboardApi.ts`, `yoast/index.ts`, `useRegisteredShortcodes.ts`) use `sekeditor/v1`. No cross caller outside one free docblock (`ConfigLoader.php:138`, a comment D4 permits). Live fetches match. |
| Dequeues | Pro dequeues `sekeditor-editor-script`, `sekeditor-editor-style` and `-style-{n}` (`PRO/AssetLoader.php:46-62`). Live, the free script is absent on the premium editor. |
| Tier A and Mass Migration global | `sekeditorpMassMigration`: written at `PRO/AdminPages.php:871`, read at `MassMigrationPreviewDialog.tsx:147`, `TIER_A_IDENTIFIERS` at `check-package.mjs:156`, and the global is present live. |

**(c) Acceptance criterion 3, Phase 2 share.**

| Part | Verdict | Evidence |
|---|---|---|
| "The rename sweep returns zero hits outside the allowlist" | **Non-docs: MET once H1 lands. Docs-site: MET-PROVISIONALLY (psl-5-1, 73 hits)** | (a) rows 1-2 and (b) bullet 1. |
| "Plugin Check on the `wporg` build reports no prefix finding and no error other than `inlined_react_dom`" | **MET-PROVISIONALLY, judged on today's single build because channel builds arrive in Phase 3 (psl-3-1)** | A/A_repo 0 errors and 0 prefix items. V_repo has 477 errors, all under third-party `vendor/` (opis 242, symfony 219, composer 13, autoload 3) and ungated. K/K_repo's 3 errors are the stub's header and readme (O3). No `inlined_react_dom` item. The planted control was reported. |

**(d) Spec Testing Strategy items for Phase 2.**

| Item | Verdict | Slice handoffs that prove it |
|---|---|---|
| "Pro's Vitest and e2e suites … after each rename slice" | **MET** | Pro Vitest 17/163 and premium Playwright 33 passed after psl-2-2 (session-009), psl-2-3 (session-010), psl-2-4 (session-011), psl-2-5 (session-012) and psl-2-7 (evaluator-result-1 and 2). psl-2-6 changed one e2e comment and prose, and its validations carried no suite. psl-2-7 and this review ran both suites after it, green. |
| Gate: the rename sweep | **MET (non-docs, pending H1)** | psl-2-2 to psl-2-6 per-slice exit 0, psl-2-6 the first whole-domain 0, psl-2-7 and the review exit 0 |
| Gate: Plugin Check | **MET-PROVISIONALLY (single build)** | psl-2-2, 2-3, 2-4 and 2-7 (planted control), and this review (planted control re-run) |
| Gate: `check:docs-links` | **MET** | psl-2-3 (A8 evidence), psl-2-7, this review |
| Gate: `check-pot` | **MET** | psl-2-2 to psl-2-7 each, and this review (byte diff) |
| Gate: the classmap check (`release:free`'s `checkClassmap`) | **MET** | psl-2-2, 2-3, 2-4, 2-5 and 2-7 `release:free` OK, and this review OK (0 `BYPASSED`) |

**Coordination-note register** (`rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`). At the start of this review it held nine distinct open notes in their newest copies (`session-014.md:104-122`), plus two open notes addressed to passed owners (`session-009.md:70,72`).
- **Resolved in phase (a), flipped by this review:**
  - `[psl-2-2 → psl-2-3]` (`session-009.md:70`, MARK_RE): `plugin-check.sh:75` is final, and the smoke passes.
  - `[psl-2-2 → psl-2-4]` (`session-009.md:72`, lock reference): the trigger never fired, because `git log 1c85efb0..HEAD -- packages/sek-core/composer.json FREE/composer.lock` is empty and `composer validate` exits 0.
  - Both are now `(closed: phase-2-review)`, with their bodies verbatim.
- **Route as findings (b), closed by review-fix:**
  - `[psl-2-6 → psl-2-review]` commands.json:173 (`session-014.md:122`) → L2.
  - `[psl-2-6 → psl-2-review]` templates, frameworks and diagrams (`:118`) → L5, L6 and Rec 7.
  - `[psl-2-3, re-carried → psl-2-review]` lessons (`:120`) → L5.
- **Re-carry (c), surfaces owned by not-yet-run phases:**
  - `[psl-1-6 → psl-4-2]` (`:108`) and `[psl-1-6 → psl-4-1]` (`:110`), the Phase 4 export.
  - `[psl-1-review → psl-5-1]` (`:112`), `[psl-2-3 → psl-5-1]` (`:114`), `[psl-2-5 → psl-5-1]` (`:116`) and `[psl-2-7 → psl-5-1]` (`:104`), the Phase 5 docs-site work. psl-2-7's inventory subsumes the psl-2-3 and psl-2-5 page lists, but those notes carry the specific `PAGE_PHP_REPLACEMENT` and REST-form text, so all three stay.
- **Superseded older copies, dispositioned with their newest copy:**
  - session-006:111 and :116;
  - session-007:144, :146 and :148;
  - session-010:117;
  - session-012:128, :130, :132, :134 and :140;
  - session-013:90, :92, :94, :96, :98, :102, :104 and :106.
- **New:** the O1 Yoast note, written by the documentation step unless the human routes the fix into Phase 3.

---

## Recommendation: REQUEST_CHANGES (review-fix: 10 items, ~small-medium: 1 test-fixture rename (2 identifiers, 7 sites) + 2 mapping rows + 1 allowlist rule + 1 reconciliation edit + both Playwright projects; 3 commands.json prose edits; 1 spec.md cell; 2 docblock comments; 9 template/lesson lines; 2 diagram front matters; 1 reconstructed handoff file. The 4 diagram renders are the main thread's.)

The code side of Phase 2 is sound. Every gate is green with counts and bundle hashes equal to the evaluators' records. The rename is complete everywhere except two test-only identifiers. Plugin Check enforcement is re-proven with a working planted control. Free and Pro agree on every renamed name, the browser round trips keep their data on both sites, and both dev databases are clean. A3 and A8 are terminal and supported.

The verdict is REQUEST_CHANGES because the numbered list is not empty. H1 is the one item on the prompt's REQUEST_CHANGES list: an allowlist rule that hides in-scope identifiers. It is small and test-only. M1 is a live hazard for every later DB-touching task, including Phase 3's release work, which reads the same recipe. The Lows are records and wording. None of them is a red gate, a `BYPASSED` line, a disagreement between free and Pro, data loss, or a non-terminal A3/A8.

### Sign-off points for the human-decision gate

- **A3's status.** I agree with `Refined`, with L1's fourth limit added: Plugin Check adopts a repeated 4+ character stem as a valid prefix, so it cannot catch a consistently named residual family. Phase 3 should watch for two things:
  - (a) when psl-3-1 makes `plugin-check.sh` judge the `wporg` build, the V/V_repo `InvalidPrefixPassed` "sekeditor/theme" artefact must stay the only first-party prefix item, and A/A_repo must stay at 0;
  - (b) the planted control in psl-3-1/psl-3-3 must use distinct stems per plant, or V will silently adopt the plant stem.
- **H1: rename or accept.** The default is to rename the two e2e identifiers and narrow the rule. The alternative is to keep them and add "e2e mu-plugin constants and classes" to the spec's Allowlist paragraph as a dated maker decision.
- **Template, framework and lesson residue** (L5, Rec 7):
  - rewrite the 9 live-instruction lines (evaluator `prompt.md`, generator `general.md`, `provisioning-runbook.md`, `php-evaluator.md`, the `wp-cross-plugin-hook-contract` rule text and its index summary);
  - keep every dated origin story, the `.frameworks` go-live example and the lesson origin stories as history;
  - optionally update `prompt-markdown-only.md:274`'s pre-brand `wce-config`.

  Opt out per group if you prefer to keep templates frozen.
- **Pre-brand diagram residue** (five diagrams, 76 lines, L6). My recommendation is to keep them `outdated` for this spec: mark `reconciliation-flow.md` and `recursive-nesting.md` `outdated` now (L6), so all five are flagged consistently. Re-address the rewrite of all five to `sekeditor` names as a post-spec item via psl-6-4 (follow-up.md), because the Phase 4 export publishes them with their `outdated` markers. The alternative is a rewrite now through `/mermaid-diagram update` on the main thread, which adds a render-and-trace task without blocking Phase 3.
- **The Yoast bridge defect (O1).** Pre-existing, not a Phase 2 regression, and it ships in free 1.0.1 unless fixed. Choose one:
  - (a) fold a fix into Phase 3: a small change to the bootstrap in `src/integrations/yoast/index.ts`, registering when `YoastSEO.app` becomes available rather than bailing, plus a Vitest case and a live check with Yoast active. It could be a new psl-3-x task, or part of psl-3-5 before the version bump;
  - (b) defer it to the backlog through the `[psl-2-review → psl-6-4 (follow-up.md)]` note.
- **Readiness for Phase 3.** Nothing in Phase 2 needs a fractional phase 2.5. H1, M1 and L1 to L8 are review-fix sized, and none changes shipped runtime behaviour: H1 touches only the e2e fixture plugin, and L4 only comments. psl-3-1 can depend on this review once the review-fix lands. If you choose O1 (a), it becomes a Phase 3 task, not a phase 2.5.
