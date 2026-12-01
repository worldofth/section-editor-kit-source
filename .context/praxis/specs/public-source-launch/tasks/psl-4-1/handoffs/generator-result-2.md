export_exit: 0
export_files: 18371
export_tree: ad0fe8357ea80fd0d3dc72377d0098f6b2dcdbf13a220ddb79ab6222564b165b
export_included: 18370
export_excluded: 3091
export_unclassified: 0
export_derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE (README.md not written: release-source/README.md untracked, the one expected warning)
dangling: targets 37; refs 1758
second_run_identical: yes
tests: 3546 passed / 3546 total (137 files; export-source.test.ts 88/88, check-prefix-sweep.test.ts 62/62)
check_prefix: 0; [check-prefix] clean: 0 hits (1034 files scanned, 31 binary skipped)
new_files_sweep: scripts/export-source.mjs: 0 hits, scripts/export-source.test.ts: 0 hits, scripts/export-source.manifest.yaml: 0 hits, release-source/README.md: 0 hits
free_only_clone: overlaid paths 7 (6 modified tracked + README.md); npm ci exit 0 (plain, no flags; npm 11.6.0, node 24.9.0; `npm ls @types/node` exit 0); check:prefix exit 0 with skip line `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations`; test exit 0, 134 files, 3353 passed + 2 skipped (3355); !! lines 0 (after add -A and commit; after npm ci only `!! node_modules/`)
tracked_ignored: monorepo 1 (site/web/app/themes/.gitkeep, excluded by rule tracked-but-ignored); docs-site 0; marketing-site 0

# psl-4-1 generator result (iteration 2)

## Why iteration 2

Iteration 1 stopped at a maker decision: Step 5.7's `npm ci` in the free-only clone exited 1 with ERESOLVE, and the same failure reproduced on HEAD's own `package.json` and `package-lock.json` (`@wordpress/e2e-test-utils-playwright@1.45.0` peer `@types/node@^20.17.10` against the root's `^24.10.1`). The maker chose option 1, a scoped `overrides` entry. The inserted sibling task psl-4-1a passed and was committed as `2a03a11d` (`package.json` `overrides` block, regenerated `package-lock.json`, 17 flag-only hunks). This iteration finishes Step 5.7 with a plain `npm ci` and re-runs every Step 5.x whose evidence depends on HEAD, which moved from `242c855a` (iteration 1's HEAD) to `2a03a11d`.

What changed in HEAD since iteration 1 (`git diff --name-status 242c855a HEAD`): `package.json` (the `overrides` block), `package-lock.json`, and 14 added plus 2 modified bookkeeping files under `.context/praxis/specs/public-source-launch/` (session-025, the psl-4-1a task folder, `progress/index.yaml`, `tasks/index.yaml`). The monorepo now tracks 21,215 paths (21,201 + 14). The nested repos are unchanged (docs-site `4854cb1`, 153 paths; marketing-site `6739371`, 93 paths; both `status --porcelain` empty).

No source file of this task was edited in iteration 2. The four new files and the edits to `check-prefix-sweep.mjs`, its test, `allowlist.yaml`, `commands.json` and `package.json`'s `export:source` line are exactly as iteration 1 left them (`git diff --stat`: 6 files, 131 insertions, 19 deletions, including this task's `handoffs/index.yaml`). `git diff package.json` holds only the `export:source` line; the `overrides` block is now in HEAD. Nothing in this task's files names `--legacy-peer-deps` or `npm ci` (`rg -n -i 'legacy-peer|npm ci'` over `commands.json`, `export-source.mjs`, the manifest, `check-prefix-sweep.mjs` and `release-source/README.md`: exit 1, no hit), so the fix needs no follow-up edit here.

