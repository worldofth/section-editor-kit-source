verdict: pass
export_files: 18423
export_tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f
export_git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
dist_equal_independent: yes (36 files each side; diff -rq exit 0; negative control reports the mutated path)
ignore_parity_independent: all as expected (28 probes: the generator's 26 plus yarn-error.log and pnpm-debug.log.1)
privacy_output_clean: yes
mutations: passed 14 / 14 (prompt rows 1 to 13 and 12b), plus 12 supplementary probes, all as expected; 4 of my own first-run checks were harness defects, fixed and re-run (see the mutation table)
clone_suites: overlaid paths 4; test exit 0, 134 files, 3356 passed + 2 skipped (3358); check:prefix exit 0, skip line `free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations, release-source`, `clean: 0 hits (891 files scanned, 31 binary skipped)`
avl: A2 Confirmed (scope and evidence verified); A6 Refined (matches my audit); A5 Pending

# Evaluator Result: psl-4-2 (iteration 1)

Iteration 3 of the generator was not a `decision: needed` stop (the handoff has no such first line), so the full evaluation ran. HEAD was `72fc9c98` throughout and is unchanged. Note on numbering: the generator is on its iteration 3 because iterations 1 and 2 were maker-decision stops, so this is evaluator iteration 1.

Mechanical status:

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed
```

## Phase 1: mechanical checks

| # | Command | Exit | Result |
|---|---|---|---|
| 1a | `npm run type-check` | 0 | clean |
| 1b | `npm run lint` | 0 | clean |
| 1c | `npm run test -- --run` | 0 | 137 files, 3611 passed / 3611. `scripts/export-source.test.ts` 148, `scripts/check-prefix-sweep.test.ts` 65, `scripts/check-package-pro.test.ts` 89 all ran |
| 2 | `npm run check:prefix` | 0 | `clean: 0 hits (1038 files scanned, 31 binary skipped)`. `release-source` is at `scripts/check-prefix-sweep.mjs:117` (`DOMAIN_ROOTS`) and `:150` (`FREE_ONLY_OPTIONAL_ROOTS`) |
| 2b | in-process sweep of the untracked `release-source/THIRD-PARTY.md` | 0 | `release-source/THIRD-PARTY.md: 0 hits` |
| 3 | `npm run export:source -- --dry-run --keep-stage` | 0 | every `key: value` line equals the generator's (table below) |
| 4 | suites in an overlaid free-only clone | 0 / 0 | 4 overlaid paths (`.context/praxis/config/commands.json`, the two `check-prefix-sweep` files, `THIRD-PARTY.md`), clone `--show-toplevel` equal to its realpath, throwaway identity; totals and the one skip line as in the header |

Test and lint were run after type-check in the order given; the first, backgrounded attempt at the sequence was cut short by the harness, so every command was re-run in the foreground and the numbers above come from those runs.

## Phase 2a: values reproduced

| Key | Generator | Mine (run 1, kept) | Mine (run 2, no keep) |
|---|---|---|---|
| `files` | 18423 | 18423 | 18423 |
| `tree` | `4653e0e6…05970f` | same | same |
| `git_tree` | `dc8f1011…ed` | same | same |
| `tracked` / `executables` | 18423 / 10 | 18423 / 10 | same |
| `dist_files` / `dist_reference_files` / `dist_equal` | 36 / 36 / yes | 36 / 36 / yes | same |
| `privacy` | 10 sources, all 0 | same | same |
| `privacy_inflated` | zip entries 185, png 0, woff2 3, gzip 0 | same | same |
| `ignore_parity` | probes 26, all as expected | same | same |

`diff` of the 13 gate-line keys between the two runs exits 0. Only `npm_ci` timing differs. No tracked byte changed between runs (`git status --porcelain` identical before and after my work).

## Phase 2b: reproducibility, independently

- Download of `https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip`: first hop `302` to `release-assets.githubusercontent.com`, final `200`, 1 redirect. `sha256sum` equals `5c5346f7…a61842`.
- Kept clone's `site/web/app/plugins/section-editor-kit/dist` copied to scratch; `*.map` (33), `vite.svg` and `sprites/test-icons.svg` removed; `SOURCE_MAP_COMMENT_LINE` imported from `scripts/package-free.mjs` and applied to `.js` and `.css` (33 files changed). Reference `section-editor-kit/dist/` unzipped.
- `diff -rq` of the two: no output, exit 0, after deleting the empty `sprites/` directory my own deletion left (the first run reported only that empty directory). Files: 36 on each side.
- Negative control: one byte of `assets/AddressField-IohS6fSv.js` changed in a scratch copy: `diff -rq` exit 1 naming the path, and the script's exported `compareDistMaps` returns `["dist/assets/AddressField-IohS6fSv.js: bytes differ from the reference"]`. The kept clone was never written.
- The header (lines 262 to 302), the generator handoff and the manifest comment state that only `dist/` is compared, name the three unreleased ZIP differences (`GitHubUpdater.php`, `DemoImporter.php`, `gallery-03.jpg`), say `update.json` is comparable only at `f3e071fb`, and say `wporg` has no published 1.0.1 ZIP. `reproducibility.channel` goes through `channelRules` (`validateReproducibilitySection`).

## Phase 2c: ignore parity, independently

Run in the kept stage and in the monorepo with `core.excludesFile=/dev/null`:

| Probe group | Stage | Monorepo |
|---|---|---|
| 21 generator must-be-ignored | exit 0 each | exit 0 each |
| 2 of mine: `yarn-error.log`, `pnpm-debug.log.1` (rules `yarn-error.log*`, `pnpm-debug.log*` at root `.gitignore:6-7`) | exit 0 | exit 0 |
| 3 must-not (`src/x.ts`, `package.json`, `.context/praxis/specs/x.md`) | exit 1 | exit 1 |
| 2 nested-site must-not (`docs-site/src/x.mdx`, `marketing-site/src/x.astro`) | exit 1 | exit 0 (monorepo ignores them by design) |

`git -C <stage> ls-files -ci --exclude-standard`: 0 lines. `git -C <stage> status --porcelain --ignored`: 0 lines, no `!!`.

## Phase 2d: privacy domain and output

- Stage file classes by extension (to a file): md 13250, yaml 2966, png 1072, tsx 202, php 184, astro 138, ts 128, json 115, mdx 78, txt 59, js 38, mjs 34, css 27, jpg 24, gitkeep 19, sh 16, svg 14, yml 9, ttf 4, woff2 3, zip 3, and a tail of text-like types. Magic-byte census over every stage file (my own script): png 1072, jpeg 24, zip 3, ttf 4, woff2 3, and no gzip, PDF, WOFF 1.0, bzip2, xz, zstd, 7z, RAR, CAB, GIF, WebP, OTF or TTC. Every compressed container present (zip, png, woff2) is inflated; ttf and jpeg are justified in the header (uncompressed name table, EXIF/XMP/comment segments).
- Shape sweep (self-match-proof patterns, control built at run time): control printed `4`; the sweep over both dry-run logs, the task folder, `release-source/` and the manifest printed nothing, exit 1. Output clean.

## Phase 2e: mutation table

Planted values are run-time random (`PLANT` plus hex), env files are scratch files under my scratch dir, driving `privacyScanDirectory`, `run`, `checkIgnoreParity`, `compareDistMaps`, `prepareBuildDist` and `syncWorkingCopy`. Plant mutations ran on a hard-link copy of the stage with additions only, removed after each run (the baseline copy scans exit 0). "Value absent" means the planted value, its lower-case form and its UTF-8 form do not appear in the captured output.

| # | Mutation | Expected (written first) | Observed |
|---|---|---|---|
| 1 | value in a new text file | exit 1, `EXPORT_PRIVACY_VALUES#1` and path named, value absent | PASS |
| 2 | value in a new deflated ZIP entry (value not in the raw bytes) | exit 1, `m2-copy-of-sample-failure.zip :: deep/planted.txt`, value absent | PASS |
| 3 | value in a `zTXt` chunk of a copy of a staged PNG (not in raw bytes) | exit 1, `m3-copy.png :: zTXt chunk 1`, value absent | PASS |
| 4 | value as a file name (and ASCII-case variant, 4b) | exit 1, segment redacted, value absent | PASS (both) |
| 5 | env file lacking `EXPORT_PRIVACY_VALUES` | exit 2 naming the key | PASS |
| 6 | `site/.env`-shaped file with an extra unclassified key | exit 2 naming the key | PASS |
| 7 | 7-character scan value (7b: 8 characters accepted) | exit 2 naming `EXPORT_PRIVACY_VALUES#1`, value absent | PASS |
| 8 | stage `.gitignore` without `.env` (8c: unmutated control, 26 probes, 0 failures) | parity fails naming `.env` | PASS (`.env: the export's rules leave it not ignored`) |
| 9 | stage `.gitignore` with `/docs-site/` restored | nested-site control fails | PASS (154 failures, first `docs-site/src/x.mdx ... ignored, expected not ignored`) |
| 10 | one byte (index 100) changed in a copy of the fresh `dist/` (10c: control, equal) | compare fails naming the path | PASS |
| 11 | `.map` file left in a copy of the fresh `dist/` | stripped inside `prepareBuildDist` by `isStrippedDistPath`, as `package-free.mjs` does; raw compare reports it | PASS (prepared: 0 problems; raw `readDistDir`: `dist/assets/extra.js.map` reported). 11b: a `sourceMappingURL` left in code throws exit 1 |
| 12 | publish mode, working copy an existing directory inside the repo (12s: a scratch symlink to it) | exit 2, "must be outside the repository", nothing staged | PASS (both) |
| 12b | `--privacy-scan <dir>` through `run()` over a copy with the value in `sub/a.md` and in `.git/HEAD` | exit 1, key and `sub/a.md` named, `.git/HEAD` not named, value absent, dir unchanged | PASS |
| 13 | `syncWorkingCopy(stage, clone-of-stage)` with a stale file, a stale directory and a changed file | stale items removed, changed file rewritten, `.git` HEAD, refs and config unchanged, tree equals `tree` | PASS (removed 2, written 1, tree equal, `.git` unchanged) |
| 12c | real publish CLI into an empty scratch `git init` while `THIRD-PARTY.md` is untracked | exit 1, working-tree WARNING, FAILED naming the derived source, working copy holds only `.git` | PASS |

Publish mode cannot run end to end on this tree (the derived source is untracked), so row 13 drives the exported sync function against the real stage, and I rely on the generator's nine publish-mode tests, which passed in the full suite run.

Supplementary unread-class probes (header's list; the expected outcome is the header's stated behaviour):

| Probe | Expected | Observed |
|---|---|---|
| standard base64 of the value (control) | caught | caught |
| HTML entities | not caught (stated unread) | not caught |
| JSON `\u` escapes | not caught | not caught |
| value split across two lines | not caught | not caught |
| base64url of a value whose base64 holds `+` or `/` | not caught | not caught |
| raw-deflate blob with no magic | not caught | not caught |
| ZIP local record outside the central directory (control: same record listed in the directory is caught) | not caught | not caught |
| gzip stream holding the value | caught | caught |
| PDF magic | exit 2 naming the path | exit 2 |
| text rendered into pixels | not read (no OCR, so not probed; true by construction of a byte scan) | n/a |
| WOFF2 | 3 streams inflated in the real run | 3 |

Harness defects of mine, found and fixed (they were never the script's): in the first run, (i) row 12b asserted the output holds no `.git`, but the script's own header line says ".git/ skipped"; (ii) row 10 flipped a byte inside the trailing `sourceMappingURL` comment, which the build side strips by design; (iii) my base64url probe used a hex value whose unpadded base64url equals the base64 core, so it was caught, correctly; (iv) my "ZIP outside the central directory" probe prefixed bytes and shifted the offsets, which the reader refused with exit 2 (fail closed). Each was re-run with a corrected probe (table above); the first run's numbers were 28 / 32 for that reason.

## 2f: `readEnvValue` and the Pro checker

`git diff scripts/check-package-pro.mjs` changes only the doc comment, the wrapper body (`readEnvValue(envPath, SECRET_ENV_KEY)`) and the new function, whose only differences are the key parameter and regex-escaping of it. Its tests (89) pass. `rg -n 'readEnvSecretValue|readEnvValue' scripts/`: the Pro checker's only caller is `check-package-pro.mjs:934` (the wrapper); `export-source.mjs` calls `readEnvValue` at lines 923 and 942; `scripts/package-pro.mjs` does not import either. `npm run release:pro` not required and not run.

## 2g: licence audit

Stage binary and third-party classes, enumerated by me, against `THIRD-PARTY.md`:

| Class (count) | In the notice | Check |
|---|---|---|
| woff2 (3), ttf (4) | yes (OFL 1.1) | `OFL-bitter.txt` and `OFL-roboto-mono.txt` open with the same copyright lines as the table; both `OFL.txt` files name Bitter 2020 and Manrope 2018, as the table does |
| jpg (24: 12 plugin demo + 12 archive copies) | yes (Unsplash License, 12 rows) | no other directory holds a jpg |
| zip (3) | yes (kit zip MIT); two Playwright trace ZIPs first-party | |
| svg (14) | sprites x3, `vite.svg`, `react.svg` listed; the other 9 (og sources, banner, icon, `feature-icons`, `test-icons`) first-party | |
| png (1072) | first-party; the one Sage `screenshot.png` (`site/web/app/themes/sage/`) is covered by the Sage row | `.context` screenshots by directory and name (not viewed, stated limit) |
| bundled code | Bedrock, Sage, starter themes, shadcn, Tabler, create-vite, PostHog, agent-browser | marker sweep (`@license`, `SPDX`, `Copyright`) over the stage outside `.context` finds only OFL files, `LICENSE`, the plugin `LICENSE`, the `.pot`, and `terms.astro`; no `*.min.*` files and no map files |

Two licence files opened: `site/LICENSE.md` and `site/web/app/themes/sage/LICENSE.md` both start "Copyright (c) Roots Software LLC" with the MIT text, as the table says; node_modules `@tabler/icons/LICENSE` ("Copyright (c) 2020-2026 Paweł Kuna") and `shadcn/LICENSE.md` ("Copyright (c) 2023 shadcn") match their rows; the starter themes' `style.css` lines 9 and 10 declare MIT. One upstream citation fetched: `https://unsplash.com/license` (200, no redirect) contains both quoted sentences ("irrevocable, nonexclusive, worldwide copyright license" and "does not include the right to compile images from Unsplash to replicate a similar or competing service"); `https://picsum.photos/id/1059/info` (200) returns author "Clark Street Mercantile" and url `https://unsplash.com/photos/vC-GqGbakJo`, as the gallery-03 row says. The agent-browser skill holds the notice in `SKILL.md`, `references/session-management.md` and the two templates (4 files carry "Apache"). No `exclude` reclassification occurred, so no manifest or absence check was owed. `rg -n '\x{2014}' release-source/THIRD-PARTY.md`: exit 1. `THIRD-PARTY.md` is untracked, so the dry run printed the one derived-source warning naming it (dry.log line 46) and the stage lacks it; the byte-equal-after-commit check is not yet runnable (the overlaid clone, which committed a copy, is the only place it exists). It is the `copy` transform, so bytes are unchanged by construction.

## 2h: subprocess sweep

`rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/export-source.mjs; echo "SWEEP_DONE exit=$?"`: no hits, `SWEEP_DONE exit=1`. Read: one `execFile` call site (`runProcess`, `export-source.mjs:419`, args array, `maxBuffer: MAX_BUFFER`), no `shell` option, no Sync variants.

## Phase 3: AVL and qualitative review

- **AVL.** `git diff` of `spec.md` changes rows A2 and A6 only (2 insertions, 2 deletions). A2 is `Confirmed`; every key line its Validation Method cites (`git_tree`, `tracked`, `files`, `reference_zip_sha256 ... equals manifest: yes`, `dist_files`, `dist_reference_files`, `dist_equal: yes`, `npm_ci` and `build_free` exit 0) exists in the dry-run output I reproduced, and the clone has no `pro/` and no Pro plugin (checked). The Outcome states the scope (`dist/` only, the ZIP differs at HEAD by the unreleased M1 fix and psl-4-2b, `update.json` not compared, no wporg comparison). A6 `Refined` matches my audit, including its two stated limits. A5 is still `Pending` (row 96).
- **Gate order and fail-closed behaviour.** Read in `exportSource`: working-copy preconditions, then publish refusals (staged bytes in any repo's index, untracked or intent-to-add derived source; working-tree-only changes only warn with paths), then commit-email guard and value reading, classification, staging, transforms, privacy, commit, ignore parity, reproducibility, then sync; nothing touches the working copy before the final `syncWorkingCopy`, and `assertWorkingCopy` runs again immediately before it. I drove the commit-email guard: a non-noreply email gives exit 2 and the message does not contain the email; a non-repo directory gives exit 2; a noreply address passes. `FREEMIUS_PRO_SECRET_KEY` absent gives exit 2 naming the key. The `--privacy-scan <dir>` mode exists, is read-only, skips every `.git/`, and shares `readPrivacySources`, `createPrivacyScanner` and `checkCommitEmail` with the gate.
- **No value leaves the process.** I read every `out`, `err`, `console` and thrown message in the privacy path (`readPrivacySources`, `checkCommitEmail`, `scanBuffer`, `safeName`, `emitPrivacyReport`, `readZipEntries` and the PNG and WOFF2 readers): messages carry labels (key names with `#n`), counts, paths run through `safeName` (a path or entry name that holds a value is redacted), and form names. No value, length, prefix or hash is emitted; a 7-character case prints only the label and `min_value_length`. The mutation runs confirmed it for every hit class.
- **Input-set statement.** Present in the generator handoff and the header, and true: `tsconfig.app.json` includes `src` and the feature-flags typing, `@source` is pinned, `envDir: false`, and the empirical proof is `dist_equal: yes` from a clone lacking every excluded path.
- **Headers and `commands.json`.** The script header lists the gates, scopes, unread classes and the publish mode; `notes["export-source"]` carries privacy, ignore-rule parity, reproducibility (`dist/ only`), publish mode, `--privacy-scan` and the noreply rule, and says "unread"; `notes["check-prefix"]` names `release-source/`.
- **Forward references.** `For psl-4-3:` (four lines: `THIRD-PARTY.md`, the kept clone, Block F re-scan, the spot-check-free run) and `For psl-4-4:` (three lines: rehearsal values with `files`, `tree`, `git_tree`; the publish-mode CLI; the A5 limit list) exist at generator-result-3 lines 325 to 343.

### The two password literals the generator named

- `scripts/pro-sandbox.sh:233`: the file is classified `pro-scripts` (`exclude`) in the manifest, so it is not in the export. It also does not hold a literal: line 233 prints `$DB_PASS`, which line 221 generates at run time from `/dev/urandom` (24+ characters, asserted at line 224). The generator's "writes one" is accurate only in that sense.
- `scripts/worktrees/wp-setup.sh:64`: in the export (rule `scripts` is `include`, no `except` names `scripts/worktrees/`). It sets `DB_PASSWORD` to a literal fallback, and line 61's comment says "fall back to root/mysql8". I tested, without printing it, that the literal is the word the comment names: it matches `^DB_PASSWORD="?mysql8"?$`. The same word is in three other included files (`Makefile`, `docker/free-site/docker-compose.yml`, `scripts/worktrees/db.sh`), so it is a documented dev default that already ships and is public. I did not compare it with `site/.env` (that needs reading the file), so whether the real `DB_PASSWORD` equals it is for the maker; if it does, the value is already published by those files regardless of the scan's `not_scanned` classification, and the maker's decision covers it. For psl-4-4's A5 note: the limit line may say "dev database password not scanned (maker decision); `mysql8` is a public dev default in four included files".

## Findings

None blocking.

1. **Low (stale manifest data).** `scripts/export-source.manifest.yaml:393` (`site_env.key_source: site/.env.example`) and the comment at lines 378 to 379 ("the site/.env key names come from the tracked site/.env.example") describe a source the code never reads. `readPrivacySources` reads the key names from `site/.env` itself (`export-source.mjs:933`), and `rg -n key_source scripts/*.mjs` finds no consumer. The behaviour is the safer one; the data and comment should say so. Not worth an iteration; carry it to the phase review.
2. **Info (header precision).** The header lists base64url among unread encodings. For a value of letters and digits the unpadded base64url equals the exact base64 core the scan builds, so it is caught (my first probe); the encoding is unread only when the value's base64 holds `+` or `/`. The statement is conservative, not wrong.
3. **Info.** The `sourceMappingURL` comment line is stripped on the build side, so a byte difference inside that line alone cannot fail the comparison. This matches what `package-free.mjs` ships and is by design.
4. **Info.** The generator's D1 (diagnostic runs in iterations 1 and 2) and D2 (reference read in memory rather than unzipped to scratch) are accepted: the real run's values carry no claim from a diagnostic, and my independent unzip comparison agrees with the in-memory one.
5. **Info.** The stage holds the index, which equals HEAD, so the gates ran on `72fc9c98`; this task's uncommitted edits are tooling that the export excludes (`export-source.*`, `check-package-pro.*`) plus the `check-prefix-sweep` and `commands.json` edits that the clone-suites step (Phase 1 step 4) covers. After this task commits, `files`, `tree` and `git_tree` move, as the generator's `For psl-4-4:` line says.

## Phase 4: nothing else changed

The kept stage (`/tmp/export-source-HDIZAq`), the kept clone (`/tmp/export-source-clone-wkttuz`) and my overlay clone (`/tmp/tmp.17FL1i0K3g`) were removed after a realpath check under `/tmp`; the `/tmp/export-source-*` glob is empty. `git status --porcelain` is identical to its start-of-session snapshot (the 10 modified files, `release-source/THIRD-PARTY.md`, and this task's `handoffs/` files; my two result files are the only addition). `docs-site` and `marketing-site` report 0 changes. HEAD is `72fc9c98`. `build/` remains gitignored (`!!`). No source or project file was modified.

## Verdict

`pass`. Every mechanical gate is green; the gate lines reproduce exactly across three runs; the `dist/` comparison and its negative control hold against an independently downloaded 1.0.1 asset; ignore parity matches on 28 probes; the 14 prompt mutations and the unread-class probes behave as the header says; the licence table agrees with the tree; A2 and A6 are supported by the evidence and A5 is untouched. The one low finding is stale manifest data, noted for the phase review.
