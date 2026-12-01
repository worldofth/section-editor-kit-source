# Generator: psl-4-2 — Export gates: in-process privacy scan (P6), ignore-rule parity, reproducibility vs the 1.0.1 github release; asset-licence audit; publish-mode working-copy sync; flip A2, A6

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator adding the three export gates and the publish mode to `scripts/export-source.mjs`, which psl-4-1 built. After this task, a dry run proves the staged snapshot carries no secret or personal value, that its ignore rules still hide what the monorepo's root rules hide, and that a fresh clone of it rebuilds the free plugin's `dist/` byte for byte as published in free 1.0.1. The publish mode then syncs the gated stage into a source working copy for the maker to commit and push (psl-4-4). You also audit the licences of every bundled third-party or binary asset and write `release-source/THIRD-PARTY.md`. Follow `.context/praxis/templates/generator/node-build-script.md`, especially § The Five Load-Bearing Disciplines 1 to 4, **§ Enumerate the Build's Real Input Set** (the reproducibility gate is a reproducibility claim; lesson `build-input-set-is-what-the-toolchain-reads`), § Paired Release-Gate Checker Shape (scope rule (a): each gate's scan domain comes from its purpose, and its unread classes are listed and probed), § Acceptance Reasoning and § What You Do NOT Do. Follow `.context/praxis/templates/evaluator/prompt.md` § Bespoke Executable Phase "Secret checks" for everything that touches a secret value.

You run the task's gates yourself, sequentially, and record them in a `## Gates` section (the release-gate exception in `.context/praxis/templates/generator/general.md` § Boundaries); the evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. `FREE` = `site/web/app/plugins/section-editor-kit`.

## Why this task exists

Spec Requirements, Public source snapshot:

- "The privacy scan reads each sensitive value in memory, scans every byte of the export (including binaries), prints nothing but counts, and fails on any hit (lesson `secret-value-checks-run-in-process`)."
- "Ignore-rule parity: the exported `.gitignore` keeps every root rule that hides secrets and personal files and drops the rules that would ignore `docs-site/` and `marketing-site/`."
- "The reproducibility gate passes: a fresh clone of the export, `npm ci`, the free build, and a byte-compare of `dist/` against the release ZIP for its channel."

Plan P6: "The maker adds one key, `EXPORT_PRIVACY_VALUES` (comma-separated email addresses and any other personal literals), to the untracked root `.env` by hand. The export reads it in process with `FREEMIUS_PRO_SECRET_KEY` and every value in `site/.env`, never prints a value, and fails closed when the key is absent." The "every value in `site/.env`" clause was corrected by the maker at task creation (2026-11-27): psl-4-1's manifest names the `site/.env` keys to scan and the keys not scanned with reasons, because a whole-file scan would fail on the dev hostnames D12 accepts. D15: "the reproducibility gate compares against the current release for its channel." Assumptions A2 ("The free build is byte-reproducible from a fresh clone of the export") and A6 ("Every bundled asset in the include set … may be redistributed in a public repo") are this task's to flip (lesson `flip-avl-row-at-validating-phase-not-closure`). A5 flips at psl-4-4.

## Predecessor output: read live before you plan

Read the newest `generator-result`, `evaluator-result` and progress session of **psl-4-1** first (lesson `handoff-runtime-read`). Quote its Deviations section and its `For psl-4-2:` lines, and say how each changes this task. At task creation psl-4-1 had not run; its prompt asks it to build:

