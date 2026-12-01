# Task-creation review, round 2 (delta)

Scope: the round-1 fix diff (`scratchpad/round1.diff`) for psl-1-1 to psl-1-6, psl-1-review and `tasks/index.yaml`, checked read-only against the live tree on 2026-11-24. Unchanged prompt text was not re-reviewed. Path legend is the same as round 1: paths are relative to `.context/praxis/specs/public-source-launch/tasks/`, with `gen`/`eval`/`doc`/`tcr`/`man`/`ctx` and `rev/prompt`, `rev/hd`, `rev/fix`. `FREE` and `PRO` are the two plugin directories.

**Bottom line:** 37 of 40 round-1 findings are fixed. Three fixes introduced new problems, all from wording that round 1 itself suggested. One round-1 Low is only partly fixed. The new High findings are wrong facts and each needs only a one-line edit. **Open: H 2, M 0, L 2. Recommendation: REQUEST_CHANGES.**

## Prior-finding verification

| ID | Status | Fix location (current file:line) |
|---|---|---|
| H1 | RESOLVED | 1-4/gen:60, 1-4/eval:26. The sweep checks only tokens psl-1-4 removes, with a Pro-dist control; the strings and comments that stay are named as expected. |
| H2 | RESOLVED | 1-6/gen:63, 1-6/eval:21 and :48, 1-6/doc:21, 1-6/man and tcr. The docs-links sign-off in rev/prompt:115 and rev/hd:49 was replaced rather than reworded (see M7). |
| H3 | RESOLVED | 1-2/eval:27 |
| H4 | RESOLVED | 1-3/gen:31 (wording nit: R2-L1) |
| H5 | RESOLVED | 1-3/gen:107; rev/prompt:71 also notes the `DocsLinks.php` keys |
| H6 | RESOLVED | 1-2/gen:30, :64; 1-2/eval:28; 1-3/gen:78 |
| H7 | RESOLVED | 1-5/gen:61; rev/prompt:45 |
| H8 | REGRESSED | rev/prompt:77. `mermaid-cli` is removed, but the step now relies on "the documentation step's recorded render result", which no step produces → R2-H2(b) |
| H9a | RESOLVED | 1-1/gen:20 |
| H9b | RESOLVED | 1-1/doc:21 |
| H9c | RESOLVED | 1-3/doc:18 |
| H9d | RESOLVED | 1-1/tcr:9; 1-1/ctx:38 (documentation format and test latitude added) |
| H9e | RESOLVED | 1-1/tcr:9; 1-1/man:14 |
| H9f | RESOLVED | 1-1/tcr:13 |
| H9g | RESOLVED | 1-3/gen:71 |
| H9h | RESOLVED | 1-4/doc:17 |
| M1 | RESOLVED | 1-5/gen:61 |
| M2 | RESOLVED | 1-5/gen:52 |
| M3 | RESOLVED | 1-5/gen:71; 1-6/gen:64 |
| M4 | RESOLVED | 1-6/gen:43 |
| M5 | REGRESSED | 1-6/gen:61, 1-6/eval:20, rev/prompt:69. Deleting `docker/premium-site/` is right, but the recorded-scope sentence wrongly says a Phase 4 export will not hold `docs-site/` → R2-H2(a) |
| M6 | RESOLVED | 1-6/gen:5; recorded in 1-6/man:18 (the Round-1 fixes line, not the generator customisation line; acceptable) |
| M7 | REGRESSED | 1-6/gen:77, 1-6/doc:21, rev/prompt:93 and :115, rev/hd:49, 1-6/eval:37. The run was added, but the fallback defers it to "Phase 4's export" and psl-4-2, and no Phase 4 task runs Playwright → R2-H1 |
| M8 | RESOLVED | rev/prompt:72 |
| M9 | RESOLVED | rev/fix:25 |
| M10 | RESOLVED | 1-3/gen:108; 1-3/eval:28 |
| M11 | RESOLVED | 1-1/eval:54 |
| L1 | UNRESOLVED (partial) | Fixed at 1-2/eval:7, :24-28, :45; 1-3/eval:7, :28; 1-5/eval:24, :33-38; 1-5/gen:28 (file paths), :66, :82-83, :88; rev/prompt:69, :71. One command still uses the shorthand: 1-5/gen:28 `rg -n "src/main\.tsx\|src/admin/" PRO tests/e2e` (exit 2). Counted as R2-H2(d) under the false-row rule. |
| L2 | RESOLVED | 1-2/doc:18; 1-6/doc:23 |
| L3 | RESOLVED | index.yaml:94, :145; 1-3/doc:13, 1-3/gen:112; 1-6/doc:13, 1-6/gen:88 |
| L4 | RESOLVED | 1-5/gen:19 |
| L5 | RESOLVED | 1-1/ctx:54 |
| L6 | RESOLVED | 1-6/gen:62; 1-6/eval:20 (nit: R2-L2) |
| L7 | RESOLVED | 1-5/gen:51 |
| L8 | RESOLVED | 1-4/gen:82 |
| L9 | RESOLVED | 1-4/gen:84, 1-5/gen:88 (`rg 'as in psl-1-'` finds no prompt hits) |
| L10 | RESOLVED | 1-6/eval:39 |

