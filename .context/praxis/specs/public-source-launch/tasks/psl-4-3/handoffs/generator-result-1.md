readme_words: 1606
readme_links: relative 24, all included: yes; absolute 4
publish_source_blocks: A-F; fences 7 (A 1, B 1, C 1, D 2, E 1, F 1); bash -n all 0: yes
accounts_j2: written; pass fence bash -n 0: yes
readme_clean_clone: npm ci 0; build:free 0; type-check 0; lint 0; test 0 (134 files, 3356 passed, 2 skipped, 3358 total)
free_stack_script: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack.sh; bash -n 0
voice: em-dash 0; banned stems 0 in the README (19 stems enumerated); the chapter holds only the contract's own "Block" and the path text "wp-component-editor" (see Self-checks)
check_prefix: 0; `[check-prefix] clean: 0 hits (1039 files scanned, 31 binary skipped)`
check_prefix_sweep_test: 0; 1 file, 65 passed (65)

# Generator Result: psl-4-3

## What was implemented

Three pieces of text, one script, and the index edits that register them.

1. `release-source/README.md` replaces psl-4-1's placeholder. It is story-led (D14): what SEK is with both site links and the public plugin repo; one developer plus the praxis workflow over about a year; the records are the history and git history is absent (D11); four kinds of excluded material with the dangling-link scale; `LICENSE` and `THIRD-PARTY.md`; a six-stop tour of the `live-preview-lifecycle` spec; and build and test instructions in two tiers (no Docker, then the free Docker stack for PHPUnit and `spot-check-free`). No wp.org, Freemius, private repo names, personal email or excluded path appears.
2. `operations/publish-source.md` is a new chapter, status `unproven`, `unrun_blocks: [A, B, C, D, E, F]`, with blocks A to F and a `## Reference: Re-export`.
3. `operations/accounts.md` Block J2 (create and harden `worldofth/section-editor-kit-source`), after Block J, with an anonymous API Pass fence. Frontmatter `unrun_blocks` is now `[F, J2, K]`.
4. `operations/README.md`: the `publish-source.md` row, the `accounts.md` row (J2 added to the description and to its not-yet-run cell), "The four repositories" renamed "The repositories" with a source-repo row, the flow sentence, and the table note's "Last set by" sentence.
5. `handoffs/free-stack.sh`, the maker-run Docker proof for the gate (not run by me).

Design decisions that were not obvious from the prompt:

- The Docker instructions use `make wp-cli SITE=free CMD='core install …'`, not `make wp … --url=…`. `docker/README.md` shows the second form, but GNU make would read `--url=…` as its own option (the same reason `docker/README.md` itself warns that `make wp … --status=active` fails); `wp-cli` is the Makefile target written for flags (`Makefile:42`).
- The php containers carry no Node (`docker/free-site/php/Dockerfile` installs Composer and WP-CLI only), so the Sage theme's built assets are built on the host with `npm ci` and `npm run build` in `site/web/app/themes/sage`. Whether the Playwright tests strictly need those assets is unproven; the gate settles it (it is one of the README sentences quoted below).
- The README does not claim the compose file's certificate resolver works anywhere else: `docker-compose.yml:23` names a resolver `cloudflare`, so the README says to change that label if the reader's Traefik names its resolver differently.
- Publish-chapter Block D's two `git` calls that read ignore rules use `-c core.excludesFile=/dev/null`, the same override the gate's ignore-parity probes use, so a maker's global ignore file cannot hide a file from `git add -A`.
- `<DRY_EXECUTABLES>` and `<MONOREPO_HEAD>` are placeholders beyond the prompt's list; the first lets Block D check the `executables:` key, the second lets Block D refuse a monorepo that moved since Block A.

## Predecessor read (lesson `handoff-runtime-read`)

Read live: `psl-4-1/handoffs/generator-result-2.md` and `evaluator-result-1.md`, `psl-4-2/handoffs/generator-result-3.md` and `evaluator-result-1.md`, `progress/session-030.md` (the register).

psl-4-1 Deviations (generator-result-2.md, Deviations): "D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped." (`pre_approved: true`, `budget_counted: false`). Effect here: none on the three texts; it means the exported `.gitignore` still hides jobs paths, so Block D step 2's `status --porcelain --ignored` check (no `!!` line) holds only because those paths are absent from the stage, which `npm run export:source`'s `ignore_parity` gate proves.

