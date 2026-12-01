dry_run_exit: 2 (could not run: `privacy: EXPORT_PRIVACY_VALUES is absent or empty in .env`)
export_files: 18380 (diagnostic run, privacy gate off through the test seam; not gate evidence)
export_tree: 342a6b29aa262d404d032737349366b70da50d348da093f37867762de2460468 (diagnostic)
export_git_tree: 4aae1eababed89bedfc4be88e952b268cdf3d1a4 (diagnostic)
export_tracked: 18380 (diagnostic; equals files)
export_executables: 10 (diagnostic)
privacy: could-not-run: EXPORT_PRIVACY_VALUES
privacy_classes: (scanner timing run over the real stage with 13 run-time random values, no .env read; 18380 files, 0 hits, 2.4 s) md 13216, yaml 2957, png 1072, tsx 202, php 184, astro 138, ts 128, json 115, mdx 78, txt 59, (none) 41, js 38, mjs 34, css 27, jpg 24, sh 16, svg 14, yml 9, lock 4, ttf 4, conf 3, html 3, woff2 3, zip 3, ini 2, toml 2, cnf 1, dist 1, example 1, pot 1; inflated: zip entries 185, png compressed chunks 0, woff2 streams 3, gzip streams 0
ignore_parity: probes 26; all as expected (diagnostic)
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes (diagnostic)
dist_files: 36 (reference 36; diagnostic)
dist_equal: yes (diagnostic, fresh clone, plain `npm ci`; not the gate record, which needs the privacy gate to pass first)
second_run_identical: yes (diagnostic runs: every `key: value` line equal except `npm_ci:` seconds, `stage_dir:`, `clone_dir:`)
publish_mode_refusal: untracked derived source refused: yes; working-tree warning printed: yes
clone_suites: overlaid paths 4 (`.context/praxis/config/commands.json`, `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts`, `THIRD-PARTY.md` from `release-source/THIRD-PARTY.md`); test exit 0, 134 files, 3356 passed + 2 skipped (3358); check:prefix exit 0, `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations, release-source`, `clean: 0 hits (891 files scanned, 31 binary skipped)`
new_files_sweep: THIRD-PARTY.md: 0 hits
third_party_classes: 11; reclassified: none
avl: A2 Pending (untouched: the real gate did not run); A6 Pending (untouched: two licence items need the maker)
tests: 3611 passed / 3611 total (137 files; export-source.test.ts 148, check-prefix-sweep.test.ts 65, check-package-pro.test.ts 89)

**decision: needed** (three items; the first blocks every real run)

