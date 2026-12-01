dry_run_exit: 0
export_files: 18423
export_tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f
export_git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed
export_tracked: 18423
export_executables: 10
privacy: EXPORT_PRIVACY_VALUES#1: 0, FREEMIUS_PRO_SECRET_KEY: 0, AUTH_KEY: 0, SECURE_AUTH_KEY: 0, LOGGED_IN_KEY: 0, NONCE_KEY: 0, AUTH_SALT: 0, SECURE_AUTH_SALT: 0, LOGGED_IN_SALT: 0, NONCE_SALT: 0 (10 value sources; EXPORT_PRIVACY_VALUES now holds 1 item; DB_HOST and DB_PASSWORD not_scanned by maker decision)
privacy_classes: md 13250, yaml 2966, png 1072, tsx 202, php 184, astro 138, ts 128, json 115, mdx 78, txt 59, (none) 41, js 38, mjs 34, css 27, jpg 24, sh 16, svg 14, yml 9, lock 4, ttf 4, conf 3, html 3, woff2 3, zip 3, ini 2, toml 2, cnf 1, dist 1, example 1, pot 1 (18423 files scanned); inflated: zip entries 185, png text chunks 0 (png compressed chunks 0; woff2 streams 3, gzip streams 0)
ignore_parity: probes 26; all as expected
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
dist_files: 36
dist_equal: yes
second_run_identical: yes
publish_mode_refusal: untracked derived source refused: yes; working-tree warning printed: yes
clone_suites: overlaid paths 4 (`.context/praxis/config/commands.json`, `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts`, `THIRD-PARTY.md` from `release-source/THIRD-PARTY.md`); test exit 0, 134 files, 3356 passed + 2 skipped (3358); check:prefix exit 0, `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations, release-source`, `clean: 0 hits (891 files scanned, 31 binary skipped)`
new_files_sweep: THIRD-PARTY.md: 0 hits
third_party_classes: 11; reclassified: none
avl: A2 Confirmed; A6 Refined (re-confirmed, unchanged)
tests: 3611 passed / 3611 total (137 files; export-source.test.ts 148, check-prefix-sweep.test.ts 65, check-package-pro.test.ts 89)

# psl-4-2 generator result (iteration 3)

No `decision: needed`. Every gate ran for real and passed, and no new fail-closed rule fired.

## Iteration context

This is not an evaluator iterate. Iteration 2 stopped with three privacy decision items. The maker answered them on 2026-12-01:

1. **`DB_HOST`**: added to `privacy.site_env.not_scanned` with the reason "Dev configuration, not a secret."
2. **`DB_PASSWORD`**: option (a). It moved from `scan` to `not_scanned`, with the reason "The local dev database password; shorter than min_value_length, so a scan would match unrelated bytes (maker decision, 2026-12-01)."
3. **`EXPORT_PRIVACY_VALUES#2`**: the maker removed that item from the root `.env` themselves. I did not read `.env` in a shell. The script's own `privacy:` line confirms the drop: it now lists `EXPORT_PRIVACY_VALUES#1=0` and no `#2`, so the key holds one item, and that item passes the presence and `min_value_length` checks.

This iteration made the manifest edit for items 1 and 2. It then ran Step 8 in full with the real values and the real manifest, with no scratch-manifest bypass and no test seam. It also flipped A2 and re-confirmed A6. All the code, tests, `THIRD-PARTY.md` and `commands.json` notes are from iterations 1 and 2 and are unchanged.

## What was implemented (whole task)

- **Privacy scan** in `scripts/export-source.mjs` (header GATES 1). Values are read in process only, through the new `readEnvValue` export. Every fail-closed rule from the prompt is enforced. The scan covers every staged byte and every path name, in seven forms per value: UTF-8, UTF-16LE, UTF-16BE and percent-encoded, all ASCII-case-insensitive, plus exact base64 at three alignments.
- **Containers opened in memory**: ZIP entries (stored, deflated, nested), PNG `zTXt`, compressed `iTXt` and `iCCP`, WOFF2 Brotli streams, and gzip. The scan fails closed on WOFF 1.0, PDF, bzip2, xz, zstd, 7z, RAR and CAB.
- **Name redaction**: a path name that holds a value prints with that segment redacted.
- **Noreply guard**: `git config user.email` must end `@users.noreply.github.com`. It is checked before staging and never printed.
- **Directory mode** `--privacy-scan <dir>`: read-only, skips every `.git/`, and exits 0 clean, 1 on a hit, 2 when it could not run.
- **Commit the stage in place** (gate 2). The stage gets a local throwaway identity and the run prints `git_tree:`, `tracked:` (which must equal `files:`) and `executables:`.
- **Ignore-rule parity** (gate 3): 21 must-be-ignored probes and 5 must-not probes. Both sides run with `core.excludesFile=/dev/null`. The monorepo's verdicts are read at run time, with the nested-site probes exempt. `ls-files -ci` and the `!!` check are added.
- **Reproducibility** (gate 4): a `VITE_*` guard, a clone, `npm ci`, `build:free`, and one download. The sha256 is checked before anything reads the asset. package-free's strip is applied on the build side, then the file set and every byte are compared exactly.
- **Publish mode** `<source-wc>`: the refusals, then every gate, then the working-copy preconditions (checked before staging and again before the sync), the sync, and `wc_tree` equal to `tree`.
- **`readEnvValue(envPath, key)`** in `scripts/check-package-pro.mjs`, with `readEnvSecretValue` as a one-line wrapper.
- **`release-source/THIRD-PARTY.md`** and the manifest transform `third-party` (`release-source/THIRD-PARTY.md` → `THIRD-PARTY.md`).
- **`release-source`** added to `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS` in `scripts/check-prefix-sweep.mjs`.
- **`commands.json`**: prose for `notes["export-source"]` (gates, publish mode, directory mode) and `notes["check-prefix"]` (the new root).

