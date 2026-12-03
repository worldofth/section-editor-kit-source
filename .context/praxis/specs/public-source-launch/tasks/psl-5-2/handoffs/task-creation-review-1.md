# Task-creation review, round 1: Phase 5 (`public-source-launch`: psl-5-1, psl-5-2, psl-5-3, psl-5-review)

Reviewer: create-next-tasks phase review agent, round 1, run read-only on 2026-12-01. Working directory: `/data/projects/wp-component-editor/`. S = `.context/praxis/specs/public-source-launch`.

**Disclosure.** I wrote one file outside the task. The output of `npm run check:prefix -- --include-docs` went to `/tmp/claude-1000/-data-projects-wp-component-editor/1b92c6df-1047-46c3-856f-b690b91c7b58/scratchpad/prefix.txt`, the session scratchpad, so I could count hits per file. Nothing in the repo or the nested repos was modified. `gh` is not installed here, so I did no `gh api` reads. Anonymous `curl` reads stood in for them.

---

## 1. Live-tree fact table

**Count: 85 facts: 67 TRUE, 10 FALSE, 8 UNVERIFIABLE.** Every FALSE row is a High finding in §11. Rows 52, 74 and 78 share one cause and are grouped as H6.

### psl-5-1

| # | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|
| 1 | gen:36, tci:5, eval header | `check:prefix -- --include-docs` ends `FAILED: 73 hits in 16 files`; per slice psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0 | `npm run check:prefix -- --include-docs` | TRUE (exit 1; `FAILED: 73 hits in 16 files (1160 files scanned, 64 binary skipped)`; slice counts exact) |
| 2 | gen:15 | Five open notes to psl-5-1 at session-033 `:117` to `:121` | `sed -n 110,130p progress/session-033.md` | TRUE |
| 3 | gen:17 | The newest generator results of psl-2-7, psl-3-3 and psl-3-5 record no deviation | `rg -A3 '^#+ Deviations'` on psl-2-7 g-r-2, psl-3-3 g-r-1, psl-3-5 g-r-1 | TRUE ("None." at :93, :266, :126) |
| 4 | gen:17 | psl-3-3's "`For psl-5-1` line" is the download note's origin | `rg 'For psl-5-1' psl-3-3/handoffs` | TRUE (it is a `## For psl-5-1` section at generator-result-1.md:260, not a line; see L1) |
| 5 | gen:17 | psl-3-5 added `## 1.0.1 (current)` to `changelog.mdx` | `rg -n '1\.0\.1 \(current\)'` | TRUE (:14) |
| 6 | gen:17 | The changelog pair is allowlisted by `rename-notice-old-calls`, added at psl-3-review H2 | `rg -A3 'id: rename-notice-old-calls' allowlist.yaml` | TRUE (:149-152) |
| 7 | gen:25 | `function sekeditor()` in the free main file | `rg -n 'function sekeditor\('` | TRUE (:54) |
| 8 | gen:25 | `sekeditor_text` and `sekeditor_render_sections` in `helpers.php` | `rg -n 'function (sekeditor_text\|sekeditor_render_sections)'` | TRUE (:85, :170) |
| 9 | gen:25,45 | `PAGE_PHP_REPLACEMENT` quotes the renamed `$sek_out` | `rg -n PAGE_PHP_REPLACEMENT StarterInstaller.php` | TRUE (:55, holds `$sekeditor_out`) |
| 10 | gen:25,52 | `GitHubUpdater.php` hooks `update_plugins_github.com` and `plugins_api`; any timing comes from a constant | `rg -n 'update_plugins_github\|plugins_api\|_TTL'` | TRUE (:123-124; `SUCCESS_TTL = 43200` :84, `FAILURE_TTL = 3600` :85) |
| 11 | gen:43 | The REST forms `sekeditor/v1/render-content`, `sekeditorp/v1/usage` and `sekeditorp/v1/migrations` are registered | `rg -n register_rest_route\|NAMESPACE` in FREE and PRO `includes/` | TRUE (free RestController :16, :29; Pro :46, `/usage/*` :220-292, `/migrations/*` :387-548; there is no bare `/usage` route) |
| 12 | gen:25,44 | Theme helpers `starterkit_image`, `sage_image`, `starterkit_classic_image` | `rg -n 'function (starterkit_image\|…)'` | TRUE |
| 13 | gen:27, tci:19 | `generate.mjs`: `PREMIUM_ALLOWLIST`, `computeFragments`, `renderFragment`, orphan `rmSync` near :265 | `rg -n` in generate.mjs | TRUE (:47, :221, :185, :258-266) |
| 14 | gen:27 | `check-field-reference.mjs` exists; the committed fragments are fresh | `cd docs-site && node scripts/check-field-reference.mjs` | TRUE (exit 0, "43 fragment(s)") |
| 15 | gen:61, tci:19 | The catalogue imports `GlobalSectionOptions` at :32 and renders it after `<SectionPickerOptions />` | `rg -n` in field-types-catalogue.mdx | TRUE (:32, :139, :141) |
| 16 | gen:28,46, tci:22 | The sidebar label is "The sek_render_sections() template tag" at `astro.config.mjs:86`; there is no `redirects` key | `rg -n 'sek_render_sections\|redirects\|social' astro.config.mjs` | TRUE (only :86) |
| 17 | gen:37 | The docs build rewrites `_generated/*.mdx` | read `field-reference/integration.mjs` | TRUE (`astro:config:setup` calls `writeFragments`) |
| 18 | gen:37 | `git -C docs-site status --porcelain` is empty at baseline | `git -C docs-site status --porcelain` | TRUE (empty today) |
| 19 | gen:56, tci:19 | The schema copies differ only by the `global-section` arm (90 lines) | `diff … \| rg '^[<>]' \| wc -l`; `diff \| rg -v '^<'` | TRUE (90 lines, one hunk `4311,4400d4310`, deletion only) |
| 20 | gen:59 | The generator removes orphaned fragments, so `global-section.mdx` is deleted | read `writeFragments` | TRUE (:258-266) |
| 21 | gen:63 (and tci:19 listing only the catalogue and the test as consumers) | `global-sections-authoring.mdx` is only checked for a fragment import (premise: it has none) | `rg -n 'GlobalSectionOptions\|_generated' …/global-sections-authoring.mdx` | **FALSE** (it imports the fragment at :8 and renders `<GlobalSectionOptions />` at :77) → H1 |
| 22 | gen:62 | The test "marks the premium arm (global-section) with a tier label" exists | `sed -n 193,195p generate.test.ts` | TRUE |
| 23 | gen:62 | The comment says "`global-section` is already an arm in the committed schema" | `sed -n 43,47p generate.mjs` | TRUE |
| 24 | gen:72 | `RECIPE.md` and `manifest.yaml` carry hits (old REST namespace; `_sek_data` in a manifest comment) | sweep output | TRUE (RECIPE :164-166, :178; manifest :551, a `#` comment) |
| 25 | gen:76,82; eval:15 | After the edits, before any commit, `check:prefix -- --include-docs` gives `clean: 0 hits` and exit 0 | read `check-prefix-sweep.mjs` :354-361, :374-391, :418-426, :344 | **FALSE** (the sweep reads `git -C docs-site ls-files`, which still lists the unstaged-deleted `_generated/global-section.mdx`; `isBinaryFile` calls `openSync`, which throws; result `CheckPrefixError cannot read …` and exit 2) → H2 |
| 26 | gen:84 | `check-prefix-sweep.test.ts` allowlist content anchors "include a docs-site changelog line" | `rg -n "example:.*docs-site" allowlist.yaml` | **FALSE** (the only hit is `operations/README.md`; `rename-notice-old-calls` anchors the free `readme.txt`) → H3 |
| 27 | gen:81 | `npm run check:docs-links` exits 0 with "docs-links.json is up to date" | ran it | TRUE (exit 0 today) |
| 28 | gen:52 | A 1.0.0 copy has no updater | spec A7 row (1.0.1 adds `includes/Updater/GitHubUpdater.php`) | TRUE |
| 29 | gen:68 | The route-list diff gives `exit=0` | (needs two builds) | UNVERIFIABLE (future state; probe carried. The `docs-site/dist` from 27 Nov has 35 `index.html`) |
| 30 | gen:112 | `/defining-sections/render-sections-template-tag/` is browsable as written | `curl -w '%{http_code}'` | TRUE (200) |
| 31 | gen:112 | `sekeditor_render_sections` will be on that live page | — | UNVERIFIABLE (future state; served today: `sek_render_sections` ×10) |
| 32 | eval:5 | `docs-site` is in root ESLint `globalIgnores` and Vitest `test.exclude` | `rg -n docs-site eslint.config.js vite.config.ts` | TRUE (:17; :47) |
| 33 | eval:31 | The extraction regex lists "every distinct new name in the diff" | `printf` samples piped into the prompt's `rg -o` | **FALSE** (no match for `_sekeditor_data` (12 hits), `sekeditor()` (4) or `SEKEditorPro\` (1), so 17 of 73 hits go untraced; exit 1 on the samples) → H4 |
| 34 | doc:16 | A3 is terminal (Refined at psl-2-7, limit (4) at psl-2-review) | spec.md:94 | TRUE |
| 35 | doc:20 | Earlier docs-site commits use the noreply author | `git -C docs-site log -3 --format=%ae \| rg -c 'users\.noreply…$'` and `config user.email`, domain only | TRUE (3/3; config 1) |