psl-4-1 `For psl-4-3:` (generator-result-2.md:305): "the README must tell a free-only reader to pass `SITE=free` to every Make target (the Makefile default stays `SITE ?= premium`, plan P3); `release-source/README.md` replaces the placeholder; the dangling-link report is `build/export-source/dangling-links.txt` (37 targets, 1758 refs at this run), which the README's 'what is excluded' section can explain at the level of kinds; the clean-clone instructions use plain `npm ci` (proven in this iteration's free-only clone); `.ignore` ships with a comment that describes the monorepo's nested-repo layout." Effect: all four honoured. The real counts at this run are 37 targets and 1964 references, so the README says "about 2,000 references pointed at 37 excluded paths", not the stale 1758.

psl-4-2 Deviations (generator-result-3.md:353-365): D1 "In iterations 1 and 2, after each prescribed `decision: needed` stop, I ran diagnostic gates so that every open item reached the maker at once" (`pre_approved: false`, `budget_counted: false`) and D2 "The reference asset's `section-editor-kit/dist/` is read in memory, from the sha-verified ZIP, by the script's own ZIP reader" (`pre_approved: false`, `budget_counted: false`). Effect: none on the texts; D2 is why the chapter's Block B Pass asserts `dist_equal: yes` and `equals manifest: yes` instead of unzipping anything.

psl-4-2 `For psl-4-3:` (four lines, generator-result-3.md:325-330): THIRD-PARTY.md linked (done, README links it twice); `--dry-run --keep-stage` prints `stage_dir:` and `clone_dir:` (used, see the clean-clone run below); Block F re-scans with `--privacy-scan <clone>` (done, exit 0, 1, 2 and key-names-only as built); the `spot-check-free` run is mine (done as `free-stack.sh`, to run at the gate). All four open `→ psl-4-3` notes in `session-030.md:141-147` and `:177,183` are addressed by these items.

Real flag names, printed keys and exit codes (verified against `scripts/export-source.mjs` header lines 19-50, 161-190, 290-320): `--dry-run [--keep-stage]`, `<source-wc>` (publish mode), `--privacy-scan <dir>`; keys `files`, `tree`, `git_tree`, `tracked`, `executables`, `unclassified`, `dangling_targets`, `dangling_refs`, `privacy`, `ignore_parity`, `npm_ci`, `build_free`, `reference_zip_sha256`, `dist_files`, `dist_equal`, `wc_removed`, `wc_written`, `wc_tree`, `stage_dir`, `clone_dir`; exits 0, 1 and 2.

## Files changed

- `/data/projects/wp-component-editor/release-source/README.md` : the public README (1606 words); replaces the placeholder.
- `/data/projects/wp-component-editor/operations/publish-source.md` : new chapter (Blocks A to F plus `## Reference: Re-export`).
- `/data/projects/wp-component-editor/operations/accounts.md` : Block J2 inserted before Block K; frontmatter `unrun_blocks: [F, J2, K]`. Nothing else in the file.
- `/data/projects/wp-component-editor/operations/README.md` : table rows, "The repositories" section with the source-repo row, the flow sentence, the "Last set by" sentence.
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack.sh` : the gate script (new, untracked, not run).
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/generator-result-1.md` and `process-reflection-generator.md` : this handoff and the reflection.

Not changed: `scripts/`, `release-source/THIRD-PARTY.md`, the plugins, the nested repos. No git command other than read-only `git status`, `git ls-files`, `git config`, `git rev-parse` and `git clone` into scratch (the stage was `git clone`d into the scratchpad; the clones are deleted).

## The README's section list

`# Section Editor Kit: source` (intro with both sites and the public plugin repo), `## The story`, `## The records are the history`, `## What is left out, and why`, `## A guided tour: the live preview lifecycle`, `## Build and test it` with `### PHPUnit and end-to-end tests` (four numbered steps: env files, start stack and install PHP dependencies with the theme build, install WordPress and activate, run the tests), `## Licence`.

## The tour's stops and link targets (all `.context/praxis/...`, all present in the export stage)