## Predecessor output (psl-4-1), quoted with its effect

psl-4-1's Deviations section:

> - D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped. … pre_approved: true, budget_counted: false

Effect: the two jobs probes have rules to find, and both pass in the real run (`ignore_parity: probes 26; all as expected`). psl-4-1's iteration-1 D2 (`--legacy-peer-deps`) was withdrawn, and the clone uses plain `npm ci` (real run: `npm_ci: exit 0`).

psl-4-1's `For psl-4-2:` lines, and how each changed this task:

- **`release-source` joins `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS`.** Done. The kept-clone skip line proves it.
- **Validate the `privacy` and `reproducibility` section shapes.** Done in `validatePrivacySection()` and `validateReproducibilitySection()`, failing closed with exit 2. The channel goes through `channelRules`.
- **The publish mode refuses staged bytes and untracked or intent-to-add derived sources, and keeps working-tree-only changes a warning.** Done, before staging. The real refusal is recorded below.
- **Run the gates inside the `try`, before the `finally`.** Done.
- **Plain `npm ci` in the clone.** Done.
- **The spot-check-free note.** The maker moved it to psl-4-3. It was not run here.

## Files changed (whole task, all uncommitted)

- `/data/projects/wp-component-editor/scripts/export-source.mjs`: the gates, the modes and the header (iterations 1 and 2). Unchanged this iteration.
- `/data/projects/wp-component-editor/scripts/export-source.test.ts`: 148 cases, 59 of them added in iteration 1. Unchanged since then.
- `/data/projects/wp-component-editor/scripts/export-source.manifest.yaml`:
  - transform `third-party`, `privacy.root_env.list_keys` and comments (iteration 1);
  - **this iteration**: `DB_PASSWORD` removed from `privacy.site_env.scan`, and `DB_HOST` and `DB_PASSWORD` added to `not_scanned` with the maker's reasons. `scan` now holds the eight `*_KEY`/`*_SALT` keys. `not_scanned` holds `DB_HOST`, `DB_NAME`, `DB_PASSWORD`, `DB_USER`, `WP_ENV`, `WP_HOME` and `WP_SITEURL`.
- `/data/projects/wp-component-editor/scripts/check-package-pro.mjs`: the `readEnvValue` export and the wrapper. `/data/projects/wp-component-editor/scripts/check-package-pro.test.ts`: two parity cases.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs` and `/data/projects/wp-component-editor/scripts/check-prefix-sweep.test.ts`: the `release-source` root and three cases.
- `/data/projects/wp-component-editor/release-source/THIRD-PARTY.md` (new, untracked). Last changed in iteration 2 (the gallery-03 row for 1059 and the agent-browser 0.9.1 row and paragraph).
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `notes["export-source"]` and `notes["check-prefix"]` prose.
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/spec.md`: row A6 (iteration 2) and **row A2 (this iteration)**.
- Generated and gitignored (`!! build/`): `build/export-source/` (`dangling-links.txt`, the clone logs, and the reference ZIP).

## Each gate: design, scope, unread classes

**Privacy.** Under scope rule (a), its domain comes from its purpose: "no secret or personal value in what is published".

- **Values**, read in memory by `readEnvValue`:
  - from the root `.env`: `EXPORT_PRIVACY_VALUES` (split on commas, with each item trimmed and empty items ignored) and `FREEMIUS_PRO_SECRET_KEY`;
  - from `site/.env`: the eight `scan` keys.
- **Fail-closed rules**:
  - every `site/.env` key must be in `scan` or `not_scanned`. Today all are, since `DB_HOST` was classified;
  - every value must be at least 8 characters;
  - `git config user.email` must be a noreply address.
- **Domain**: every staged file including derived files, every byte, every path name and every archive entry name.
- **Classes** were enumerated from the stage (the `privacy_classes:` line). A magic-byte census in iteration 1 found no gzip, PDF, WOFF 1.0, GIF or WebP.
- **Unread classes**, stated in the header and carried to A5:
  - text rendered into pixels (PNG `IDAT`, JPEG scan data);
  - encodings the scan does not build (HTML entities, JSON `\u` escapes, base64url, line-split values);
  - compressed streams without a magic number;
  - ZIP bytes outside every central-directory entry;
  - every `site/.env` key under `not_scanned`. That now includes `DB_HOST` and `DB_PASSWORD`, by maker decision.