### psl-5-2

| # | Prompt file:line | Asserted fact | Check | Result |
|---|---|---|---|---|
| 36 | gen:11 | `release-source/README.md` line 3 links both sites | `sed -n 3p`; raw README of the public repo | TRUE (both copies) |
| 37 | gen:15 | The note `[psl-4-4 → psl-5-2]` is at session-033:122 with commit `b0365395…` | sed | TRUE |
| 38 | gen:17 | Unpushed commits: marketing psl-2-6 + gl-review-full; docs psl-3-5 + psl-2-5; status empty | `git -C <site> log --oneline origin/main..main`, `status --porcelain` | TRUE (6739371, 63b529e; 4854cb1, a80ed71; both clean) |
| 39 | gen:21 | `pluginRepoUrl` in `urls.ts`; the Footer bottom row holds Privacy and Terms; `links` is a per-page slot; the header comment says there is no external URL | `rg`/`cat -n` | TRUE (urls.ts:41; Footer :44, :50-53, :36) |
| 40 | gen:21, tci:19 | Ten pages render the Footer | `rg -l 'sections/Footer' marketing-site/src` | TRUE (10 pages + the component) |
| 41 | gen:22 | The docs Footer has the `sek-site-links` nav after `<Default />`; no Starlight `social` key | read Footer.astro, astro.config.mjs | TRUE |
| 42 | gen:23 | Any github.com click fires `outbound_plugin_click` while `PLUGIN_SOURCE` is `github` | `rg -n pluginHost lib/analytics/index.ts` (both sites) | TRUE (:131-133) |
| 43 | gen:23 | The two privacy sentences, quoted | `rg -n -i github privacy.astro` | TRUE (:59, :71) |
| 44 | gen:24 | Neither repo has a `_redirects` file | `ls <site>/public` | TRUE |
| 45 | gen:24, tci:20 | The docs suite asserts `FOOTER_HREFS` with a whole-page `includes` | `sed -n 193,224p` built-output.test.ts | TRUE |
| 46 | gen:25, tci:22 | The workflow is on `@v4`; its only `with:` input is `node-version-file` | `cat -n` workflow | TRUE (:32-35) |
| 47 | gen:35 | `https://github.com/worldofth/section-editor-kit-source` answers 200 (browsable as written) | `curl -w '%{http_code}'` | TRUE (200) |
| 48 | gen:39 | The rule lines are verbatim as `launch.md` Block B gives them | `sed -n 125,158p operations/launch.md` | TRUE (:134) |
| 49 | gen:39 | Astro copies `public/` into `dist/` verbatim | compare `dist/_headers` with `public/_headers` | TRUE (copied, plus the integration-inserted noindex line) |
| 50 | gen:39, tci:21 | Both platform hosts answer 200 today, with noindex | curl | TRUE (200 each; `x-robots-tag: noindex`) |
| 51 | gen:39 | The 301 works on the live hosts | — | UNVERIFIABLE (future state; probe carried to psl-5-3) |
| 52 | gen:43; eval:21 | `gh api 'repos/actions/checkout/contents/action.yml?ref=v5' …` reads the v5 inputs | `which gh` | **FALSE** (`gh not found`; the generator's copy also leaves `?` unquoted, which zsh globs) → H6 |
| 53 | gen:43 | setup-node v5 still accepts `node-version-file` | `curl https://raw.githubusercontent.com/actions/setup-node/v5/action.yml` | TRUE (:10 `node-version-file:`; `using: 'node24'`) |
| 54 | gen:55; eval:16 | `KIT_ZIP_OUT_DIR=<scratch> npm run build:kit` proves freshness by content | read build-kit-zip.mjs :20-27, :97-100 | TRUE |
| 55 | (artefact freshness) | The committed kit ZIP is fresh against its inputs | `git -C marketing-site log -1 -- public/downloads/starterkit-kit.zip` vs `git log -1 -- themes/starterkit themes/starterkit-classic`, `kit/README.md` | TRUE (ZIP 6739371 2026-11-25 14:06 UTC, after themes e77fcb8b 13:57 UTC; README 2026-10-15) |
| 56 | gen:49 | Each built page has one footer region, 404 included | count `<footer` per marketing `dist` page; docs nav on index, 404 and download | TRUE (marketing 10/10 with one each; docs 1 each) |
| 57 | gen:45-51 (extend-only plan) | Adding the footer link only needs new assertions | read marketing built-output.test.ts :176-215 | **FALSE** (`pluginAnchors` keeps every href matching `/github\.com\|…\|section-editor-kit\|…/i` and asserts each equals the release-asset URL, so the new link fails it on every page) → H5 |
| 58 | eval:24 | The listener compares the clicked host with `pluginHost` | read index.ts:133 | TRUE |

### psl-5-3

| # | Prompt file:line | Asserted fact | Check | Result |
|---|---|---|---|---|
| 59 | rb:11, tci:36 | Live ZIP sha256 is `8b930499…`, equal to `origin/main`'s; the committed one is `28fd5c40…` | `curl … \| sha256sum`; `git show origin/main:… \| sha256sum`; `sha256sum` | TRUE |
| 60 | rb:31 | Expected stacked commits; `ls-remote` lists only `main`; the noreply check prints nothing | git reads (domain only) | TRUE (heads 72f3a68 / 43713f1; `%ae` and `%ce` both clean) |
| 61 | rb:34, idx:21 | Last Block H reading 2026-11-20, 373.1 MB / 100GB, 3 / 300 minutes, `human-decision-result-1.md:44` | `rg -n -i 'usage & billing\|build minutes'` | TRUE |
| 62 | rb:35 | `<EXPECT_NOINDEX>` is yes: both custom domains send noindex | `curl -D` | TRUE |
| 63 | rb:36 | Both platform hosts answer 200 before the deploy | curl | TRUE |
| 64 | rb:50, tci:31 | The chapter's step 2 commit would fail with nothing to commit | — | UNVERIFIABLE (state-changing; git semantics only) |
| 65 | rb:54, tci:40 | The Deploy Preview host is not matched by the `_redirects` host rule | — | UNVERIFIABLE (future host behaviour) |
| 66 | rb:61 | The deploy log line `noindex header applied to dist/_headers (SITE_NOINDEX=true)` | `rg -n` integration.mjs | TRUE (:42; the two sites' files are byte-equal) |
| 67 | rb:18 | `build/release-run/psl-5-3/` is gitignored | `git check-ignore -v` | TRUE (`.gitignore:59 /build/`) |
| 68 | rb:86 (also idx decisions, tci:31) | "The decision is derived from the record (rule (i)): the two pre-approved variant `D{n}` lines alone keep it `done`" | `handoff/runbook-result.md:12`; `human-gate-pipeline.yaml:141-147` | **FALSE** (the template says to write `deviated` when the run has any `D{n}`) → H7 |
| 69 | rb:7, ver:11 | `site-deploys.md` has Blocks A to D2 and H; `status: proven`, `unrun_blocks: [G]` | `rg -n '^## \|unrun_blocks'` | TRUE |
| 70 | rb:50 | The chapter's step 2 fence has the guards, `switch -c`, `add`, `commit`, `log -1 --stat` | site-deploys.md:83-93 | TRUE |
| 71 | ver:40 | The `launch.md` precondition fence ends `PRECONDITION: both platform hosts redirect` and passes after the deploy | launch.md:139-158 | UNVERIFIABLE (fence text TRUE; today it would fail on 200s and `@v4`; future state) |
| 72 | ver:46 | "the marketing build regenerates the kit ZIP" | build-kit-zip.mjs :210-217, :358-363 | **FALSE** (it regenerates only when the mtime guard `isZipFresh()` finds the ZIP stale; otherwise it skips) → H8 |
| 73 | ver:50 | HSTS present and no `set-cookie` on both custom domains | `curl -D` | TRUE (today) |
| 74 | ver:52 | `gh run list -R worldofth/sek-marketing-site --workflow …` reads the runs | `which gh`; `curl api.github.com/repos/worldofth/sek-marketing-site` | **FALSE** (`gh` absent; the repo is private, `operations/README.md:29`; the anonymous API returns 404) → H6 |
| 75 | ver:42 | The served markup has the footer regions the verifier extracts | `curl … \| rg` on live docs `/` and marketing `/` | TRUE (`aria-label="Section Editor Kit sites"`; one `<footer`) |
| 76 | doc:21 | The allowlist content anchors in `check-prefix-sweep.test.ts` point into `operations/` | `rg "example: '(docs-site\|operations)"` | TRUE (:116, :124) |
| 77 | ver:48 | The only allowlisted old names on `/changelog/` are the pair | the sweep lists no changelog hit | TRUE |

### psl-5-review

| # | Prompt file:line | Asserted fact | Check | Result |
|---|---|---|---|---|
| 78 | rev:52, :60 | "GitHub: anonymous reads (`gh run list` for the public-run view …)" | as row 74 | **FALSE** (the repo is private and `gh` is absent) → H6 |
| 79 | rev:67, doc:30 | Register at authoring: 5 notes to psl-5-1, 1 to psl-5-2, others to psl-6-4, psl-6-5 and the maker | session-033:110-131 | TRUE |
| 80 | rev:57 | "the pre-phase commit taken from psl-5-1's record" | psl-5-1 generator header list | UNVERIFIABLE (future record; psl-5-1 is never asked to record it) → M7 |
| 81 | rev:64 | Every Phase 5 site commit carries the noreply author **and committer** | — | UNVERIFIABLE (future; a route-1 web merge commit's committer is GitHub's, not `users.noreply`) → M7 |

### Hosts browsable as written

| # | Host | Check | Result |
|---|---|---|---|
| 82 | https://www.sectioneditorkit.com/ (also `/privacy/`) | `curl -sS -o /dev/null -w '%{http_code}'` | TRUE (200, 200) |
| 83 | https://docs.sectioneditorkit.com/ (also `/getting-started/download/`) | same | TRUE (200, 200) |
| 84 | https://sek-marketing-site.netlify.app/ | same | TRUE (200) |
| 85 | https://sek-docs-site.netlify.app/ | same | TRUE (200) |

### Proposed-fix probes (one row per fix, all severities)

| Fix | Status |
|---|---|
| H1: name authoring page :8 and :77 as consumers to remove; no page links `#global-section` | PROPOSED-PROBED TRUE (`rg -n '#global-section' docs-site/src marketing-site/src FREE/includes PRO/includes` prints nothing; the prose after :77 already states "nothing more", no `options` object) |
| H2: before commit, expect exit 2 naming exactly the deleted fragment; prove the stratum with a scratch script over the checker's exports, filtering files by `existsSync` | PROPOSED-PROBED TRUE (a `node --input-type=module` script with `loadContract` + `listDomainFiles({includeDocs:true})` + `findLineHits` gives `docs hits 73 files 16` today, the same as the gate) |
| H3: delete the false parenthetical or replace it with "its `--include-docs` fixture case (:307-313)" | PROPOSED-PROBED TRUE (`rg -n docs-site scripts/check-prefix-sweep.test.ts` → :307-313, :400) |
| H4: replacement regex `(?:\b\|_)sekeditorp?(?:[_/][A-Za-z0-9_/-]+\|\(\))\|\bSEKEDITORP?_[A-Z_]+\|\bSEKEditor(?:Pro)?\\[A-Za-z]+\|\b(?:starterkit_classic\|starterkit\|sage)_image\w*` | PROPOSED-PROBED TRUE (on samples it matches `_sekeditor_data`, `sekeditor()`, `SEKEditorPro\UsageIndexer`, `sekeditorp/v1/usage/rebuild`, `sekeditor_render_sections`, `SEKEDITOR_VERSION`, `starterkit_classic_image_url`) |
| H5: exclude the source URL literal from `pluginAnchors` and add a mutant that sets the footer href to the release repo URL | PROPOSED-UNPROBED (needs the generator's test edit and a scratch mutant run; the filter line `built-output.test.ts:180` is TRUE) |
| H6a: replace `gh api` with `curl -sS -o "$tmp/<a>-v5.yml" https://raw.githubusercontent.com/actions/<checkout\|setup-node>/v5/action.yml` | PROPOSED-PROBED TRUE (both 200; setup-node `node-version-file` at :10) |
| H6b: the maker reads the purge workflow's latest run in the GitHub Actions tab at the runbook step; recorded as header `mkt_purge_workflow_last_run:`; the verifier and the review read the header, report-only | PROPOSED-UNPROBED (needs the maker; probe that agents cannot read it: anonymous API → 404, TRUE) |
| H7: write `decision: deviated` whenever any `D{n}` exists (always, here) with `maker_reply:`; reword the index.yaml decisions and the §5 menu | PROPOSED-PROBED TRUE (runbook-result.md:12, :20 example `decision: deviated`) |
| H8: "regenerates the kit ZIP when its mtime guard finds it stale (build-kit-zip.mjs:358)" | PROPOSED-PROBED TRUE |
| M1: per-identifier facet (a) rule with the `global-sections.mdx:10` `_sekeditor_data` exception named | PROPOSED-PROBED TRUE (mapping `meta-sek-data` → `_sekeditor_data`; free `SectionRenderService.php:111`; Pro reads it, `Bootstrap.php:75-76`) |
| M2: name the rename pass as a departure from the line-edit adaptation in the prompt and the manifest | PROPOSED-PROBED TRUE (product-docs-content.md:18-21 text) |
| M3: keep the source URL as a literal in tests, the suite's convention | PROPOSED-PROBED TRUE (built-output.test.ts:164-166 comment) |
| M4: a changed slug gets a `public/_redirects` line `/<old>/ /<new>/ 301`; psl-5-2 appends to the file instead of creating it | PROPOSED-PROBED TRUE for the premise (Astro 7.3.2 `config.d.ts`: no adapter → `<meta http-equiv="refresh">`, "does not support status codes"); UNPROBED for live behaviour |
| M5: add header lines `<p>_block_a_head`, `<p>_block_a_status_match`, `<p>_b2_exit`, `<p>_b3_exit`, `<p>_b5_exit`, `<p>_block_c_exit`, `<p>_block_c_planned_deploys`, `<p>_origin_main_before`, `maker_reply` | PROPOSED-PROBED TRUE (today's `origin/main` heads are 72f3a68 and 43713f1) |
| M6: cite deviation.md's step numbers (3b, 4, 5, 6) | PROPOSED-PROBED TRUE (`rg -n '^#+ ' documentation/deviation.md`) |
| M7: add `docs_head_before:` to psl-5-1's header (today 4854cb1) and `mkt_head_before` / `docs_head_before` to psl-5-2's; review noreply sweep with `--no-merges`, `[psl-5-<n>]` prefix only for commits Phase 5 tasks wrote | PROPOSED-PROBED TRUE for the hashes; UNPROBED for the merge committer (future) |
| L-fixes | PROPOSED-UNPROBED where they need a run; text-only otherwise |

---

## 2. Requirement coverage

| Source | Requirement | Covered by | Verdict |
|---|---|---|---|
| Plan psl-5-1: page list, trace (facet a), schema refresh, slug proof, docs stratum | all | psl-5-1 steps 1-7 | Covered. H1 and H2 block a clean close |
| Plan psl-5-2: footer links, constants, no header social link, L-1 redirects and actions v5, footer-scoped tests, noreply commits | all | psl-5-2 §1-5, documentation | Covered. H5 and H6 |
| Plan psl-5-3: Blocks A-D, verifier (link 200, 301, ZIP sha, served-text diff, noindex) | all, plus D2 | runbook, verify | Covered (D2 by maker decision). H7 and H8 |
| Spec Sites and launch, bullet 1 ("Docs-site reflects the renamed API; any changed page slug redirects; `check:docs-links` and docs-site's own tests pass") | | psl-5-1 + verifier | Covered. The redirect mechanism is inconsistent, M4 |
| Bullet 2 (both sites link; README links back) | | psl-5-2 §1 (README confirmed, row 36) | Covered |
| Bullet 3 (`*.netlify.app` → custom domains) | | psl-5-2 §2 + psl-5-3 verify Phase 3 | Covered |
| AC3 (zero hits with docs-site) | | psl-5-1 step 7, psl-5-3 verify Phase 2, review | Covered at the deployed commit. Pre-commit it is H2 |
| AC6, Phase 5 clauses (link, redirect) | | psl-5-2, psl-5-3, review App. A(c) | Covered |
| Open question on slugs | | psl-5-1 step 5 and documentation; review App. A(e) | Answered, but no task edits spec.md's What We Don't Know (L9) |
| session-033:117-121 (five notes → psl-5-1) | download page; schema copy; six pages; REST namespace; stratum | psl-5-1 §3, §4, §2, §2/§6, §7; documentation closes per item | Covered. The stratum note's close condition ("the command exits 0") cannot hold before the commit (H2) |
| session-033:122 (→ psl-5-2) | the repo URL | psl-5-2 §1; documentation closes it | Covered |
| Spec Phase 5 row: "The rebuilt kit ZIP committed" | | psl-2-6 commit 6739371, deployed by psl-5-3 | Covered |
| Plan gotcha: prove kit freshness by forced regeneration | | psl-5-2 Gate 1, evaluator Phase 1 #4, review | Covered. The psl-5-3 verifier's sentence misstates the guard (H8) |

## 3. Template catalogue usage

- **psl-5-1 generator (M2).** It cites `product-docs-content.md` § Line-edit adaptation, then keeps Disciplines 3 and 4, which that adaptation drops (:21). The adaptation's truthfulness pin, "never a documented fact, path, count, or identifier" (:20), forbids the task's own deliverable, which changes identifiers. The template asks that a departure from the adaptation be named in the manifest (:18). The manifest calls the line-edit adaptation "named" but does not state the departure. The adaptation itself is reasoned, not copied.
- **psl-5-2.** It uses `general.md` § Mode-B sub-profile correctly. It cites rebuild rules (a), (b) and (d), but also applies (e) (a real `node_modules` copy for scratch builds) and (h) (region scope with one mutant per attribute) without citing them (L2).
- **psl-5-3.** Rule (i) by reference; the evaluator's Live served-bytes and Live link table sections exist (prompt.md:200, :214). The documentation step is always switched to deviation.md here, but its step numbers are standard.md's (M6).
- **psl-5-review.** A spine-preserving overlay with the same structure as psl-4-review. The human-decision and review-fix files adapt their templates sensibly.
- **Shell-hazards line.** It is on line 3 of every dispatched prompt (16 of 16). `human-decision.md` is main-thread and matches psl-4-review in leaving it out.

## 4. Evaluator adaptation quality

- **psl-5-1.** The Isolated Sub-Package profile has its exclusion precondition (row 32 TRUE), the browser phase is stripped, and the Docs Truthfulness Audit and mutants are well matched. The independent name table regex is blind to three of the mapped forms (H4). Phase 1 #3 expects exit 0 before the commit (H2).
- **psl-5-2.** Both sites are covered, the browser phase is stripped, and kit ZIP freshness is proved by content. The action.yml read uses `gh` (H6). It never checks that the existing marketing plugin-link test still guards downloads once the exclusion is added (H5 adds this).
- **psl-5-3 verify.** Mechanical phases are stripped except `check-prefix`, which is correct for rule (i). Its served-bytes, link and noindex checks fit. `gh run list` is impossible (H6). The ZIP-regeneration premise is wrong (H8). Phase 2's noreply range relies on an unpinned "old origin/main" (M5).

## 5. Validations correctness

All tokens exist in `config/commands.json`: `docs-type-check`, `docs-test`, `docs-build`, `docs-check-field-reference`, `check-docs-links`, `check-prefix`, `marketing-type-check`, `marketing-test`, `marketing-build`. No `*-lint` token is invented.

- psl-5-1's widening with `docs-check-field-reference` is right.
- psl-5-2 and psl-5-3 add `check-prefix` per Phase 3 Rec 4, which is right.
- `check-prefix` for psl-5-1 cannot pass between generation and commit, by construction (H2).

## 6. Lesson alignment

| Task | Lesson | Applied in prompts | Note |
|---|---|---|---|
| psl-5-1 | trace-docs-claims-per-execution-path | Facets (a) and (d): step 2, step 3, evaluator Phase 3 | The facet (a) per-page phrasing is wrong for free-owned names on Pro pages (M1) |
| psl-5-1 | nested-repo-extraction-inheritance-breaks | Explicit paths; root-suite coupling (`check:docs-links`) | The same nested-repo index is what makes H2 happen (the sweep reads docs-site's own index) |
| psl-5-1 | detector-must-not-contain-its-own-token | Em-dash check by codepoint; tokens built from parts | OK |
| psl-5-2 | verify-framework-specifics-against-installed-source | Starlight already-emitted facet; action inputs | Inputs come through `gh`, which is absent (H6). Raw action.yml is the published source |
| psl-5-2 | one-mutant-per-asserted-attribute | Five mutants plus the evaluator's own | Importing the constant can make the href mutant invisible (M3) |
| psl-5-2 | nested-repo-extraction-inheritance-breaks | Explicit paths | OK |
| psl-5-3 | live-checks-read-served-bytes | Verifier Phase 3; 301 left as future | OK |
| psl-5-3 | deployed-html-is-the-hosts-rewrite | Quote-tolerant footer extraction | OK |
| psl-5-3 | maker-run-fences-keep-their-guards | Fence files and the one-line run; variant keeps the guards | OK. The inline Block D curl is not a fence file (L4) |
| psl-5-3 | runbook-corrections-follow-the-record | Edit boundary from the record; validation facet | OK |

## 7. psl-5-review structural integrity

The spine is deferred to `phase-review.md` and named verbatim (`## Section 1: Code Findings` …), along with the pre-spine headers, the sub-headers of Sections 2 and 3, and `### Observations (no action)`. Phase-specific items sit in one `## Phase 5-Specific Analyses` appendix (A, B) after Section 3 and before the Recommendation. The focus areas are folded into findings, not a flat list. This matches psl-4-review. Two inaccuracies, the `gh` premise (H6) and the commit-authorship scope (M7), are content issues, not structural ones.

## 8. Context sufficiency

Three gaps make generator or evaluator failure likely:

- The authoring-page consumer (H1).
- The pre-commit sweep exit 2 (H2).
- The marketing plugin-link test conflict (H5).

Otherwise the runtime-read lists are complete and accurate (rows 7-24, 36-50 TRUE).

## 9. Predecessor alignment

The cited records exist and say what the prompts claim: psl-2-7 generator-result-2, psl-3-3 and psl-3-5 generator-result-1 ("None."), psl-4-4 verify-result-1:117 and execute-result-1:258 (`For psl-5-2`), and the psl-2-7 documentation tokens.

- psl-3-3 carries a `## For psl-5-1` section, not a line (L1).
- The hand-over chain matches: the psl-5-1 and psl-5-2 documentation `## For psl-5-3` sections against the psl-5-3 preconditions (rb:30) and the verifier's read list (ver:11).
- The pre-phase commit psl-5-review needs is never recorded (M7).

## 10. Rule (i) conformance (psl-5-3)

- **Decisions.** The map is present. The derivation contradicts the template (H7).
- **Field names.** Every verifier Phase 1 field exists verbatim in the runbook header list: `decision`, `routing`, `preconditions`, `usage_rule`, `production_deploys_this_task`, and the `mkt_`/`docs_` forms of `expect_noindex`, `block_a_exit`, `branch`, `branch_commits`, `pull_request`, `deploy_preview_url`, `preview_content`, `block_c_commits`, `block_d_route`, `production_deploy`, `deploy_log_noindex_line`, `live_check_exit`, `d2_exit` and `d2_after`. Matched.
- **Verifier output.** Two lines, with a bare `next_step:`. OK.
- **Maker-run fences.** Written as files under a gitignored directory. OK (L4).
- **Chapter paths.** Repo-root paths in all three prompts. OK.
- **Unread Record items.** These Record items have no header line: Block A "head commit" and "whether the status listings matched", Block C "planned number of production deploys", the per-block Pass exits the template requires, and `maker_reply` (M5).
- **Documentation edit boundary.** Taken from the record. OK.
- **Usage cadence.** No `usage_before` or `usage_after` is asked for. OK.

## 11. Findings

### High

**H1. psl-5-1 misses the second fragment consumer.** `docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx:8` imports `_generated/global-section.mdx` and `:77` renders `<GlobalSectionOptions />`. gen:63 only says "Check that it does not import a generated fragment". tci:19, the manifest and the evaluator expectations name the catalogue and the test as the only consumers. gen:61 also points the catalogue entry at that page "for its options", which the page took from the same fragment.

*Fix:* rewrite step 4 item 3: "`global-sections-authoring.mdx` imports the fragment at :8 and renders it at :77 under `## The \`global-section\` field type`. Remove both. The paragraph after it already states the field's config (common base only, no `options` object), so no replacement table is needed. No page links `#global-section`." Point the catalogue entry at that page "for the field type" rather than "for its options". Update tci:19 and the manifest's customisation line.

**H2. psl-5-1's closing sweep exits 2 before the commit.** `check-prefix-sweep.mjs` lists docs-site files with `git ls-files` (:354-361, :390). The generator deletes `_generated/global-section.mdx` but may not stage the deletion. `isBinaryFile` (:344) then throws on the missing file, which becomes `CheckPrefixError` (:426) and exit 2. This breaks step 7, Gate 3, evaluator Phase 1 #3 and header `check_prefix_docs`. It also breaks documentation's close condition for the stratum note ("the command exits 0").

*Fix:* in gen step 7 and Gate 3, and evaluator Phase 1 #3, state that before the commit the gate exits 2 with exactly one line, `cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx…`. Prove the stratum clean with a scratch `node --input-type=module` script that imports `loadContract`, `listDomainFiles({includeDocs:true})` and `findLineHits`, keeps only `docs-site/` files that pass `existsSync`, and expects 0 hits (probed: it reproduces 73/16 today). Run `npm run check:prefix` without the flag and expect exit 0. The full gate's exit 0 is re-proved after the commit by psl-5-2 Gate 3 and the psl-5-3 verifier. Let psl-5-1's documentation close the stratum note on that evidence, naming the post-commit re-run, or re-address the close to psl-5-2.

**H3. False parenthetical in psl-5-1 Gate 4.** gen:84 says the `check-prefix-sweep.test.ts` allowlist anchors "include a docs-site changelog line". No allowlist anchor is in docs-site.

*Fix:* drop the parenthetical, or cite the test's `--include-docs` fixture case at :307-313.

**H4. The psl-5-1 evaluator's independent name table is blind to 17 of 73 hits.** The regex at eval:31 cannot match `_sekeditor_data` (12 hits: `\b` fails after `_`), `sekeditor()` (4) or `SEKEditorPro\` (1). So `names_traced` can read complete while those names are never traced.

*Fix:* use the probed regex from §1. Also cross-check that the distinct-name count equals the count of distinct mapping rows in `prefix-before`.

**H5. psl-5-2's new footer link breaks an existing marketing test.** `marketing-site/src/lib/__checks__/built-output.test.ts:176-215`, "points every plugin download link at the GitHub release asset", keeps every href matching `/github\.com|…|section-editor-kit|…/i` and requires each to equal the release-asset URL. The new link to the source repo fails it on all 10 pages. The prompt does not mention the test, so a generator under a red gate may weaken the download guard.

*Fix:* name the test. Exclude exactly the source-repo literal from `pluginAnchors` and keep the regex otherwise. Add a mutant that sets the footer href to `https://github.com/worldofth/section-editor-kit`; the plugin-link test must trip. Have the evaluator check the exclusion is exact. The docs suite has no equivalent test (probed).

**H6. `gh` is not installed, and `worldofth/sek-marketing-site` is private.** This affects psl-5-2 gen:43 (where `?` is also unquoted, which zsh globs), psl-5-2 eval:21, psl-5-3 ver:52, and psl-5-review rev:52 and :60 (the "anonymous reads … public-run view" premise). The anonymous API answers 404.

*Fix:*
- For the action.yml reads, use `curl -sS -o … https://raw.githubusercontent.com/actions/{checkout,setup-node}/v5/action.yml` (probed 200).
- For the workflow runs: the runbook asks the maker, after Block D for marketing, to read the purge workflow's latest run in the Actions tab and records `mkt_purge_workflow_last_run: <date, conclusion, action versions | none yet>`. The verifier and the review read that header, report-only. Or the read moves to the psl-5-review human-decision gate.
- Strike the "anonymous reads" sentence in the review prompt.

**H7. psl-5-3's decision rule contradicts rule (i) and `runbook-result.md`.** rb:86 says the two pre-approved variant `D{n}` lines alone "keep it `done`", and attributes that to rule (i). `runbook-result.md:12` says to write `deviated` when the run has any `D{n}`. The same claim is in the rb:81 menu, the index.yaml `done` description and tci:31. The header list also omits the required `maker_reply:` line after `decision:`.

*Fix:* every completed run is `deviated` (the variants are `D{n}`), with `maker_reply:`. Reword the decision menu and the index.yaml descriptions: `deviated` = finished with the two pre-approved variants and any other `D{n}`. In the verifier, check that `decision: deviated` carries exactly the two variant `D{n}` plus any others. The documentation step already switches to deviation.md.

**H8. psl-5-3 verifier premise on the kit ZIP is wrong.** ver:46 says "the marketing build regenerates the kit ZIP". `build-kit-zip.mjs` regenerates only when `isZipFresh()` finds the ZIP older than its inputs (:210-217, :358-363). A clean status after the build is therefore not freshness evidence.

*Fix:* "the marketing build regenerates the kit ZIP only when its mtime guard finds it stale; freshness is proven by the live sha equal to the committed file and by psl-5-2's `KIT_ZIP_OUT_DIR` proof".

### Medium

**M1. psl-5-1 facet (a) is phrased per page, not per identifier.** gen:43 says Pro pages "take Pro's names". `core-concepts/global-sections.mdx:10` names `_sek_data`, which is free's post meta: the mapping gives `_sekeditor_data`, written by free and read by Pro (`Bootstrap.php:75-76`). Following the rule literally yields a non-existent `_sekeditorp_data`.

*Fix:* each hit takes its mapping row's name, traced to the plugin that defines it. A Pro page may name a free-owned name when the sentence says free owns it; name this hit. Keep eval:31's "Pro page naming a free route" rule for routes only.

**M2. The line-edit adaptation is misapplied without naming the departure (§3).** *Fix:* in gen:5 and the manifest, write "a rename-pass departure from the line-edit adaptation". Keep Disciplines 3 (per-path and step-and-actor clauses), 4 and 5. Replace the adaptation's pin with "every changed identifier, quoted line and behaviour sentence equals executing source".

**M3. psl-5-2 step 4 says "Import the URL from the config constant, not a second literal".** The marketing suite's convention (`built-output.test.ts:164-166`) is a literal "on purpose", because importing makes the test mirror the code. A mutant made on the constant would then pass unseen.

*Fix:* write the expected source URL as a literal in both tests. Make the href mutant on the component's `href` and also on the constant.

**M4. The contingent slug redirect is inconsistent across tasks.** psl-5-1 gen:68 prescribes Astro `redirects`. Installed Astro 7.3.2 with no adapter emits a meta refresh with no status code, while psl-5-review rev:59 requires a live first hop of 301. psl-5-2 also creates `public/_redirects` "(new)", and its evaluator requires "No other rule line".

*Fix:* a changed slug gets a `/<old>/ /<new>/ 301` line in `docs-site/public/_redirects`, created by psl-5-1. psl-5-2 then appends its host rule, and its evaluator allows psl-5-1's slug lines.

**M5. The psl-5-3 runbook header is missing Record items and per-block exits.** Missing: Block A head commit and status-listing match; the exits of Block B steps 2, 3 and 5 and of Block C; Block C's planned deploys; and each repo's `origin/main` before the deploy, which verifier Phase 2 needs for the noreply range (today 72f3a68 and 43713f1).

*Fix:* add the header lines listed in §1, and use `<p>_origin_main_before` in ver:34.

**M6. psl-5-3 documentation cites standard.md step numbers while always running deviation.md.** It cites "Step 3d", "Diagrams (Step 4)" and "Commit message (Step 5)". In deviation.md, coordination notes are Step 3b, Step 4 records deviations, Step 5 is diagrams and Step 6 is the commit.

*Fix:* cite deviation.md's numbers, or name the sections instead.

**M7. psl-5-review commit-audit scope.** rev:64 requires every Phase 5 site commit to carry the noreply author **and committer** and a `[psl-5-<n>]` prefix. The deployed range includes psl-2-5, psl-2-6, psl-3-5 and gl-review-full commits, and a route-1 web merge commit whose committer is GitHub's. rev:57's "pre-phase commit taken from psl-5-1's record" is not recorded anywhere.

*Fix:* use `--no-merges`, and check the prefix only for commits Phase 5 tasks wrote. Add `docs_head_before:` to psl-5-1's generator header (today 4854cb1) and `mkt_head_before`/`docs_head_before` to psl-5-2's.

### Low

- **L1.** gen:17 says psl-3-3's "`For psl-5-1` line"; it is a `## For psl-5-1` section (generator-result-1.md:260).
- **L2.** psl-5-2 gen:5 should cite rebuild rules (e) and (h) as well as (a), (b) and (d).
- **L3.** psl-5-2 gen:43's unquoted `?` is moot once H6 is fixed.
- **L4.** In rb:61 the platform-host `curl … -D "$tmp/h"` runs inline with `$tmp` undefined. Write it as a read-only check file under the fence directory, like the preview check.
- **L5.** rb:140's record-sweep control plants 3 of the 6 patterns (no plant for the `nf`+`p_` token, the `github`+`_pat_` token or the maker-domain `@tom`+`-hopkins` shape). Plant one per pattern, as the verifier does. *(Redacted to split form at round 2, finding R2-M1, so this record does not trip Phase 5's own exposure sweeps.)*
- **L6.** psl-5-3 doc:19: put the placeholders `<SITE>` and `<BRANCH>` back into the variant fence copied from the record before adding it to the chapter.
- **L7.** psl-5-3 doc:27 says "add psl-5-3 to `tasks_with_deviations`". standard.md Step 3b item 4 says to recompute the list from the entries.
- **L8.** The catalogue's premium-badge convention: the page has no sibling badge. The site's convention is `<Premium />` (`components/Premium.astro`; config-editor.mdx:139, pro.mdx:94). Name it. The page description "The generated catalogue of every field type" becomes partly untrue; adjust it.
- **L9.** Neither psl-5-1's nor psl-5-review's documentation step edits spec.md's open question. Name an owner (review-fix inline, or closure).
- **L10.** psl-5-2 gen:50 says "`dist/_headers` is unchanged in content by this task", which is ambiguous. Say "the existing `dist/_headers` assertions stay as they are".
- **L11.** gen:112 asks for the needle "confirmed present once"; it should say "at least once", which is what Block D's `rg -qF` checks. Also, `tasks/index.yaml`'s psl-5-3 title still says "Blocks A-D", though D2 is included.

## 12. Overall assessment

The phase is well grounded: 67 of 85 live facts are TRUE, and the hand-over chain, rule (i) field names, the review spine and the lesson mapping are sound. Three defects would make execution fail or iterate:

- **psl-5-1:** an unlisted consumer of the deleted fragment (H1), and a closing gate that cannot pass before the commit (H2).
- **psl-5-2:** an existing marketing test the new link breaks (H5).
- **psl-5-2, psl-5-3 and psl-5-review:** a tool and repo-visibility premise (`gh` absent, a private repo) that no agent step can meet (H6).

The other Highs are false premises with one-line fixes (H3, H8), an evaluator blind spot (H4) and a template contradiction (H7).

**Open counts: High 8, Medium 7, Low 11.** Recommend a revision round before dispatch.