## Live-tree fact table (changed hunks)

**75 facts checked: 69 true, 5 false, 1 unverifiable.** "rN" means round-1 row N; that row's check was reused because the fact is identical.

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 1-1 | gen:20 | Trigger and content are gated on `__FEATURE_FIELD_GLOBAL_SECTION__ && !isGlobalSectionEditContext`; `isPremiumActive && globalSectionsEnabled` picks GlobalSectionsTab over GreyedOutTab | rg `ComponentSelectorModal.tsx` (r4 actual) | TRUE (:208, :289, :291-296) |
| 2 | 1-1 | ctx:38 | The deviation format applies; D1 is always present | template `three-outcome-categorisation-context.md` §5 | TRUE (deviations[0], :62-76) |
| 3 | 1-1 | ctx:38 | A new `InsertionPoint.test.tsx` case is written first | `git ls-files src/components/InsertionPoint.test.tsx` | TRUE |
| 4 | 1-1 | ctx:54 | Section-config dirs: `resources/views/blocks/` for sage and starterkit, `blocks/` for starterkit-classic, per `.sek.yml` | cat each theme's `.sek.yml` | TRUE |
| 5 | 1-1 | eval:54 | `git show HEAD:src/components/InsertionPoint.tsx` resolves | file is tracked | TRUE |
| 6 | 1-1 | doc:21 | Both subjects are under 72 characters | node `.length` | TRUE (65, 69) |
| 7 | 1-1 | tcr:9 | The five template sections map to ctx §1-3, with action paths inline in §2, §4 the probes and §5 dual recording | template `## Required Sections` vs ctx `^## ` | TRUE |
| 8 | 1-1 | tcr:9, man:14 | The template's evaluator addition is an outcome-decision phase tied to §5 | template :30 ("architectural-decision-verification phase … per Section 5") | TRUE |
| 9 | 1-1 | tcr:13 | Every token except `browser` is a commands.json validation key | r28, r151 | TRUE |
| 10 | 1-2 | gen:30 | `toHaveLength(5)` at ~:424 and `allowlisted).toHaveLength(5)` at ~:442; `const [first]` at ~:421 | rg `scripts/check-package.test.ts` | TRUE |
| 11 | 1-2 | gen:30 | The test checks `count` and `reason`, builds a synthetic tree and never reads the real plugin | sed :420-437 | TRUE |
| 12 | 1-2 | gen:30 | `release:free` proves the list against real source | r54 | TRUE |
| 13 | 1-2 | gen:64 | After removing two rows, `first` is still a usable entry | allowlist order: MetaBox stays at index 0 | TRUE |
| 14 | 1-2 | eval:7 | rg treats `FREE` as a literal path and exits 2 | probe | TRUE (exit 2) |
| 15 | 1-2 | eval:27 | Expected sweep hits after the task: the `is_plugin_active` line, the `SEK_PRO_PLUGIN_URL` ternary, `tests/bootstrap.php:45`, `ConfigTransformerTest.php:2260` | sweep run today, minus the methods psl-1-2 deletes | TRUE (:576, :607, :45, :2260; docblocks at `AdminPagesTest.php:39`, `:1541` naming deleted methods would rightly be "anything else") |
| 16 | 1-2 | eval:28 | Both length assertions go to 3 | rows 10, 13 | TRUE |
| 17 | 1-2 | doc:18 | Subject is 71 characters | node | TRUE |
| 18 | 1-3 | gen:31 | 19 `getGlobalContentTypeConfig` references; block header ~:716 to ~:1212; global assertion in `test_default_loader_resolves_svg_path_in_every_getter` ~:1302-1317 | `rg -n getGlobalContentTypeConfig FREE/tests` | TRUE (19 in total: 18 in :716-:1212 plus :1317; test at :1302; wording, R2-L1) |
| 19 | 1-3 | gen:31 | `test_get_config_for_post_type_global_does_not_invoke_global_validator` ~:1031 | rg | TRUE (:1031) |
| 20 | 1-3 | gen:71 | `CmsContextValue` never had `featureFlagsUrl` | r69 actual | TRUE |
| 21 | 1-3 | gen:78 | `first` becomes the CSS entry and the `first` tests still make sense | tests :447, :453, :471 are text-based; scanner `check-package.mjs:493-536` is extension-agnostic | TRUE |
| 22 | 1-3 | gen:107 | `DocsLinks.php` has keys `globalSections` and `globalSectionsAuthoring`, read by Pro's `DocsHelpTabs` | rg | TRUE (`DocsLinks.php:45, :72`; `DocsHelpTabs.php:93, :98`) |
| 23 | 1-3 | gen:107 | Other `src` files name global sections today (strings, admin islands) | r74 | TRUE |
| 24 | 1-3 | gen:108 | A plain `rm` leaves a tracked file in the index; `git rm` stages the deletion | git index semantics (`git ls-files` lists index entries) | TRUE |
| 25 | 1-3 | gen:112, doc:13, index:94 | Lesson `data-layer-context-flow` exists | `test -f`; `lessons/index.yaml:36` | TRUE |
| 26 | 1-3 | eval:28 | After the task the free-includes sweep gives exit=1 and the deleted paths are absent | — | UNVERIFIABLE (future state; probe is the eval's own `rg` + `git ls-files` + `test -e`) |
| 27 | 1-3 | doc:18 | Subject is 66 characters | node | TRUE |
| 28 | 1-4 | gen:60, eval:26 | The new pattern hits PRO/dist, and today's free dist only through the wrapper tokens | r88 | TRUE |
| 29 | 1-4 | gen:60, eval:26 | `globalSectionsTabLabel` and the `// GlobalSectionsTab` / `// GlobalSectionField` comments in `src/strings/{editor,fields}.ts` ship in the free dist | rg source and dist | TRUE (`editor.ts:74, :99`, `fields.ts:89`; `main-C0jGlnPK.js:2771, :2792, :7333`) |
| 30 | 1-4 | gen:60 | The free build is unminified | rg `vite.config.ts` | TRUE (:89 `minify: false`) |
| 31 | 1-4 | gen:82 | general.md's self-run exception covers a dev-site-breaking change | `templates/generator/general.md:454` | TRUE |
| 32 | 1-4 | doc:17 | validation-flow has no `global` mention | `rg -c -i global …/validation-flow.md` | TRUE (exit 1) |
| 33 | 1-5 | gen:19 | psl-1-3 edits Pro `AdminPages.php` `$cmsData`, the same file whose manifest keys are repointed | r64, r98 | TRUE |
| 34 | 1-5 | gen:28 | `rg -n "src/main\.tsx\|src/admin/" PRO tests/e2e` finds all manifest-key sites | probe | **FALSE** (actual: exit 2, "PRO: No such file"; only tests/e2e is searched) |
| 35 | 1-5 | gen:28, :66; eval:24, :33-38 | The full Pro and free paths named (manifest, AssetLoaderTest, dist/assets) exist | `test -f` / ls | TRUE |
| 36 | 1-5 | gen:51 | Free's entry imports its stylesheet first (the pattern Pro mirrors) | `rg index.css src/main.tsx` | TRUE (:4, after three imports; close enough) |
| 37 | 1-5 | gen:52 | `vite-plugins/shared-config.ts` is covered by `tsconfig.node.json` and inside `check:free-source`'s scope | tsconfig.node include `vite-plugins/**/*.ts`; project-plan:202 scope | TRUE |
| 38 | 1-5 | gen:61 | 22 field flags today, 21 after | r105 | TRUE |
| 39 | 1-5 | gen:61 | `free.yaml` has `global-sections: false` and the comment `# global-sections:        global-section` | `cat -A build-profiles/free.yaml` | TRUE (:40; :23 with 8 spaces, exact) |
| 40 | 1-5 | gen:61 | The plugin's `config()` throws `unknown group` for an unknown profile key | sed `vite-plugins/feature-flags.ts` | TRUE (:118-124) |
| 41 | 1-5 | gen:71 | Free `main-*.js` carries the `loadingEllipsis` comment naming GlobalSectionsTab | rg | TRUE (`editor.ts:24`; dist :2729) |
| 42 | 1-6 | gen:5 | `playwright-lifecycle.md` covers setup and teardown rollback; `playwright-spec.md` has topology rules | rg headings | TRUE (§2 try/catch + rollback, §4 `finally` teardown; § Cross-Source Schema Parity for Playwright Project Topology :138) |
| 43 | 1-6 | gen:43 | `package-pro.test.ts` asserts every `PRO_SOURCE_STATUS_PATHS` entry exists, including the Pro plugin | sed :33-45 | TRUE |
| 44 | 1-6 | gen:43 | Research §5 lists the Pro script tests as Pro-only | `research/pro-free-source-split.md` | TRUE (:159, :180) |
| 45 | 1-6 | gen:61 | Spec D12 excludes the premium Docker sites | `spec.md:38` | TRUE |
| 46 | 1-6 | gen:61 | The Playwright premium resolver reads `docker/premium-site/` at config load | `site-config.ts:39, :80-100`; `playwright.config.ts:17` | TRUE |
| 47 | 1-6 | gen:61 | `docker/free-site/.env` and `test-results/` are untracked inputs a Phase 4 export lacks | `git check-ignore -v` | TRUE (`.gitignore:27, :35`) |
| 48 | 1-6 | gen:61 | A Phase 4 export will not hold `docs-site/` | spec D12; `.gitignore:55`; `docs-site/.git` | **FALSE** (actual: D12 exports `docs-site/` "as plain directories from their own `git ls-files`"; only docs-site's ignored `.astro/`, `dist/`, `node_modules/` stay out) |
| 49 | 1-6 | gen:62 | The symlinked `node_modules` shares `node_modules/.tmp/*.tsbuildinfo` | `tsconfig.app.json:3`, `tsconfig.node.json:3` | TRUE |
| 50 | 1-6 | gen:62 | `npx tsc -b --force --noEmit` and `npx tsc -b --force && npx vite build` match `type-check` (`tsc -b --noEmit`) and `build` (`tsc -b && vite build`) | `package.json` scripts; `tsc -b --help` lists `--force` | TRUE today (post-psl-1-5 `build` unverifiable: R2-L2) |
| 51 | 1-6 | gen:63 | Pro `includes/` has zero `fieldTypeAnchor` calls; a test pins it; `sources` lists only call-site files | `rg -c` (exit 1); `export-docs-links.test.ts:355`; `.mjs:369-372`; `buildContract` has no content hashes | TRUE |
| 52 | 1-6 | gen:64 | Comments inside live object literals ship in the free dist | rows 29, 41 | TRUE |
| 53 | 1-6 | gen:76 | Spot-check projects pull in their setup projects through `dependencies` | `playwright.config.ts` | TRUE (`['setup-free']`, `['setup-premium']`) |
| 54 | 1-6 | gen:77 | `make down SITE=premium` exists | Makefile :1-9 (`COMPOSE_DIR := docker/$(SITE)-site`) | TRUE (DB is a named volume `mysql_data_premium` and survives `down`) |
| 55 | 1-6 | gen:77 | `make up SITE=premium`, `make isAccessible SITE=premium` | r14 | TRUE |
| 56 | 1-6 | gen:77; doc:21; rev/prompt:115; rev/hd:49 | If deferred, the free-only-stack e2e run is "proven only by Phase 4's export" (owner psl-4-2) | index.yaml psl-4-1..4 `validations`; spec:154; project-plan Phase 4 | **FALSE** (actual: no Phase 4 task runs Playwright. psl-4-2 is `[type-check, lint, test, export-source]`, and its reproducibility gate is clone, `npm ci`, free build and a `dist/` byte-compare) |
| 57 | 1-6 | gen:88, doc:13, index:145 | Lessons `verify-framework-specifics-against-installed-source` and `one-mutant-per-asserted-attribute` exist | `test -f`; index :468, :594 | TRUE |
| 58 | 1-6 | eval:37 | The template has § Post-Run Cleanup Verification | rg | TRUE (:852, "(Three Named Failure Modes)") |
| 59 | 1-6 | eval:37 | That section's content is "no leftover mu-plugin mount, containers healthy" | sed :852-862 | **FALSE** (actual: three checks: `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`; no container-health check, and the theme-diff check is omitted) |
| 60 | 1-6 | eval:39 | The lesson prescribes setup rollback with try/catch and unlink | `lessons/playwright-globalsetup-failure-skips-globalteardown.md:3, :5, :18` | TRUE |
| 61 | 1-6 | doc:21 | psl-4-2 owns the reproducibility gate on the exported tree | index.yaml:440-441 | TRUE (role only; see row 56) |
| 62 | 1-6 | doc:23 | Subject is 61 characters | node | TRUE |
| 63 | rev | prompt:69 | A fresh (monorepo) clone lacks the untracked `.env` files and `docs-site/` | `.gitignore:27, :55`; nested repo | TRUE |
| 64 | rev | prompt:71 | `DocsLinks.php` docs keys are data Pro reads | row 22 | TRUE |
| 65 | rev | prompt:72 | commands.json `classic-theme-testing` describes the `wp_slash(wp_json_encode())` writer and bans `--format=json`; `wp-eval-bootstrap-globals.prefer-eval-file` exists | node dump | TRUE |
| 66 | rev | prompt:77, fix:25 | `phase-review.md` § Running Validation: the classifier denies `mermaid-cli` in dispatched steps | rg | TRUE (:214 heading, :226) |
| 67 | rev | prompt:77 | The documentation step records a render result to rest the parse check on | `templates/documentation/standard.md:273-275`; `.frameworks/praxis/routes/mermaid-diagram/SKILL.md` § update; rg render in psl-1-*/documentation | **FALSE** (actual: Step 4 calls `/mermaid-diagram update`, which validates syntax against reference files and runs no render; no Phase 1 doc prompt asks for a render) |
| 68 | rev | prompt:93 | Testing Strategy line 2 wording | `spec.md:224` | TRUE |
| 69 | index | :94, :145 | Lesson arrays match the doc and generator prompt lists | diff | TRUE |
| 70 | fix probe | R2-H2(d) | `rg -n "src/main\.tsx\|src/admin/" site/web/app/plugins/section-editor-kit-pro tests/e2e` works | probe | TRUE (exit 0; 5 files) |
| 71 | fix probe | R2-H1 | No Phase 4 validation or plan step runs Playwright | index.yaml Phase 4 `validations`; `rg -i 'playwright\|e2e' project-plan.md` (Phase 4 has only README instructions, :451) | TRUE |
| 72 | fix probe | R2-H2(c) | The three check commands are as quoted | evaluator template :856-860 | TRUE |
| 73 | fix probe | R2-H2(b) | `/mermaid-diagram update` step 6 "Validate the updated Mermaid syntax" | SKILL.md § update | TRUE |
| 74 | fix probe | R2-L1 | Comments in the kept tests name the deleted validator or getter | `rg -n 'validateNoGlobalSectionTypes\|global-section validator' ConfigLoaderTest.php` | TRUE (:995-996, :1028, :1036, :1051) |
| 75 | fix probe | R2-L2 | `build` is `tsc -b && vite build` today; `--force` is a build-mode flag | `package.json`; `tsc -b --help` | TRUE |

## New findings

### High

**R2-H1. The fallback for the free-only-stack e2e run defers it to a phase that never runs it (row 56; caused by the M7 fix).** If global setup keys on Pro's presence, 1-6/gen:77 says the run "is proven only by Phase 4's export". 1-6/doc:21 then routes a note to psl-4-2 because "the reproducibility gate runs the exported tree". rev/prompt:115 and rev/hd:49 then ask the human to confirm psl-4-2 as owner. But no Phase 4 task runs Playwright (row 71). The Testing Strategy item ("free's e2e suite on a free-only stack") could therefore be signed off as owned and never run. Appendix A(d) would then pass wrongly.
- **Fix, 1-6/gen:77.** Replace the last sentence with: "If global setup keys on Pro's presence rather than the selected projects (so it still demands the premium site because the Pro plugin is present), record the free-only-stack run as unproven in Phase 1 and say so in `## A1 evidence`. No later task runs it as planned: psl-4-2's reproducibility gate is a clone, `npm ci`, the free build and a `dist/` byte-compare (`validations: [type-check, lint, test, export-source]`), with no Playwright run."
- **Fix, 1-6/doc:21.** "…emit a line-start `COORDINATION-NOTE (open):` addressed to `psl-4-2`, asking its task creation to add a `spot-check-free` Playwright run on a free-only stack (scope its plan does not carry today), and stating what remains unproven."
- **Fix, rev/prompt:115 and rev/hd:49-50.** "confirm psl-4-2 as the owner (its task creation must add the run; the plan has none today), or name another".
- **Fix, 1-6/man and 1-6/tcr.** Mirror the wording. Probe: row 71.

**R2-H2. Four smaller facts are false (rows 34, 48, 59, 67).** Each is High only under the false-row rule, and each fix is a one-line edit.
- **(a) 1-6/gen:61, row 48 (caused by the M5 fix).** Replace the parenthetical with: "Record that the copy still holds inputs a Phase 4 export will not: the gitignored `docker/free-site/.env` and `test-results/`, and `docs-site/`'s ignored build output (`.astro/`, `dist/`). The export carries `docs-site/`'s tracked files (spec D12); a fresh monorepo clone has no `docs-site/` at all. This proof is narrower than a fresh clone." rev/prompt:69 is accurate as written. Probes: rows 47, 63.
- **(b) rev/prompt:77, row 67 (caused by the H8 fix).** "For each diagram a task edited, rest the parse check on the documentation step's recorded `/mermaid-diagram update` result (`documentation/standard.md` Step 4: it validates syntax against the reference files and records no render exit) and your own read of the fence diff (`git diff <phase-range> -- <diagram>`). Where neither exists, record an L-finding whose Fix line leaves the render to the main thread. Do not run `mermaid-cli` here…" Probe: row 73.
- **(c) 1-6/eval:37, row 59.** "Run the template's post-run cleanup verification after each dispatch (`evaluator/prompt.md` § Post-Run Cleanup Verification: all three checks, `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/` and `ls site/web/app/mu-plugins/`)." Probe: row 72.
- **(d) 1-5/gen:28, row 34 (the L1 residue).** "Find all with `rg -n "src/main\.tsx|src/admin/" site/web/app/plugins/section-editor-kit-pro tests/e2e`." Probe: row 70.

### Medium

None.

### Low

**R2-L1. psl-1-3's test-move wording is ambiguous, and the tests that stay will carry stale comments (rows 18, 74).**
- **1-3/gen:31.** "(19 `rg` hits at authoring: 18 from the block header at `:716` to `:1212`, plus the global assertion at `:1317` inside `test_default_loader_resolves_svg_path_in_every_getter` (`:1302`), of which you move only that assertion)". As written, "19 … plus" can be read as 20.
- **Add.** "The two tests that stay (`:998`, `:1031`) have comments naming the deleted `validateNoGlobalSectionTypes`/`getGlobalContentTypeConfig()` (`:995-996`, `:1028`, `:1036`, `:1051`). Reword them (lesson `refactors-replace`)." psl-1-3's own sweep covers only `includes/`, so nothing else catches these.

**R2-L2. psl-1-6's forced scratch forms are tied to today's `build` script (rows 50, 75).** psl-1-5 may change `package.json`.
- **1-6/gen:62.** "…run the type-check as `npx tsc -b --force --noEmit`, and the build as the current `build` script with `--force` added to its `tsc -b` (today `npx tsc -b --force && npx vite build`; re-read `package.json` after psl-1-5)."
- **Optional.** Make the real-tree re-run `npx tsc -b --force --noEmit`, so it does not rest on build info the scratch run wrote.

### Observations (no action)

- Three of the four REGRESSED items (M5, M7, H8) come from round 1's own suggested wording, which the fixer applied faithfully. The fourth, M7's psl-4-2 rationale, was added by the fixer on top of round 1's "proven only by Phase 4" text.
- psl-1-review/doc:33 (unchanged) still asks the documentation step to "check it still parses". The same classifier concern may apply there; it is outside this delta.
- In psl-1-2, the `AdminPagesTest.php` docblocks at :39 and :1541 name the methods psl-1-2 deletes. The evaluator's "anything else is a finding" rule will correctly flag them if they are left.
- All commit subjects in changed hunks are 61-71 characters.
- Every lesson id added to `tasks/index.yaml` has a detail file and an index entry.

## Overall assessment

- **Round-1 items:** 36 RESOLVED; 3 REGRESSED (H8, M5, M7), each tracked by an R2 item; 1 UNRESOLVED (L1, partial), tracked as R2-H2(d).
- **Open (not double-counted):** **H 2** (R2-H1; R2-H2 with sub-items a-d), **M 0**, **L 2** (R2-L1, R2-L2).
- **Recommendation: REQUEST_CHANGES.** Two High items are open. Each is a one-line edit with a probed fix. Apply them, and the Lows, before dispatching psl-1-5, psl-1-6 and psl-1-review; nothing blocks psl-1-1 to psl-1-4.
