# Task-creation review, round 2 (delta): Phase 5

Reviewer: create-next-tasks phase review agent, round 2 (delta), read-only, 2026-12-01. Working directory: `/data/projects/wp-component-editor/`. S = `.context/praxis/specs/public-source-launch`. Inputs: round 1's report (`$S/tasks/psl-5-1/handoffs/task-creation-review-1.md`), the round-2 diff (`scratchpad/r2-diff.txt`, cited below as `diff:<line>`), and `git diff -- $S/tasks/index.yaml`.

**Disclosure.** I wrote no file. Every probe script ran inline (`node --input-type=module -e …`, `printf … | rg`) or as an in-memory simulation. `gh` is not installed, so I used anonymous `curl` GETs. This document contains no literal secret or address shape: every shape is named, or written in split form.

---

## A. Round-1 findings

All 26 round-1 findings are RESOLVED. None is UNRESOLVED or REGRESSED.

Two RESOLVED findings leave residual Lows, raised below as new findings:
- H2 leaves R2-L1 and R2-L2.
- M4 leaves R2-L6.

| Id | Status | Where the fix is (r2-diff.txt lines) |
|---|---|---|
| H1 | RESOLVED | psl-5-1 gen read list `diff:105`; step 4 item 3 rewritten with both consumers, `<Premium />`, the authoring page and the `#global-section` re-check `diff:124-129`; eval "No orphan consumer" `diff:57`; manifest `diff:13` |
| H2 | RESOLVED (residual R2-L1, R2-L2) | gen step 7 (exit 2 expected; in-process stratum script) `diff:143-149`; Gate 3 `diff:157`; header `prefix_after_gate`/`prefix_after_inprocess` `diff:176-179`; eval Phase 1 #3 and header `diff:49`, `diff:75-76`; doc stratum-note close `diff:35`; psl-5-2 gate 3 as the first full-gate run `diff:308`; manifest `diff:16` |
| H3 | RESOLVED | gen Gate 4 now names the `--include-docs` fixture case `diff:158` |
| H4 | RESOLVED | eval facet (a): the `-e` regex, a `^\+` filter, the `_generated` exclusion and the row-coverage cross-check `diff:66` |
| H5 | RESOLVED | psl-5-2 gen read list names the test, `pluginAnchors` and the literal convention `diff:275`; guard bullet `diff:299`; plugin-repo mutant `diff:301`; eval guard check and mutant `diff:241`, `diff:247`; manifest `diff:204` |
| H6 | RESOLVED | psl-5-2 gen `curl` of raw v5 `action.yml` `diff:289`, eval `diff:238`; psl-5-3 maker Actions-tab read `diff:509`, header `diff:561`, verifier `diff:436`, `diff:462`; psl-5-review `diff:637`, `diff:648`, `diff:667`, `diff:676`, manifest `diff:608` |
| H7 | RESOLVED | runbook menu and derivation `diff:519`, `diff:524`; header `decision: <deviated\|blocked\|abort>` plus `maker_reply` `diff:531-532`; index.yaml comment and decisions `diff:361-375`; verifier Phase 1 `diff:429`; doc precondition `diff:391`; manifest `diff:334` |
| H8 | RESOLVED | verifier names `isZipFresh` and moves the freshness proof to the live sha and `KIT_ZIP_OUT_DIR` `diff:455` |
| M1 | RESOLVED | gen per-identifier facet (a) `diff:114`; eval `diff:66`; review `diff:643` |
| M2 | RESOLVED | gen names the rename-pass departure and replaces the pin `diff:87`; manifest `diff:12` |
| M3 | RESOLVED | psl-5-2 literal URL in tests `diff:298`; mutants on the component and the constant `diff:301`, `diff:247`; eval `diff:241` |
| M4 | RESOLVED (residual R2-L6) | psl-5-1 step 5 uses `public/_redirects`, not Astro `redirects` `diff:135`, Boundaries `diff:166`, Gate 6 `diff:161`; psl-5-2 append and host-rule order `diff:275`, `diff:284`, `diff:300`, `diff:314`; eval allows psl-5-1's slug lines `diff:237` |
| M5 | RESOLVED | runbook preflight `diff:481`; Block A `diff:490`; B `diff:495`; C `diff:504`; header lines `diff:538-582`; verifier `diff:433`, `diff:446` |
| M6 | RESOLVED | psl-5-3 doc step map `diff:386`; Step 4 `diff:409`; 3b `diff:413`; 5 and 6 `diff:417-418` |
| M7 | RESOLVED | psl-5-1 `docs_head_before` `diff:176`, `diff:38`; psl-5-2 `diff:267`, `diff:322-323`, `diff:225`; verifier `--no-merges` over `<origin_main_before>` `diff:446`; review `diff:643`, `diff:647`, `diff:653` |
| L1 | RESOLVED | `diff:96` |
| L2 | RESOLVED | `diff:258`, `diff:198` |
| L3 | RESOLVED | moot: `curl` replaces `gh api` `diff:289` |
| L4 | RESOLVED | preview read and platform-host read as check files `diff:501`, `diff:507` |
| L5 | RESOLVED | six planted lines, `prints 6` `diff:598`; verifier six `diff:467-470` (probed, §B row 41) |
| L6 | RESOLVED | placeholders restored in the chapter fence `diff:400` |
| L7 | RESOLVED | `tasks_with_deviations` recomputed `diff:409` |
| L8 | RESOLVED | `<Premium />` and the description `diff:125` |
| L9 | RESOLVED | owner named: psl-5-1 doc `diff:30`; review-fix `diff:626`; review App. A(e) `diff:662`; review doc fallback to psl-final `diff:616` |
| L10 | RESOLVED | `diff:300` |
| L11 | RESOLVED | "at least once" `diff:188`; title A-D2 in `tasks/index.yaml` and `psl-5-3/index.yaml:2` `diff:351` |

