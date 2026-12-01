export_exit: 0
export_files: 18357
export_tree: 136f916e28ada5973d8f34759fa2f2e91a6ef68e910f71a1cb23cecd799786f2
export_included: 18356
export_excluded: 3091
export_unclassified: 0
export_derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE (README.md not written: release-source/README.md untracked, the one expected warning)
dangling: targets 37; refs 1749
second_run_identical: yes
tests: 3546 passed / 3546 total (export-source.test.ts 88/88, check-prefix-sweep.test.ts 62/62)
check_prefix: 0; [check-prefix] clean: 0 hits (1034 files scanned, 31 binary skipped)
new_files_sweep: scripts/export-source.mjs: 0 hits, scripts/export-source.test.ts: 0 hits, scripts/export-source.manifest.yaml: 0 hits, release-source/README.md: 0 hits
free_only_clone: overlaid paths 6 (5 modified tracked + README.md); npm ci exit 1 (FAILED: ERESOLVE peer conflict, pre-existing at HEAD, see Blocker); diagnostic `npm ci --legacy-peer-deps` exit 0; check:prefix exit 0 with skip line `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations`; test exit 0, 134 files, 3353 passed + 2 skipped (3355); !! lines 0 (before npm ci; after it only `!! node_modules/`)
tracked_ignored: monorepo 1 (site/web/app/themes/.gitkeep, excluded by rule tracked-but-ignored); docs-site 0; marketing-site 0

# psl-4-1 generator result (iteration 1)

## Blocker: decision needed (Step 5.7 `npm ci`)

`npm ci` fails in the free-only clone, and it fails the same way on the monorepo's own HEAD `package.json` and `package-lock.json` (scratch dir, `git show HEAD:…`, `npm ci --ignore-scripts --dry-run`, exit 1). npm 11.6.0 / node 24.9.0 reports `ERESOLVE could not resolve`: `@wordpress/e2e-test-utils-playwright@1.45.0` (devDependency since e2e-1-1, 2026-05-07) has peer `@types/node@^20.17.10`, and the root declares `@types/node@^24.10.1` (since phase-1-1). So no clean clone of the monorepo or of the export can run `npm ci` today; the monorepo's `node_modules` predates the check or was installed with `--legacy-peer-deps`. `npm ci --legacy-peer-deps` exits 0 (both in scratch and in the clone).

Per lesson `out-of-scope-validation`, the `npm ci` step of the free-only clone check is FAILED, not passed with a caveat. The fix is outside this task's boundaries (it changes `package.json` beyond the one script, `package-lock.json`, or adds a tracked `.npmrc`), and `package-lock.json` is a free build input for psl-4-2's reproducibility gate. Options for the maker:

1. A tracked root `.npmrc` with `legacy-peer-deps=true` (no lockfile change; changes `npm install` behaviour for everyone).
2. An `overrides` entry pinning the plugin's `@types/node` peer to the root's (regenerates `package-lock.json`).
3. Upgrade `@wordpress/e2e-test-utils-playwright` (latest 3.3.0 has peer `@types/node: >=20`; a major-version jump for the e2e helpers and a lockfile change).
4. Keep the lockfile and have psl-4-2's gate and psl-4-3's README pass `--legacy-peer-deps` explicitly.

Everything else in Step 5.7 ran on top of the diagnostic `--legacy-peer-deps` install, labelled as such below, so the decision has full evidence. This also blocks psl-4-2's reproducibility gate (clone, `npm ci`, build) and psl-4-3's clean-clone instructions until decided.

## What was implemented

- **Manifest** `scripts/export-source.manifest.yaml`: 35 rules (each `include` or `exclude`, one reason each, `except` carve-outs), `nested_repos`, six transforms, `privacy` and `reproducibility` data for psl-4-2. Paths and key names only.
- **Script** `scripts/export-source.mjs`: classify every tracked path of the monorepo and both nested repos (fail closed before any write), stage the include set from each repository's index into `mkdtemp` under `os.tmpdir()` (one `git checkout-index -z --stdin` per repo), re-verify every staged file against its index blob id and executable bit, apply the derived-file transforms from index bytes, write the dangling-link report to `build/export-source/dangling-links.txt`, print greppable totals, delete the stage unless `--keep-stage`.
- **Tests** `scripts/export-source.test.ts`: 88 cases, scratch git repos only; the real tree is only read (the real-manifest probes and the real `completed.yaml` read).
- **Free-only tolerance** in `scripts/check-prefix-sweep.mjs` and its test, the moved `sekattr` anchor in `scripts/prefix-rename/allowlist.yaml`.
- **Wiring**: `package.json` `export:source`; `commands.json` `validation["export-source"]`, `notes["export-source"]`, and prose in `notes["check-prefix"]` and `notes["free-only-checkout"]`; `release-source/README.md` placeholder.