**Ignore parity.** It checks rule coverage over 21 must-be-ignored probes and 5 must-not probes.

- Both sides run with `core.excludesFile=/dev/null`.
- The monorepo's own verdicts are read at run time, with the nested-site probes exempt.
- `ls-files -ci` must be empty, and no `!!` line may appear after the commit.
- Unread: rules the probe list does not name.

**Reproducibility.** It compares `dist/` only.

- At HEAD the github ZIP differs from the 1.0.1 asset by `includes/Updater/GitHubUpdater.php` (psl-3-review M1) and by `includes/DemoImporter.php` and `demo-content/images/gallery-03.jpg` (psl-4-2b). All three changes are unreleased. The wporg ZIP is no longer unchanged at HEAD either, because of psl-4-2b.
- `update.json` is comparable only at `f3e071fb`.
- So no ZIP-level or `update.json` equality is claimed.
- `channel: github` is validated through `channelRules`. Only github has a published 1.0.1 asset (the wporg ZIP was never uploaded), so no wporg comparison is claimed.
- Unread: the plugin ZIP's components outside `dist/`.

## The full dry-run log's `key: value` lines

### Step 8.1: the real run

The command was `npm run export:source -- --dry-run --keep-stage > <scratch>/dry.log 2>&1`, exit 0, at HEAD `72fc9c98` plus this task's uncommitted edits. The stage holds the index, which equals HEAD.

Warnings:
- the dirty-tree WARNING, naming the 10 modified tracked files;
- exactly one derived-source warning: `derived source not tracked yet: release-source/THIRD-PARTY.md; THIRD-PARTY.md not written`.

```
files: 18423
tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f
included: 18421
excluded: 3095
unclassified: 0
derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md
dangling_targets: 37
dangling_refs: 1896
privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
privacy_files: 18423
privacy_classes: md 13250, yaml 2966, png 1072, tsx 202, php 184, astro 138, ts 128, json 115, mdx 78, txt 59, (none) 41, js 38, mjs 34, css 27, jpg 24, sh 16, svg 14, yml 9, lock 4, ttf 4, conf 3, html 3, woff2 3, zip 3, ini 2, toml 2, cnf 1, dist 1, example 1, pot 1
privacy_inflated: zip entries 185, png compressed chunks 0, woff2 streams 3, gzip streams 0
git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed
tracked: 18423
executables: 10
ignore_parity: probes 26; all as expected
npm_ci: exit 0 (7.2s)
build_free: exit 0 (7.2s)
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
dist_files: 36
dist_reference_files: 36
dist_equal: yes
stage_dir: /tmp/export-source-THrnKD
clone_dir: /tmp/export-source-clone-4cXcuX
```

The stage (`/tmp/export-source-THrnKD`) and the clone (`/tmp/export-source-clone-4cXcuX`) are different `mkdtemp` paths. The clone came from a fresh `git clone` of the committed stage, with a fresh `npm ci`.

### Step 8.3: the second run, which is also the `export-source` validation token

The command was `npm run export:source -- --dry-run`, exit 0, with the same two warnings. `diff` of the `files`, `tree`, `git_tree`, `tracked`, `executables`, `ignore_parity`, `privacy`, `privacy_files`, `privacy_classes`, `privacy_inflated`, `reference_zip_sha256`, `dist_files` and `dist_equal` lines against Step 8.1 exits 0. Only `npm_ci:` timing differs (5.5s), and no directories are printed because `--keep-stage` was absent.

The diagnostic values from iterations 1 and 2 are now superseded by these real lines. At the same HEAD, iteration 2's diagnostics had the same `files`, `tree`, `git_tree`, `ignore_parity` and `dist_*` values. The real run agrees with them, and only the privacy line differs: it has 10 sources, and the dropped `#2` item is gone.

### Directory mode

`npm run export:source -- --privacy-scan release-source`, exit 0:
- `privacy:` all ten counts 0;
- `privacy_files: 2`, `privacy_classes: md 2`.

This covers the untracked `THIRD-PARTY.md`, which the stage cannot carry until it is committed. It used the real manifest, with no scratch copy.

## Reproducibility input-set statement

`npm run build:free` = `npm run build` = `tsc -b && vite build`. It reads:

- the TypeScript project graph: `tsconfig.json`, `tsconfig.app.json` (which includes `["src", "vite-plugins/feature-flags.d.ts"]`), `tsconfig.node.json`, `vite.config.ts`, `vite-plugins/`, and `build-profiles/free.yaml` through the feature-flags plugin;
- the three Rollup entries under `src/`: `src/main.tsx`, `src/preview/preview.ts` and `src/integrations/yoast/index.ts` (`vite.config.ts:20-28`);
- the root `public/`, Vite's default `publicDir`. Its `vite.svg` is copied and then stripped by `isStrippedDistPath`;
- Tailwind's pinned sources, `@tailwind utilities source(none)` plus `@source "../src"`. The root `.gitignore` and `.ignore` filter that walk;
- `package.json` and `package-lock.json`, through `npm ci`;
- the process environment. `VITE_*` is refused, and `.env*` files are kept out by `envDir: false` (`vite-plugins/shared-config.ts:24`).