---

## B. Live-tree fact check of the changed hunks

**Count: 60 facts: 54 TRUE, 4 FALSE, 2 UNVERIFIABLE.** Each FALSE row maps to a new finding in §D.

### psl-5-1

| # | Task | File:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | psl-5-1 | gen step 7.2 (`diff:147`) | `REPO_ROOT`, `loadContract`, `listDomainFiles`, `isBinaryFile` and `findLineHits` are exports of `scripts/check-prefix-sweep.mjs` | `rg -n '^export' scripts/check-prefix-sweep.mjs` | TRUE (:98, :281, :374, :344, :324) |
| 2 | psl-5-1 | gen step 7.2 | `loadContract()` returns `{rows, rules}`; `listDomainFiles` entries carry `abs` and `display`; `findLineHits(line, rows, rules)` | read :281-284, :382, :390, :324 | TRUE |
| 3 | psl-5-1 | gen step 7.2 | docs entries have `display` starting `docs-site/` | read :390 (`` `${DOCS_SITE_DIR}/${f}` ``) | TRUE |
| 4 | psl-5-1 | gen step 7.2; eval #3 | The described in-process script reproduces the gate today | inline `node --input-type=module -e` (`loadContract` + `listDomainFiles(REPO_ROOT,{includeDocs:true})`, filtered to `docs-site/` and `existsSync`, `isBinaryFile` skip, `findLineHits` per line) | TRUE (`docs hits 73 files 16`) |
| 5 | psl-5-1 | gen 7.1, eval #3 (`diff:146`, `diff:49`) | Before the commit the gate exits 2 with one `cannot read <display>: …` line | read `runCheck` :426 and :450, `main` :473-484; simulated an exit-2 run with `npm run check:prefix -- --bogus` | TRUE as to exit 2 and a single error line (on stderr). The exact line is `[check-prefix] could not run: cannot read docs-site/…: ENOENT …`, preceded by npm's two `>` header lines (see R2-L2) |
| 6 | psl-5-1 | gen 7.1 | The live exit 2 after the unstaged deletion | the checker's own fixture `scripts/check-prefix-sweep.test.ts:477` (`cannot read src/gone.ts`); `git ls-files` reads the index | UNVERIFIABLE live (it needs the deletion, which is a state change). Mechanism TRUE |
| 7 | psl-5-1 | gen header `prefix_before` | Today `FAILED: 73 hits in 16 files`, exit 1; no flag: `clean: 0 hits` | `npm run check:prefix -- --include-docs`; `npm run check:prefix` | TRUE (exit 1, 1160 scanned / 64 binary; clean, 1040 / 31) |
| 8 | psl-5-1 | `tasks/index.yaml` validations | The `check-prefix` token passes before the commit | `.context/praxis/config/commands.json:38` = `npm run check:prefix --` (no `--include-docs`) | TRUE (exit 0 today; the token does not read docs-site, so H2 does not break orchestrator validation) |
| 9 | psl-5-1 | gen Gate 2 | `check:docs-links` is not broken by the unstaged deletion | `scripts/export-docs-links.mjs:348` | TRUE (`readdirSync`, not `git ls-files`) |
| 10 | psl-5-1 | eval #3 (`diff:49`) | Positive control `findLineHits('<?php echo sek_render_sections(); ?>', rows, rules)` returns ≥1 hit | inline node | TRUE (1 hit, row `fn-sek-render-sections`) |
| 11 | psl-5-1 | eval facet (a) (`diff:66`) | The new regex matches `_sekeditor_data`, `sekeditor()`, `SEKEditorPro\UsageIndexer`, `sekeditorp/v1/usage/rebuild`, `sekeditor_render_sections`, `SEKEDITOR_VERSION` and `starterkit_classic_image_url` | `printf` samples (with a `-` line as a negative) piped into the prompt's `rg '^\+' \| rg -o -e … -e … -e … -e … \| sort -u` | TRUE (all 7 printed; the `-` line was excluded; exit 0) |
| 12 | psl-5-1 | eval facet (a) | Every mapping row hit today has a new form the regex extracts (coverage cross-check is feasible) | inline node: distinct row ids in the docs stratum | TRUE (15 rows: `fn-sek-render-sections`, `table-sek-section-usage`, `ns-sekpro`, `rest-sek-v1-usage`, `meta-sek-data`, `fn-sek-text`, `theme-sek-image`, `rest-sek-v1-render-content`, `hook-sek-render-mode`, `fn-sek`, `hook-sek-text-value`, `theme-sek-image-url`, `var-sek-starter-sections`, `var-sek-out`, `rest-sek-v1-migrations`; each new form matches an alternative) |
| 13 | psl-5-1 | eval facet (a) | `git -C docs-site diff -U0 -- . ':!src/lib/field-reference/_generated'` is valid pathspec syntax | ran it (empty tree diff); `git -C docs-site ls-files -- . ':!src/lib/field-reference/_generated' \| rg -c _generated` | TRUE (exit 0; no `_generated` path listed, against 43 without the exclusion) |
| 14 | psl-5-1 | gen read list, step 4 (`diff:105`, `diff:125`) | `DOCS/src/components/Premium.astro` exists; `config-editor.mdx` imports it and uses `<Premium />` | `ls`; `rg -n Premium config-editor.mdx` | TRUE (:6 `import Premium from '../../../components/Premium.astro'`; :114, :116, :119, :139). Same depth as `reference/`, so the import path carries over |
| 15 | psl-5-1 | step 4 (`diff:125`) | The catalogue description reads "The generated catalogue of every field type and its valid config options." | `rg -n '^description'` | TRUE (:3) |
| 16 | psl-5-1 | step 4 (`diff:126`) | The authoring page imports the fragment and renders it under `## The \`global-section\` field type`; the paragraph after states the common base, "nothing more", no `options` object | `sed -n 1,12p`, `sed -n 70,90p` | TRUE (:8, :77; :79-83. The fragment itself reads `_No configuration options._`) |
| 17 | psl-5-1 | step 4; eval Phase 2 (`diff:126`, `diff:57`) | `rg -n '#global-section' docs-site/src` is empty | ran it | TRUE (exit 1). The plugin's `fieldTypeAnchor` is only called with `map` (free `DocsHelpTabs.php:82`, `Settings.php:112`) |
| 18 | psl-5-1 | step 4 (`diff:124`) | Exactly two pages import the fragment | `rg -n 'global-section\.mdx\|GlobalSectionOptions' docs-site/src` | TRUE (4 lines, 2 files; `generate.test.ts` keys fragments by type, so it is not matched) |
| 19 | psl-5-1 | step 5 (`diff:135`) | Installed Astro with no adapter emits `<meta http-equiv="refresh">` with no status code (`config.d.ts`) | `jq .version node_modules/astro/package.json`; `rg` `dist/types/public/config.d.ts` | TRUE (7.3.2; :270) |
| 20 | psl-5-1 | step 5 | `/<old>/ /<new>/ 301` in `public/_redirects` is read by Netlify | `netlify.toml` publish; docs.netlify.com redirects overview (GET 200) | TRUE (both sites `publish = "dist"`; Astro copies `public/`) |
| 21 | psl-5-1 | step 5 | A changed slug's 301 works live | none possible | UNVERIFIABLE (future; carried by psl-5-review's slug bullet, first hop 301 and final 200) |
| 22 | psl-5-1 | gen facet (a) (`diff:114`) | `global-sections.mdx` says "its values live in that page's `_sek_data`"; row `meta-sek-data` → `_sekeditor_data`; Pro reads it | `rg -n` page, `mapping.yaml`, Pro includes | TRUE (:10; `mapping.yaml:589-591`; `Bootstrap.php:75-76`, `SectionDescent.php:37`) |
| 23 | psl-5-1 | gen facet (a) | Pro registers sub-routes under `/usage/` and `/migrations/`, with no bare `/usage` | `rg -n register_rest_route PRO/includes` | TRUE (`/usage/rebuild` :220, `/usage/sections-ranked` :258, …; `/migrations/preview\|apply\|apply-all` :387/:433/:548; no bare `/usage`) |
| 24 | psl-5-1 | gen (`diff:96`) | psl-3-3 has a `## For psl-5-1` section in `generator-result-1.md` | `rg -n '^## For psl-5-1'` | TRUE (:260) |
| 25 | psl-5-1 | gen header; review (`diff:176`, `diff:643`) | docs-site `HEAD` is `4854cb1` before psl-5-1 | `git -C docs-site rev-parse --short HEAD` | TRUE |
| 26 | psl-5-1 | Gate 4 (`diff:158`) | `check-prefix-sweep.test.ts` covers `--include-docs` | `rg -n 'include-docs\|includeDocs'` | TRUE (:279, :307, :400, :480) |
| 27 | psl-5-1 | doc (`diff:30`); review-fix (`diff:626`) | The spec bullet reads "Whether any docs-site page slug changes with the rename and so needs a redirect" | `rg -n` spec.md | TRUE (:75) |