- `scripts/export-source.manifest.yaml` with `rules`, `transforms`, a `privacy` section (root `.env` keys `EXPORT_PRIVACY_VALUES` and `FREEMIUS_PRO_SECRET_KEY`; `site/.env` keys to `scan`: `DB_PASSWORD` and the eight `*_KEY`/`*_SALT` keys; `not_scanned` with reasons: `DB_NAME`, `DB_USER`, `WP_ENV`, `WP_HOME`, `WP_SITEURL`; `git config user.email`; `min_value_length: 8`) and a `reproducibility` section (`channel: github`, `release: 1.0.1`, the asset URL and its sha256);
- `scripts/export-source.mjs` with a dry run (`--dry-run`, `--keep-stage`) that classifies (fail closed), stages from each repo's index into an asserted-outside `mkdtemp`, applies the transforms, writes `build/export-source/dangling-links.txt`, and prints `files:`, `tree:`, `included:`, `excluded:`, `unclassified:`, `derived:`, `dangling_*:` lines; a dirty tree and an untracked derived source are dry-run warnings; this task's publish mode refuses staged-but-uncommitted bytes and an untracked derived source, and keeps working-tree-only changes a warning (item 4);
- `npm run export:source`, and `commands.json` → `validation["export-source"]` = `npm run export:source -- --dry-run`;
- `scripts/check-prefix-sweep.mjs` and its test made tolerant of a free-only checkout (absent `pro`, Pro-plugin and `operations` roots skipped with one logged line when the Pro plugin is absent; anchors in absent excluded files skipped; the root-`README.md` anchor moved), proven by a free-only clone check in which `npm run test -- --run` and `npm run check:prefix` exit 0;
- `site/web/app/themes/.gitkeep` (tracked, but ignored by the shipped `site/.gitignore:7`) classified `exclude`, so `git add -A` in the stage drops nothing.

Use what psl-4-1 actually built, not this summary. The task's validations include `export-source`, so after your change that token runs every gate.

**The open notes addressed to this task** (newest register `progress/session-024.md:93-101` at task creation; read them live with `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-4-2' .context/praxis/specs/public-source-launch/progress/session-024.md`, plus any newer session psl-4-1 wrote):

- `[psl-3-6 → psl-4-2]`: the reference is free 1.0.1: tag `1.0.1`, release commit `f3e071fb24fbc8ebe215319ce42110788fc941ae`, github ZIP sha256 `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`, wporg ZIP sha256 `5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c` (never uploaded), `update.json` valid for `f3e071fb` only.
- `[psl-3-review → psl-4-2]`: at HEAD the github ZIP no longer equals the 1.0.1 asset (psl-3-review M1 changed `includes/Updater/GitHubUpdater.php`), but `dist/` is identical to the 1.0.1 asset's (only a `.map` changed, which both packagers strip). "Compare `dist/` against the `5c5346f7…a61842` asset and do a ZIP-level or `update.json` comparison only at `f3e071fb`." Close when the gate compares `dist/` against 1.0.1 and records that no ZIP-level equality is claimed at HEAD.
- `[psl-3-4 → psl-4-2]` and `[psl-3-1, re-carried → psl-4-2]`: compare per channel, reading `channelRules` and `channelOutputs` from `scripts/package-free.mjs`; `update.json` is comparable for the same commit only; their reference digests are superseded by the psl-3-6 note.
- `[psl-1-6, re-carried → psl-4-2]`: "the free-only-stack Playwright run is unproven; psl-4-2's task creation should add a `spot-check-free` run on a free-only stack". **The maker moved this to psl-4-3 at task creation (2026-11-27)**: psl-4-3 runs `spot-check-free` from an export clone as the proof of its README's e2e instructions. Do not run it here; your documentation step re-addresses the note.