## Files changed

- `/data/projects/wp-component-editor/scripts/export-source.manifest.yaml` (new): the export manifest.
- `/data/projects/wp-component-editor/scripts/export-source.mjs` (new): the export script.
- `/data/projects/wp-component-editor/scripts/export-source.test.ts` (new): its tests.
- `/data/projects/wp-component-editor/release-source/README.md` (new): placeholder heading and one line.
- `/data/projects/wp-component-editor/package.json`: one script, `"export:source": "node scripts/export-source.mjs"`.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `validation["export-source"]` = `npm run export:source -- --dry-run`; `notes["export-source"]` (new); one inserted passage in each of `notes["check-prefix"]` and `notes["free-only-checkout"]`. Edited by a JSON parse and `JSON.stringify(doc, null, 2) + '\n'`, which round-trips the original byte for byte (checked before editing: identical); `jq . … > /dev/null` exit 0; `git diff --stat` 6 insertions, 4 deletions.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs`: `FREE_ONLY_OPTIONAL_ROOTS`, `PRO_PLUGIN_MAIN`, the free-only skip in `listDomainFiles` (new `onSkip` option), the skip line in `runCheck`, header paragraph.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.test.ts`: `makeTree` plants the Pro main file by default (monorepo shape) and takes `freeOnly`; five free-only cases, one non-optional-root case; the anchor test's free-only skip with one logged line; a no-anchor-in-root-README case.
- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml`: `sekattr` example moved to `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php :: <section class="section_cta1"{!! $sekAttr !!}>`; header note on the free-only anchor skip.
- Generated, gitignored (`!! build/`): `/data/projects/wp-component-editor/build/export-source/dangling-links.txt`.

## The manifest's rules

| id | class | reason (short) | matches |
|---|---|---|---|
| root-config | include | root build/test/lint config (15 exact paths) | 15 |
| monorepo-readme | exclude | names operations/ and private remotes; README.md derived from release-source | 1 |
| free-source-trees | include | build-profiles, cli, packages, playground, public, release-mirror, skill-analysis, src, vite-plugins, .vscode, wporg-assets | 432 |
| pro-source | exclude | `pro/` (D12) | 48 |
| operations | exclude | `operations/` (D12) | 9 |
| site | include | Bedrock, free plugin, three themes (except Pro plugin, themes/.gitkeep) | 367 |
| pro-plugin | exclude | the Pro plugin (D12) | 51 |
| tracked-but-ignored | exclude | `site/web/app/themes/.gitkeep`, ignored by the shipped `site/.gitignore` | 1 |
| docker-free | include | free Docker site and README | 9 |
| docker-premium | exclude | `docker/premium-site/`, `docker/pro-sandbox/` (D12; closes the first clause of the psl-1-6 note) | 10 |
| scripts | include | free tooling incl. prefix-rename/, check-free-source.mjs, if-pro.mjs | 66 |
| pro-scripts | exclude | the six Pro-only scripts | 6 |
| export-tooling | exclude | export script, test, manifest, `release-source/` (P5) | 0 now (untracked), 4 once committed |
| tests | include | free e2e, shared, mu-plugin, free fixtures, parity cases | 43 |
| pro-tests | exclude | `tests/e2e/premium/`, setup-premium, the six kitchen-sink-premium / mass-migration-test fixtures, `post-types/global.yaml` | 18 |
| plans | include | planning notes | 10 |
| jobs-plans | exclude | `plans/jobs/` | 7 |
| claude | include | `.claude/` except the jobs skill | 17 |
| jobs-skill | exclude | `.claude/skills/jobs/` | 1 |
| frameworks | include | `.frameworks/` except jobs | 563 |
| jobs-framework | exclude | `.frameworks/jobs/` | 94 |
| context-frameworks | include | `.context/brand/`, `frontend/`, `marketing/` | 577 |
| context-discovery | include | `.context/discovery/` except two files | 144 |
| discovery-personal | exclude | `dharma-v1.md`, `syntheses/identity.md` | 2 |
| context-jobs | exclude | `.context/jobs/` | 58 |
| praxis-config-and-templates | include | praxis config, lessons, templates | 220 |
| praxis-audit | include | audit runs except git-stat baselines | 387 |
| audit-git-stat | exclude | `.context/praxis/audit/*/baseline/git-stat-recent.txt` | 5 |
| praxis-diagrams | include | diagrams incl. release-pipeline.md | 16 |
| excluded-diagrams | exclude | go-live-topology, jobs-three-metabolisms | 2 |
| praxis-research | include | research incl. this spec's and db-config-mode's | 42 |
| excluded-research | exclude | `go-live-*.md` (6), jobs, premium-architecture, the inventory | 9 |
| praxis-specs | include | spec records incl. public-source-launch (P7) and database-config-mode | 15202 |
| excluded-specs | exclude | archive/jobs, archive/go-live, archive/premium-architecture-and-section-tools | 2769 |
| nested-sites | include | `docs-site/`, `marketing-site/` in full | 246 |

Totals over 21,447 tracked paths (21,201 monorepo + 153 + 93): include 18,356, exclude 3,091, unclassified 0, multiple 0.

Borderline `scripts/` judgements (recorded per the prompt): the six Pro scripts excluded; `scripts/if-pro.mjs` and its test included (the free checkout's Pro guard, P3); `scripts/worktrees/*` included (praxis worktree tooling for both sites; mentions premium as a site option, not Pro code); `scripts/check-package.mjs` included (the free checker; it exports helpers the excluded Pro checker imports, which is harmless); `export-docs-links.*` included (free, with existing Pro-absent skips).

`.ignore` decision: ships unchanged (rule root-config). Its `!/docs-site/`, `!/marketing-site/` negations are harmless once the sites are tracked (inventory §7), no D12 transform names it, P3 keeps the transforms to the D12 list, and it is a `check:prefix` domain root. Its comment ("gitignored by this monorepo") describes the monorepo layout; noted for psl-4-3.

## Matching mechanism and dot behaviour

A small explicit matcher, no glob library (no new dependency; `js-yaml` for YAML). `dir/` is a directory prefix that matches at any depth, dot segments and dot files included; a pattern without trailing slash and without `*` is one exact path; `*` matches any run (possibly empty) inside one segment, a leading dot included, never `/`. `**`, a leading `/`, empty, `.` and `..` segments are refused (exit 2). A rule matches when one of its `paths` matches and none of its `except` patterns does. Pinned by tests, one per dot class: top-level dot directory (`.context/` ⊇ `.context/a/b.md`), dot directory below a normal one (`x/` ⊇ `x/.github/f.md`, `docs-site/` ⊇ `docs-site/.github/workflows/x.yml`), dot file in a nested site (`marketing-site/` ⊇ `marketing-site/.gitignore`), and `*` on a dot-leading name (`site/web/app/themes/*` ⊇ `.gitkeep`, not `sage/x.php`).

## CLI contract and exit codes

`node scripts/export-source.mjs --dry-run [--keep-stage]` (`npm run export:source -- …`). Without `--dry-run`, an unknown argument or a repeated flag: exit 2. Exit 0 staged; 1 classification or transform failure (unclassified, multiply matched, an included path in the hard-exclude set, a transform anchor missing or repeated, a staged byte or mode differing from the index, a source repo changing during the run); 2 could not run (bad argument, git failure, missing nested repo or one that is not its own git top level, unreadable or invalid manifest, a stage root inside the repo). One `[export-source] FAILED: …` line, no stack. Output keys: `files:`, `tree:`, `included:`, `excluded:`, `unclassified:`, `derived:`, `dangling_targets:`, `dangling_refs:`, `stage_dir:` (with `--keep-stage`).

Implementation notes: derived sources are read with `git cat-file blob <object id>` of their `ls-files -s` entry (the same snapshot the stage came from); intent-to-add entries (status ` A`) are classified but not staged (WARNING), and an intent-to-add derived source counts as "not tracked yet"; `git --no-optional-locks status` keeps the reads read-only; the index re-verification computes the git blob id in process.

## Reconciliation (Step 5.2)

Enumeration independent of the manifest: `git ls-files` per repo, grouped to the second level (third under `.context/`), 201 entries, each then labelled with the rule that classified its files. Every disposition agrees with D12 and the inventory; no manifest fix was needed. Condensed (full table at `/tmp/claude-1000/-data-projects-wp-component-editor/9e964f02-a10a-4da5-9a92-1be4ed6d5ef0/scratchpad/reconcile.md`, not retained):

| entry | files | rule: count |
|---|---|---|
| `.claude/skills/` | 16 | claude 15; jobs-skill 1 |
| `.claude/CLAUDE.md`, `.claude/settings.json` | 2 | claude |
| `.context/brand/*`, `.context/frontend/subjects/`, `.context/marketing/*` | 577 | context-frameworks |
| `.context/discovery/*` | 146 | context-discovery 144; discovery-personal 2 (subjects/) |
| `.context/jobs/{frameworks,questions,templates}/` | 58 | context-jobs |
| `.context/praxis/audit/` | 392 | praxis-audit 387; audit-git-stat 5 |
| `.context/praxis/config/`, `lessons/`, `templates/` | 220 | praxis-config-and-templates |
| `.context/praxis/diagrams/` | 18 | praxis-diagrams 16; excluded-diagrams 2 |
| `.context/praxis/research/` | 51 | praxis-research 42; excluded-research 9 |
| `.context/praxis/specs/` | 17971 | praxis-specs 15202; excluded-specs 2769 (1149 + 490 + 1130) |
| `.frameworks/{brand,discovery,frontend,marketing,praxis}/`, README.md | 563 | frameworks |
| `.frameworks/jobs/` | 94 | jobs-framework |
| root files (15) | 15 | root-config |
| `README.md` | 1 | monorepo-readme |
| `build-profiles/free.yaml`, `cli/*`, `packages/sek-core/`, `playground/*`, `public/*`, `release-mirror/*`, `skill-analysis/*`, `src/*`, `vite-plugins/*`, `.vscode/*`, `wporg-assets/*` | 432 | free-source-trees |
| `docker/README.md`, `docker/free-site/` | 9 | docker-free |
| `docker/premium-site/`, `docker/pro-sandbox/` | 10 | docker-premium |
| `docs-site/`, `marketing-site/` | 246 | nested-sites |
| `operations/*` | 9 | operations |
| `plans/*` except jobs | 10 | plans |
| `plans/jobs/` | 7 | jobs-plans |
| `pro/src/`, `pro/tsconfig.json`, `pro/vite.config.ts` | 48 | pro-source |
| `scripts/*` (60 entries) | 72 | scripts 66; pro-scripts 6 |
| `site/` top files and `site/config/` | 11 | site |
| `site/web/` | 408 | site 356; pro-plugin 51; tracked-but-ignored 1 |
| `tests/e2e/` | 60 | tests 42; pro-tests 18 |
| `tests/fixtures/` | 1 | tests |

Counts per top-level entry (from the run's log): `.claude` 17/1, `.context` 16588/2845, `.frameworks` 563/94, `docker` 9/10, `docs-site` 153/0, `marketing-site` 93/0, `operations` 0/9, `plans` 10/7, `pro` 0/48, `scripts` 66/6, `site` 367/52, `src` 268/0, `tests` 43/18, `README.md` 0/1, every other top-level entry include-only.

Tracked-but-ignored (`git -c core.excludesFile=/dev/null ls-files -ci --exclude-standard`): monorepo 1, `site/web/app/themes/.gitkeep` (`site/.gitignore:7: web/app/themes/*`), excluded by rule tracked-but-ignored; `docs-site` 0; `marketing-site` 0. In the free-only clone, `git status --porcelain --ignored` after `add -A` and commit had 0 lines (no file of the stage is ignored by the exported root `.gitignore` or the shipped nested ones).

## Free-only tolerance in check-prefix-sweep

- `FREE_ONLY_OPTIONAL_ROOTS = ['site/web/app/plugins/section-editor-kit-pro', 'pro', 'operations']` (DOMAIN_ROOTS order), `PRO_PLUGIN_MAIN = 'site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php'` (the `if-pro.mjs` signal).
- When `PRO_PLUGIN_MAIN` is absent, an optional root with no tracked file is skipped and `runCheck` prints one line first: `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: <roots>`. Every other missing root is exit 2. With the main file present nothing changes.
- Anchor test: when the Pro main file is absent, an anchor whose file is absent and starts with an optional root or `tests/e2e/premium/` is skipped; one logged line names them. Classes hard-coded in the test, never imported from the export tooling. Enumerated with the manifest classifier at authoring time only: 8 anchors in excluded files (css-classes `pro/`, slug-prefixed-dom-names, pro-version-headers, json-sentinels, legacy-nonce-assertion in the Pro plugin, e2e-console-tag in `tests/e2e/premium/`, repo-and-site-names and heredoc-labels in `operations/`); 1 anchor in the replaced root README (`sekattr`), moved to `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`; the rest are in included files.
- Tests: free-only clean tree exit 0 with exactly the skip line; free-only with a hit exit 1, skip line first; a present optional root is swept, not named; Pro main present: no skip line; Pro main present and `operations` missing: exit 2 (existing case); free-only with `src` missing: exit 2 naming only `src`; no anchor in `README.md`.

Free-only clone check (Step 5.7), in the kept stage `/tmp/export-source-2RQbIi` (realpath asserted under `/tmp/export-source-*`, outside the repo). Overlaid working-tree bytes (6): `.context/praxis/config/commands.json`, `package.json`, `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts`, `scripts/prefix-rename/allowlist.yaml` (each classified include by the script's classifier through `node -e`), and `README.md` from the working-tree `release-source/README.md`. `git -C <stage> init -q -b main`, local throwaway `user.name`/`user.email`, `commit.gpgsign false`, `--show-toplevel` = realpath, `add -A`, `commit -q` exit 0; 18,358 tracked = 18,358 files on disk; `status --porcelain --ignored`: 0 lines.
- `npm ci`: exit 1, ERESOLVE (Blocker above). Diagnostic `npm ci --legacy-peer-deps`: exit 0 (afterwards status shows only `!! node_modules/`).
- `npm run check:prefix`: exit 0; `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations`; `[check-prefix] clean: 0 hits (891 files scanned, 31 binary skipped)`.
- `npm run test -- --run`: exit 0; Test Files 134 passed (134); Tests 3353 passed, 2 skipped (3355). Skip lines: `[check-prefix-sweep.test] free-only checkout (Pro plugin absent): skipped 8 allowlist anchor(s) in excluded files: css-classes (…), slug-prefixed-dom-names (…), pro-version-headers (…), e2e-console-tag (…), repo-and-site-names (…), heredoc-labels (…), json-sentinels (…), legacy-nonce-assertion (…)`, plus the existing `[export-docs-links.test] Pro includes/ not found …` and `[check-package.test] … Plugin_Updater_Check.php not installed …` (Plugin Check is a gitignored install; pre-existing guard). No other test needed a new skip guard.

## Presence and absence over the stage (Step 5.3)

Absent (each `[ -e ]` false): `pro`, `operations`, `.context/jobs`, `.frameworks/jobs`, `.claude/skills/jobs`, `plans/jobs`, the Pro plugin, `docker/premium-site`, `docker/pro-sandbox`, `tests/e2e/premium`, the three excluded spec folders, both excluded diagrams, the inventory, both discovery files, `scripts/export-source.{mjs,test.ts,manifest.yaml}`, `release-source`, `README.md` (expected: its source is untracked), `site/web/app/themes/.gitkeep`. `find <stage> -name git-stat-recent.txt`: 0. `find <stage> \( -name .env -o -name build -o -name node_modules -o -name .auth -o -name test-results -o -name .git -o -name vendor \)`: 0 lines (written to a file and counted).
Present: `docs-site/package.json`, `marketing-site/package.json`, `src`, the free plugin, `.context/praxis/specs/public-source-launch/spec.md`, `LICENSE`, `release-pipeline.md`, `docs-site/.gitignore`, `marketing-site/.gitignore`.

Transform diffs (`git show :<path>` vs the staged file):

```
--- .gitignore
52,57d51
< # docs-site/ and marketing-site/ are independent nested git repos inside this
< # working tree (each has its own .git and its own history). The monorepo no
< # longer tracks them; anchored so no other path is matched.
< /docs-site/
< /marketing-site/
<
--- .claude/CLAUDE.md
7c7
< … Invoke a framework via `/praxis <route>`, `/discovery <route> [args]`, or `/jobs <route> [args]`; …
---
> … Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; …
--- .frameworks/README.md
39,44d38   (### jobs, blank, Routes index line, blank, the Jobs paragraph, blank)
--- completed.yaml
101,121d100   (premium-architecture-and-section-tools)
1226,1327d1204 (jobs)
1888,1977d1764 (the blank separator and go-live, the last entry)
213 lines deleted, 0 added; the staged file ends `…performed).\n`
--- LICENSE
cmp with `git show :site/web/app/plugins/section-editor-kit/LICENSE`: exit 0
```
`rg -nw jobs <stage>/.claude/CLAUDE.md`: exit 1 (no hit). The jobs `.gitignore` lines (44-45) are kept.

## The four fixtures

- `tests/e2e/fixtures/sections/migrations-descent-section.yaml`: **include**. `sek_descent_test.yaml` (included) lists it in its `sections:`; the free ConfigLoader globs every `sections/*.yaml` of the fixtures dir (`loadSections`) once the free mu-plugin points `sekeditor/theme_directory` at `tests/e2e/fixtures`; the premium descent spec reads it too.
- `tests/e2e/fixtures/post-types/sek_descent_test.yaml`: **include**. The free mu-plugin registers the post type (`tests/e2e/mu-plugin/sek-e2e-fixtures.php`, `register_post_type('sek_descent_test', …)`, comment "Config file: tests/e2e/fixtures/post-types/sek_descent_test.yaml"); the free ConfigLoader `loadPostTypes` globs it.
- `tests/e2e/fixtures/post-types/sek_e2e_test_tabs.yaml`: **include**. Same mu-plugin (`register_post_type('sek_e2e_test_tabs', …)`, its own "Config file" comment); same loader.
- `tests/e2e/fixtures/post-types/global.yaml`: **exclude** (rule pro-tests). The free ConfigLoader drops the reserved `global` handle (`getPostTypeHandles`); only Pro's global-sections extension reads it through `getPostTypeConfig('global')` (premium kitchen-sink Chain 5 per `tests/e2e/shared/regression-test-evidence*.md`); no free spec, helper or mu-plugin line names it.
Evidence command: `rg -n --hidden -F '<basename>' tests site scripts playwright.config.ts`.

## Dangling-link summary (Step 5.4)

`build/export-source/dangling-links.txt`: `targets: 37`, `refs: 1749` (distinct referring file and target pairs). Ten largest: `tests/e2e/premium/` 397, `site/web/app/plugins/section-editor-kit-pro/` 303, `operations/` 175, `docker/premium-site/` 169, `pro/` 148, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` 51, `scripts/package-pro.mjs` 46, `tests/e2e/auth/setup-premium.setup.ts` 45, `tests/e2e/fixtures/post-types/global.yaml` 41, `scripts/check-package-pro.test.ts` 39. Also `release-source/` 34, `.context/praxis/specs/archive/go-live/` 31, `scripts/export-source.mjs` 15 (one is `package.json`'s new script), `.context/jobs/` 14, `.context/praxis/specs/archive/premium-architecture-and-section-tools/` 2.

## Tests

`scripts/export-source.test.ts`, 88 cases, all scratch repos: six dot-class pattern cases and the refused forms; `except` carve-out; every unclassified path and the double-match rule ids; hard-exclude guard; fail closed with every unclassified path listed and grouped, stage root never created (asserted: the scratch `tmpRoot` does not exist afterwards; the report is not written); double match names both rules; hard-exclude run exit 1; stage root inside the repo exit 2, not created; untracked, gitignored-on-disk and excluded files absent from the stage; working-tree edit after `git add`: the staged copy holds the indexed bytes, with the `MM src/a.ts` dirty warning; intent-to-add not staged; default stage deletion and identical tree twice (with an executable file); key lines and `stage_dir:` only with `--keep-stage`; nested repo under its prefix with its dot file, untracked nested file absent, no `.git`; missing nested repo exit 2; nested dir that is not its own repo exit 2; completed.yaml exact-bytes case, missing entry, duplicated entry, kept entry naming an excluded path, and the real completed.yaml (parse equality, in-order subsequence, header kept, single trailing newline); `.gitignore` keeps `.env`, `playwright/.auth/`, the jobs lines and `/build/` and drops the block, missing and duplicated rule; CLAUDE.md (real manifest transform) exact result and no `jobs` token, missing and duplicated anchor; frameworks README exact result, missing and duplicated heading; end to end with the real manifest's transforms: LICENSE bytes, README.md bytes from a tracked `release-source/README.md`, derived list, transformed bytes; derived sources from the index despite working-tree edits; untracked derived source warning; anchor failure exit 1 with the stage removed; dangling link rule, mention rule, directory mention without slash, included/staged/anchor/absolute links not reported, the written report's counts and tags; CLI exit 2 cases (no `--dry-run`, unknown, repeated, unreadable manifest, subprocess entry point); 40 real-manifest probes plus the nested-repo and transform-target listing.

Failing messages each mutant asserts (examples): `[export-source] FAILED: 3 unclassified and 0 multiply matched path(s); … Nothing was written.`; `[export-source] matched by 2 rules (src): src/twice.ts [src, again]`; `completed.yaml: entry "absent" found 0 times (expected exactly once)`; `completed.yaml: entry "jobs" found 2 times (expected exactly once)`; `completed.yaml: kept entry "beta" names an excluded spec path …`; `.gitignore: rule /marketing-site/ found 0 times …`; `.gitignore: rule /docs-site/ found 2 times …`; `replace-once: anchor found 0 times …`; `.claude/CLAUDE.md: anchor found 2 times …`; `markdown: heading "### jobs" found 0 times …`; `.frameworks/README.md: heading "### jobs" found 2 times …`; `nested repository missing: docs-site/`; `is not the top level of its own git repository`; `the stage directory must be outside the repository`; `hard-exclude set: src/node_modules/x.js`; `bad argument "--nope"`.

Mutation probes on the script (backup, `perl \Q…\E` edit, run, restore; sha256 re-verified OK): unclassified not fatal → 1 failed; no merge of adjacent cuts → 1 failed; no directory probe in danglingTarget → 1 failed; staging from the working tree instead of checkout-index → 3 failed (the index re-verification throws); `except` ignored → 21 failed.

`scripts/check-prefix-sweep.test.ts`: 62 cases, 7 of them added (the five free-only cases, the free-only missing `src` case and the no-anchor-in-README case).

## Gates

Run sequentially by the generator (release-gate exception, `generator/general.md` § Boundaries); outputs to logs first.

| gate | exit | result |
|---|---|---|
| `npm run export:source -- --dry-run --keep-stage` (run 1) | 0 | keys above; dirty WARNING naming the 5 modified tracked files; one `derived source not tracked yet: release-source/README.md` WARNING |
| same, run 2 | 0 | `files:` and `tree:` identical (only `stage_dir:` differs) |
| `npm run type-check` | 0 | (also run right after each `.ts` edit: 0) |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | Test Files 137 passed (137); Tests 3546 passed (3546) |
| `npm run check:prefix` | 0 | `[check-prefix] clean: 0 hits (1034 files scanned, 31 binary skipped)` |
| in-process sweep of the 4 new untracked files (`loadContract`, `findLineHits`) | 0 | 0 hits each |
| five-pattern `rg -F` over `scripts/export-source.mjs` (`exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true`) | n/a | 0 hits (the header words the policy without the literal tokens); one `execFileAsync(` call site |
| free-only clone `npm ci` | 1 | FAILED, ERESOLVE (pre-existing; Blocker) |
| free-only clone `npm ci --legacy-peer-deps` (diagnostic) | 0 | |
| free-only clone `npm run check:prefix` | 0 | skip line + clean |
| free-only clone `npm run test -- --run` | 0 | 134 files; 3353 passed, 2 skipped |
| `jq . .context/praxis/config/commands.json > /dev/null` | 0 | |

Cleanup: both kept stages removed (`/tmp/export-source-2RQbIi`, `/tmp/export-source-h8sRvL`, realpath under `/tmp`); `git status --porcelain`: ` M` commands.json, package.json, check-prefix-sweep.mjs, its test, allowlist.yaml; `??` release-source/, scripts/export-source.manifest.yaml, scripts/export-source.mjs, scripts/export-source.test.ts (this handoff and the reflection are under `tasks/psl-4-1/handoffs/`); `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain`: empty.

## Acceptance Reasoning (node-build-script.md)

- **Source enumeration and hard-exclude set**: `git -C <repo> ls-files -s -z` for the monorepo, `docs-site`, `marketing-site` (prefixed); hard-exclude guard over the include set (`.git`, `node_modules`, `vendor`, `.env`, `.env.<x>` but `.env.example`, `*.log`) fails closed; absence in the stage asserted by `find` (0 lines) and by the absence list above.
- **Build's real input set**: does not apply, because this task builds nothing (no bundler, no CSS scan); psl-4-2 applies it to the reproducibility gate.
- **Subprocess discipline**: execFile only (`import { execFile }`, `promisify`), args array (`['-C', repoDir, ...args]`), no shell option, no Sync variant; one call site `gitIn()` (`scripts/export-source.mjs`, the `execFileAsync('git', …)` line, `maxBuffer: MAX_BUFFER` = 32 MB imported from assemble-release-mirror.mjs); the policy comment with the call-site count sits directly above `const execFileAsync`; stdin carries the NUL-separated path list.
- **Throwaway-copy isolation**: the stage is `mkdtemp(os.tmpdir()/export-source-)`, `assertOutsideRepo` before creation (probe path) and after; content comes only from `git checkout-index` and `git cat-file blob`; every staged file re-verified against its index blob id and mode; the status of each repo is re-read at the end and must equal the start (the post-run self-check; observed equal in every run); the stage is removed in a `finally` after every value is computed, kept only with `--keep-stage`.
- **Generated artefact gitignore and idempotence**: the report `build/export-source/dangling-links.txt` is `!! build/` (`git status --porcelain --ignored -- build/export-source`); the stage is outside the repo; two runs give identical `files:` (18357) and `tree:`.
- **Build-hook phase**: does not apply, because the script wires into no framework hook.
- **Standalone entry point**: `import.meta.url === pathToFileURL(process.argv[1]).href` with the `process.argv[1] &&` guard; `npm run export:source -- --dry-run --keep-stage` fired it (exit 0, the log above); the test's subprocess case runs it with `node <script> --nope` (exit 2).
- **Docker activation**: does not apply (nothing is activated).

## Deviations

- D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped. The plan's transform line also dropped the jobs lines; the spec requirement ("keeps every root rule that hides secrets and personal files") wins. Sanctioning prompt line: "Keep the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`) … Record it as a pre-approved deviation from the plan in your Deviations section (`pre_approved: true`, `budget_counted: false`)."
  - pre_approved: true
  - budget_counted: false
- D2: Step 5.7's `npm ci` failed (ERESOLVE, pre-existing at HEAD, outside this task's boundaries); the gate is recorded FAILED and escalated (Blocker section), and the rest of Step 5.7 ran on a diagnostic `npm ci --legacy-peer-deps` install so check:prefix and the suite in the free-only clone are evidenced. The prompt did not sanction the substitute command.
  - pre_approved: false
  - budget_counted: true

## Coordination notes

- For psl-4-2: add `release-source` to `check:prefix`'s `DOMAIN_ROOTS` and decide whether it joins `FREE_ONLY_OPTIONAL_ROOTS` (the export excludes `release-source/`, so a free-only checkout lacks it) once the placeholder is tracked.
- For psl-4-2: the manifest's `privacy` section (root `.env` keys `EXPORT_PRIVACY_VALUES`, `FREEMIUS_PRO_SECRET_KEY`; `site/.env` `scan` and `not_scanned` lists from `site/.env.example`; a `site/.env` key in neither list fails closed; `git_config.not_scanned` `user.email` with `must_match: users.noreply.github.com`, fail closed without printing when it does not match; `min_value_length: 8`) and `reproducibility` (`channel: github`, `release: '1.0.1'`, `asset_url`, `asset_sha256 5c5346f7…1842`). `compileManifest` only checks both are mappings; validate their shape in psl-4-2.
- For psl-4-2: the publish mode must refuse staged-but-uncommitted bytes (status column X not blank) and an untracked or intent-to-add derived source (today one `WARNING: derived source not tracked yet` line; make it a failure), and keep a working-tree-only change (X blank, Y set) a warning. The status items are already parsed per repo (`trackedStatus`, `xy`).
- For psl-4-2: reuse the stage API, `exportSource({ repoRoot, manifestPath, tmpRoot, reportPath, keepStage, out, err })` returning `{ files, tree, included, excluded, derived, danglingTargets, danglingRefs, stageDir, … }`; run the gates on `stageDir` with `keepStage: true` and remove it afterwards, or move the gates inside the `try` before the `finally`.
- For psl-4-2: `npm ci` cannot run in a clean clone today (Blocker); the reproducibility gate's clone step needs the maker's decision first.
- For psl-4-2: the open `[psl-1-6 → psl-4-2]` spot-check-free note: the free fixtures `post-types/post.yaml` and `post-types/sek_e2e_test.yaml` (included) list the `kitchen-sink-premium` and `mass-migration-test` sections, which the export excludes (D12), so a free-only Playwright run sees those handles missing.
- For psl-4-3: the README must tell a free-only reader to pass `SITE=free` to every Make target (the Makefile default stays `SITE ?= premium`, plan P3); `release-source/README.md` replaces the placeholder; the dangling-link report is `build/export-source/dangling-links.txt` (37 targets, 1749 refs at this run), which the README's "what is excluded" section can explain at the level of kinds; the README's clean-clone instructions depend on the `npm ci` decision (Blocker); `.ignore` ships with a comment that describes the monorepo's nested-repo layout.
- For psl-4-review: the mention rule reads repo-relative paths only, so partial mentions such as `specs/archive/go-live/…` or the pre-archive `.context/praxis/specs/premium-architecture-and-section-tools/` path are not counted (the inventory counted 294 files citing that spec by name; the report shows 2). A judgement call, documented in the script header.
- For psl-4-review: `package.json`'s new `export:source` script names an excluded file, so `npm run export:source` in the public repo fails with a missing module (it is in the dangling report under `scripts/export-source.mjs`); the plan's P3 tolerance was not applied to it, as the prompt said to change nothing else in `package.json`.
- For psl-4-review: the script adds two checks the prompt did not name, both fail closed: the staged bytes and modes are re-verified against the index blob ids, and the source repositories' status must be unchanged at the end of the run.

## Lessons applied

- `nested-repo-extraction-inheritance-breaks`: the nested sites are walked through their own `git ls-files` (and asserted to be their own git top level, so `git -C docs-site` cannot silently resolve the monorepo); every search of them used an explicit path; the exported `.gitignore` drops exactly the two rules that would hide them; the free-only clone's `status --ignored` proves nothing in the stage is ignored by the exported or shipped ignore files; the root-suite-coupling facet drove the free-only skip guards in `check-prefix-sweep` (one logged line each, never a change to what the monorepo run asserts).
- `subprocess-injection-via-args-array`: one `execFileAsync` call site with an args array, no shell, no Sync, `maxBuffer` 32 MB, the policy comment with the call-site count in the header; the five-pattern `rg -F` sweep returned 0 hits.
- `fixture-isolation-for-round-trip-tests`: every test builds scratch git repos under `mkdtemp` (removed afterEach), `git -C <scratch>` with a `--show-toplevel` assertion before the first `add`; the real tree is only read (the real manifest and the real `completed.yaml`); the stage itself is the throwaway copy, and the free-only clone ran in it under the fenced rehearsal exception.
- `enumerate-then-reconcile-for-completeness-contracts`: the classification was reconciled against an inventory-independent `git ls-files` enumeration (201 second-level entries, each labelled with its rule), which surfaced the nine research files the inventory never named (five `db-config-mode-*`, `pro-free-source-split.md`, `sekeditor-prefix-rename-surface.md`, `wporg-review-practice.md`, `wporg-rules-gaps.md`, all included) and the tracked-but-ignored `.gitkeep`; every disposition lands in the committed manifest (the durable, greppable artefact), and the allowlist anchors were enumerated with the manifest's classifier.