### psl-5-2

| # | Task | File:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 28 | psl-5-2 | gen read list (`diff:275`); eval (`diff:241`); gen step 4 (`diff:299`) | The test is named "points every plugin download link at the GitHub release asset" | `rg -n "it\(" marketing-site/src/lib/__checks__/built-output.test.ts` | FALSE (actual: `points every plugin download link at the GitHub release asset, and drops none`, :204; the prompts quote a prefix) → R2-L3 |
| 29 | psl-5-2 | gen read list (`diff:275`) | The describe block is "product state in the built pages" | same | FALSE (actual: `product state in the built pages (PLUGIN_SOURCE github, PRO_AVAILABLE false)`, :167) → R2-L3 |
| 30 | psl-5-2 | gen read list | The `pluginAnchors` filter is `/github\.com\|wordpress\.org\|wordpress-org\|section-editor-kit\|freemium/i` | `sed -n 160,215p` | TRUE (:180) |
| 31 | psl-5-2 | gen read list | The expected URL is a literal on purpose (comment) | same | TRUE (:164-166) |
| 32 | psl-5-2 | gen step 4 | `pluginAnchors` has one user, so an exact exclusion touches only that test | `rg -n pluginAnchors` | TRUE (:177 definition, :211 only use) |
| 33 | psl-5-2 | gen step 3, eval (`diff:289`, `diff:238`) | Both raw v5 `action.yml` URLs answer 200 and expose `runs.using` | `curl -sS -w '%{http_code}'` each, `rg 'using:\|node-version-file:'` | TRUE (200/200; checkout `using: node24` :116; setup-node `using: 'node24'` :43, `node-version-file:` :10) |
| 34 | psl-5-2 | gen step 3 | The workflow's only `with:` input is `node-version-file` | `rg -n 'uses:\|with:\|node-version'` workflow | TRUE (:34-35) |
| 35 | psl-5-2 | gen step 2 (`diff:284`) | "Netlify applies the first matching rule" | no repo research states it (`rg` over `.context/praxis/research` finds `_redirects` only in two go-live files, neither about order); docs.netlify.com GET | TRUE (the live docs: "The redirects engine will process the first matching rule it finds, reading from top to bottom") |
| 36 | psl-5-2 | gen read list | Neither repo had a `_redirects` at task creation | `ls <site>/public/_redirects` | TRUE (both absent) |
| 37 | psl-5-2 | gen (`diff:289`), manifest | `gh` is not installed | `which gh` | TRUE |
| 38 | psl-5-2 | gen preflight (`diff:267`) | `mkt_head_before` / `docs_head_before` today | `rev-parse --short HEAD` | TRUE (6739371 / 4854cb1) |
| 39 | psl-5-2 | gen intro (`diff:258`) | Mode-B rules (e) and (h) exist | `rg -n` general.md | TRUE (:141, :144) |
| 40 | psl-5-2 | gen step 3 (`diff:289`) | `$tmp` is a defined scratch dir in this prompt | `rg -n 'mktemp\|\$tmp' psl-5-2/generator/prompt.md` | FALSE (only use at :43; no `mktemp -d` line in the generator, unlike its evaluator :7 and psl-5-1's generator :34) → R2-L4 |

### psl-5-3

| # | Task | File:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 41 | psl-5-3 | runbook record sweep (`diff:598`); verifier Phase 4 (`diff:467`) | The six-line planted control gives 6 hits under the six patterns | `printf` the six lines exactly as written, piped to `rg -c -e … ×6`; then each pattern alone | TRUE (6; each pattern hits exactly 1 line) |
| 42 | psl-5-3 | all prompts | The prompts do not self-match the sweep patterns | the six-pattern `rg -n` over every file in the four task folders, excluding `task-creation-review-*` | TRUE (exit 1) |
| 43 | psl-5-3 | doc "No exposure" (unchanged, expects `exit=1` over `tasks/psl-5-3/handoffs/`); review "Nothing private" over every Phase 5 task folder | The task handoff folders are clean at dispatch | the six-pattern `rg -c` over the four `handoffs/` dirs | FALSE (actual: `task-creation-review-1.md:308`, copied into all four folders, matches two of the six shapes) → R2-M1 |
| 44 | psl-5-3 | verifier Phase 1 (`diff:433`, `diff:436`, `diff:429`) | Every Phase 1 field exists verbatim in the header list | `rg -n '^(decision\|maker_reply\|…\|mkt_[a-z0-9_]+\|docs_[a-z0-9_]+\|…):' runbook/prompt.md` | TRUE (`maker_reply` :94; per prefix `origin_main_before`, `block_a_head`, `block_a_status_match`, `b2_exit`, `b3_exit`, `b5_exit`, `block_c_exit`, `block_c_planned_deploys` :100-117/:127-144; `mkt_purge_workflow_last_run` :123; `chapter_departures` :153) |
| 45 | psl-5-3 | verifier (`diff:455`) | `isZipFresh` exists and guards regeneration | `rg -n isZipFresh marketing-site/scripts/build-kit-zip.mjs` | TRUE (:210, :358) |
| 46 | psl-5-3 | doc (`diff:386`) | deviation.md steps are 3, 3a, 3b, 4, 5, 6 | `rg -n '^#+ ' deviation.md` | TRUE (:119, :144, :191, :302, :391, :415) |
| 47 | psl-5-3 | doc (`diff:386`) | deviation.md points chapter corrections to standard.md Step 3f | read :29 | TRUE |
| 48 | psl-5-3 | doc (`diff:409`) | deviation.md Step 4 has a recompute command for `tasks_with_deviations` | read :369 | TRUE |
| 49 | psl-5-3 | runbook §5/§6, index, verifier, doc (H7 chain) | Any `D{n}` makes the decision `deviated`; `maker_reply` follows `decision` | `runbook-result.md:12`; the five files | TRUE. The runbook (:93-94, `diff:524`), `index.yaml` (`done` "Not expected", `deviated` = finished with the variants), the verifier (`deviated` required, `done` is a finding), the doc precondition (`deviated` (or `done`)), the manifest and `task-creation-result.md:31` all agree. The generic four-decision line `runbook:22` and the routing line `:163` restate rule (i) and do not conflict |
| 50 | psl-5-3 | runbook preflight (`diff:481`) | `origin/main` is `72f3a68` (marketing) and `43713f1` (docs) | `rev-parse --short origin/main` | TRUE |
| 51 | psl-5-3 | verifier (`diff:462`); review (`diff:637`) | Both site repos are private; the anonymous API answers 404 | `curl api.github.com/repos/worldofth/sek-{marketing,docs}-site`; `operations/README.md:29-30` | TRUE (404/404; "(private)") |
| 52 | psl-5-3 | verifier (`diff:446`) | Non-merge commits to publish carry noreply author and committer | `git log --no-merges --format='%ae%n%ce' origin/main..main \| rg -vc …` per site (domain only) | TRUE (nothing printed for either) |
| 53 | psl-5-3 | runbook Block D (`diff:507`) | `<site>-D-platform-host.sh` follows the fence naming | `rg -n '<site>-<block>-<step>.sh' runbook/prompt.md` | TRUE (:18) |
| 54 | psl-5-3 | verifier (`diff:462`) | `git -C marketing-site show origin/main:.github/workflows/purge-form-submissions.yml` resolves | ran it | TRUE (:32-33, `@v4` today, as expected before the deploy) |

### psl-5-review

| # | Task | File:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 55 | psl-5-review | doc (`diff:616`) | `psl-final` is a task id (a valid owner for the fallback note) | `rg -n '^  - id: '` tasks/index.yaml | TRUE |
| 56 | psl-5-review | review (`diff:647`) | `git -C docs-site archive <docs_head_before> \| tar -x` works for `4854cb1` | `git -C docs-site archive 4854cb1 \| tar -t \| rg -c '^src/'` | TRUE (162 entries) |
| 57 | psl-5-review | review (`diff:643`) | Reusing psl-5-1's regex without its `_generated` pathspec loses nothing | `rg -c -i 'sekeditor\|sek_'` over both schemas and `_generated/` | TRUE (no prefix names in the schema or fragments, so the exclusion is cosmetic) |
| 58 | psl-5-review | review (`diff:653`) | `--no-merges` over `<origin_main_before>..origin/main` drops the route-1 merge commit; the prefix is checked only on Phase 5's own commits | git semantics; row 52 | TRUE |
| 59 | psl-5-review | review-fix (`diff:626`) vs human-decision routing | The spec edit "applies whatever Decision 1 is, unless the maker opted the finding out" | read `review/human-decision.md` | TRUE (coherent). The Low is a numbered finding, so APPROVE requires its opt-out. On REQUEST_CHANGES or BLOCK review-fix applies it. If review-fix runs under APPROVE only for Decisions 2 and 3, the Low is opted out. The documentation step then emits the `→ psl-final` note. "Whatever Decision 1 is" is redundant, not wrong |
| 60 | psl-5-review | `tasks/index.yaml` | `folder:` paths follow the spec's convention | `rg -n 'folder: tasks/psl-4'` | TRUE (`tasks/psl-4-1a/` form) |

---

## C. Re-probing adopted fix text

| Round-1 fix | Round-1 mark | Round-2 probe or runtime check | Status now |
|---|---|---|---|
| H1 | PROPOSED-PROBED | rows 14-18 re-run | PROBED TRUE |
| H2 | PROPOSED-PROBED | rows 1-5, 10 re-run (73/16; control 1 hit) | PROBED TRUE (line-shape nuance → R2-L2) |
| H3 | PROPOSED-PROBED | row 26 | PROBED TRUE |
| H4 | PROPOSED-PROBED | rows 11-13 with the exact `-e` command and the `^\+` filter | PROBED TRUE |
| H5 (exclusion design) | PROPOSED-UNPROBED | **Probed now, in memory:** inline node walked the 10 built `marketing-site/dist` pages (the existing build), injected a footer `<a href="…section-editor-kit-source">` and applied the test's `pluginAnchors` logic. Original filter fails on 10/10 pages. Whole-`href` equality exclusion fails on 0/10. Plugin-repo mutant (`…/section-editor-kit`) with the exclusion fails on 10/10 | PROBED TRUE |
| H6a | PROPOSED-PROBED | row 33 | PROBED TRUE |
| H6b (maker read) | PROPOSED-UNPROBED | The agent side is re-probed (404, `gh` absent; row 51). The maker side cannot be probed by an agent. The prompts carry it as an explicit runtime step: runbook `diff:509` asks the maker and accepts "none since the deploy"; the verifier and the review are report-only (`diff:436`, `diff:648`); the gate asks again (`diff:676`) | Flagged runtime check (acceptable) |
| H7 | PROPOSED-PROBED | row 49 | PROBED TRUE |
| H8 | PROPOSED-PROBED | row 45 | PROBED TRUE |
| M1 | PROPOSED-PROBED | rows 22-23 | PROBED TRUE |
| M2 | PROPOSED-PROBED | text-only | OK |
| M3 | PROPOSED-PROBED | rows 31-32 | PROBED TRUE |
| M4 (live behaviour) | premise PROBED, live UNPROBED | Premise rows 19-20 (also Netlify first-match, row 35). The live 301 cannot happen before a deploy. psl-5-review carries an explicit runtime check (`diff:647`: any changed route has first hop 301 and final 200 on the live host). The contingency is expected not to fire (routes diff `exit=0` expected) | Flagged runtime check (acceptable); evaluator wording → R2-L6 |
| M5 | PROPOSED-PROBED | row 44, row 50 | PROBED TRUE |
| M6 | PROPOSED-PROBED | rows 46-48 | PROBED TRUE |
| M7 | hashes PROBED; merge committer UNPROBED | `--no-merges` removes the dependency on the merge committer (row 58). Hashes re-probed (rows 25, 38, 50) | PROBED TRUE / not needed |
| L-fixes | mixed | L5 probed (row 41); the rest are text-only | OK |

No unflagged unprobed adoption remains.

**Fix text proposed this round:**

| Finding | Proposed fix | Mark |
|---|---|---|
| R2-M1 | Redact `task-creation-review-1.md:308` in all four copies to split form, e.g. "no plant for the `nf`+`p_` token, the `github`+`_pat_` token or the maker-domain `@tom`+`-hopkins` shape". Then re-run the six-pattern `rg -c` over the four `handoffs/` dirs and expect exit 1 | PROPOSED-PROBED (that exact replacement line piped through the six patterns gives exit 1; the four `:308` lines are the only hits in the four folders, one per file) |
| R2-L1 | psl-5-1 doc "What to record": "the sweep before and after (`FAILED: 73 hits in 16 files`, exit 1, to the gate's exit 2 on the deleted fragment plus the in-process `docs hits 0 files 0`)" | PROPOSED-PROBED (exit-2 shape: row 5) |
| R2-L2 | psl-5-1 gen 7.1 and eval #3: expect `[check-prefix] could not run: cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx: ENOENT…` (on stderr). npm's two `>` header lines and blank lines are expected and are not findings | PROPOSED-PROBED (row 5: the `--bogus` simulation shows npm's header lines plus one `[check-prefix] could not run:` line, exit 2; `runCheck` :426/:450) |
| R2-L3 | Quote the full test name (`…release asset, and drops none`) and describe name (`product state in the built pages (PLUGIN_SOURCE github, PRO_AVAILABLE false)`), or write "the test whose name begins …" | PROPOSED-PROBED (rows 28-29) |
| R2-L4 | Add to psl-5-2 gen: "Write each multi-line check to a scratch dir from `mktemp -d`, path printed once and reused as `$tmp`" | PROPOSED-PROBED (row 40; the same sentence works in psl-5-1 gen :34) |
| R2-L5 | psl-5-2 step 2, Boundaries and manifest: replace "append to it" with "insert the host rule and its comment above psl-5-1's lines" | PROPOSED-PROBED (row 35: first match wins) |
| R2-L6 | psl-5-1 eval Phase 2 Slugs: "a changed route without a `/<old>/ /<new>/ 301` line in `public/_redirects` (`cmp`-equal in `dist/`) is a High finding; an Astro `redirects` entry is not a redirect here" | PROPOSED-PROBED (row 19: `config.d.ts:270`) |

---

## D. New findings (against the changed hunks and round-2 artefacts)

### High

None.

### Medium

**R2-M1. The round-1 review copies trip two of Phase 5's own exposure sweeps.**

Round 2 copied `task-creation-review-1.md` into all four `handoffs/` folders. Its line 308 (finding L5) spells two of the six sweep shapes literally: the GitHub fine-grained-token prefix and the maker-domain shape. Two sweeps read those folders:

- **psl-5-3's documentation "No exposure" sweep.** It runs over `tasks/psl-5-3/handoffs/` and must record `exit=1`. It will get `exit=0` from a planning record.
- **psl-5-review's "Nothing private" sweep.** It runs over "every Phase 5 task folder", hits all four copies, and may raise a false privacy finding. The gate presents such a finding first.

The runbook and verifier sweeps are not affected, because they glob `runbook-result-*` and `verify-result-*`. Without the copies, the baseline over `progress/` and `operations/` is clean (exit 1).

*Fix (probed):* redact line 308 in the four copies to split form (§C), then re-run the six-pattern sweep over the four `handoffs/` dirs and expect exit 1. This round-2 document contains no literal shape.

### Low

- **R2-L1.** psl-5-1 `documentation/prompt.md:12` still records the sweep "to `clean: 0 hits`". H2 makes that state impossible before the commit, so the step may write a false record. The Coordination bullet in the same prompt is correct. *Fix:* §C.
- **R2-L2.** psl-5-1 gen 7.1 and eval #3 call the expected error line "`cannot read …`" and treat "any other line" as a finding. The real output is npm's two `>` header lines plus `[check-prefix] could not run: cannot read …: ENOENT…`. A literal reader may flag npm's header or the prefix. *Fix:* §C.
- **R2-L3.** psl-5-2 quotes the marketing test name and describe name as prefixes (rows 28-29). Both are findable by `rg -F`, but neither is exact. *Fix:* §C.
- **R2-L4.** psl-5-2 gen step 3 writes to `"$tmp/checkout-v5.yml"` but never defines `$tmp`. Shell state does not persist between calls, so a fresh call writes `/checkout-v5.yml`. *Fix:* §C.
- **R2-L5.** psl-5-2 says "append to it" and also "put the host rule first". The evaluator (slug lines "come after the host rule") and the test ("as its first rule line") settle the intent, but the verb contradicts them. *Fix:* §C.
- **R2-L6.** Residual of M4: the psl-5-1 evaluator's Slugs bullet still accepts any "matching redirect". An Astro `redirects` entry (a meta refresh with no status) would pass the evaluator; only psl-5-review's live 301 check would catch it. The contingency is not expected to fire. *Fix:* §C.

### Observations (no action)

- psl-5-1 now closes the stratum note on in-process evidence, with the full gate re-proved by psl-5-2 gate 3, which stops on an `exit=2`. This is the option round 1 offered, and it is coherent.
- Round 1 §5 said `check-prefix` "cannot pass between generation and commit". The orchestrator token is `npm run check:prefix --` with no `--include-docs` (row 8), so it passes. Only the in-prompt `--include-docs` run exits 2, and the prompts now expect that.
- psl-5-2's documentation hands `mkt_head_before` and `docs_head_before` to psl-5-3, but the runbook records its own `<p>_origin_main_before` and never reads them. This is harmless redundancy.

---

## E. Overall

All 26 round-1 findings are resolved. 54 of the 60 changed-hunk facts are TRUE and 2 are UNVERIFIABLE because they need a state change or a deploy. The two unprobed round-1 adoptions are now covered:
- **H5:** probed in memory.
- **H6b and M4's live 301:** explicit runtime checks in the prompts.

One new Medium remains. It is not a prompt defect: the copied round-1 record makes two Phase 5 sweeps fail on a planning artefact. It is a one-line redaction in four files.

**Open counts:**

| Severity | Open | Ids |
|---|---|---|
| High | 0 | |
| Medium | 1 | R2-M1 |
| Low | 6 | R2-L1 to R2-L6 |

**Recommendation: REQUEST_CHANGES**, because one Medium is open under the stop rule. Applying the R2-M1 redaction, plus the six one-line Lows, is expected to reach APPROVE on a round-3 delta check limited to those hunks and a re-run of the sweep.