Every one of these is a tracked, included path, so the clone holds the same bytes. The exported `.gitignore` differs from the monorepo's only by the nested-site block, which matches nothing under `src/`.

Iteration 2 checked psl-4-2b's PHP and image changes and psl-4-2c's test-only change against this set:
- tsconfig `include`, the Rollup entries, `publicDir` and `@source`;
- `rg -l 'demo-content|DemoImporter|gallery-03'` over `src packages vite-plugins public tsconfig.json tsconfig.app.json tsconfig.node.json build-profiles` gives 0 files. The positive control, `demo-content/images/manifest.yaml:39` and `includes/DemoImporter.php:384`, does hit.

The real `dist_equal: yes` from a clone that lacks every excluded path is the empirical proof that none of them is an input. There is no difference to diagnose.

## Licence audit (A6)

Enumerated from the stage by extension, with the same binary counts in the real run (png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3), then by third-party markers and file headers. Unchanged since iteration 2.

| Class | Files | Origin | Licence | Source cited |
|---|---|---|---|---|
| Plugin web fonts | 3 woff2 | Bitter, Manrope, Roboto Mono | OFL 1.1 | `OFL-bitter.txt`, `OFL-manrope.txt`, `OFL-roboto-mono.txt` in the tree |
| Rasteriser fonts | 4 ttf (2 families x 2 dirs) | Bitter, Manrope | OFL 1.1 | `OFL.txt` beside each |
| Demo photos | 12 jpg (+12 copies in the starterkit-themes archive) | Lorem Picsum, each record linking an Unsplash page (gallery-03 is now id 1059, Clark Street Mercantile, `https://unsplash.com/photos/vC-GqGbakJo`) | Unsplash License | `picsum.photos/id/<id>/info` per file (2026-12-01); `unsplash.com/license` (2026-12-01), quoted in `THIRD-PARTY.md` |
| Bedrock project files | `site/` root files, `bedrock-autoloader.php` | Roots | MIT | `site/LICENSE.md` |
| Sage theme | `site/web/app/themes/sage/` | Roots | MIT | `site/web/app/themes/sage/LICENSE.md` |
| Starter themes and kit ZIP | two theme dirs, `starterkit-kit.zip` | first-party on Sage | MIT (each `style.css`) | `style.css` headers; Sage licence |
| shadcn/ui components | `src/components/ui/` | shadcn CLI | MIT | `node_modules/shadcn/LICENSE.md`; `npm view shadcn license` |
| Icon sprites | 3 `sprite.svg` | Tabler Icons outline | MIT | `node_modules/@tabler/icons/LICENSE`; `npm view @tabler/icons license` |
| Template logos | `public/vite.svg`, `src/assets/react.svg` | `create-vite` template | MIT | `npm view create-vite license`; `node_modules/vite/LICENSE.md` |
| PostHog loader | `posthog-snippet.ts` in both sites | PostHog docs snippet, unminified | posthog-js: Apache-2.0 AND MIT | file headers; `npm view posthog-js license` |
| agent-browser skill | `.claude/skills/agent-browser/` (10 files) | agent-browser 0.9.1, four files changed, each with a §4(b) notice (psl-4-2a) | Apache-2.0 | installed package `LICENSE`; `npm view agent-browser license`; the notices at `SKILL.md:6`, `references/session-management.md:1`, both templates `:2` |
| First-party (not in the notice) | `.context` screenshots (1015), site and playground PNGs, wporg assets, og PNGs and SVG sources, `feature-icons.svg`, `test-icons.svg`, two Playwright trace ZIPs | this project | GPL-2.0-or-later | git history; names |

No asset was reclassified, so no reclassification re-run was owed. Limits:
- the 1,015 `.context` screenshots were classified by directory and name, not viewed one by one;
- the kit ZIP and the starter themes carry no MIT text of their own;
- the published 1.0.1 ZIP still holds the old `gallery-03.jpg`.

## Tests

