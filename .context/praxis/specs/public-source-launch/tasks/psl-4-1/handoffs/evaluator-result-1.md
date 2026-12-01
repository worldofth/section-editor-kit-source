verdict: pass
export_files: 18371
export_tree: ad0fe8357ea80fd0d3dc72377d0098f6b2dcdbf13a220ddb79ab6222564b165b
reproduces_generator: yes (files, tree, included 18370, excluded 3091, unclassified 0, derived list, dangling 37/1758 all equal the generator's header; HEAD 2a03a11d unchanged, no tracked byte moved between runs)
deterministic: yes
unclassified: 0
reconciliation_disagreements: 0
mutations: passed 10 / 10
free_only_clone: overlaid paths 7 (6 modified tracked files + README.md from release-source/README.md); check:prefix exit 0 (skip line printed; 891 files scanned, clean: 0 hits); test exit 0 (134 files; 3353 passed, 2 skipped, 3355); !! lines 0 after add -A and commit (npm ci exit 0, plain; only build outputs of npm ci and the test run appear as `!!` afterwards)

# Evaluator Result: psl-4-1 (iteration 1 of the evaluator; generator iteration 2)

status:
  typecheck: passed
  lint: passed
  test: passed
  check-prefix: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

Scratch dir: `/tmp/tmp.pZ7KKe3ysm` (outside the repo). Kept stages `/tmp/export-source-Go4VUF` and `/tmp/export-source-oXn7ZB` deleted at the end (realpath checked under `/tmp/export-source-*`; glob matches nothing afterwards).

## Phase 1: mechanical checks

| # | command | exit | result |
|---|---|---|---|
| 1a | `npm run type-check` | 0 | clean |
| 1b | `npm run lint` | 0 | clean |
| 1c | `npm run test -- --run` | 0 | Test Files 137 passed (137); Tests 3546 passed (3546). `scripts/export-source.test.ts` 88 tests ran; `scripts/check-prefix-sweep.test.ts` 62 tests ran |
| 2a | `npm run check:prefix` | 0 | last line `[check-prefix] clean: 0 hits (1034 files scanned, 31 binary skipped)`; no skip line (monorepo); `release-source` not in DOMAIN_ROOTS |
| 2b | in-process sweep of the 4 new untracked files | 0 | `scripts/export-source.mjs`, `scripts/export-source.test.ts`, `scripts/export-source.manifest.yaml`, `release-source/README.md`: each `0 hits` |
| 3 | `jq . commands.json > /dev/null` | 0 | valid; `.validation["export-source"]` = `npm run export:source -- --dry-run` |

No red check, so no baseline triage was needed.

## Phase 2: the staging audit

**2a. Real dry run, twice.** Exit 0 both times. Run 1 `files: 18371`, `tree: ad0fe835…165b`, `included: 18370`, `excluded: 3091`, `unclassified: 0`, `derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE`, `dangling_targets: 37`, `dangling_refs: 1758`. Warnings: the dirty-tree WARNING (six modified tracked files) and exactly one `derived source not tracked yet: release-source/README.md; README.md not written`. Run 2: `files:` and `tree:` identical (only `stage_dir:` differs). Every value equals the generator's header.

**2b. Independent reconciliation.** I enumerated 21,461 tracked paths (21,215 monorepo + 153 docs-site + 93 marketing-site) with `git ls-files` per repo, wrote my own classifier from D12 and the inventory (a script in my scratch dir, no read of the manifest), and compared every path with the staged file set (`find -type f`): my class include 18,370 / exclude 3,091, **0 disagreements**, and the only staged file that is not a tracked path is the derived `LICENSE`. By name, all present or absent as D12 requires: absent `pro/`, `operations/`, `.context/jobs/`, `.frameworks/jobs/`, `.claude/skills/jobs/`, `plans/jobs/`, the Pro plugin, the six Pro scripts, `tests/e2e/premium/`, the premium fixtures and `setup-premium.setup.ts`, `docker/premium-site/`, `docker/pro-sandbox/`, the three excluded spec folders, the go-live and premium research files, the two excluded diagrams, both discovery files, the five `git-stat-recent.txt`, the inventory, the export tooling, `release-source/`, the root `README.md` (derived source untracked); present `release-pipeline.md`, `scripts/prefix-rename/`, `.context/praxis/specs/public-source-launch/`, `docs-site/.gitignore`, `docs-site/.nvmrc`, `marketing-site/.gitignore`, `marketing-site/.github/`, `release-mirror/.github/`. Per-group counts (247 second-level groups) matched the generator's table where compared (for example `.context/praxis/specs` 17,985 = 15,216 + 2,769).

Four flagged fixtures, reference search re-run (`rg -n --hidden -F <basename> tests site scripts playwright.config.ts`): `sek_descent_test.yaml` and `sek_e2e_test_tabs.yaml` are named by the free mu-plugin (`tests/e2e/mu-plugin/sek-e2e-fixtures.php` lines 101 and 122, "Config file:" comments), so include is right; `migrations-descent-section.yaml` has no free reference beyond the descent post type's `sections:` list (include, as the generator recorded); `global.yaml` is referenced only by `tests/e2e/shared/regression-test-evidence*.md` (premium Chain 5), so exclude is right.

**2c. Secrets.** Forbidden-name `find` over the stage: 1 line, `site/.env.example` (a tracked example file; names keys only; judged fine). No `.env`, `playwright/.auth`, `test-results`, `node_modules` or `build` path. `find -name .git`: 0.

**2d. Index-only staging on the real tree.** `src/main.tsx` (clean, untouched): staged bytes `cmp` equal `git show :src/main.tsx`. `package.json` (modified in the working tree): staged bytes `cmp` equal `git show :package.json` (exit 0) and differ from the working-tree file (byte 828, line 16: the `export:source` line).

**2e. Transforms by content.**
- `.gitignore`: loses exactly lines 52-57 (the three-line comment block, `/docs-site/`, `/marketing-site/`, one blank line). Kept: `.env`, `*.local`, `playwright/.auth/`, `test-results/`, `/build/`, `node_modules`, `dist`, `plans/jobs/untracked/*` (line 44), `.context/jobs/subjects/` (line 45).
- `.claude/CLAUDE.md`: one-line diff, `, or \`/jobs <route> [args]\`` removed and "`/praxis <route>` or `/discovery <route> [args]`" left; `rg -n -i -e '^### jobs' -e 'jobs/routes\.md' -e '/jobs '` exit 1.
- `.frameworks/README.md`: diff 39,44d38 = the `### jobs` heading through its trailing blank line; same `rg` exit 1.
- `completed.yaml`: three hunks (101-121, 1226-1327, 1888-1977), 213 lines deleted, 0 added; parses with js-yaml: 56 entries before, 53 after, dropped exactly `premium-architecture-and-section-tools`, `jobs`, `go-live`; the 53 kept entries deep-equal their originals.
- `LICENSE`: `cmp` with `git show :site/web/app/plugins/section-editor-kit/LICENSE` exit 0.
- `README.md`: absent in this run (untracked source warning). I relied on the generator's scratch test, re-run by name: `npx vitest run scripts/export-source.test.ts -t README` exit 0, 7 passed, 81 skipped. I also overlaid the working-tree `release-source/README.md` as `README.md` in the clone check (2e3).

**2e2. Tracked-but-ignored.** Monorepo: 1 path, `site/web/app/themes/.gitkeep` (rule `tracked-but-ignored`, exclude; not in the stage). docs-site 0, marketing-site 0.

**2e3. Free-only tolerance and clone.** Code review of the diff: `FREE_ONLY_OPTIONAL_ROOTS` is exactly `site/web/app/plugins/section-editor-kit-pro`, `pro`, `operations`; the skip happens only when `PRO_PLUGIN_MAIN` is absent and only for those roots (`fatal` keeps every other missing root, exit 2; the new test with `src` missing in a free-only tree pins it); one skip line naming the roots; the anchor test skips only anchors whose file is absent and starts with an optional root or `tests/e2e/premium/`; the `sekattr` anchor moved to `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` in content-anchor form and a test forbids a `README.md ::` anchor. Clone: overlay the working-tree bytes of the six `git diff --name-only` paths (all classified include: `commands.json`, `handoffs/index.yaml`, `package.json`, `check-prefix-sweep.mjs`, its test, `allowlist.yaml`) plus `README.md`; this equals the generator's list of 7 (the `handoffs/index.yaml` entry is expected bookkeeping). Throwaway repo in the kept stage under the fenced exception (local identity, `commit.gpgsign false`, `--show-toplevel` equal to the stage realpath): `add -A`, commit exit 0, 18,372 tracked, `status --porcelain --ignored` 0 lines. `npm ci` exit 0 (plain). `npm run check:prefix` exit 0 with `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations` and `clean: 0 hits (891 files scanned, 31 binary skipped)`. `npm run test -- --run` exit 0, 134 files, 3353 passed, 2 skipped (3355). After the tests `status --ignored` shows only build outputs (`node_modules/`, `playground/.astro/`, `playground/dist/`, `playground/node_modules/`, `playground/public/icons/`, `playground/src/generated/`), which are expected outputs, not export content.

**2f. Dangling-link report.** `build/export-source/dangling-links.txt` exists in the repo (not the stage); header `targets: 37`, `refs: 1758` equal the printed totals. Spot checks: `.context/praxis/diagrams/architecture/release-pipeline.md:29` names `operations/release-wporg-svn.md` (target `operations/`); `.context/praxis/specs/public-source-launch/progress/session-010.md:31` names `scripts/pro-sandbox.sh`; `.context/praxis/specs/archive/plugin-directory-submission/tasks/pds-998-1/handoffs/task-creation-review-2.md:151` names `.context/jobs/subjects/`. Control: `.frameworks/README.md` links `brand/routes.md` (staged, included), and `brand/routes.md` appears nowhere in the report.

**2g. Subprocess sweep.** The five-pattern `rg -F` over `scripts/export-source.mjs`: exit 1, zero hits (the header comment describes the policy without the call syntax). `git status --porcelain --ignored -- build/export-source`: `!! build/`.

**2h. Mutation set** (own scratch git repos under my scratch dir, `git -C` with `--show-toplevel` asserted; driven through the module's `run()`; expected written in the script before the run).

| # | mutation (quoted) | expected | actual | |
|---|---|---|---|---|
| 1 | tracked `newtop/n.txt`, no rule | exit 1 before any stage, path listed | exit 1; `unclassified (newtop): newtop/n.txt`; the scratch tmpRoot stayed empty (no `export-source-*` dir) | pass |
| 2 | tracked `aaa/1.txt` and `zzz/2.txt` | both listed | both lines printed, then `2 unclassified and 0 multiply matched … Nothing was written.` | pass |
| 3 | extra rule `again` (`paths: [src/a.ts]`) | exit 1, both ids | exit 1; `matched by 2 rules (src): src/a.ts [src, again]` | pass |
| 4 | tracked `lib/.github/x.md` and `lib/.hidden` under included `lib/` | included (header: `dir/` takes dot segments) | exit 0; both staged | pass |
| 5 | `INDEXED` staged, then worktree rewritten to `WORKTREE` | stage holds `INDEXED`, dirty WARNING | staged bytes `INDEXED\n`; one WARNING | pass |
| 6 | untracked `src/untracked.ts`, gitignored `src/ignored.ts` | absent | both absent, exit 0 | pass |
| 7 | `completed.yaml` without the premium entry | named transform failure | `completed.yaml: entry "premium-architecture-and-section-tools" found 0 times (expected exactly once)`, exit 1 | pass |
| 8 | `.frameworks/README.md` with `### jobs` twice | named transform failure | `heading "### jobs" found 2 times (expected exactly once)`, exit 1 | pass |
| 9 | `tmpRoot` = `<repo>/inside`; also a symlink path into the repo | refused, nothing created | exit 2 `the stage directory must be outside the repository: MIRROR_INSIDE_REPO …`; neither dir created (the symlinked form also refused) | pass |
| 10 | real manifest classify of 8 paths | exclude x5 (`pro/src/main.tsx`, `operations/README.md`, `scripts/export-source.mjs`, `release-source/README.md`, `README.md`), include x3 (`src/main.tsx`, `docs-site/.gitignore`, `release-pipeline.md`) | exactly one rule each, classes as expected | pass |

## Phase 3: qualitative review

No blocking findings.

- **One classification, fail closed.** Exactly-one-rule semantics in `classifyAll`; unclassified and multiply matched paths stop before `mkdtemp` and every offending path prints (mutations 1-3). `rg -n -i 'password|secret|key'` over the manifest hits only key names (`DB_PASSWORD`, `*_KEY`, `*_SALT`, `FREEMIUS_PRO_SECRET_KEY`), `key:` field labels and the reason prose; no value.
- **Reasons** are specific (D12, an inventory section, a plan decision, a concrete mechanism such as the `site/.gitignore` `web/app/themes/*` rule).
- **Privacy section.** Root `.env` keys `EXPORT_PRIVACY_VALUES`, `FREEMIUS_PRO_SECRET_KEY`; nine scanned `site/.env` keys and five `not_scanned` with reasons; together they equal the 14 keys of the tracked `site/.env.example`; `git_config.not_scanned` `user.email` with `must_match: users.noreply.github.com`; `min_value_length: 8`. `reproducibility`: `github`, `1.0.1`, the asset URL, `asset_sha256 5c5346f7…a61842`.
- **Dot-path behaviour** is in the header and pinned by tests and by my mutation 4. `git diff package.json` shows only the `export:source` line (no new dependency; `js-yaml` already existed).
- **Transforms** are located by content and fail closed on a missing or doubled anchor (mutations 7, 8); no line-number anchor in the code.
- **Headers** carry the CLI, exit codes, index-only staging, dirty-tree warning, `--keep-stage`, report path and the psl-4-2 handoff.
- **commands.json** note and token match the script (read in full against the code).
- **Forward references.** The generator handoff has `For psl-4-2:` and `For psl-4-3:` entries; the `SITE=free` README instruction is routed to psl-4-3.

Non-blocking observations (no action required for the verdict):
1. `package.json` `export:source` names an excluded file, so `npm run export:source` in the public repo fails (module not found). The generator routed this to psl-4-review; the prompt scoped `package.json` to that one line.
2. `.ignore` ships unchanged, with a comment that describes the monorepo's nested-repo layout (routed to psl-4-3).
3. The mention rule counts repo-relative paths only (`dangling_refs` 1758 understates partial path mentions); documented in the header and routed to psl-4-review.

## Phase 4: nothing else changed

`git rev-parse HEAD` = `2a03a11d7a5bb8943865cc3991373a9ceb3b724b` (unchanged). `git status --porcelain` before and after my run `diff` identical (the generator's intended six modified files, its untracked handoffs, `release-source/` and the three `scripts/export-source.*` files); docs-site and marketing-site `status --porcelain` empty. The only repo-side file I wrote is this handoff and `process-reflection-evaluator.md`; the dangling-link report in `build/` (gitignored) was regenerated by the dry run, as designed.

## Verdict

pass. Every mechanical check is green, the real dry run reproduces the generator's numbers and is deterministic, an independent D12 reconciliation agrees on all 21,461 tracked paths, the transforms are exact, the free-only clone installs and passes with plain `npm ci`, and all 10 mutations behave as expected.

verdict: pass
iteration: 1