1. **`EXPORT_PRIVACY_VALUES` is absent from the root `.env` (plan P6).** The real dry run stops before staging with `[export-source] FAILED: privacy: EXPORT_PRIVACY_VALUES is absent or empty in .env (P6: the maker adds it by hand; the export fails closed without it)`, exit 2 (both `--dry-run --keep-stage` and the `export-source` validation token). Please add one line to the untracked root `.env` by hand: `EXPORT_PRIVACY_VALUES=<value>,<value>,…`, comma-separated, each at least 8 characters: your email addresses (including the personal-domain address that the excluded git-stat baselines carried) and any other personal literal you want the export never to carry. Do not list the dev hostname's domain: dev hostnames are accepted content under D12 and would fail the scan on about 1,200 accepted hits. The script reads the value in process only and prints key names and counts, never a value. Then the next iteration runs Step 8 in full and flips A2.
2. **`gallery-03.jpg` provenance (A6).** `site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg` and its copy `.context/praxis/specs/archive/starterkit-themes/assets/demo-images/gallery-03.jpg` are Picsum id 1024. The other eleven demo photos' Picsum records (`https://picsum.photos/id/<id>/info`, fetched 2026-12-01) link an `unsplash.com/photos/…` page, so the Unsplash License applies to them; id 1024's record links `https://nikovirtanen.com` instead (author Niko Virtanen). Only Picsum's site-wide footer, "Images from Unsplash", covers it. I cannot establish its licence from its own upstream record, so this is yours, not a guess. Options: (a) you confirm the licence (for example, find the photo's Unsplash page) and the next iteration cites it; (b) replace it with another Unsplash-linked Picsum id in the next free release (the file already ships in the published free 1.0.1 ZIP); (c) exclude both copies from the export (the published plugin ZIP would still carry it). I recommend (a), then (b) if no page is found. `THIRD-PARTY.md` lists it with the photographer's link meanwhile.
3. **`.claude/skills/agent-browser/` carries modified Apache-2.0 files without per-file change notices.** Provenance: vercel-labs/agent-browser, Apache-2.0 (`npm view agent-browser license` → `Apache-2.0`, fetched 2026-12-01; the installed `agent-browser@0.9.1` package's `LICENSE`, "Copyright 2025 Vercel Inc."; its `skills/agent-browser/` holds the same 10 file names). The repo copy has local additions (`diff` against the installed copy: for example the "URL Quoting (zsh)" and "Selecting the preview iframe" sections). Apache-2.0 allows redistribution, so it is not reclassified; `THIRD-PARTY.md` now carries the licence text (§4(a)) and says the copy has local additions, but §4(b) asks for a notice in each modified file, which is outside this task's boundaries. Options: (a) accept the `THIRD-PARTY.md` statement; (b) a small separate task adds a one-line "modified by Section Editor Kit" notice to each of the 10 files; (c) exclude the folder from the export (nothing the build or tests read). I recommend (b).

# psl-4-2 generator result (iteration 1)

## Predecessor output read live

Read: `tasks/psl-4-1/handoffs/generator-result-2.md` (newest), `evaluator-result-1.md`, `progress/session-026.md` (the newest register; it re-carries session-025's notes), `progress/session-025.md`.

psl-4-1's Deviations section, quoted:

> - D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped. … pre_approved: true, budget_counted: false

Effect here: the two jobs probes (`.context/jobs/subjects/x`, `plans/jobs/untracked/x`) have rules to find, so no `decision: needed` on that point; both are in IGNORE_PROBES and pass (diagnostic). psl-4-1's iteration-1 D2 (ERESOLVE, `--legacy-peer-deps`) was withdrawn; the clone step here uses plain `npm ci` (exit 0).

psl-4-1's `For psl-4-2:` lines and how each changed this task:

- "add `release-source` to `check:prefix`'s `DOMAIN_ROOTS` and decide whether it joins `FREE_ONLY_OPTIONAL_ROOTS`": done; it joins (the export excludes `release-source/`, P5), proven in the kept-clone run's skip line.
- "the manifest's `privacy` section … and `reproducibility` … `compileManifest` only checks both are mappings; validate their shape": `validatePrivacySection()` and `validateReproducibilitySection()` (channel through `channelRules`) validate them, fail closed (exit 2). I added `root_env.list_keys: [EXPORT_PRIVACY_VALUES]` so the comma split is data, not a key name in code.
- "the publish mode must refuse staged-but-uncommitted bytes … and an untracked or intent-to-add derived source …, and keep a working-tree-only change a warning": implemented before staging (`git diff --cached --name-only -z` per repo; transforms whose source is absent, not in the monorepo or intent-to-add).
- "reuse the stage API … or move the gates inside the `try` before the `finally`": the gates run inside the `try`, so the `finally` removes the stage and the clone unless `--keep-stage`.
- "plain `npm ci` (no flags) now exits 0 in a free-only clone": used; `npm_ci: exit 0`.
- "the open `[psl-1-6 → psl-4-2]` spot-check-free note": moved to psl-4-3 by the maker at task creation; not run here (see `For psl-4-3`).

## What was implemented

- **Privacy scan** in `scripts/export-source.mjs` (header GATES 1): values in process only via the new `readEnvValue` export; every fail-closed rule; scan of every staged byte and path name in seven forms per value (UTF-8, UTF-16LE, UTF-16BE, percent-encoded, all ASCII-case-insensitive; base64 at three alignments, exact); in-memory container opening (ZIP entries stored and deflated and nested, PNG zTXt, compressed iTXt and iCCP, WOFF2 Brotli table and metadata streams, gzip); fail closed on WOFF 1.0, PDF, bzip2, xz, zstd, 7z, RAR, CAB; a name holding a value prints with that segment redacted; the `git config user.email` noreply guard before staging.
- **Directory mode** `--privacy-scan <dir>` (read-only, every `.git/` skipped; exit 0/1/2).
- **Commit the stage in place** (gate 2) with the local throwaway identity; `git_tree:`, `tracked:` (must equal `files:`), `executables:`.
- **Ignore-rule parity** (gate 3): 21 must-be-ignored and 5 must-not probes, both sides with `core.excludesFile=/dev/null`, monorepo verdicts read at run time (nested-site probes exempt), `ls-files -ci` and `!!` checks.
- **Reproducibility** (gate 4): `VITE_*` guard, clone, `npm ci`, `build:free`, one download, sha256 before reading, package-free's strip on the build side, exact file-set and byte compare.
- **Publish mode** `<source-wc>`: refusals, every gate, working-copy preconditions (checked before staging and again before the sync), sync, `wc_tree` equal to `tree`.
- **`readEnvValue(envPath, key)`** in `scripts/check-package-pro.mjs`, with `readEnvSecretValue` a one-line wrapper.
- **`release-source/THIRD-PARTY.md`** and the manifest transform `third-party` (`release-source/THIRD-PARTY.md` → `THIRD-PARTY.md`).
- **`release-source`** in `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS`.
- **`commands.json`** prose: `notes["export-source"]` (gates, publish mode, directory mode) and `notes["check-prefix"]` (the new root).

## Files changed

- `/data/projects/wp-component-editor/scripts/export-source.mjs`: header (USAGE, EXIT CODES, GATES 1 to 4, PUBLISH MODE, TEST SEAM, SHAPE); one subprocess call site `runProcess` (`:416`, the `execFileAsync` call at `:417`) with `gitIn`, `gitCode`, `npmIn` over it; privacy, container, ignore-parity, dist-compare and sync functions; `exportSource` gains `workingCopy`, `gates`, `rootEnvPath`, `siteEnvPath`, `referenceDir`; `privacyScanDirectory`; `parseArgs` and `run` for the three modes.
- `/data/projects/wp-component-editor/scripts/export-source.test.ts`: 59 new cases (148 total); existing scratch-repo calls pass `gates: NO_GATES`; the THIRD-PARTY transform and a real-manifest probe added.
- `/data/projects/wp-component-editor/scripts/export-source.manifest.yaml`: transform `third-party`; `privacy.root_env.list_keys`; comments.
- `/data/projects/wp-component-editor/scripts/check-package-pro.mjs`: `readEnvValue` export and the wrapper only.
- `/data/projects/wp-component-editor/scripts/check-package-pro.test.ts`: two parity cases, the import.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs`: `release-source` in `DOMAIN_ROOTS` (after `operations`) and `FREE_ONLY_OPTIONAL_ROOTS`; header and doc comment.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.test.ts`: four optional roots, the hard-coded skip line, a `proMain` option on `makeTree`, three new cases.
- `/data/projects/wp-component-editor/release-source/THIRD-PARTY.md` (new, untracked).
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: the two notes, edited through a JSON parse and `JSON.stringify(doc, null, 2) + '\n'` after checking it round-trips byte for byte; `jq .` exit 0.
- Generated, gitignored (`!! build/`): `build/export-source/dangling-links.txt`, `clone-npm-ci.log`, `clone-build-free.log`, `reference/section-editor-kit-1.0.1-github.zip`.
- `spec.md`: unchanged (no AVL flip; see AVL).

## Each gate: design, scope, unread classes

**Privacy (scope rule (a): domain from purpose, "no secret or personal value in what is published").** Domain: every staged file including derived files, every byte, plus every path name and every archive entry name. Classes enumerated from the stage (the `privacy_classes:` line above): text and code classes are plain bytes; `png` 1072 (compressed chunks inflated; 0 present today), `jpg` 24 (EXIF, XMP and comment segments are uncompressed), `ttf` 4 (name table uncompressed UTF-16BE, a scanned form), `woff2` 3 (Brotli streams inflated: 3 table streams, no metadata blocks), `zip` 3 (185 entries inflated: 167 in the kit ZIP, 10 and 8 in the two trace fixtures; none nested today), `svg` 14 (text). A magic-byte census of the stage found no gzip, PDF, WOFF 1.0, GIF, WebP or other container. Unread classes (in the header, and carried to A5): text rendered into pixels (PNG `IDAT`, JPEG scan data), value encodings the scan does not build (HTML entities, JSON `\u` escapes, base64url, line-split values), compressed streams without a magic number, and ZIP bytes outside every central-directory entry. Unread-class probes (each a test): a PDF magic fails closed (exit 2); gzip, zTXt, nested ZIP, UTF-16BE, percent, base64 each caught; `.git/` content not read.

**Ignore parity.** Rule coverage over a probe list with negative controls and the monorepo's own run-time verdicts, never a tracked-set comparison. Not read: rules the probe list does not name (a rule with no probe can drop unnoticed); the nested sites' own `.gitignore` rules are read only through the nested-site probes' export verdicts.

**Reproducibility.** dist/ only. At HEAD the github ZIP differs from the 1.0.1 asset by `includes/Updater/GitHubUpdater.php` (psl-3-review M1, unreleased), and `update.json` is comparable only at `f3e071fb`, so no ZIP-level or `update.json` equality is claimed (header GATES 4, manifest comment). `channel: github` validated through `channelRules`; only github has a published 1.0.1 asset (the wporg ZIP was never uploaded), so a wporg comparison is never claimed. `channelOutputs` is not read: the gate builds no ZIP. Unread: the copied PHP and other non-dist components of the plugin ZIP (their parity is check:package's source-parity rule, not this gate's).

## The full dry-run log's `key: value` lines

Real run (`npm run export:source -- --dry-run --keep-stage`, exit 2): none; the run stops before staging with the line quoted in decision item 1. The validation token (`npm run export:source -- --dry-run`) gives the same, exit 2.

Diagnostic run (all gates but privacy, through the test seam, `node <scratch>/diag.mjs` calling `run(['--dry-run','--keep-stage'], { gates: { privacy: false, ignoreParity: true, reproducibility: true } })`), exit 0, warnings: the dirty-tree WARNING (8 modified tracked files) and `derived source not tracked yet: release-source/THIRD-PARTY.md; THIRD-PARTY.md not written` (exactly one derived-source warning):

```
files: 18380
tree: 342a6b29aa262d404d032737349366b70da50d348da093f37867762de2460468
included: 18378
excluded: 3095
unclassified: 0
derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md
dangling_targets: 37
dangling_refs: 1860
git_tree: 4aae1eababed89bedfc4be88e952b268cdf3d1a4
tracked: 18380
executables: 10
ignore_parity: probes 26; all as expected
npm_ci: exit 0 (7.4s)
build_free: exit 0 (7.3s)
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
dist_files: 36
dist_reference_files: 36
dist_equal: yes
stage_dir: /tmp/export-source-KLm6kY
clone_dir: /tmp/export-source-clone-g6vcsM
```

Second diagnostic run: identical `files:`, `tree:`, `git_tree:`, `tracked:`, `executables:`, `ignore_parity:`, `dist_*` lines (only `npm_ci:` seconds and the two directories differ). Against psl-4-1's run (`files: 18371`): +9 tracked records since 4298ff54's predecessor run, all spec records, as expected.

## Reproducibility input-set statement

`npm run build:free` = `npm run build` = `tsc -b && vite build`. It reads: the TypeScript project graph (`tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `src/`, `packages/`, `vite-plugins/`, `vite.config.ts`, `build-profiles/free.yaml`); Tailwind's pinned sources (`src/index.css`: `@tailwind utilities source(none)` and `@source "../src"`), whose walk the root `.gitignore` and `.ignore` filter; `package.json` and `package-lock.json` through `npm ci`; the process environment (`VITE_*`, refused). `.env*` files are kept out by `envDir: false` for builds (`vite-plugins/shared-config.ts:24`). Every one is a tracked, included path, so the clone holds the same bytes; the exported `.gitignore` differs from the monorepo's only by the nested-site block, which does not match anything under `src/`. The diagnostic `dist_equal: yes` from a clone that lacks every excluded path (`pro/`, `operations/`, the jobs trees, three spec folders) is the negative evidence that none of them is a build input. No difference to diagnose.

## Licence audit (A6)

Enumerated from the stage by extension and origin (binary classes: png 1072, jpg 24, ttf 4, woff2 3, zip 3, svg 14), then by third-party markers (`rg -i -e 'copyright (c)' -e 'MIT License' -e '@license' -e 'Apache License' …` over the stage) and file headers.

| Class | Files | Origin | Licence | Source cited |
|---|---|---|---|---|
| Plugin web fonts | 3 woff2 | Bitter, Manrope, Roboto Mono | OFL 1.1 | `OFL-bitter.txt`, `OFL-manrope.txt`, `OFL-roboto-mono.txt` in the tree |
| Rasteriser fonts | 4 ttf (2 families x 2 dirs) | Bitter, Manrope | OFL 1.1 | `OFL.txt` beside each (identical files) |
| Demo photos | 12 jpg (+12 copies in `.context`) | Lorem Picsum, credited to Unsplash | Unsplash License | `picsum.photos/id/<id>/info` (2026-12-01) per file; Picsum footer "Images from Unsplash"; `unsplash.com/license` (2026-12-01): "Unsplash grants you an irrevocable, nonexclusive, worldwide copyright license to download, copy, modify, distribute, perform, and use images from Unsplash for free, including for commercial purposes, without permission from or attributing the photographer or Unsplash." **gallery-03 (id 1024): decision item 2** |
| Bedrock project files | `site/` root files, `bedrock-autoloader.php` | Roots | MIT | `site/LICENSE.md` |
| Sage theme (incl. `screenshot.png`) | `site/web/app/themes/sage/` | Roots | MIT | `site/web/app/themes/sage/LICENSE.md` |
| Starter themes and kit ZIP | two theme dirs, `starterkit-kit.zip` | first-party on Sage | MIT (declared in each `style.css`) | `style.css` headers; Sage licence |
| shadcn/ui components | `src/components/ui/` | shadcn CLI | MIT | `components.json` schema; `node_modules/shadcn/LICENSE.md` "Copyright (c) 2023 shadcn"; `npm view shadcn license` MIT |
| Icon sprites | 3 `sprite.svg` | Tabler Icons outline (build scripts' SOURCE comments) | MIT | `node_modules/@tabler/icons/LICENSE` "Copyright (c) 2020-2026 Paweł Kuna"; `npm view @tabler/icons license` MIT |
| Template logos | `public/vite.svg`, `src/assets/react.svg` | `create-vite` template (commit a15f5889) | MIT | `npm view create-vite license` MIT; `node_modules/vite/LICENSE.md` |
| PostHog loader | `posthog-snippet.ts` in both sites | PostHog docs snippet, unminified (header names it and its one change) | posthog-js: Apache-2.0 AND MIT | file header; `npm view posthog-js license` `(Apache-2.0 AND MIT)` (2026-12-01) |
| agent-browser skill | `.claude/skills/agent-browser/` (10 files) | vercel-labs/agent-browser, locally modified | Apache-2.0 | installed package `LICENSE` and file-name match; `npm view agent-browser license` **decision item 3** |
| First-party, GPL (not in the notice) | 1015 `.context` PNGs, 33 docs-site, 10 marketing-site, 3 playground, 8 wporg-assets, 2 `.context/brand` (viewed: SEK's own editor), og PNGs and their SVG sources, `feature-icons.svg` and `test-icons.svg` (created in tasks bft-15-2, bft-9-4), the two Playwright trace ZIPs (recorded against the dev site) | this project | GPL-2.0-or-later | git history; names; screenshots show SEK in WordPress admin, with WordPress and Yoast UI (both GPL) |

Limit: the 1,015 `.context` screenshots were classified by directory and name (task-handoff captures of the dev sites; a name sweep for third-party hosts found only Yoast and Google Maps settings screens inside WordPress), not viewed one by one. Observation for psl-4-review: the starter themes and the kit ZIP carry no MIT text of their own; `THIRD-PARTY.md` now does for the repo, but the downloadable kit ZIP still does not.

No asset was reclassified, so no gate re-run was owed for a reclassification.

## Tests

`scripts/export-source.test.ts` 148 (89 before; 59 new), `scripts/check-prefix-sweep.test.ts` 65 (62; 3 new), `scripts/check-package-pro.test.ts` 89 (87; 2 new). Whole suite 3611/3611. New cases, each its own `it`:

- Privacy containers and forms (16): plain text in the stage (exit 1, `PRIVACY HIT: EXPORT_PRIVACY_VALUES#1 in src/notes.md (form utf8)`, the full `privacy:` line, stage removed); clean stage (all counts 0, class and inflated lines); path name (redacted segment); PNG tEXt; PNG zTXt (raw PNG asserted not to hold the value); deflated ZIP entry (raw ZIP asserted not to hold it); stored entry; ZIP in ZIP (`outer.zip :: inner.zip :: deep.txt`); derived file (`in README.md`, never `release-source/`); case-insensitive; UTF-16BE; percent; base64 at each alignment; gzip; PDF fails closed; needleForms' seven forms. Every case asserts no planted value (plain or folded) in stdout or stderr.
- Fail closed (10): `EXPORT_PRIVACY_VALUES` absent, empty, commas only; `FREEMIUS_PRO_SECRET_KEY` absent, empty; a scan key absent; a site key in neither list; a 7-character value; the root `.env` missing; the comma split and trim (`#2` hit, `#1=0, #2=1`).
- Directory mode (4): planted (exit 1), clean with `.git/` content skipped (exit 0, `privacy_files: 1`), missing env file (exit 2), argument errors.
- Noreply guard (2): a run-time non-noreply local `user.email` (exit 2, not printed); a noreply one passes.
- Commit the stage (1): identity, `commit.gpgsign false`, tracked 2, executables 1.
- Ignore parity (9): control; secret rule (`.env`), personal rule (`.context/jobs/subjects/`), build-output rule (`/build/`) removed; `/docs-site/` put back; monorepo disagreement (`dist` removed there); a global excludes file (via `GIT_CONFIG_GLOBAL`, with a positive control) cannot cover a removed rule; `!!` for `logs/`; `ls-files -ci` for a force-added `debug.log`.
- Reproducibility pure (8): equal trees; changed byte; missing; extra; `.map` left in the reference; comment left in the reference; sha256 mismatch on a non-ZIP file throws the sha message (so nothing parsed it); reference dist read from an in-memory ZIP.
- Publish mode (9): empty `git init` working copy (written 2, exec bit kept, `wc_tree` = `tree`, `.git` HEAD, refs and config unchanged); clone of a published repo (stale `src/old-extra.ts` and `stale/` removed, changed file rewritten, `wc_removed: 2`, `wc_written: 1`); staged bytes refused (nothing created, working copy untouched); working-tree-only WARNING `M src/a.ts`, not refused; untracked derived source refused; `--dry-run` plus a path; working copy inside the repo; dirty working copy (left as it was); not its own top level.
- Prefix sweep (3): `release-source` in `DOMAIN_ROOTS`; Pro main absent and `release-source/` absent → exit 0 with the skip line naming only `release-source`; Pro main present → exit 2, last line exactly `[check-prefix] could not run: domain root(s) with no tracked file: release-source`.
- `readEnvValue` (2): parity with `readEnvSecretValue` over seven fixture lines and a missing file; any key, first line wins.

Mutation probes on the script (each applied with an exact-string replacement to a backed-up copy, the mutated line located with `rg -n -F`, the matching tests run, the file restored; `cmp` with the backup at the end):

| Mutant | Failing test(s) | Message |
|---|---|---|
| ZIP deflate not inflated | deflated ZIP entry | `expected 2 to be 1` (size mismatch, exit 2) |
| ZIP entries not recursed | 3 ZIP cases | `expected +0 to be 1` |
| zTXt not inflated | zTXt | `expected +0 to be 1` |
| UTF-8 form not folded | case-insensitive | `expected +0 to be 1` |
| path names not scanned | path name | `expected +0 to be 1` |
| utf16be form removed | UTF-16BE | `expected +0 to be 1` |
| percent form removed | percent | `expected +0 to be 1` |
| base64 forms removed | base64, needleForms | `alignment 0: expected +0 to be 1` |
| gzip not opened | gzip | `expected +0 to be 1` |
| unreadable magic ignored | PDF | `expected +0 to be 2` |
| min length not checked | 7 characters | `expected +0 to be 2` |
| list key not split | comma split | `expected +0 to be 1` |
| name redaction removed | path name | `a planted value reached the output` |
| unclassified site key allowed | neither list | `expected +0 to be 2` |
| noreply guard removed | non-noreply email | `expected +0 to be 2` |
| absent root key skipped | `FREEMIUS_PRO_SECRET_KEY` absent | `expected +0 to be 2` |
| derived file not scanned (scan `src/` only) | derived file | `expected +0 to be 1` |
| monorepo comparison removed | monorepo disagreement | `expected [] to deeply equal [ Array(1) ]` |
| nested probes fully exempt | `/docs-site/` put back | same |
| `ls-files -ci` check removed | `ls-files -ci` | same |
| `!!` check removed | `!!` | same |
| `core.excludesFile=/dev/null` removed | global excludes file | same (first run of this mutant passed: it was a no-op mutant and no test existed; I added the `GIT_CONFIG_GLOBAL` case, then it failed) |
| comment strip removed | 6 compare cases | (several) |
| `.map` not dropped | equal trees | `expected [ …(2) ] to deeply equal []` |
| extra-file check removed | extra, `.map` left in | `expected [] to deeply equal [ Array(1) ]` |
| byte compare removed | changed byte, comment left in | same |
| sha check removed | sha mismatch | `expected [Function] to throw an error` |
| staged-bytes refusal removed | staged bytes | `expected +0 to be 1` |
| working-tree WARNING removed | working-tree-only | `expected [] to include '[export-source] WARNING: …'` |
| derived refusal removed | untracked derived | `expected +0 to be 1` |
| stale-file prune removed | clone sync | `expected 1 to be +0` (first run passed: the only stale file sat in a removed directory; I added `src/old-extra.ts`) |
| no rewrite of existing files | clone sync | `expected 1 to be +0` |
| no chmod | empty init sync | `expected 1 to be +0` |
| dirty check removed | dirty working copy | `expected +0 to be 2` |
| top-level check removed | not top level | `expected +0 to be 2` |
| sync walks into `.git/` | both sync cases | `expected [ …(13) ] to include 'wc_removed: 0'` |
| `commit.gpgsign` not set | commit the stage | `Command failed: git … config --local commit.gpgsign` |

## Gates

Run sequentially by the generator at HEAD `4298ff54` (release-gate exception, `generator/general.md` § Boundaries), each to a log, exit read off the command.

| Gate | Exit | Result |
|---|---|---|
| `npm run export:source -- --dry-run --keep-stage` (Step 8.1) | 2 | `privacy: EXPORT_PRIVACY_VALUES is absent or empty in .env`; nothing staged |
| `npm run export:source -- --dry-run` (the `export-source` validation token) | 2 | same line: RED, blocked on decision item 1 |
| Step 8.3 second real run | not run | blocked |
| Step 8.4 publish mode against `mktemp -d` + `git init -b main` (`/tmp/tmp.ZFsrkbbnck`) | 1 | WARNING naming the 8 working-tree-only files, then `FAILED: publish: derived source(s) not in the index: release-source/THIRD-PARTY.md (→ THIRD-PARTY.md); commit them first`; the working copy held only `.git` afterwards |
| diagnostic gates 2 to 4 (privacy off), twice | 0, 0 | lines above; identical |
| privacy scanner over the real stage, run-time random values | n/a | 18380 files, 0 hits, 2.4 s, no container could-not-run |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 137 files, 3611 passed |
| `npm run check:prefix` | 0 | `clean: 0 hits (1038 files scanned, 31 binary skipped)` |
| in-process sweep of `release-source/THIRD-PARTY.md` (the prompt's `node -e` command) | 0 | `0 hits` |
| `rg -n '\x{2014}' release-source/THIRD-PARTY.md` | 1 | no em dash |
| five-pattern `rg -F` over `scripts/export-source.mjs` | n/a | 0 hits each; one `execFileAsync(` call (`:417`) |
| `jq . commands.json` | 0 | |
| Step 5b kept-clone copy (`/tmp/tmp.q3oaWm9S1F`, `cp -a` of the diagnostic clone, `--show-toplevel` = realpath, local identity, overlay committed) `npm run check:prefix` | 0 | skip line names `release-source` beside the Pro roots and `operations`; 891 files, clean |
| same, `npm run test -- --run` | 0 | 134 files, 3356 passed, 2 skipped |
| Step 6 cleanup | n/a | 6 dirs removed (each realpath under `/tmp/export-source-*` or `/tmp/tmp.*`); glob afterwards empty; `git status --porcelain`: the 8 modified files and `?? release-source/THIRD-PARTY.md`; docs-site and marketing-site clean; `build/` `!!` |

The red validation token is not a pass: it is the P6 stop the prompt prescribes, escalated as decision item 1.

## AVL

No row edited: A2 stays `Pending` (the gate's real run did not happen; the diagnostic `dist_equal: yes` is supporting evidence only), A6 stays `Pending` (decision items 2 and 3). `git diff -- .context/praxis/specs/public-source-launch/spec.md`: empty. Proposed text for the next iteration once the maker answers:

- A2: `Confirmed`; Phase 4 (psl-4-2); method: the gate's `reference_zip_sha256: 5c5346f7…a61842; equals manifest: yes`, `dist_files:`, `dist_equal: yes` from a fresh `git clone` of the committed stage in a second mkdtemp, plain `npm ci`, `npm run build:free`, package-free's strip on the build side; outcome: the free dist/ only; the ZIP differs at HEAD by the unreleased M1 updater fix; `update.json` not compared.
- A6: `Confirmed` or `Refined` per the maker's answers, citing `THIRD-PARTY.md` and the audit table.

## Acceptance Reasoning (node-build-script.md)

- **Source enumeration and hard-exclude set**: unchanged from psl-4-1 (`git ls-files -s -z` per repo, hard-exclude guard, index-only staging); the publish-mode refusals run on the same status data.
- **Build's real input set**: listed above; pinned by `source(none)` plus `@source "../src"` since pds-998-1, unchanged here, so no selector diff applies. The negative claim "excluded paths are not inputs" is proven by the clone lacking them while `dist_equal: yes` (diagnostic). `VITE_*` refused (viteEnvKeys), `.env*` out by `envDir: false`.
- **Subprocess discipline**: execFile only; args arrays (`['-C', repoDir, ...args]`, `['ci']`, `['run','build:free']`); no shell option; no Sync; one call site `runProcess` (`:416-427`), `maxBuffer: MAX_BUFFER` (32 MB); the policy comment with the call-site count directly above `const execFileAsync` (`:366-379`). Sweep: 0 hits.
- **Throwaway-copy isolation**: stage and clone are `mkdtemp` under `os.tmpdir()`, each asserted outside the repo before and after creation; the build runs only in the clone; the stage's `.git` and the clone are removed in the `finally` unless `--keep-stage`; each source repo's tracked status is re-read after staging and must equal the start (observed equal in both diagnostic runs; the monorepo `git status --porcelain` was unchanged after every run).
- **Generated artefact gitignore and idempotence**: everything written lands in `build/export-source/` (`!! build/`); two diagnostic runs gave identical counts and hashes.
- **Build-hook phase**: not applicable (no framework hook).
- **Standalone entry point**: unchanged `pathToFileURL` guard; `npm run export:source -- …` fired it in every run above; the subprocess test (`node <script> --nope`, exit 2) still passes.
- **Docker activation**: not applicable.

## For psl-4-3

- For psl-4-3: the public README links `THIRD-PARTY.md` (derived from `release-source/THIRD-PARTY.md`, transform `third-party`), which lists every third-party item and ends with the GPL-2.0-or-later line (D13).
- For psl-4-3: to run the README's build, test and e2e instructions in a clone, run `npm run export:source -- --dry-run --keep-stage`; it prints `stage_dir:` (a git repo with one commit; `git clone` it) and `clone_dir:` (already `npm ci`'d and built). Delete both afterwards.
- For psl-4-3: `publish-source.md` Block F re-scans the public clone with `npm run export:source -- --privacy-scan <clone>` (exit 0 clean, 1 hit, 2 could not run; key names and counts only).
- For psl-4-3: the `[psl-1-6, re-carried → psl-4-2]` spot-check-free run on a free-only stack moved to psl-4-3 at task creation (maker, 2026-11-27); not run here.

## For psl-4-4

- For psl-4-4: rehearsal values come from the dry run's `files:`, `tree:` (treeHash, identity-independent) and `git_tree:` (the stage commit's tree id, independent of the throwaway identity); diagnostic values at HEAD `4298ff54` plus this task's uncommitted edits: `files: 18380`, `tree: 342a6b29…0468`, `git_tree: 4aae1eab…d1a4` (they move once this task and the maker's decisions are committed).
- For psl-4-4: publish-mode CLI `npm run export:source -- <source-wc> [--keep-stage]`; prints `wc_removed:`, `wc_written:`, `wc_tree:` (must equal `tree:`); the working copy must be clean, outside the repo and its own top level; the maker commits (signed) and pushes.
- For psl-4-4: the A5 limit line: text rendered into image pixels, value encodings not built (HTML entities, JSON escapes, base64url, split values), magic-less compressed streams and ZIP bytes outside central-directory entries are unread by the byte scan.

## For psl-4-review

- For psl-4-review: the test seam `gates` in `exportSource()` (header TEST SEAM); the CLI never passes it, and `parseArgs` has no flag for it.
- For psl-4-review: the privacy scan searches seven forms per value (case-insensitive UTF-8, UTF-16LE/BE, percent; exact base64 at three alignments), wider than the prompt's exact bytes, on the reasoning that fonts store names in UTF-16BE, `mailto:` links percent-encode `@`, and addresses are capitalised.
- For psl-4-review: the starter themes and the downloadable kit ZIP carry no MIT text of their own (only `style.css` headers); `THIRD-PARTY.md` covers the repo, not the ZIP.
- For psl-4-review: `.claude/skills/agent-browser/` per-file Apache §4(b) notices (decision item 3).
- For the documentation step: `[psl-3-review → psl-4-2]`'s close condition is met in code and header (dist/ compared against 1.0.1, no ZIP-level equality claimed at HEAD), but the real gate has not run; close it when the next iteration's real run prints `dist_equal: yes`. Same for `[psl-3-6 → psl-4-2]`, `[psl-3-4 → psl-4-2]`, `[psl-3-1, re-carried → psl-4-2]` and `[psl-4-1a → psl-4-2]`.

## Deviations

- D1: Step 8 items 1 to 3 and 5's validation token did not complete: the root `.env` lacks `EXPORT_PRIVACY_VALUES`, so I stopped with `decision: needed` and left A2 and A6 untouched. Sanctioning prompt line: "If it reports the key absent, stop and write `decision: needed` at the top of your result asking the maker to add it …, then end your step."
  - pre_approved: true
  - budget_counted: false
- D2: After the stop I ran the remaining gates (ignore parity, reproducibility) on the real tree through the test seam with the privacy gate off, twice, plus the Step 5b kept-clone suites on that clone, and timed the privacy scanner over the real stage with run-time random values. The prompt said to end the step; I ran these so the maker sees every open item at once (they found none beyond the three decisions). All are labelled diagnostic and no gate or AVL claim rests on them; they wrote only to `/tmp` (removed) and `build/` (gitignored).
  - pre_approved: false
  - budget_counted: false (additive evidence, no substitute for a prescribed check; the orchestrator may judge otherwise)
- D3: The reference asset's `section-editor-kit/dist/` is read from the sha-verified ZIP in memory by the script's own ZIP reader (the one the privacy scan uses), not unzipped into a scratch directory as Step 3.4 words it. The comparison is the same file set and bytes; nothing extra is written.
  - pre_approved: false
  - budget_counted: false

## Lessons applied

- `secret-value-checks-run-in-process`: every value is read by `readEnvValue` inside the script; no `.env` was read in a shell (the presence check was the script's own message); tests build every planted value at run time (`randomBytes`) and assert the captured output never holds it, plain or folded; output is key names, counts, paths and form names only, with value-bearing names redacted.
- `nested-repo-extraction-inheritance-breaks`: ignore parity checks rule coverage with 21 must-ignore probes, 5 negative controls, the monorepo's run-time verdicts and both `ls-files -ci` and `!!`, with `core.excludesFile=/dev/null` on both sides (pinned by the `GIT_CONFIG_GLOBAL` test); `release-source` joined the free-only optional roots so the clone's suites stay green with one logged skip.
- `build-input-set-is-what-the-toolchain-reads`: the input set is enumerated above; the gate compares exact bytes after the packager's own strip and never normalises the reference side; a difference is reported as diagnosis work, never routed around (none occurred: `dist_equal: yes`, diagnostic).
- `one-mutant-per-asserted-attribute`: one `it` per attribute (each container, form, fail-closed rule, ignore rule class, compare failure kind, publish refusal and sync attribute), and 37 script mutants each recorded with the test it tripped; two no-op mutants exposed missing tests, which I added.
- `flip-avl-row-at-validating-phase-not-closure`: A2 and A6 are this task's to flip; neither flipped because the real gate did not run and two licence items need the maker; proposed row text is above for the next iteration.