**Channel handling for the reproducibility gate.** `dist/` is channel-independent (both channels copy the same `FREE/dist`; the channels differ in the main file's header and `includes/Updater/`). The gate reads `channel` and `release` from the manifest's `reproducibility` section, validates the channel through `channelRules(channel)` (an unknown channel throws, so fail closed with a named message), and compares `dist/` against that channel's published release. Only `github` has a published release (the `wporg` ZIP was built but never uploaded; it belongs to psl-6-4 and the successor spec), so a `wporg` comparison has nothing to compare against: record it in the header and the handoff, never claim it.

Exports to reuse (read their current signatures; never copy their logic): `scripts/package-free.mjs` `isStrippedDistPath` (`:644`: `.map`, `vite.svg`, `sprites/test-icons.svg`), `SOURCE_MAP_COMMENT_LINE` (`:650`, a `gm` regex that removes one whole trailing source-map comment line), `channelRules` (`:293`), `channelOutputs` (`:373`), `viteEnvKeys` (`:545`); `scripts/check-package.mjs` `compareDist(artifactDist, buildDist)` (`:1612` at task creation; read whether it already applies the map-comment strip before reusing it); `scripts/check-package-pro.mjs` `readEnvSecretValue` (`:673`) and `checkSecretValue` (`:697`); `scripts/assemble-release-mirror.mjs` `assertOutsideRepo`, `treeHash`.

## Read first

- psl-4-1's handoffs and session (above), then `scripts/export-source.mjs`, its test and its manifest in full.
- `.context/praxis/lessons/secret-value-checks-run-in-process.md`, `nested-repo-extraction-inheritance-breaks.md`, `build-input-set-is-what-the-toolchain-reads.md`, `one-mutant-per-asserted-attribute.md`, `flip-avl-row-at-validating-phase-not-closure.md`.
- `scripts/check-package-pro.mjs` `:655-720` (the env parser and the exact-value rule) and its test's cases for them.
- `src/index.css` (`@tailwind utilities source(none)` and `@source "../src"`: the pinned CSS input set), `vite.config.ts`, `package.json` (`build:free` = `npm run build` = `tsc -b && vite build`).
- `.context/praxis/research/public-source-export-inventory.md` §7 and §8 (the asset and value locations), and `spec.md` § Assumption Validation Log rows A2, A5, A6.

## What to build

### 1. The privacy scan (in the script; in process)

- **Values.** Read, in memory only: `EXPORT_PRIVACY_VALUES` and `FREEMIUS_PRO_SECRET_KEY` from the root `.env`; each `scan` key of the manifest from `site/.env`. `git config user.email` is **not scanned** (the manifest lists it under `not_scanned`: it is the GitHub noreply address, the public commit author by D11, and it already appears in an included record; maker decision at task creation, 2026-11-27, round 1 H8): read it with `git -C REPO_ROOT config user.email` (package-free's `git()`), before staging and before the stage gets its throwaway identity (round 2 R2-L4), and fail closed, without printing it, unless it ends `@users.noreply.github.com`. Generalise the one-key parser rather than writing a second one: add an exported `readEnvValue(envPath, key)` to `scripts/check-package-pro.mjs` with exactly `readEnvSecretValue`'s parsing rules (optional `export `, quoted values unwrapped, an unquoted value stops at ` #`, no expansion), make `readEnvSecretValue` a one-line wrapper over it (the Pro checker's behaviour and its tests unchanged), and import it. `EXPORT_PRIVACY_VALUES` is split on commas and each item trimmed; an empty item is ignored.
- **Fail closed** (each a could-not-run with a message naming the key, never the value): the root `.env` or `site/.env` missing; `EXPORT_PRIVACY_VALUES` absent or empty (P6); `FREEMIUS_PRO_SECRET_KEY` absent or empty; any `scan` key absent or empty; a `site/.env` key in neither the `scan` nor the `not_scanned` list (read the file's key names in process; a key added later must be classified before the export runs; on the real run such a key stops you with `decision: needed` naming it: the maker classifies it, never you, round 1 M6); any value shorter than `min_value_length` (a short value would match unrelated bytes, and a vacuous pass hides a leak; `checkSecretValue`'s rule).
- **Domain.** Every staged file, derived files included, every byte, binaries included, plus every staged path name. A byte scan cannot see a value inside a compressed stream, and the include set carries compressed containers: three ZIPs at task creation (`tests/e2e/shared/fixtures/sample-failure.zip` and `sample-failure-with-noise.zip`, Playwright trace fixtures that can carry cookies, hostnames and addresses; `marketing-site/public/downloads/starterkit-kit.zip`), about 1,070 PNGs (1,187 tracked across the three repos, of which 115 sit in excluded spec folders), 24 JPGs, fonts. So the scan also **inflates every ZIP entry** (stored and deflated; recurse into a ZIP inside a ZIP) and **every compressed PNG text chunk** (`zTXt`, and `iTXt` with its compression flag set) and scans the inflated bytes. Add no dependency: inflate with `node:zlib` (PNG chunks; ZIP entries by their local headers) or with `unzip -Z1` / `unzip -p` through `execFile` (precedent `scripts/assemble-release-mirror.mjs` `listZipFiles`), holding every inflated byte only in memory. Decide, list in the header and justify every other class that may hold compressed text (fonts, other image formats, gzip, PDF): scan it the same way or state why it cannot carry a personal value. Enumerate the classes from the stage (count files per extension), not from this prompt.
- **Stated limit.** Text rendered into image pixels (a screenshot showing an address) is invisible to any byte scan. State this in the header as an unread class, and carry it into the A5 limit line (psl-4-4 flips A5).
- **Output.** For each value source, print the key name and its hit count; for a hit, the staged path (and the archive entry, for a ZIP hit). Never print, log, write or return a value, a value's length, a prefix or a hash of it. Exit 1 on any hit.
- **A directory mode** (round 1 M3): `npm run export:source -- --privacy-scan <dir>` runs the same scan, with the same value sources and fail-closed rules, over any directory (skipping `.git/`), read-only, and exits 0 clean, 1 on a hit, 2 when it could not run. psl-4-3's `publish-source.md` Block F and psl-4-4's verifier re-scan the public clone with it. Document it in the header and `commands.json` → `notes["export-source"]`, and test it.
- **Never read `.env` in a shell.** The values exist only inside the script's process. Your tests build their planted values at run time.

### 2. Ignore-rule parity (in the script)

In a scratch git repo made from the stage (below), run `git -C <scratch> check-ignore -q --no-index <probe>` for each probe and read the exit code:

- **must be ignored** (the root rules that hide secrets, personal files and build output): `.env`, `site/.env`, `.env.local`, `docs-site/.env.local`, `marketing-site/.env.local`, `.context/jobs/subjects/x`, `plans/jobs/untracked/x`, `playwright/.auth/x.json`, `test-results/x`, `test-results-x/y`, `build/x.zip`, `node_modules/x`, `dist/x`, `logs/x.log`, `debug.log`, `npm-debug.log.1`, `.idea/x`, `.vscode/x.json`, `x.swp`, `dist-ssr/x`, `site/web/app/plugins/section-editor-kit/vendor/x`;
- **must not be ignored** (controls): `docs-site/src/x.mdx`, `marketing-site/src/x.astro`, `src/x.ts`, `package.json`, `.context/praxis/specs/x.md`.

Run every probe on both sides as `git -c core.excludesFile=/dev/null check-ignore -q --no-index`, so a host's global ignore file (this host's ignores `**/.claude/settings.local.json`) cannot make either side look covered (round 1 L5). Each probe's expected verdict must also equal the monorepo's own verdict for it, except the nested-site paths (the monorepo ignores `docs-site/` and `marketing-site/` by design; the export must not). Read the monorepo's verdicts at run time, never hard-code them, and treat a disagreement as a failure that names the probe. Also run `git -C <scratch> ls-files -ci --exclude-standard` (empty: no tracked file is ignored by the exported rules) and `git -C <scratch> status --porcelain --ignored` after the commit (no `!!` line: no staged file was silently left out by `git add -A`). The jobs probes depend on psl-4-1 keeping the two jobs ignore lines (its prompt keeps them, per the spec requirement); if psl-4-1 recorded otherwise, stop with `decision: needed`.

### 3. The reproducibility gate (in the script)

1. **Commit the stage in place.** `git init -b main` the stage itself (not a copy; round 1 M2: psl-4-3 and the evaluator clone `stage_dir`, which must therefore be this repo, and the publish-mode sync and `treeHash` skip its `.git/`), set a LOCAL throwaway identity (`user.name "SEK export rehearsal"`, `user.email "rehearsal@example.invalid"`, `commit.gpgsign false`), assert `git -C <stage> rev-parse --show-toplevel` equals `realpath <stage>`, `git -C <stage> add -A`, commit. Print `git_tree:` (`git rev-parse HEAD^{tree}`, identity-independent, lesson `rehearse-by-identity-independent-values`), `tracked:` (the `ls-files` count, which must equal `files:`), and `executables:` (`100755` count in `ls-files -s`). Write-capable git runs only there (the scratch is asserted outside the repo; `git -C` on every call).
2. **Clone** that commit into a second `mkdtemp` directory (asserted outside the repo) with `git clone -q`. With `--keep-stage`, keep this clone too (after the build, with its `node_modules/` and built `dist/`) and print `clone_dir:`; psl-4-3 runs the public README's build, test and e2e instructions in such a clone.
3. **Build.** Refuse while any `VITE_*` variable is set (`viteEnvKeys(process.env)`, keys named, never values; the packager's rule). In the clone: `npm ci`, then `npm run build:free`. Record each exit and duration. The clone has no `pro/` and no Pro plugin (D12), which psl-1-6 proved builds (`commands.json` → `notes["free-only-checkout"]`).
4. **Reference.** Download the 1.0.1 asset for the manifest's channel (the manifest's URL) to `build/export-source/` (gitignored), verify its sha256 equals the manifest's before anything reads it (a mismatch is exit 1), and unzip its `section-editor-kit/dist/` into scratch.
5. **Compare.** From the fresh build's `FREE/dist`, drop every path `isStrippedDistPath` names and remove `SOURCE_MAP_COMMENT_LINE` from every `.js` and `.css` file, exactly as `package-free.mjs` does when it stages `dist/` (read its loop and mirror it, or reuse an export). Then compare the file sets and every file's bytes with the asset's `dist/`. Print `dist_files:` and `dist_equal: yes`, or each differing or missing path and exit 1.
6. **A difference is diagnosed, never routed around** (lesson `build-input-set-is-what-the-toolchain-reads`). If CSS differs, the input set is wider than the export (an excluded or derived file the toolchain reads: `.gitignore` and `.ignore` filter the `@source` walk, item (b) of the lesson); if JS differs, look for an input the clone lacks or holds differently. Record the cause with evidence. If the cause is a free build input changed after 1.0.1 (the D15 design case: "a failure is a reason to release, not to skip the gate"), or anything you cannot close inside this task, stop with a `decision: needed` paragraph at the top of your result. Never weaken the comparison, widen the strip or skip a file to make it pass.

State in the header and the handoff that the gate compares `dist/` only: at HEAD the github ZIP differs from the 1.0.1 asset by `includes/Updater/GitHubUpdater.php` (psl-3-review M1, unreleased), and `update.json` is comparable only at `f3e071fb`, so no ZIP-level or `update.json` equality is claimed (the `[psl-3-review → psl-4-2]` note's close condition).

### 4. The publish mode: working-copy sync (in the script)

`npm run export:source -- <source-wc>` (a positional path; `--dry-run` and a path together is a bad-arguments exit 2):

- **Refuse** (exit 1, named) before staging: any repo whose index differs from `HEAD` (`git -C <repo> diff --cached --quiet` non-zero in the monorepo or either site: staged-but-uncommitted bytes would be exported); a derived-file source not in the index (psl-4-1's dry-run warning becomes a failure here). A working-tree-only modification of a tracked file is one named `WARNING` listing the paths, not a refusal: the stage is read from the index, so it cannot carry them, and the pipeline itself keeps a tracked file modified while a task runs (work-next appends to the task's tracked `handoffs/index.yaml` after every step, `.frameworks/praxis/routes/work-next/SKILL.md:156`; round 1 H10).
- **Run every gate** in order: classify → stage → transforms → privacy → ignore parity → reproducibility. Any failure stops the run before the working copy is touched.
- **Sync.** `<source-wc>` must exist, be outside the repo (`assertOutsideRepo`), be a git top-level (`rev-parse --show-toplevel` equals its `realpath`) and have a clean status. Delete every file and directory outside `.git/` that the stage does not hold, then copy the stage's files with their modes. Never touch `.git/`, never run `git add`, `commit`, `push` or `config` in the working copy: the maker commits, signed, and pushes, in `operations/publish-source.md` (psl-4-3 writes it; psl-4-4 runs it). Print `wc_removed:`, `wc_written:`, and `wc_tree:` (`treeHash` of the working copy outside `.git/`, which must equal `tree:`).
- The first run's working copy is an empty `git init -b main`; a re-export's (D15) is a clone of the published repo. Test both.

### 5. The asset-licence audit and `release-source/THIRD-PARTY.md`

Enumerate, from the stage (not from this list), every bundled third-party or binary asset: count files per binary extension and per third-party origin. Expect at least the twelve demo images and other images under the free plugin and themes, the kit ZIP, fonts and their `OFL.txt` files, `.claude/skills/agent-browser/` (a third-party skill), vendored snippets (for example the PostHog bootstrap in `marketing-site/`), the Playwright trace fixtures, and screenshots under `.context/` and the sites. For each class: where it came from and under what licence, with the source cited (a licence file in the tree, a header, an upstream URL with its fetch date and the quoted sentence). Write `release-source/THIRD-PARTY.md` (the public notice: each third-party item, its licence and where its licence text lives; a closing line that everything else is GPL-2.0-or-later under the root `LICENSE`, D13). Add the derived file to the manifest's `transforms` (`release-source/THIRD-PARTY.md` → `THIRD-PARTY.md`) and to the tests.

An asset whose licence does not allow redistribution is reclassified `exclude` in the manifest with its reason, and you re-run the gates (an excluded asset the build or tests read is a finding you record). An asset whose licence you cannot establish from the tree or its upstream is a `decision: needed` item for the maker, never a guess. Write the voice per `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (no em dash; check with `rg -n '\x{2014}' release-source/THIRD-PARTY.md`, exit 1, lesson `detector-must-not-contain-its-own-token`).

### 6. `release-source` joins the prefix sweep

`release-source/README.md` is tracked now (psl-4-1's commit), so add `release-source` to `DOMAIN_ROOTS` in `scripts/check-prefix-sweep.mjs` (round 1 H1: psl-4-1 could not, because a root with no tracked file exits 2) and to psl-4-1's free-only optional-roots list (the export excludes `release-source/`, P5, so a clone lacks it). `npm run check:prefix` then sweeps the public README's source and `THIRD-PARTY.md` once each is tracked. Update `notes["check-prefix"]` in `commands.json`.

### 7. Tests (`scripts/export-source.test.ts`, scratch repos and stages only)

One mutant per asserted attribute, each its own `it`, each asserting the rule and message it expects (lesson `one-mutant-per-asserted-attribute`). Build every planted value at run time (never a literal in the file), and pass the env paths through options so no test reads the real `.env` files:

- **Privacy**: a planted value in a plain text file; in a path name; in a PNG `tEXt` chunk; in a PNG `zTXt` chunk (compressed); in a deflated ZIP entry; in a stored ZIP entry; in a ZIP inside a ZIP; in a derived file. Each is caught, with the key name and path in the output and the value absent from the output (assert the captured stdout and stderr do not contain it). Each fail-closed case: `EXPORT_PRIVACY_VALUES` absent; empty; a `scan` key absent; a `site/.env` key in neither list; a value of 7 characters. The comma split and trim.
- **`readEnvValue`**: parity with `readEnvSecretValue` on the same fixture lines (export, quotes, comments), and the Pro checker's existing tests still green.
- **The prefix sweep's `release-source` root** (round 2 R2-M1), in scratch repos through `runCheck({ root })`: with the Pro plugin main file absent and `release-source/` absent, the root is skipped and named in the skip line; with the Pro plugin present and `release-source/` absent, exit 2.
- **Privacy fail-closed attributes** (round 2 R2-L5): `FREEMIUS_PRO_SECRET_KEY` absent; empty.
- **Privacy directory mode**: `--privacy-scan <dir>` over a scratch directory with a planted run-time value (exit 1, key and path named, value absent from output), over a clean one (exit 0), and with a missing env file (exit 2).
- **The noreply guard**: a scratch git config whose `user.email` is not a noreply address fails closed without printing it.
- **Ignore parity**: each must-be-ignored probe failing when its rule is removed from a scratch `.gitignore` (one mutant per rule class, not per probe: the secret rule, the personal rule, the build-output rule); a nested-site control failing when `/docs-site/` is put back; a tracked file matching an exported ignore rule caught by `ls-files -ci` or the `!!` check.
- **Reproducibility (pure part)**: the strip-and-compare function on scratch `dist/` trees: equal trees pass; a changed byte, a missing file, an extra file, a `.map` left in, and a source-map comment left in each fail with the path named; a `sha256` mismatch on the reference ZIP fails before unzip. (The clone-and-build path is proven by the real run, not a unit test.)
- **Publish mode**: staged-but-uncommitted bytes in a scratch repo's index refused; a working-tree-only change to a tracked file warned (paths named) and not refused; an untracked derived source refused; `--dry-run` plus a path refused; the sync into a scratch `git init` working copy and into a scratch clone holding a stale extra file (removed) and a changed file (rewritten), `.git/` untouched (its `HEAD` and refs unchanged), `wc_tree` equal to `tree`; a working copy inside the repo refused; a dirty working copy refused.

Run `npm run type-check` right after writing or editing the `.ts` test.

## Step 8: Real runs and gates (sequential)

**Before the first real run**, the root `.env` must hold `EXPORT_PRIVACY_VALUES` (P6: the maker adds it by hand). Never check by reading the file: run the dry run and read the script's own message. If it reports the key absent, stop and write `decision: needed` at the top of your result asking the maker to add it (comma-separated values to scan for: the maker's email addresses and any other personal literal; the dev hostname's domain is accepted content under D12 and must not be listed), then end your step.

1. `npm run export:source -- --dry-run --keep-stage > <scratch>/dry.log 2>&1; echo "exit=$?"` (expect a long run: `npm ci` and a build in the clone; give the Bash call a timeout of at least 1200000 ms). Read the log. Expected: exit 0; exactly one derived-source warning, for your new `release-source/THIRD-PARTY.md` (untracked until the orchestrator commits it; psl-4-1's README placeholder is committed now, so it gives none); the dirty-tree warning (your edits are uncommitted); the privacy lines with zero hits per key; every ignore probe as expected; `dist_equal: yes`; every `key: value` line recorded.
2. **A privacy hit on the real run** is not routed around: record the key name, the path and the entry (never the value), and stop with `decision: needed` (the maker decides: reclassify the file `exclude`, redact it in the monorepo through a separate task, or accept a value as non-personal by removing it from `EXPORT_PRIVACY_VALUES`). The evaluator re-runs, so do not edit around a hit.
3. A second dry run: `files:`, `tree:` and `git_tree:` identical.
4. The publish mode against a scratch working copy (`git init -b main` in a `mktemp -d` outside the repo): your edits are working-tree changes (no staged bytes), so it prints the working-tree WARNING and then refuses on the untracked derived source `release-source/THIRD-PARTY.md`. Record that; the sync itself is proven by the tests here and by psl-4-4's rehearsal on the committed tree.
5. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite), `npm run check:prefix` (exit 0), and `npm run export:source -- --dry-run` (the `export-source` validation token, exit 0). Sweep the untracked new file in process, because `check:prefix` reads tracked files only (round 1 M1): `node -e 'import("./scripts/check-prefix-sweep.mjs").then(({loadContract,findLineHits})=>{const fs=require("fs");const {rows,rules}=loadContract();for(const f of process.argv.slice(1)){let n=0;fs.readFileSync(f,"utf8").split("\n").forEach(l=>{n+=findLineHits(l,rows,rules).length});console.log(f+": "+n+" hits")}})' release-source/THIRD-PARTY.md` (`0 hits`).
5b. **The suites in the kept clone** (round 1 H11; round 2 R2-M1): the clone is built from index bytes, so it runs psl-4-1's committed sweep, not your uncommitted `release-source` addition. In a copy of `clone_dir` (`cp -a` to a new scratch path), overlay your working-tree `scripts/check-prefix-sweep.mjs` and `scripts/check-prefix-sweep.test.ts` (and any other `include`-classified file you changed that the suites read), commit the overlay in that copy with the throwaway identity, then run `npm run test -- --run` and `npm run check:prefix`; both exit 0, with the one skip line now naming `release-source` beside the absent Pro and operations roots. List the overlaid paths. A failure is fixed the way psl-4-1 fixed its own (a logged skip guard for a path the export excludes), or stops with `decision: needed` if the fix belongs to the monorepo's behaviour.
6. Delete every kept stage and scratch directory (paths the script printed, confirmed under `/tmp` with `realpath`). `git status --porcelain`: only your intended files and this task's `handoffs/`; both nested repos clean.

## AVL (in this task: lesson `flip-avl-row-at-validating-phase-not-closure`)

Edit `spec.md` § Assumption Validation Log rows **A2** and **A6** only, from your real-run evidence:

- **A2**: `Confirmed` when `dist_equal: yes` on a fresh clone at a different path after a fresh `npm ci`, with Validated When `Phase 4 (psl-4-2)`, a Validation Method citing the gate's printed lines (the asset sha256 check, `dist_files:`, the strip applied, the clone path class) and an Outcome that states the scope (the free `dist/` only; the ZIP differs at HEAD by the unreleased M1 updater fix; `update.json` not compared). If the gate fails and you stop with `decision: needed`, leave A2 untouched and say so.
- **A6**: `Confirmed`, or `Refined` naming what was reclassified, from the audit table, citing `THIRD-PARTY.md` and the per-class sources.

A5 stays `Pending` (psl-4-4 flips it after the first real run and its review). Quote your `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk in the handoff.

## Boundaries

- Files you may change: `scripts/export-source.mjs`, `scripts/export-source.test.ts`, `scripts/export-source.manifest.yaml`, `scripts/check-package-pro.mjs` (the `readEnvValue` export and the wrapper only) and its test (parity cases only), `release-source/THIRD-PARTY.md`, `.context/praxis/config/commands.json` (`notes["export-source"]` and `notes["check-prefix"]` prose only), `scripts/check-prefix-sweep.mjs` (`release-source` in `DOMAIN_ROOTS` and the optional-roots list only) and `scripts/check-prefix-sweep.test.ts` (its `DOMAIN_ROOTS` and optional-roots expectations and the two new cases), any test file the kept-clone run shows reads an excluded path (a logged skip guard only), `spec.md` (rows A2 and A6 only), and this task's `handoffs/`. Not `release-source/README.md` (psl-4-3), not `operations/`, not the plugins, not the nested repos.
- **Never read or print the root `.env` or `site/.env` in a shell**, never put a `.env` read in a Bash call with other checks, and never write a value into any file (lesson `secret-value-checks-run-in-process`).
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` against the monorepo or a nested repo. Write-capable git runs only inside scratch directories asserted outside the repo, with `git -C <scratch>` on every call (lesson `agent-git-discipline`, fenced exception), in tests and inside the script's own scratch stages. GitHub: one anonymous asset download per run, no API token, no push. No sub-agents.

## Lessons to apply

The task's `lessons` array is `[secret-value-checks-run-in-process, nested-repo-extraction-inheritance-breaks, build-input-set-is-what-the-toolchain-reads, one-mutant-per-asserted-attribute, flip-avl-row-at-validating-phase-not-closure]`. Read each detail file. In this task: values are read and scanned only in process, printed as key names and counts, and planted at run time in tests; ignore parity is checked by rule coverage over a probe list with negative controls and the monorepo's own verdicts, not by a tracked-set comparison; a `dist/` difference is diagnosed to its input, never routed around; one mutant per gate attribute; A2 and A6 flip here.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with these bare header lines (no fence):

dry_run_exit: <n>
export_files: <n>
export_tree: <hex>
export_git_tree: <hex>
export_tracked: <n>
export_executables: <n>
privacy: <key: hits, … | could-not-run: key>
privacy_classes: <extension: count scanned, …; inflated: zip entries n, png text chunks n>
ignore_parity: <probes n; all as expected | failures: …>
reference_zip_sha256: <hex; equals manifest: yes|no>
dist_files: <n>
dist_equal: <yes|no: paths>
second_run_identical: <yes|no>
publish_mode_refusal: <untracked derived source refused: yes|no; working-tree warning printed: yes|no>
clone_suites: <test exit and totals; check:prefix exit and skip line>
new_files_sweep: <THIRD-PARTY.md: hits>
third_party_classes: <n; reclassified: …|none>
avl: <A2 status; A6 status>
tests: <passed n / total n>

Then: psl-4-1's Deviations quoted with their effect; the files changed; each gate's design, scope and unread classes; the full dry-run log's `key: value` lines; the reproducibility input-set statement (what the build reads, why the clone has all of it); the licence audit table; the test list with totals and each mutant's failing message; the `## Gates` section; the AVL diff; Acceptance Reasoning per `node-build-script.md` § Acceptance Reasoning; `For psl-4-3:` lines (the `THIRD-PARTY.md` the README links; how to keep a clone for the README's build-instruction run, for example `--keep-stage` and the scratch clone's path), `For psl-4-4:` lines (the rehearsal values the dry run prints, the publish-mode CLI, `git_tree`), `For psl-4-review:` lines; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

From `handoffs/task-creation-review-3.md` (round 3, recommendation APPROVE):

- **R3-L2.** The Step 5b copy of `clone_dir` is a fenced-exception scratch repo: `mktemp -d` asserted outside the repo with `realpath`, `git -C <copy>` on every call, `--show-toplevel` asserted equal to the copy's `realpath` (a `cp -a` into an existing dir nests it), and a LOCAL throwaway `user.name`/`user.email` and `commit.gpgsign false` set in the copy (a clone does not inherit the stage's local config). Write-capable git there is within your Boundaries.
- **R3-L3.** The `release-source` exit-2 case asserts the message too: the last line contains `domain root(s) with no tracked file: release-source` (that root only), following `check-prefix-sweep.test.ts:384-386`. Widening `makeTree`'s `skipRoot` to a list, if psl-4-1 has not, is within your Boundaries.
- **R3-L4.** Write the header line as `clone_suites: <overlaid paths n; test exit and totals; check:prefix exit and skip line>`.