## What was implemented (iteration 1, unchanged)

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
- `/data/projects/wp-component-editor/package.json`: one script, `"export:source": "node scripts/export-source.mjs"` (the only hunk against HEAD `2a03a11d`; psl-4-1a's `overrides` block is committed).
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `validation["export-source"]` = `npm run export:source -- --dry-run`; `notes["export-source"]` (new); one inserted passage in each of `notes["check-prefix"]` and `notes["free-only-checkout"]`. Edited in iteration 1 by a JSON parse and `JSON.stringify(doc, null, 2) + '\n'`, which round-trips the original byte for byte (checked before editing); `jq . … > /dev/null` exit 0 (re-run this iteration).
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs`: `FREE_ONLY_OPTIONAL_ROOTS`, `PRO_PLUGIN_MAIN`, the free-only skip in `listDomainFiles` (new `onSkip` option), the skip line in `runCheck`, header paragraph.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.test.ts`: `makeTree` plants the Pro main file by default (monorepo shape) and takes `freeOnly`; five free-only cases, one non-optional-root case; the anchor test's free-only skip with one logged line; a no-anchor-in-root-README case.
- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml`: `sekattr` example moved to `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php :: <section class="section_cta1"{!! $sekAttr !!}>`; header note on the free-only anchor skip.
- This task's handoffs: `generator-result-1.md`, this file, `process-reflection-generator.md` (iteration-2 section appended).
- Generated, gitignored (`!! build/`): `/data/projects/wp-component-editor/build/export-source/dangling-links.txt` (regenerated this iteration).

## The manifest's rules (match counts at HEAD `2a03a11d`)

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
| praxis-specs | include | spec records incl. public-source-launch (P7) and database-config-mode | 15216 (15202 at iteration 1; +14 psl-4-1a and session-025 records) |
| excluded-specs | exclude | archive/jobs, archive/go-live, archive/premium-architecture-and-section-tools | 2769 |
| nested-sites | include | `docs-site/`, `marketing-site/` in full | 246 |

Totals over 21,461 tracked paths (21,215 monorepo + 153 + 93): include 18,370, exclude 3,091, unclassified 0, multiple 0. The only count that moved is praxis-specs (+14), all paths under `.context/praxis/specs/public-source-launch/`, included by P7.

Borderline `scripts/` judgements (iteration 1, unchanged): the six Pro scripts excluded; `scripts/if-pro.mjs` and its test included (the free checkout's Pro guard, P3); `scripts/worktrees/*` included (praxis worktree tooling for both sites; mentions premium as a site option, not Pro code); `scripts/check-package.mjs` included (the free checker; it exports helpers the excluded Pro checker imports, which is harmless); `export-docs-links.*` included (free, with existing Pro-absent skips).

`.ignore` decision: ships unchanged (rule root-config). Its `!/docs-site/`, `!/marketing-site/` negations are harmless once the sites are tracked (inventory §7), no D12 transform names it, P3 keeps the transforms to the D12 list, and it is a `check:prefix` domain root. Its comment ("gitignored by this monorepo") describes the monorepo layout; noted for psl-4-3.

## Matching mechanism and dot behaviour

A small explicit matcher, no glob library (no new dependency; `js-yaml` for YAML). `dir/` is a directory prefix that matches at any depth, dot segments and dot files included; a pattern without trailing slash and without `*` is one exact path; `*` matches any run (possibly empty) inside one segment, a leading dot included, never `/`. `**`, a leading `/`, empty, `.` and `..` segments are refused (exit 2). A rule matches when one of its `paths` matches and none of its `except` patterns does. Pinned by tests, one per dot class: top-level dot directory (`.context/` ⊇ `.context/a/b.md`), dot directory below a normal one (`x/` ⊇ `x/.github/f.md`, `docs-site/` ⊇ `docs-site/.github/workflows/x.yml`), dot file in a nested site (`marketing-site/` ⊇ `marketing-site/.gitignore`), and `*` on a dot-leading name (`site/web/app/themes/*` ⊇ `.gitkeep`, not `sage/x.php`).

Symlinks: `git ls-files -s | rg '^120000'` exit 1 at HEAD `2a03a11d` (none tracked), as the script header states.

## CLI contract and exit codes

`node scripts/export-source.mjs --dry-run [--keep-stage]` (`npm run export:source -- …`). Without `--dry-run`, an unknown argument or a repeated flag: exit 2. Exit 0 staged; 1 classification or transform failure (unclassified, multiply matched, an included path in the hard-exclude set, a transform anchor missing or repeated, a staged byte or mode differing from the index, a source repo changing during the run); 2 could not run (bad argument, git failure, missing nested repo or one that is not its own git top level, unreadable or invalid manifest, a stage root inside the repo). One `[export-source] FAILED: …` line, no stack. Output keys: `files:`, `tree:`, `included:`, `excluded:`, `unclassified:`, `derived:`, `dangling_targets:`, `dangling_refs:`, `stage_dir:` (with `--keep-stage`).

Implementation notes: derived sources are read with `git cat-file blob <object id>` of their `ls-files -s` entry (the same snapshot the stage came from); intent-to-add entries (status ` A`) are classified but not staged (WARNING), and an intent-to-add derived source counts as "not tracked yet"; `git --no-optional-locks status` keeps the reads read-only; the index re-verification computes the git blob id in process.

## Step 5.1: the real dry run (re-run at HEAD `2a03a11d`)

`npm run export:source -- --dry-run --keep-stage > <scratch>/export1.log 2>&1`: exit 0. Warnings, exactly two lines:

- `[export-source] WARNING: monorepo working tree not from a clean commit (the stage holds the index's bytes: unstaged edits are absent, staged-but-uncommitted changes present): M .context/praxis/config/commands.json, M .context/praxis/specs/public-source-launch/tasks/psl-4-1/handoffs/index.yaml, M package.json, M scripts/check-prefix-sweep.mjs, M scripts/check-prefix-sweep.test.ts, M scripts/prefix-rename/allowlist.yaml`
- `[export-source] WARNING: derived source not tracked yet: release-source/README.md; README.md not written`

Key lines: `files: 18371`, `tree: ad0fe8357ea80fd0d3dc72377d0098f6b2dcdbf13a220ddb79ab6222564b165b`, `included: 18370`, `excluded: 3091`, `unclassified: 0`, `derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE`, `dangling_targets: 37`, `dangling_refs: 1758`, `stage_dir: /tmp/export-source-CZ8fSV`.

Change from iteration 1 (`files: 18357`, `tree: 136f916e…86f2`, `included: 18356`, `dangling_refs: 1749`): +14 staged files (the new spec records), a different tree hash (those files, plus `package.json` and `package-lock.json` now carry psl-4-1a's committed bytes), +9 dangling refs (the new psl-4-1a records cite excluded paths). Expected, and nothing else moved.

Per-top-level counts (from the log): `.claude` 17/1, `.context` 16602/2845, `.frameworks` 563/94, `docker` 9/10, `docs-site` 153/0, `marketing-site` 93/0, `operations` 0/9, `plans` 10/7, `pro` 0/48, `scripts` 66/6, `site` 367/52, `src` 268/0, `tests` 43/18, `README.md` 0/1, every other top-level entry include-only (`.gitignore`, `.ignore`, `.nvmrc`, `.vscode` 2, `ARCHITECTURE.md`, `Makefile`, `build-profiles` 1, `cli` 18, `components.json`, `eslint.config.js`, `features-summary.md`, `package-lock.json`, `package.json`, `packages` 6, `playground` 107, `playwright.config.ts`, `public` 3, `release-mirror` 4, `skill-analysis` 5, `tsconfig.app.json`, `tsconfig.json`, `tsconfig.node.json`, `vite-plugins` 4, `vite.config.ts`, `wporg-assets` 14).

## Step 5.2: reconciliation (re-run at HEAD `2a03a11d`)

Enumeration independent of the manifest: `git ls-files` for the monorepo, `git -C docs-site ls-files` and `git -C marketing-site ls-files` prefixed, 21,461 paths written to a scratch file; grouped to the second level (third under `.context/`), 121 entries; each path classified through the pure `classifyPath` with the real manifest and the rule ids tallied per entry. `bad 0` (no path with zero or two rules). Every disposition agrees with D12 and the inventory; no manifest fix was needed. (Iteration 1 grouped to 201 entries with a finer split; the dispositions are the same.)

| entry | rule: count |
|---|---|
| `.claude/` top files | claude 2 |
| `.claude/skills/` | claude 15; jobs-skill 1 |
| `.context/brand/*` (6 entries) | context-frameworks 245 |
| `.context/frontend/subjects/` | context-frameworks 136 |
| `.context/marketing/*` (6 entries) | context-frameworks 196 |
| `.context/discovery/*` (6 entries) | context-discovery 144; discovery-personal 2 (in `subjects/`) |
| `.context/jobs/{frameworks,questions,templates}/` | context-jobs 58 |
| `.context/praxis/audit/` | praxis-audit 387; audit-git-stat 5 |
| `.context/praxis/config/`, `lessons/`, `templates/` | praxis-config-and-templates 1 + 112 + 107 |
| `.context/praxis/diagrams/` | praxis-diagrams 16; excluded-diagrams 2 |
| `.context/praxis/research/` | praxis-research 42; excluded-research 9 |
| `.context/praxis/specs/` | praxis-specs 15216; excluded-specs 2769 |
| `.frameworks/` README and `{brand,discovery,frontend,marketing,praxis}/` | frameworks 1 + 197 + 126 + 17 + 172 + 50 |
| `.frameworks/jobs/` | jobs-framework 94 |
| root files (`.gitignore`, `.ignore`, `.nvmrc`, `ARCHITECTURE.md`, `Makefile`, `components.json`, `eslint.config.js`, `features-summary.md`, `package-lock.json`, `package.json`, `playwright.config.ts`, three `tsconfig*.json`, `vite.config.ts`) | root-config 15 |
| `README.md` | monorepo-readme 1 |
| `.vscode/`, `build-profiles/`, `cli/*`, `packages/sek-core/`, `playground/*`, `public/*`, `release-mirror/*` (incl. `.github/`), `skill-analysis/*`, `src/*`, `vite-plugins/`, `wporg-assets/*` | free-source-trees 432 |
| `docker/README.md`, `docker/free-site/` | docker-free 1 + 8 |
| `docker/premium-site/`, `docker/pro-sandbox/` | docker-premium 9 + 1 |
| `docs-site/*` (4 entries) | nested-sites 153 |
| `marketing-site/*` (6 entries, incl. `.github/`) | nested-sites 93 |
| `operations/` | operations 9 |
| `plans/` top, `plans/docs-site/`, `plans/frontend-framework/` | plans 5 + 1 + 4 |
| `plans/jobs/` | jobs-plans 7 |
| `pro/`, `pro/src/` | pro-source 2 + 46 |
| `scripts/` top, `__fixtures__/`, `prefix-rename/`, `test-fixtures/`, `worktrees/` | scripts 39 + 4 + 4 + 11 + 8; pro-scripts 6 |
| `site/` top files, `site/config/` | site 8 + 3 |
| `site/web/` | site 356; pro-plugin 51; tracked-but-ignored 1 |
| `tests/e2e/` | tests 42; pro-tests 18 |
| `tests/fixtures/` | tests 1 |

Tracked-but-ignored (`git -c core.excludesFile=/dev/null ls-files -ci --exclude-standard`, each to a file): monorepo 1, `site/web/app/themes/.gitkeep` (`site/.gitignore:7: web/app/themes/*`), excluded by rule tracked-but-ignored; `docs-site` 0; `marketing-site` 0. In the free-only clone, `git status --porcelain --ignored` after `add -A` and commit had 0 lines (no file of the stage is ignored by the exported root `.gitignore` or the shipped nested ones).

## Step 5.3: presence and absence over the kept stage (re-run)

Stage `/tmp/export-source-CZ8fSV` (realpath equal). Absent (each `[ -e ]` false, 24 of 24 written to a file, 0 `PRESENT` lines): `pro`, `operations`, `.context/jobs`, `.frameworks/jobs`, `.claude/skills/jobs`, `plans/jobs`, the Pro plugin, `docker/premium-site`, `docker/pro-sandbox`, `tests/e2e/premium`, the three excluded spec folders, both excluded diagrams, the inventory, both discovery files, `scripts/export-source.{mjs,test.ts,manifest.yaml}`, `release-source`, `README.md` (expected: its source is untracked), `site/web/app/themes/.gitkeep`. `find <stage> -name git-stat-recent.txt`: 0 lines. `find <stage> \( -name .env -o -name build -o -name node_modules -o -name .auth -o -name test-results -o -name .git -o -name vendor \)`: 0 lines (written to a file and counted).

Present: `docs-site/package.json`, `marketing-site/package.json`, `src`, the free plugin, `.context/praxis/specs/public-source-launch/spec.md`, `LICENSE`, `release-pipeline.md`, `docs-site/.gitignore`, `marketing-site/.gitignore`, and one of the new records, `.context/praxis/specs/public-source-launch/tasks/psl-4-1a/generator/prompt.md`.

The fix reaches the stage: `cmp <stage>/package-lock.json <(git show :package-lock.json)` exit 0; `cmp <stage>/package.json <(git show HEAD:package.json)` exit 0, so the staged `package.json` holds psl-4-1a's `overrides` block and, being index bytes, not this task's unstaged `export:source` line (0 hits), as the dirty-tree header says.

Transform diffs (`git show :<path>` vs the staged file), identical to iteration 1:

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

## The four fixtures (iteration 1 evidence; the fixtures and their readers are unchanged in `2a03a11d`)

- `tests/e2e/fixtures/sections/migrations-descent-section.yaml`: **include**. `sek_descent_test.yaml` (included) lists it in its `sections:`; the free ConfigLoader globs every `sections/*.yaml` of the fixtures dir (`loadSections`) once the free mu-plugin points `sekeditor/theme_directory` at `tests/e2e/fixtures`; the premium descent spec reads it too.
- `tests/e2e/fixtures/post-types/sek_descent_test.yaml`: **include**. The free mu-plugin registers the post type (`tests/e2e/mu-plugin/sek-e2e-fixtures.php`, `register_post_type('sek_descent_test', …)`, comment "Config file: tests/e2e/fixtures/post-types/sek_descent_test.yaml"); the free ConfigLoader `loadPostTypes` globs it.
- `tests/e2e/fixtures/post-types/sek_e2e_test_tabs.yaml`: **include**. Same mu-plugin (`register_post_type('sek_e2e_test_tabs', …)`, its own "Config file" comment); same loader.
- `tests/e2e/fixtures/post-types/global.yaml`: **exclude** (rule pro-tests). The free ConfigLoader drops the reserved `global` handle (`getPostTypeHandles`); only Pro's global-sections extension reads it through `getPostTypeConfig('global')` (premium kitchen-sink Chain 5 per `tests/e2e/shared/regression-test-evidence*.md`); no free spec, helper or mu-plugin line names it.

Evidence command: `rg -n --hidden -F '<basename>' tests site scripts playwright.config.ts`.

## Step 5.4: dangling-link summary (re-run)

`build/export-source/dangling-links.txt` (`!! build/`): `targets: 37`, `refs: 1758` (distinct referring file and target pairs). Ten largest: `tests/e2e/premium/` 397, `site/web/app/plugins/section-editor-kit-pro/` 303, `operations/` 175, `docker/premium-site/` 170, `pro/` 148, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` 51, `scripts/package-pro.mjs` 46, `tests/e2e/auth/setup-premium.setup.ts` 45, `tests/e2e/fixtures/post-types/global.yaml` 41, `scripts/check-package-pro.test.ts` 39. Also `release-source/` 37, `.context/praxis/specs/archive/go-live/` 31, `scripts/export-source.mjs` 18, `site/web/app/themes/.gitkeep` 15, `.context/jobs/` 14, `.context/praxis/specs/archive/premium-architecture-and-section-tools/` 2. The +9 refs over iteration 1 are the new psl-4-1a and session-025 records (`docker/premium-site/` +1, `release-source/` +3, `scripts/export-source.mjs` +3, and others), all citing this task's or the excluded paths by name.

## Step 5.5: second run

Same arguments, `export2.log`: exit 0; the `key: value` lines of both runs `diff` to only `stage_dir:` (`/tmp/export-source-CZ8fSV` vs `/tmp/export-source-csz01P`). `files: 18371` and `tree: ad0fe835…165b` identical.

## Tests

`scripts/export-source.test.ts`, 88 cases (unchanged), all scratch repos: six dot-class pattern cases and the refused forms; `except` carve-out; every unclassified path and the double-match rule ids; hard-exclude guard; fail closed with every unclassified path listed and grouped, stage root never created (asserted: the scratch `tmpRoot` does not exist afterwards; the report is not written); double match names both rules; hard-exclude run exit 1; stage root inside the repo exit 2, not created; untracked, gitignored-on-disk and excluded files absent from the stage; working-tree edit after `git add`: the staged copy holds the indexed bytes, with the `MM src/a.ts` dirty warning; intent-to-add not staged; default stage deletion and identical tree twice (with an executable file); key lines and `stage_dir:` only with `--keep-stage`; nested repo under its prefix with its dot file, untracked nested file absent, no `.git`; missing nested repo exit 2; nested dir that is not its own repo exit 2; completed.yaml exact-bytes case, missing entry, duplicated entry, kept entry naming an excluded path, and the real completed.yaml (parse equality, in-order subsequence, header kept, single trailing newline); `.gitignore` keeps `.env`, `playwright/.auth/`, the jobs lines and `/build/` and drops the block, missing and duplicated rule; CLAUDE.md (real manifest transform) exact result and no `jobs` token, missing and duplicated anchor; frameworks README exact result, missing and duplicated heading; end to end with the real manifest's transforms: LICENSE bytes, README.md bytes from a tracked `release-source/README.md`, derived list, transformed bytes; derived sources from the index despite working-tree edits; untracked derived source warning; anchor failure exit 1 with the stage removed; dangling link rule, mention rule, directory mention without slash, included/staged/anchor/absolute links not reported, the written report's counts and tags; CLI exit 2 cases (no `--dry-run`, unknown, repeated, unreadable manifest, subprocess entry point); 40 real-manifest probes plus the nested-repo and transform-target listing.

Failing messages each mutant asserts (examples): `[export-source] FAILED: 3 unclassified and 0 multiply matched path(s); … Nothing was written.`; `[export-source] matched by 2 rules (src): src/twice.ts [src, again]`; `completed.yaml: entry "absent" found 0 times (expected exactly once)`; `completed.yaml: entry "jobs" found 2 times (expected exactly once)`; `completed.yaml: kept entry "beta" names an excluded spec path …`; `.gitignore: rule /marketing-site/ found 0 times …`; `.gitignore: rule /docs-site/ found 2 times …`; `replace-once: anchor found 0 times …`; `.claude/CLAUDE.md: anchor found 2 times …`; `markdown: heading "### jobs" found 0 times …`; `.frameworks/README.md: heading "### jobs" found 2 times …`; `nested repository missing: docs-site/`; `is not the top level of its own git repository`; `the stage directory must be outside the repository`; `hard-exclude set: src/node_modules/x.js`; `bad argument "--nope"`.

Mutation probes on the script (iteration 1; the script is unchanged): unclassified not fatal → 1 failed; no merge of adjacent cuts → 1 failed; no directory probe in danglingTarget → 1 failed; staging from the working tree instead of checkout-index → 3 failed (the index re-verification throws); `except` ignored → 21 failed.

`scripts/check-prefix-sweep.test.ts`: 62 cases, 7 of them added in iteration 1 (the five free-only cases, the free-only missing `src` case and the no-anchor-in-README case).

## Free-only tolerance in check-prefix-sweep (iteration 1, unchanged)

- `FREE_ONLY_OPTIONAL_ROOTS = ['site/web/app/plugins/section-editor-kit-pro', 'pro', 'operations']` (DOMAIN_ROOTS order), `PRO_PLUGIN_MAIN = 'site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php'` (the `if-pro.mjs` signal).
- When `PRO_PLUGIN_MAIN` is absent, an optional root with no tracked file is skipped and `runCheck` prints one line first: `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: <roots>`. Every other missing root is exit 2. With the main file present nothing changes.
- Anchor test: when the Pro main file is absent, an anchor whose file is absent and starts with an optional root or `tests/e2e/premium/` is skipped; one logged line names them. Classes hard-coded in the test, never imported from the export tooling. Enumerated with the manifest classifier at authoring time only: 8 anchors in excluded files (css-classes `pro/`, slug-prefixed-dom-names, pro-version-headers, json-sentinels, legacy-nonce-assertion in the Pro plugin, e2e-console-tag in `tests/e2e/premium/`, repo-and-site-names and heredoc-labels in `operations/`); 1 anchor in the replaced root README (`sekattr`), moved to `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`; the rest are in included files.
- Tests: free-only clean tree exit 0 with exactly the skip line; free-only with a hit exit 1, skip line first; a present optional root is swept, not named; Pro main present: no skip line; Pro main present and `operations` missing: exit 2 (existing case); free-only with `src` missing: exit 2 naming only `src`; no anchor in `README.md`.

## Step 5.7: the free-only clone check (re-run on HEAD `2a03a11d`, plain `npm ci`)

In the kept stage `/tmp/export-source-CZ8fSV` (realpath equal, under `/tmp`, outside the repo), after Step 5.3's checks.

**Overlay** (working-tree bytes of every `git diff --name-only` path the manifest classifies `include`, each checked through the script's `classifyPath` via `node -e`, then `cmp` against the source, exit 0 each), 7 paths:

- `.context/praxis/config/commands.json` (praxis-config-and-templates)
- `.context/praxis/specs/public-source-launch/tasks/psl-4-1/handoffs/index.yaml` (praxis-specs; R3-L1 bookkeeping, harmless; iteration 1's overlay did not list it because it was not modified at that point)
- `package.json` (root-config; the overlay adds the `export:source` line on top of the committed `overrides` block)
- `scripts/check-prefix-sweep.mjs` (scripts)
- `scripts/check-prefix-sweep.test.ts` (scripts)
- `scripts/prefix-rename/allowlist.yaml` (scripts)
- `README.md`, written from the working-tree `release-source/README.md` (as the transform will once the source is committed)

`package-lock.json` is not overlaid: the stage's copy is the committed index bytes (`cmp` exit 0 in Step 5.3), so the clone installs from exactly the committed lockfile.

**Throwaway repo** (fenced rehearsal exception, R3-L2): `git -C <stage> init -q -b main`, local `user.name throwaway`, `user.email throwaway@example.invalid`, `commit.gpgsign false`; `rev-parse --show-toplevel` = `realpath` = `/tmp/export-source-CZ8fSV`; `add -A`; `commit -q` exit 0. `ls-files`: 18,372 = files on disk outside `.git` 18,372 (18,371 staged + `README.md`). The committed `package.json` holds both `"export:source"` (line 16) and `"overrides"` (line 122). `git status --porcelain --ignored` to a file: 0 lines, 0 `!!`.

- **`npm ci`** (no flags; npm 11.6.0, node v24.9.0), output to a log: **exit 0**. `added 1271 packages, and audited 1272 packages in 7s`; one `npm warn deprecated node-domexception@1.0.0` line; the usual `npm audit` summary (67 vulnerabilities, informational, not a gate). 0 `ERESOLVE` and 0 `legacy-peer` lines. Afterwards `status --porcelain --ignored`: exactly `!! node_modules/` (npm did not rewrite `package-lock.json`). `npm ls @types/node`: exit 0, with `@wordpress/e2e-test-utils-playwright@1.45.0` → `@types/node@24.10.9 deduped`.
- **`npm run check:prefix`**: exit 0; `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations`; `[check-prefix] clean: 0 hits (891 files scanned, 31 binary skipped)`.
- **`npm run test -- --run`**: exit 0; `Test Files 134 passed (134)`; `Tests 3353 passed | 2 skipped (3355)`. Skip lines: `[check-prefix-sweep.test] free-only checkout (Pro plugin absent): skipped 8 allowlist anchor(s) in excluded files: css-classes (pro/src/admin/mass-migration/MassMigrationPage.tsx), slug-prefixed-dom-names (site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php), pro-version-headers (site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php), e2e-console-tag (tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts), repo-and-site-names (operations/README.md), heredoc-labels (operations/release-free.md), json-sentinels (site/web/app/plugins/section-editor-kit-pro/includes/RestController.php), legacy-nonce-assertion (site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php)`, plus the pre-existing `[export-docs-links.test] Pro includes/ not found: skipping the Pro-tree fieldTypeAnchor case`, the `[export-docs-links] … section-editor-kit-pro/includes not found: skipping the Pro call-site scan` lines, and `[check-package.test] … Plugin_Updater_Check.php not installed …` (Plugin Check is a gitignored install). The two `[export-docs-links] FAILED: docs-site/ not found …` and `FAILED: required file not found …` stderr lines in the log come from the passing test "exits 2 when docs-site/ is missing, when a plugin file is missing, and on bad arguments" (its own scratch fixtures; the same two lines appear in the monorepo run's log). No other test needed a new skip guard. These totals equal iteration 1's, which ran on the `--legacy-peer-deps` install; the plain install changed nothing the suite sees.

## Step 5.8: cleanup

Both kept stages removed (`/tmp/export-source-CZ8fSV` and `/tmp/export-source-csz01P`, each `realpath` checked under `/tmp/export-source-*` before `rm -rf`); a glob for `/tmp/export-source-*` afterwards matches nothing. `git status --porcelain`: ` M` `commands.json`, this task's `handoffs/index.yaml`, `package.json`, `check-prefix-sweep.mjs`, its test, `allowlist.yaml`; `??` this task's iteration-1 handoff and reflection, `release-source/`, `scripts/export-source.manifest.yaml`, `scripts/export-source.mjs`, `scripts/export-source.test.ts` (plus this file once written). `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain`: empty. `git status --porcelain --ignored -- build/export-source`: `!! build/`.

## Gates

Run sequentially by the generator at HEAD `2a03a11d` (release-gate exception, `generator/general.md` § Boundaries); each output to a log first, each exit read off the command.

| gate | exit | result |
|---|---|---|
| `npm run export:source -- --dry-run --keep-stage` (run 1) | 0 | keys above; dirty WARNING naming the 6 modified tracked files; one `derived source not tracked yet: release-source/README.md` WARNING |
| same, run 2 | 0 | `files:` and `tree:` identical (only `stage_dir:` differs) |
| `npm run type-check` | 0 | `tsc -b --noEmit` |
| `npm run lint` | 0 | `eslint .` |
| `npm run test -- --run` | 0 | Test Files 137 passed (137); Tests 3546 passed (3546) |
| `npm run check:prefix` | 0 | `[check-prefix] clean: 0 hits (1034 files scanned, 31 binary skipped)` |
| in-process sweep of the 4 new untracked files (`loadContract(rootDir)`, `findLineHits(line, rows, rules)`; signatures re-read, unchanged) | 0 | 0 hits each |
| five-pattern `rg -F` over `scripts/export-source.mjs` (`exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true`) | n/a | 0 hits each; one `execFileAsync(` call site |
| `jq . .context/praxis/config/commands.json > /dev/null` | 0 | |
| free-only clone `npm ci` (plain, no flags) | 0 | 1271 packages; no ERESOLVE; `npm ls @types/node` exit 0 |
| free-only clone `npm run check:prefix` | 0 | skip line + clean (891 files) |
| free-only clone `npm run test -- --run` | 0 | 134 files; 3353 passed, 2 skipped (3355) |

No `--legacy-peer-deps` was used anywhere in this iteration.

## Acceptance Reasoning (node-build-script.md)

- **Source enumeration and hard-exclude set**: `git -C <repo> ls-files -s -z` for the monorepo, `docs-site`, `marketing-site` (prefixed); hard-exclude guard over the include set (`.git`, `node_modules`, `vendor`, `.env`, `.env.<x>` but `.env.example`, `*.log`) fails closed; absence in the stage asserted by `find` (0 lines) and by the 24-path absence list above.
- **Build's real input set**: does not apply, because this task builds nothing (no bundler, no CSS scan); psl-4-2 applies it to the reproducibility gate.
- **Subprocess discipline**: execFile only (`import { execFile }`, `promisify`), args array (`['-C', repoDir, ...args]`), no shell option, no Sync variant; one call site `gitIn()` (the `execFileAsync('git', …)` line, `maxBuffer: MAX_BUFFER` = 32 MB imported from assemble-release-mirror.mjs); the policy comment with the call-site count sits directly above `const execFileAsync`; stdin carries the NUL-separated path list; the five-pattern sweep returned 0 hits this iteration.
- **Throwaway-copy isolation**: the stage is `mkdtemp(os.tmpdir()/export-source-)`, `assertOutsideRepo` before creation (probe path) and after; content comes only from `git checkout-index` and `git cat-file blob`; every staged file re-verified against its index blob id and mode; the status of each repo is re-read at the end and must equal the start (observed equal in both runs); the stage is removed in a `finally` after every value is computed, kept only with `--keep-stage`.
- **Generated artefact gitignore and idempotence**: the report `build/export-source/dangling-links.txt` is `!! build/`; the stage is outside the repo; two runs give identical `files:` (18371) and `tree:` (`ad0fe835…165b`).
- **Build-hook phase**: does not apply, because the script wires into no framework hook.
- **Standalone entry point**: `import.meta.url === pathToFileURL(process.argv[1]).href` with the `process.argv[1] &&` guard; `npm run export:source -- --dry-run --keep-stage` fired it (exit 0, twice this iteration); the test's subprocess case runs it with `node <script> --nope` (exit 2).
- **Docker activation**: does not apply (nothing is activated).

## Iteration-1 deviation D2, revisited

Iteration 1 recorded D2: Step 5.7's `npm ci` failed with ERESOLVE, the step was recorded FAILED and escalated, and the rest of Step 5.7 ran on a diagnostic `npm ci --legacy-peer-deps` install (`pre_approved: false`, `budget_counted: true`). In this iteration the cause is fixed upstream by the maker-chosen option 1 (psl-4-1a, `2a03a11d`), Step 5.7 ran exactly as the prompt prescribes with a plain `npm ci` (exit 0), and no gate's evidence in this handoff rests on `--legacy-peer-deps`. The delivered work therefore contains no substitution, so D2 is withdrawn and not re-listed below. The iteration-1 record stays in `generator-result-1.md` as history. Whether iteration 1's budget count stands is the orchestrator's call; my view is that it should not count against this task's final record, because the blocker was a pre-existing defect outside the task's boundaries, it was escalated rather than worked around, and the prescribed check now passes.

## Deviations

- D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped. The plan's transform line also dropped the jobs lines; the spec requirement ("keeps every root rule that hides secrets and personal files") wins. Sanctioning prompt line: "Keep the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`) … Record it as a pre-approved deviation from the plan in your Deviations section (`pre_approved: true`, `budget_counted: false`)."
  - pre_approved: true
  - budget_counted: false

## Coordination notes

- For psl-4-2: add `release-source` to `check:prefix`'s `DOMAIN_ROOTS` and decide whether it joins `FREE_ONLY_OPTIONAL_ROOTS` (the export excludes `release-source/`, so a free-only checkout lacks it) once the placeholder is tracked.
- For psl-4-2: the manifest's `privacy` section (root `.env` keys `EXPORT_PRIVACY_VALUES`, `FREEMIUS_PRO_SECRET_KEY`; `site/.env` `scan` and `not_scanned` lists from `site/.env.example`; a `site/.env` key in neither list fails closed; `git_config.not_scanned` `user.email` with `must_match: users.noreply.github.com`, fail closed without printing when it does not match; `min_value_length: 8`) and `reproducibility` (`channel: github`, `release: '1.0.1'`, `asset_url`, `asset_sha256 5c5346f7…1842`). `compileManifest` only checks both are mappings; validate their shape in psl-4-2.
- For psl-4-2: the publish mode must refuse staged-but-uncommitted bytes (status column X not blank) and an untracked or intent-to-add derived source (today one `WARNING: derived source not tracked yet` line; make it a failure), and keep a working-tree-only change (X blank, Y set) a warning. The status items are already parsed per repo (`trackedStatus`, `xy`).
- For psl-4-2: reuse the stage API, `exportSource({ repoRoot, manifestPath, tmpRoot, reportPath, keepStage, out, err })` returning `{ files, tree, included, excluded, derived, danglingTargets, danglingRefs, stageDir, … }`; run the gates on `stageDir` with `keepStage: true` and remove it afterwards, or move the gates inside the `try` before the `finally`.
- For psl-4-2: plain `npm ci` (no flags) now exits 0 in a free-only clone of the export at `2a03a11d` (this handoff, Step 5.7), so the reproducibility gate's clone step uses plain `npm ci`; this supersedes iteration 1's "npm ci cannot run in a clean clone today" note.
- For psl-4-2: the open `[psl-1-6 → psl-4-2]` spot-check-free note: the free fixtures `post-types/post.yaml` and `post-types/sek_e2e_test.yaml` (included) list the `kitchen-sink-premium` and `mass-migration-test` sections, which the export excludes (D12), so a free-only Playwright run sees those handles missing.
- For psl-4-3: the README must tell a free-only reader to pass `SITE=free` to every Make target (the Makefile default stays `SITE ?= premium`, plan P3); `release-source/README.md` replaces the placeholder; the dangling-link report is `build/export-source/dangling-links.txt` (37 targets, 1758 refs at this run), which the README's "what is excluded" section can explain at the level of kinds; the clean-clone instructions use plain `npm ci` (proven in this iteration's free-only clone); `.ignore` ships with a comment that describes the monorepo's nested-repo layout.
- For psl-4-review: the mention rule reads repo-relative paths only, so partial mentions such as `specs/archive/go-live/…` or the pre-archive `.context/praxis/specs/premium-architecture-and-section-tools/` path are not counted (the inventory counted 294 files citing that spec by name; the report shows 2). A judgement call, documented in the script header.
- For psl-4-review: `package.json`'s new `export:source` script names an excluded file, so `npm run export:source` in the public repo fails with a missing module (it is in the dangling report under `scripts/export-source.mjs`); the plan's P3 tolerance was not applied to it, as the prompt said to change nothing else in `package.json`.
- For psl-4-review: the script adds two checks the prompt did not name, both fail closed: the staged bytes and modes are re-verified against the index blob ids, and the source repositories' status must be unchanged at the end of the run.
- Closes the first clause of the open `[psl-1-6, re-carried → psl-4-1]` note: `docker/premium-site/` and `docker/pro-sandbox/` are classified `exclude` (rule docker-premium) and absent from the stage; the Makefile clause is routed to psl-4-3 above; `docs-site/` ships, so `check:docs-links` works from a clone.
- Closes `[psl-4-1a → psl-4-1]`: Step 5.7's free-only clone `npm ci` ran with no flags on the committed `overrides` hunk and lockfile and exited 0.

## Lessons applied

- `nested-repo-extraction-inheritance-breaks`: the nested sites are walked through their own `git ls-files` (and asserted to be their own git top level, so `git -C docs-site` cannot silently resolve the monorepo); every search of them used an explicit path (the reconciliation's `git -C docs-site ls-files` and `git -C marketing-site ls-files`); the exported `.gitignore` drops exactly the two rules that would hide them; the free-only clone's `status --ignored` (0 lines) proves nothing in the stage is ignored by the exported or shipped ignore files; the root-suite-coupling facet drove the free-only skip guards in `check-prefix-sweep` (one logged line each, never a change to what the monorepo run asserts), and the clone's suite needed no new guard.
- `subprocess-injection-via-args-array`: one `execFileAsync` call site with an args array, no shell, no Sync, `maxBuffer` 32 MB, the policy comment with the call-site count in the header; the five-pattern `rg -F` sweep returned 0 hits (re-run this iteration).
- `fixture-isolation-for-round-trip-tests`: every test builds scratch git repos under `mkdtemp` (removed afterEach), `git -C <scratch>` with a `--show-toplevel` assertion before the first `add`; the real tree is only read (the real manifest and the real `completed.yaml`); the stage itself is the throwaway copy, and the free-only clone ran in it under the fenced rehearsal exception with `--show-toplevel` asserted equal to the stage's realpath.
- `enumerate-then-reconcile-for-completeness-contracts`: the classification was re-reconciled at the new HEAD against an inventory-independent `git ls-files` enumeration (21,461 paths, 121 entries, each tallied by rule through the pure classifier, 0 unclassified or double-matched); the only count that moved is praxis-specs (+14 psl-4-1a and session-025 records, included by P7). Iteration 1's reconciliation surfaced the nine research files the inventory never named and the tracked-but-ignored `.gitkeep`; every disposition lands in the committed manifest.
- `out-of-scope-validation` (carried from iteration 1): iteration 1 recorded the `npm ci` step FAILED rather than passing it with a caveat and escalated it; iteration 2 passes the step only because the prescribed command now exits 0, with no substitute.
- `agent-git-discipline`: no write-capable git against the monorepo or a nested repo; write-capable git only in the kept stage under the fenced rehearsal exception (`git -C`, `--show-toplevel` asserted, local identity, removed afterwards).