Totals: `scripts/export-source.test.ts` 148, `scripts/check-prefix-sweep.test.ts` 65, `scripts/check-package-pro.test.ts` 89. Whole suite: 137 files, 3611/3611 (this iteration's run, after the manifest edit). No test reads the real manifest's `DB_PASSWORD` placement (`rg -n 'DB_PASSWORD|DB_HOST' scripts/` finds only the manifest and unrelated shell scripts).

Cases, one attribute per `it`:

- **Privacy containers and forms** (16):
  - plain text; path name (segment redacted); PNG tEXt; PNG zTXt; deflated ZIP entry; stored entry; ZIP in ZIP (`outer.zip :: inner.zip :: deep.txt`); derived file;
  - case-folding; UTF-16BE; percent; base64 at each alignment; gzip; PDF fails closed; clean stage; `needleForms`.
  - Every case asserts that no planted value, plain or folded, reaches stdout or stderr.
- **Fail closed** (10):
  - `EXPORT_PRIVACY_VALUES` absent, empty, commas only;
  - `FREEMIUS_PRO_SECRET_KEY` absent, empty;
  - a scan key absent; a site key in neither list; a 7-character value; the root `.env` missing;
  - the comma split and trim.
- **Directory mode** (4): a planted value (exit 1); a clean directory with `.git/` skipped (exit 0); a missing env file (exit 2); argument errors.
- **Noreply guard** (2), **commit the stage** (1).
- **Ignore parity** (9): the secret, personal and build-output rule classes; `/docs-site/` put back; a monorepo disagreement; a global excludes file (`GIT_CONFIG_GLOBAL`); the `!!` check; `ls-files -ci`.
- **Reproducibility, pure part** (8): equal trees; a changed byte; a missing file; an extra file; a `.map` left in; a comment left in; a sha mismatch before parse; the reference read from an in-memory ZIP.
- **Publish mode** (9):
  - the two syncs: into an empty `git init`, and into a clone with a stale file and a changed file, with `.git` HEAD, refs and config unchanged;
  - the refusals: staged bytes refused; the working-tree WARNING; an untracked derived source refused; `--dry-run` plus a path; a working copy inside the repo; a dirty working copy; a working copy that is not its own top level.
- **Prefix sweep** (3): `release-source` in `DOMAIN_ROOTS`; skipped when the Pro main file is absent; exit 2 with the last line `[check-prefix] could not run: domain root(s) with no tracked file: release-source` when the Pro main file is present.
- **`readEnvValue` parity** (2).

Iteration 1 ran 37 single-attribute mutants against the script. Each failed its named test, for example:
- ZIP deflate not inflated: `expected 2 to be 1`;
- zTXt not inflated: `expected +0 to be 1`;
- min length not checked: `expected +0 to be 2`;
- unclassified site key allowed: `expected +0 to be 2`;
- monorepo comparison removed: `expected [] to deeply equal [ Array(1) ]`;
- sha check removed: `expected [Function] to throw an error`;
- sync walks into `.git/`: `expected [ …(13) ] to include 'wc_removed: 0'`.

The full table is in `generator-result-1.md` § Tests. Two no-op mutants exposed missing tests (the global-excludes override and the stale-file prune), and both tests were added. The script's logic is unchanged since then: iteration 2 changed one header comment, and this iteration changed only manifest data. So the table still applies.

## Gates

The generator ran each gate sequentially at HEAD `72fc9c98` plus this task's uncommitted edits, under the release-gate exception. Each wrote to a log in the session scratchpad, and each exit was read off the command.

| Gate | Exit | Result |
|---|---|---|
| Step 8.1 `npm run export:source -- --dry-run --keep-stage` | 0 | real values, real manifest, every gate on; all privacy counts 0; `ignore_parity: probes 26; all as expected`; `dist_equal: yes` (36/36) |
| Step 8.2 privacy hits on the real run | n/a | none (10 sources, 0 hits each, 18423 files, 185 ZIP entries and 3 WOFF2 streams inflated) |
| Step 8.3 second run (`npm run export:source -- --dry-run`) | 0 | identical key lines (`diff` exit 0); `files:`, `tree:`, `git_tree:` equal |
| Step 8.4 publish mode into `mktemp -d` + `git init -b main` (`/tmp/tmp.Kj6s63lU4U`) | 1 | `WARNING: working-tree-only changes to tracked files are not exported (the stage reads the index): M …` naming the 10 files, then `FAILED: publish: derived source(s) not in the index: release-source/THIRD-PARTY.md (→ THIRD-PARTY.md); commit them first`; the working copy held only `.git` |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 137 files, 3611 passed |
| `npm run check:prefix` | 0 | `clean: 0 hits (1038 files scanned, 31 binary skipped)` |
| `export-source` validation token (`npm run export:source -- --dry-run`) | 0 | the Step 8.3 run above, after type-check, lint and test were green against the same tree |
| in-process sweep of `release-source/THIRD-PARTY.md` (the prompt's `node -e`) | 0 | `release-source/THIRD-PARTY.md: 0 hits` |
| `rg -n '\x{2014}' release-source/THIRD-PARTY.md` | 1 | no em dash |
| `npm run export:source -- --privacy-scan release-source` (real manifest) | 0 | all ten counts 0, `privacy_files: 2` |
| Step 5b kept-clone copy, `npm run test -- --run` | 0 | 134 files, 3356 passed, 2 skipped |
| Step 5b kept-clone copy, `npm run check:prefix` | 0 | skip line names `release-source` beside `site/web/app/plugins/section-editor-kit-pro`, `pro`, `operations`; `clean: 0 hits (891 files scanned, 31 binary skipped)` |
| Step 6 cleanup | n/a | see below |

**Step 5b setup.** The copy was `/tmp/tmp.lpkbE3Vr6D/clone`, made with `cp -a` of `/tmp/export-source-clone-4cXcuX`. Its realpath is not under the repo, and `--show-toplevel` equals that realpath. It has a local `user.name "SEK export rehearsal"`, `user.email "rehearsal@example.invalid"` and `commit.gpgsign false`. Four paths were overlaid, and the overlay was committed with `git -C`. Overlay status: `M .context/praxis/config/commands.json`, `A THIRD-PARTY.md`, `M scripts/check-prefix-sweep.mjs`, `M scripts/check-prefix-sweep.test.ts`. The other changed files are excluded from the export (`scripts/export-source.*`, `scripts/check-package-pro.*`) or are records the suites do not read (`spec.md`, the task's `handoffs/index.yaml`).

**Step 6 cleanup.** Four directories were removed, each with its realpath confirmed under `/tmp/export-source-*` or `/tmp/tmp.*`: `/tmp/export-source-THrnKD`, `/tmp/export-source-clone-4cXcuX`, `/tmp/tmp.lpkbE3Vr6D`, `/tmp/tmp.Kj6s63lU4U`. The `/tmp/export-source-*` glob is empty afterwards. The Step 8.3 run without `--keep-stage` removed its own directories.

**`git status --porcelain` afterwards.** It shows the 10 modified tracked files (this task's 9 plus the task's `handoffs/index.yaml`, which the pipeline maintains), `?? release-source/THIRD-PARTY.md`, and this task's `handoffs/` files. `docs-site` and `marketing-site` are clean, and `build/` is `!!`.

## AVL

**A2 flipped to `Confirmed`** from the real gate run. **A6 stays `Refined`** (flipped in iteration 2) and is re-confirmed:
- the real stage's binary classes and file count equal the audit's (`files: 18423`; png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3);
- `THIRD-PARTY.md` is unchanged since iteration 2;
- nothing was reclassified;
- the maker's privacy answers touch only value sources, not assets.

A5 stays `Pending`.

`git diff -- .context/praxis/specs/public-source-launch/spec.md` (two rows changed: A6 in iteration 2, A2 now):

```diff
@@ -93 +93 @@
-| A2 | The free build is byte-reproducible from a fresh clone of the export | Assumed (medium confidence) | Pending | - | - | - |
+| A2 | The free build is byte-reproducible from a fresh clone of the export | Assumed (medium confidence) | Confirmed | Phase 4 (psl-4-2) | psl-4-2's reproducibility gate, run for real with every gate on (`npm run export:source -- --dry-run --keep-stage`, exit 0, at `72fc9c98`; the stage holds the index, which equals HEAD): the stage committed in place (`git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed`, `tracked: 18423` = `files: 18423`), then `git clone`d into a second mkdtemp at a different path (`/tmp/export-source-clone-*`, asserted outside the repo; no `pro/`, no Pro plugin), plain `npm ci` (exit 0) and `npm run build:free` (exit 0) there with no `VITE_*` set; the github 1.0.1 asset downloaded and checked before any read (`reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes`); package-free's own strip applied to the build side only (`isStrippedDistPath`, `SOURCE_MAP_COMMENT_LINE`); exact file-set and byte compare: `dist_files: 36`, `dist_reference_files: 36`, `dist_equal: yes`. The validation token (`npm run export:source -- --dry-run`, a second fresh clone and `npm ci`) printed the same lines. | Confirmed for the free `dist/` only: a fresh clone of the export rebuilds it byte for byte as published in free 1.0.1 (github channel). No ZIP-level equality is claimed: at HEAD the github ZIP differs from the 1.0.1 asset by the unreleased psl-3-review M1 updater fix (`includes/Updater/GitHubUpdater.php`) and psl-4-2b's photo swap (`includes/DemoImporter.php`, `demo-content/images/gallery-03.jpg`), none of them a `dist/` input. `update.json` is not compared (comparable at `f3e071fb` only). No wporg comparison: the wporg 1.0.1 ZIP was never uploaded. |
@@ -97 +97 @@
-| A6 | Every bundled asset in the include set is redistributable under the repo licence | Assumed (low confidence) | Pending | - | - | - |
+| A6 | Every bundled asset in the include set is redistributable under the repo licence | Assumed (low confidence) | Refined | Phase 4 (psl-4-2; inputs psl-4-2a, psl-4-2b) | psl-4-2's asset-licence audit, enumerated from the export stage at `72fc9c98` (18,423 files; binary classes png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3), … | Refined: every bundled asset in the include set may be redistributed in the public repo, but the third-party items are redistributed under their own licences (OFL 1.1, Unsplash License, MIT, Apache-2.0), not under the repo's GPL-2.0-or-later, and `THIRD-PARTY.md` lists each with its licence text; no asset was reclassified `exclude`. … |
```

The A6 hunk is abridged with `…`. The full row is at `spec.md:97`.

## Acceptance Reasoning (node-build-script.md)

- **Source enumeration and the hard-exclude set**: unchanged from psl-4-1. It uses `git ls-files -s -z` per repo, the hard-exclude guard and index-only staging. The publish-mode refusals use the same status data.
- **The build's real input set**: listed above, and pinned by `source(none)` plus `@source "../src"`. The claim that excluded paths are not inputs is shown by the real run: the clone lacks them and still prints `dist_equal: yes`.
- **Subprocess discipline**: `execFile` only, with args arrays, no shell option and no Sync. There is one call site, `runProcess`, with `maxBuffer` 32 MB. Unchanged.
- **Throwaway-copy isolation**: the stage and the clone are `mkdtemp` directories under `os.tmpdir()`, asserted outside the repo. The build runs only in the clone. Every kept directory was removed in Step 6. The runs left the monorepo status unchanged, and the nested repos are clean.
- **Generated artefacts and idempotence**: everything lands in `build/export-source/` (`!!`). Two real runs gave identical counts and hashes.
- **Build-hook phase and Docker activation**: not applicable.
- **Standalone entry point**: `npm run export:source -- …` fired the `pathToFileURL` guard in every real run above.

## Coordination notes

Close conditions now met by this real run. The documentation step flips these:

- `[psl-4-2c → psl-4-2]` (free `dist/` identity against 1.0.1): **met.** The binding check ran for real at `72fc9c98`, which includes psl-4-2c's `0755e0de` test-only change: `reference_zip_sha256: 5c5346f7…a61842; equals manifest: yes`, `dist_files: 36`, `dist_reference_files: 36`, `dist_equal: yes`. psl-4-2c left the free bundle byte-identical to published 1.0.1.
- `[psl-3-review → psl-4-2]`: **met.** The gate compares `dist/` against the `5c5346f7…a61842` asset (`dist_equal: yes`). The header, the manifest comment and A2 record that no ZIP-level or `update.json` equality is claimed at HEAD. The wporg ZIP is also no longer unchanged at HEAD (psl-4-2b), so the note's "wporg ZIP is unchanged" clause is stale.
- `[psl-3-6 → psl-4-2]`: **met.** The release reference (tag `1.0.1`, github sha256 `5c5346f7…a61842`) is in the manifest and checked before any read.
- `[psl-3-4 → psl-4-2]`: **met.** `update.json` is not compared, because it is comparable for the same commit only, and this is recorded in the header and A2.
- `[psl-3-1, re-carried → psl-4-2]`: **met as far as a release exists.** The channel is validated through `channelRules`, and github is compared against its own release. wporg has no published release, which is recorded and never claimed.
- `[psl-4-1a → psl-4-2]`: **met.** Plain `npm ci` exits 0 in the gate's clone.
- `[psl-4-1 → psl-4-2]` (four notes: `DOMAIN_ROOTS`, section validation, publish-mode refusals, stage API): **done** in code and tests, and exercised by the real runs.
- `[psl-4-2b → psl-4-2]`: **met** (iteration 2). `THIRD-PARTY.md` carries the 1059 row, and A6 is flipped.
- `[psl-4-2a → psl-4-2]`: **met in content** (iteration 2). `THIRD-PARTY.md` carries the statement verbatim, and the notices' `See THIRD-PARTY.md` resolves at the export root through transform `third-party` once `release-source/THIRD-PARTY.md` is committed. Until then the stage lacks it: this is the one derived-source warning.
- `[psl-1-6, re-carried → psl-4-2]`: the maker moved it to psl-4-3. Not run here.

## For psl-4-3

- For psl-4-3: the public README links `THIRD-PARTY.md`, derived from `release-source/THIRD-PARTY.md` by transform `third-party`. It lists each third-party item and ends with the GPL-2.0-or-later line (D13). The agent-browser notices point at it by that bare name.
- For psl-4-3: to run the README's build, test and e2e instructions in a clone, run `npm run export:source -- --dry-run --keep-stage`. It prints `stage_dir:`, a git repo with one commit that you `git clone`, and `clone_dir:`, which is already `npm ci`'d and built. Delete both afterwards. Copy `clone_dir` (`cp -a` into a fresh `mktemp -d`, then assert `--show-toplevel` equals the realpath) if you need to commit an overlay, because the clone is built from index bytes.
- For psl-4-3: `publish-source.md` Block F re-scans the public clone with `npm run export:source -- --privacy-scan <clone>`. It exits 0 clean, 1 on a hit, 2 when it could not run, and prints key names and counts only.
- For psl-4-3: the spot-check-free run on a free-only stack is yours (the maker moved it on 2026-11-27).

## For psl-4-4

- For psl-4-4: rehearsal values come from the dry run's `files:`, `tree:` (treeHash) and `git_tree:` (identity-independent). The real values at `72fc9c98` plus this task's uncommitted edits are `files: 18423`, `tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f` and `git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed`. They move once this task and `release-source/THIRD-PARTY.md` are committed, because the stage then holds `THIRD-PARTY.md`, the commit's records and the included `commands.json` and prefix-sweep edits.
- For psl-4-4: the publish-mode CLI is `npm run export:source -- <source-wc> [--keep-stage]`. It prints `wc_removed:`, `wc_written:` and `wc_tree:`, which must equal `tree:`. The working copy must be clean, outside the repo and its own top level. The maker commits (signed) and pushes.
- For psl-4-4: the A5 limit line covers what the byte scan cannot read:
  - text rendered into image pixels;
  - encodings it does not build (HTML entities, JSON escapes, base64url, split values);
  - magic-less compressed streams;
  - ZIP bytes outside central-directory entries;
  - every `site/.env` key under `not_scanned`, which now includes `DB_HOST` and `DB_PASSWORD` by maker decision (2026-12-01).

  `EXPORT_PRIVACY_VALUES` holds one item since the maker dropped the second (also 2026-12-01).

## For psl-4-review

- For psl-4-review: the test seam `gates` in `exportSource()` (header TEST SEAM). The CLI never passes it, and this iteration's real runs did not use it.
- For psl-4-review: the privacy scan searches seven forms per value, including ASCII case folding, which is wider than the prompt's exact bytes. The maker dropped the item that hit 67 files rather than narrowing it, so the case-folded form is still in force for the remaining item (0 hits).
- For psl-4-review: the privacy fail-closed checks stop at the first failure. Iterations 1 and 2 needed diagnostics to surface three stacked decisions. A one-pass report of every fail-closed reason would save a maker round.
- For psl-4-review: `DB_PASSWORD` is now `not_scanned`. The tracked, included `scripts/worktrees/wp-setup.sh:64` carries a dev fallback database password literal, and `scripts/pro-sandbox.sh:233` writes one. I did not compare either with the `site/.env` value (that would mean reading it), so the review may judge whether the dev database password needs its own note under A5.
- For psl-4-review: the starter themes and the kit ZIP carry no MIT text of their own.

## Deviations

- D1: In iterations 1 and 2, after each prescribed `decision: needed` stop, I ran diagnostic gates so that every open item reached the maker at once:
  - privacy-off runs of gates 2 to 4 through the `gates` test seam;
  - a scratch-manifest run with real values, which surfaced the 67 `#2` hits;
  - an in-memory `readPrivacySources` probe, which surfaced the `DB_PASSWORD` length;
  - the Step 5b suites on a diagnostic clone.

  This iteration supersedes all of them with real runs: every value in this handoff's header comes from the real Step 8.1 and 8.3 runs with the real manifest, and no claim rests on a diagnostic. The iteration-1 and iteration-2 stops themselves (P6 absent; `DB_HOST` unclassified) are resolved by the maker and are no longer deviations.
  - pre_approved: false
  - budget_counted: false (additive evidence in earlier iterations, now superseded; the orchestrator may judge otherwise)
- D2: The reference asset's `section-editor-kit/dist/` is read in memory, from the sha-verified ZIP, by the script's own ZIP reader (the one the privacy scan uses). Step 3.4 words it as unzipping into a scratch directory. The comparison covers the same file set and bytes, and nothing extra is written. The real run's outcome is `dist_equal: yes` against 36 reference files.
  - pre_approved: false
  - budget_counted: false

In-scope fixes: none beyond the maker-directed manifest classification of `DB_HOST` and `DB_PASSWORD`, which is the orchestrator's prescribed change for this iteration (data in `scripts/export-source.manifest.yaml`, inside the Boundaries).

## Lessons applied

- `secret-value-checks-run-in-process`: no `.env` was read or printed in a shell. The drop of `EXPORT_PRIVACY_VALUES#2` was confirmed from the script's own `privacy:` line (only `#1` listed). The `DB_HOST` and `DB_PASSWORD` classification is key names and reasons only. The handoff carries key names, counts and paths, never a value, a length or a hash.
- `nested-repo-extraction-inheritance-breaks`: the real ignore-parity gate ran 26 probes with negative controls, the monorepo's run-time verdicts, `ls-files -ci` and `!!`, with `core.excludesFile=/dev/null` on both sides, and every probe came out as expected. The kept-clone suites stayed green with the one logged skip naming `release-source`.
- `build-input-set-is-what-the-toolchain-reads`: the input set is enumerated above, and psl-4-2b's and psl-4-2c's changes were checked against it. The real comparison applied package-free's strip to the build side only, with no widening and no normalised reference, and gave `dist_equal: yes`.
- `one-mutant-per-asserted-attribute`: there is one `it` per gate attribute. The 37-mutant table from iteration 1 covers unchanged logic, and this iteration changed only manifest data, with the whole suite green after the change.
- `flip-avl-row-at-validating-phase-not-closure`: A2 is flipped to `Confirmed` here, at its validating run (the real gate), rather than at closure. A6 was flipped in iteration 2 from the completed audit and is re-confirmed against the real stage. A5 is left to psl-4-4.