1. Spec: `specs/archive/live-preview-lifecycle/spec.md`. Notice: the Epistemic Humility section and the Assumption Validation Log; A8 ended "Refined" (a degraded, silent outcome).
2. Plan: `specs/archive/live-preview-lifecycle/project-plan.md`. Notice: Alternatives Considered (for example folding the A8 diagnostic into the client rewrite was rejected).
3. One task folder, `lpl-3-1`: `tasks/lpl-3-1/generator/prompt.md`, `tasks/lpl-3-1/evaluator/prompt.md`, `tasks/lpl-3-1/handoffs/generator-result-1.md`.
4. An evaluator catches a defect: `handoffs/evaluator-result-1.md` (verdict `iterate`: drag-reorder fired 2 destroy and 2 init hooks, root cause in `usePreview.ts` outside the task's scope), `generator-result-2.md` (human-approved surface amendment), `evaluator-result-2.md` (`verdict: pass`).
5. Phase review: `reviews/phase-3-review.md`. Notice: the independent browser run and finding M2 (the Refresh control became a dead button).
6. Lessons: `.context/praxis/lessons/content-equality-dirty-tracking-neuters-force-refresh.md` (its origin is M2), `.context/praxis/lessons/three-outcome-diagnostic-framework.md` (weight raised at this phase review), and `.context/praxis/templates/documentation/deviation.md` ("Surface-amendment authoring", whose two points cite `lpl-3-1`'s iteration 2 as origin, `deviation.md:476-482`).

## The two chapters' block lists

`operations/publish-source.md` (frontmatter `status: unproven`, `unrun_blocks: [A, B, C, D, E, F]`; Who, Pass and Record counts 6, 6, 6; every Record line ends "and any label or menu path that differed from this block."):

| Block | Who | Pass (summary) | Record (summary) |
|---|---|---|---|
| A Preflight (line 32) | maker or AI (local), read-only | exits 0; no staged-uncommitted line; prints branch, head, manifest `release:` line and latest `tag_name` | branch and full head (`<MONOREPO_HEAD>`), both releases, working-tree-only counts |
| B Dry run with every gate (73) | maker or AI (local) | exit 0; `unclassified: 0`; `privacy:` all `=0`; `ignore_parity ... all as expected`; `npm_ci`/`build_free` exit 0; `equals manifest: yes`; `dist_equal: yes`; `files` = `tracked` | `files`, `tree`, `git_tree`, `tracked`, `executables`, dangling totals, `privacy:`, `ignore_parity:`, `dist_*` |
| C Working copy (105) | maker (local) | exit 0; `branch taken:`; five settings with scope `local` | `<SOURCE_WC>`, which branch ran, `<GIT_USER_NAME>`, settings |
| D Export and commit (161), fences D1 and D2 | maker (local) | D1 `wc_tree` = `<DRY_TREE>` (and `tree`, `git_tree` match); D2 tracked and executables counts match, signed commit, noreply author, `HEAD^{tree}` = `<DRY_GIT_TREE>`, clean | `<SOURCE_COMMIT>`, `wc_*` lines, subject |
| E Push (232), irreversible | maker (local) | `remote main:` = `<SOURCE_COMMIT>`; Verified on GitHub | `remote main:` hash, Verified or not |
| F Verify (258) | maker or AI (local), read-only | API 200 and `private: false`; clone `HEAD` and tree match; `README.md`, `LICENSE`, `THIRD-PARTY.md` present; `pro`, `operations`, `.context/jobs`, `.env` absent; 0 non-noreply author lines; `--privacy-scan` exit 0 | clone head, `privacy:` line, author count |

Placeholders: `<SOURCE_WC>`, `<NOREPLY_EMAIL>`, `<SIGNING_KEY_PUBLIC_PATH>`, `<GIT_USER_NAME>` (go-live records named by file and key, never by value), `<MONOREPO_HEAD>`, `<DRY_TREE>`, `<DRY_GIT_TREE>`, `<DRY_TRACKED>`, `<DRY_EXECUTABLES>`, `<SOURCE_COMMIT>`.

`operations/accounts.md` Block J2 (line 498): Who `maker (web); maker or AI (local) for the read-only Pass block`; Pass paragraph at line 518 plus an anonymous API fence (repo 200, `"private": false`, issues, wiki, projects and discussions `false`, `has_pull_requests` printed, rulesets 200 must hold `main-protect`); Record at line 544 ends with the contract clause. Settings: public and empty, six features off, commit comments off, no release immutability, no tag ruleset, Actions disabled, Block J step 7's security settings (plus a rule that a push-protection block is a privacy finding, never bypassed), `main-protect` with restrict deletions, block force pushes, require linear history and require signed commits, and the About fields set after the first push.

## Self-check outputs

Schema conformance (publish-source.md): `rg -n '^## (Block|Reference)'` gives Block A (32), B (73), C (105), D (161), E (232), F (258) and `## Reference: Re-export` (306); `rg -c '^\*\*Who:\*\*'`, `'^\*\*Pass:\*\*'` and `'^\*\*Record:\*\*'` each print 6; the Record lines ending with the clause: 6 of 6; frontmatter has exactly `status` and `unrun_blocks`. J2 has Who, Pass and Record once each, the Record ending with the clause.

Runbook-chapter self-checks:

- (a) Block A's whole fence (read-only) ran against the real tree, exit 0 (output below). Block B's fence ran for real, exit 0, and printed the same values as the README dry run. J2's Pass fence ran against the real network: `repo API status: 404` then `repo API did not answer 200` (exit 1, the expected result before the repo exists), and a positive control (the same fence with the repo name swapped to the existing public plugin repo) exited 0 with all five `ok:` lines, `has_pull_requests: false`, rulesets 200 and both names. Blocks C, D, E and F change state or need the not-yet-existing repo, so only `bash -n` (all 8 fences, exit 0 after placeholder swap) applies. A pipe audit `rg -n '\|\s*(head|rg -q|grep -q)'` over both chapters' new text finds none in Block J2 or publish-source.md (the two `cat-file | rg -qF` pipes were rewritten to write to a file first). The Block A output:

```
working-tree-only changes in . (not exported): 3
operations/README.md / operations/accounts.md / release-source/README.md
working-tree-only changes in marketing-site (not exported): 0
working-tree-only changes in docs-site (not exported): 0
git user.email: a GitHub noreply address (not printed)
branch: main
head: e0470c7a24ff74b3217aeebe295ede9195653ce4
428:reproducibility: / release: '1.0.1' / asset_url: ...1.0.1/section-editor-kit.zip
latest release API status: 200
"tag_name": "1.0.1"
```

  Block B's printed keys (monorepo HEAD `e0470c7a`, tracked tree unchanged, uncommitted edits to the three operations/README files not in the stage): `files: 18433`, `tree: 7ec4789f4eb62e7e47f7b132f266929804d69938afbd06d6647c5d285ae6ebcd`, `unclassified: 0`, `dangling_targets: 37`, `dangling_refs: 1964`, `privacy:` ten sources each `=0`, `git_tree: 5fa37c3752a9e5d72ee8ee41362967436cae043a`, `tracked: 18433`, `executables: 10`, `ignore_parity: probes 26; all as expected`, `npm_ci: exit 0`, `build_free: exit 0`, `reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes`, `dist_files: 36`, `dist_equal: yes`. These are rehearsal values only: they move once this task's files and the progress records are committed.
- (b) Cited external rules. Block J2 cites no external page beyond Block J's: GitHub's anonymous API answering for a public repo's rulesets (Block J's own observation, restated in J2 as "answered `200` on Block J's run (a non-200 is recorded, not a failure)", and the positive control above re-observed `200`); push protection and "Disable actions" are restated from Block J step 6 and 7 without added claims. The one new claim, "a push-protection block names the file and the secret type", is stated as an instruction to stop and record, not as documented GitHub behaviour.
- (c) Pass lines against the plan's psl-4-4 verifier text (`project-plan.md` Phase 4, psl-4-4 Read-only verifier): the API's `private:false` (Block F fence), a fresh clone whose tree equals the rehearsal's (`rev-parse 'HEAD^{tree}'` = `<DRY_GIT_TREE>`), the privacy scan re-run over the clone (`--privacy-scan`), `README.md` and `LICENSE` present (plus `THIRD-PARTY.md`), noreply-only authors (awk count of non-noreply lines, 0), and no `pro/`, `operations/`, `.context/jobs/`, `.env` (four `[ -e ]` stops). All six are in Block F's Pass and fence.
- (d) Forward references. `operations/publish-source.md:312` (psl-6-5's re-export run and the successor spec, future runs of this chapter, not an unwritten chapter); `operations/accounts.md:502` and `:508` point at `publish-source.md` Block E, written here; nothing says another chapter is "written by a later task". One stale reference outside this task's edit boundary for the phase review: `operations/accounts.md:8` still says "the four-repo map", and its chapter opening does not list J2 among the blocks (the prompt limits accounts.md edits to Block J2 and its frontmatter). `rg -n -i 'four repositories|four-repo|four repos' operations` also hits `operations/release-wporg-svn.md:552`, which reads as the coincidental phrase, not the section name; no link anchors the renamed heading.
- (e) Status contract: `publish-source.md` frontmatter `[A, B, C, D, E, F]` equals its README cell "A, B, C, D, E, F"; `accounts.md` frontmatter `[F, J2, K]` equals its README cell "F, J2, K"; `release-free.md`, `release-pro.md` and the rest are unchanged.

Voice and the banned stems:

```
rg -n '\x{2014}' release-source/README.md operations/publish-source.md   -> no output, exit 1
rg -n -i -w <stem> release-source/README.md, one rg per stem, counts: solution 0, page builder 0, component 0, block 0, custom 0, content type 0, seamless 0, frictionless 0, effortless 0, easy 0, simple 0, powerful 0, robust 0, disrupt\w* 0, revolutionary 0, game-changing 0, innovative 0, smart 0, clever 0
```

The same sweep over `operations/publish-source.md` gives 0 for every stem except `block` (43, the handbook contract's own term in "Block A" headings, Who and Pass text; operations chapters are not marketing copy) and `component` (13, all the path text `wp-component-editor`, a code surface). Headings in the README are sentence case, and lists of three or more use the serial comma.

Truth per path (each README claim with the file and line that makes it true; first run versus re-export and free-only clone versus monorepo named where they differ):

| README claim | Cited source |
|---|---|
| Node per `.nvmrc` (v24.9.0) | `.nvmrc`; the clean clone ran under `node v24.9.0` |
| `npm ci` works from a clean clone with no flags | psl-4-1a; this run: `npm ci exit=0` in a fresh clone of the stage |
| `build:free`, `type-check`, `lint`, `test` | `package.json:9, 22, 24, 25`; this run's exits 0, 0, 0, 0 |
| tests with Pro cases log a skip line and pass | clean-clone test log: `[export-docs-links] site/web/app/plugins/section-editor-kit-pro/includes not found: skipping the Pro call-site scan (a free-only checkout has no Pro plugin)`; 3356 passed, 2 skipped. Holds in a free-only clone; in the monorepo the Pro cases run |
| `Makefile` defaults `SITE` to `premium`, so `SITE=free` on every target | `Makefile:1` |
| `docker network create traefik`, `docker volume create shared_composer_cache` | `docker-compose.yml:19, 28, 99-101` (external `traefik` network, external volume named `shared_composer_cache`); `docker/README.md:24-30` for the network. The volume command is mine, derived from `external: true` |
| nginx publishes no port, so a proxy is the only way in | `docker-compose.yml:3-28` (no `ports:`; Traefik labels) and `docker/README.md:24-30` |
| compose asks for resolver `cloudflare` | `docker-compose.yml:23` |
| tests accept a self-signed certificate | `playwright.config.ts:91` (`ignoreHTTPSErrors: true`) |
| `APP_URL`, `DB_NAME`, `WP_HOME`, `WP_SITEURL` no defaults; `MYSQL_DATABASE` and `MYSQL_ROOT_PASSWORD` default to `wordpress_free` and `mysql8` | `docker-compose.yml:25, 38-39, 68-69, 92-93` |
| e2e base address from `WP_HOME`, optional `WP_BASE_URL_FREE` | `tests/e2e/shared/site-config.ts:11-12, 62, 115` |
| `site/.env` keys, `DB_HOST` commented out | `site/.env.example:3-11`; `site/config/application.php:93` (`DB_HOST` falls back to `localhost`, so it must be `mysql` for the compose network) |
| `make composer`, `composer-theme`, `test-setup`, `wp-cli`, `permalinks`, `isAccessible`, `test` | `Makefile:30, 33, 151, 42, 49, 87, 138` |
| `make wp-cli ... CMD=` instead of `make wp ... --url=` | `Makefile:42-47` (the target exists for flags) |
| php containers carry no Node | `docker/free-site/php/Dockerfile` (Composer and WP-CLI only) |
| `make test SITE=free` prints a skip line for the Pro suite | `Makefile:148` |
| `spot-check-free` depends on `setup-free`; no Pro projects without the Pro plugin | `playwright.config.ts:97-108`; `playwright.config.ts:25-31` |
| `export:source` entry in `package.json` points at an excluded script | `package.json:16`; psl-4-1's note; the manifest's `export-tooling` rule |
| about 2,000 references to 37 excluded paths | this run's `dangling_targets: 37`, `dangling_refs: 1964` |

Assumption (URL) probes (`curl -sS -o /dev/null -w '%{http_code}' -L`): `https://www.sectioneditorkit.com` 200; `https://docs.sectioneditorkit.com` 200; `https://github.com/worldofth/section-editor-kit` 200; `https://roots.io/salts.html` 200; `https://api.github.com/repos/worldofth/section-editor-kit/releases/latest` 200 (`tag_name` 1.0.1); `https://api.github.com/repos/worldofth/section-editor-kit` and `/rulesets` 200 (the J2 control). Future-state, recorded and never asserted as live: `https://github.com/worldofth/section-editor-kit-source` and its API URL answer 404 today, as expected before psl-4-4; `https://github.com/worldofth/section-editor-kit-source/commits/main` is the same repo. The README names none of the future URLs.

`check:prefix` and the in-process sweep:

```
npm run check:prefix -> exit 0, last line: [check-prefix] clean: 0 hits (1039 files scanned, 31 binary skipped)
operations/publish-source.md: 0 hits
release-source/README.md: 0 hits
operations/accounts.md: 0 hits
operations/README.md: 0 hits
npm run test -- --run scripts/check-prefix-sweep.test.ts -> exit 0, Test Files 1 passed (1), Tests 65 passed (65)
```

Dangling links in the README: 24 relative links, each checked two ways in `node -e` against the export classifier (`loadManifest` and `classifyPath`: every non-derived target classified `include` by one rule) and against the kept stage (`fs.existsSync` in `/tmp/export-source-tq3FDH`): all present, including `LICENSE` and `THIRD-PARTY.md`, which the transforms derive (the classifier returns no rule for them, the stage holds them). 4 absolute links (the two sites, the public plugin repo, roots.io). `rg -n 'wp\.org|wordpress\.org|Freemius|sek-marketing|sek-docs|wp-sections|@gmail' release-source/README.md` has no hit; no `operations/` or `pro/` path is named.

## The clean-clone run (non-Docker part)

`npm run export:source -- --dry-run --keep-stage` exited 0 (first call, in the background, log in the scratchpad). Printed `stage_dir: /tmp/export-source-tq3FDH` and `clone_dir: /tmp/export-source-clone-foOpgA`. A fresh `git clone -q` of the stage into the scratchpad (`--show-toplevel` equal to it, no `node_modules/`) ran the README's five commands in order:

```
npm ci exit=0
npm run build:free exit=0
npm run type-check exit=0
npm run lint exit=0
npm run test -- --run exit=0   (Test Files 134 passed (134); Tests 3356 passed | 2 skipped (3358))
```

The clone's `npm run check:prefix` also exited 0 and printed the free-only skip line R3-L5 asks for: `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations, release-source` then `[check-prefix] clean: 0 hits (891 files scanned, 31 binary skipped)`. The README does not quote this line (it only says tests log a skip line). The clone's `git status --short` was empty (nothing edited to make a command pass). All three directories (the stage, psl-4-2's kept clone, the readme clone) were deleted afterwards, each `realpath` under `/tmp` first. Note the stage holds the placeholder README (the stage reads the index, and my README is uncommitted); the instructions run were the five commands as written in the new README.

## The gate's invocation, and what it proves

The orchestrator makes a fresh `git clone` of a `--keep-stage` stage at the gate, outside the repo, then the maker runs one line:

```
bash /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack.sh <EXPORT_CLONE> > /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack.sh.log 2>&1; echo "exit=$?"
```

It prints `readme_docker_steps:`, `phpunit:`, `spot_check_free:` and (from the exit trap) `restored_dev_site:`; per-step logs land in `handoffs/free-stack-logs/`.

Proves: the README's Docker sequence runs end to end from a clean export clone with `SITE=free` on every Make target: `npm ci` and `build:free`; `make up`; `make composer`, `composer-theme`, `test-setup`; the Sage theme build; `permalinks`, theme and plugin activation; `isAccessible`; PHPUnit totals; the Playwright `spot-check-free` project with `setup-free` (counts of passed, failed, skipped, flaky); and that the monorepo free stack is restored afterwards (`make up`, `isAccessible`, a `curl -k` status of the free dev domain).

Does not prove (stated in the script header and for the gate announcement): (1) the host resources the README only describes, the external `traefik` network, the `shared_composer_cache` volume, the HTTPS proxy, the host name and the certificate resolver, which already exist on this host; (2) the README's two env-file instructions, because the script `cp`s the monorepo's two files into the clone (`docker/free-site/.env`, `site/.env`) and deletes them in the trap; they are judged by the keys `docker-compose.yml` and `site/.env.example` need; (3) the `core install` step, which is skipped when the reused dev database already holds WordPress (recorded as `core-install=skipped`); (4) whether the Sage theme build is strictly required. Also stated: bringing the stack up from the clone recreates the monorepo's `sek-free` containers on the clone's tree until the trap restores them; Docker creates a root-owned `docker/free-site/nginx/worktrees/` inside the clone (goes with the clone; if `rm` fails with EACCES, record it) and a root-owned empty `wp-component-editor-worktrees` beside the clone (left in place and recorded); the trap restores the active theme if the run changed it; one Playwright process only. I ran `bash -n` (exit 0) and nothing else: no Docker, no `make up`, no Playwright.

## The README sentences I am least sure of (human-gate rule (h), copy approval)

1. "The Sage theme renders the editor's preview, and the Playwright tests need its built assets. The php containers carry no Node, so build them on the host:" (README line 106). Unproven: the first half is inferred from `app.blade.php` using `@vite` and the preview using the theme; the gate run settles whether the build is needed.
2. "The compose file asks Traefik for a certificate through a resolver named `cloudflare`: if your Traefik names its resolver differently, change the `traefik.http.routers.sek-free-rt.tls.certresolver` label in [`docker/free-site/docker-compose.yml`](docker/free-site/docker-compose.yml). The tests accept a self-signed certificate." (line 76). True of the file, but whether editing the label is enough on another Traefik is something this host cannot prove.
3. "`site/.env` is the WordPress config. Copy [`site/.env.example`](site/.env.example) to `site/.env` and set `DB_NAME` to the same database name, `DB_USER` to `root`, `DB_PASSWORD` to the `MYSQL_ROOT_PASSWORD` you chose, `DB_HOST` to `mysql` (the database container; remove the comment marker on that line), `WP_HOME` and `WP_SITEURL` as above, and a fresh value for each key and salt (generate them at <https://roots.io/salts.html>)." (line 93). Derived from compose and Bedrock's config; the maker's own env file is not read by design, so the exact set of variables is not cross-checked against a working file.
4. "Links inside the records sometimes point at excluded material. They are left as written. At the first snapshot, about 2,000 references pointed at 37 excluded paths, and they appear as broken relative links." (line 37). The numbers are this run's (1964 and 37) and move with each commit of records; psl-4-4 should refresh the phrase at the first snapshot.
5. "Its finding M2 shows the fix from the last stop turning a Refresh control into a dead button, a side effect the phase's own diagnostic surfaced and the review recorded." (line 49). Paraphrased from `phase-3-review.md:136-151` and the lesson's origin line; the tour's other claims quote more directly.

## Acceptance Reasoning (Pass 1 of lesson `two-pass-acceptance-audit`)

Every spec requirement and D14 clause, mapped to the README section that meets it:

| Requirement or clause | Where met |
|---|---|
| D14 "story-led" | `## The story` opens the document after the two-sentence intro; the tour and instructions follow |
| D14 "the praxis records are the history" | `## The records are the history`, first sentence of its second paragraph and the link to `completed.yaml`/`active.yaml`/`.frameworks` |
| D14 "links both sites" | opening paragraph: `https://www.sectioneditorkit.com` and `https://docs.sectioneditorkit.com` |
| D14 "guided tour through the `live-preview-lifecycle` spec" | `## A guided tour: the live preview lifecycle`, six stops |
| D14 "No wp.org submission details" | zero hits for `wp.org`, `wordpress.org` and `Freemius` in the README (rg above) |
| Spec Req: "tells the build story" | `## The story` (about a year, praxis, what the repo holds) |
| Spec Req: "states that the praxis records are the history and why git history is absent" | `## The records are the history`: no project git history; the monorepo stays private and its history carries Pro and personal data; each publish is one snapshot commit (D11) |
| Spec Req: "lists what is excluded and why" | `## What is left out, and why`: four kinds, each with a reason; dangling links explained with this run's scale |
| Spec Req: "links both sites and the mirror" | opening paragraph links both sites and `https://github.com/worldofth/section-editor-kit` |
| Spec Req: "tours the live-preview-lifecycle spec" | the tour section |
| Spec Req: "build and test instructions that work from a clean clone" | `## Build and test it`: the five non-Docker commands proven in a fresh clone (all exit 0); the Docker steps proven at the gate |
| D13 GPL-2.0-or-later, root `LICENSE`; third-party keep their own licences | `## Licence` and the sentence in the excluded section; both link `LICENSE` and `THIRD-PARTY.md` |
| psl-4-1 note: `SITE=free` on every Make target; plain `npm ci` | stated at the start of `### PHPUnit and end-to-end tests`; `npm ci` with no flags |
| psl-4-2 note: link `THIRD-PARTY.md` | linked in the excluded section and the licence section |
| Spec Req: "export is re-runnable: a documented procedure, the same gates on every run, a new commit per run" | `operations/publish-source.md` Blocks A to F and `## Reference: Re-export` (every gate each time, one new signed commit per run); the README says each publish is one new snapshot commit |
| D11 commits authored with the maker's noreply address, one initial plus one per re-export | Block C sets the identity; Block D asserts the author equals `<NOREPLY_EMAIL>`; Block F counts non-noreply authors (0) |
| D15 re-export designed-for | `## Reference: Re-export` (psl-6-5 closure, successor spec, fail-closed new paths, release reference) |
| Plan P5 (`release-source/README.md` classified `exclude`, exported as `README.md`; chapter in excluded `operations/`) | the README is `release-source/README.md`; the chapter is `operations/publish-source.md`; both unchanged in classification |
| Maker decision at task creation: Block J2 here, free-stack run here | `operations/accounts.md` Block J2; `handoffs/free-stack.sh` |

Pass 2 prompts for the evaluator: re-read the README against the table (every row names a section that exists), re-run the five non-Docker commands in a fresh clone of a fresh stage, re-run Block A and the J2 Pass fence (and its 404 today), check each Record line ends with the contract clause, and check the status contract (e).

## For psl-4-4

- Run `operations/publish-source.md` Blocks A to F. Rehearsal values come from Block B's printed lines, not from this handoff: the values above (`files: 18433`, `tree: 7ec4789f…ebcd`, `git_tree: 5fa37c37…436cae043a`, `tracked: 18433`, `executables: 10`, `dangling_targets: 37`, `dangling_refs: 1964`) will move after this task and the progress records are committed (the README text, `THIRD-PARTY.md`, and this task's records enter the stage).
- Run `operations/accounts.md` Block J2 first (maker, web) to create the empty repo; its Pass fence returns 404 until then. Step 5 (About fields) follows Block E's first push.
- J2's settings: public, empty, no README/gitignore/licence; Wikis, Issues, Discussions, Projects, Sponsorships and Pull requests off; commit comments off; no release immutability and no tag ruleset; Actions disabled; private vulnerability reporting, Secret Protection with push protection, dependency graph and Dependabot alerts on; Dependabot updates off; `main-protect` with restrict deletions, block force pushes, linear history and signed commits, empty bypass.
- After the README is committed, check Block B's `dangling_targets` and `dangling_refs` against README line 37 ("about 2,000 references pointed at 37 excluded paths"); update the sentence in `release-source/README.md` (committed first) if they moved far.
- Block F's Pass expectations mirror the plan's verifier (see (c) above); the clone's HEAD must equal `<SOURCE_COMMIT>` and its tree `<DRY_GIT_TREE>`.
- The privacy gate reads `git config user.email` of the monorepo, not of the working copy; Block A checks it without printing.

## For psl-4-review

- `operations/accounts.md:8` still says "the four-repo map" and its opening list of blocks omits J2; the prompt limited this task to Block J2 and the frontmatter in that file. A one-line phase-closing reconcile edit, or leave and record.
- `operations/publish-source.md` Block D commit step: the "reversible until Block E" paragraph describes `git reset --hard` in the working copy; it was written for the maker's use, never run, and the review may prefer it removed.
- The README's Docker instructions are proven only at the maker's gate and only in the part the gate can reach; if the gate finds a defect, the README is the file to fix, and the chapter's `release-source/README.md` publication path means the fix ships with the next snapshot.
- `package.json`'s `export:source` entry (psl-4-1's open note) is now mentioned honestly in the README ("points at a script this repository does not have"); no code change was made.

## Deviations

None.

## Lessons applied

- `two-pass-acceptance-audit`: the Acceptance Reasoning table above is the Pass 1 map, enumerated from the spec's Public source snapshot requirements and D11, D13, D14 and D15, not from the README's headings; each row names the README section or chapter block that meets it, so the evaluator's Pass 2 can re-read the files and confirm the rows.
- `detector-must-not-contain-its-own-token`: the em-dash check is `rg -n '\x{2014}'`, an escape and not the glyph; both deliverables and this handoff were swept after writing, with 0 hits.
- `spec-assumption-verification`: every URL was probed (200 for the two sites, the public plugin repo, roots.io and the release API; the source repo's 404 recorded as future state, never asserted live); every command in the README was read from the Makefile, `package.json`, `docker/README.md`, `playwright.config.ts` or the compose file, and the one place `docker/README.md` was not followed (`make wp … --url=`) is explained above; the five non-Docker commands ran in a fresh clone.
- `trace-docs-claims-per-execution-path`: the Truth per path table cites the file and line behind each build, test, export and Docker claim, and names the path where it differs (free-only clone versus monorepo for the skip lines and the `SITE` default; first run versus re-export for Blocks C and D, which branch on a missing or existing working copy).
