dry_run_exit: 2 (could not run: `privacy: site/.env key(s) in neither privacy.site_env.scan nor not_scanned: DB_HOST`)
export_files: 18423 (diagnostic, privacy gate off or set aside; not gate evidence)
export_tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f (diagnostic)
export_git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed (diagnostic)
export_tracked: 18423 (diagnostic; equals files)
export_executables: 10 (diagnostic)
privacy: could-not-run: DB_HOST (unclassified site/.env key). Diagnostic with DB_HOST and DB_PASSWORD set aside in a scratch manifest copy, real values: EXPORT_PRIVACY_VALUES#1: 0, EXPORT_PRIVACY_VALUES#2: 67, FREEMIUS_PRO_SECRET_KEY: 0, AUTH_KEY: 0, SECURE_AUTH_KEY: 0, LOGGED_IN_KEY: 0, NONCE_KEY: 0, AUTH_SALT: 0, SECURE_AUTH_SALT: 0, LOGGED_IN_SALT: 0, NONCE_SALT: 0; DB_PASSWORD could-not-run (shorter than min_value_length 8)
privacy_classes: md 13250, yaml 2966, png 1072, tsx 202, php 184, astro 138, ts 128, json 115, mdx 78, txt 59, (none) 41, js 38, mjs 34, css 27, jpg 24, sh 16, svg 14, yml 9, lock 4, ttf 4, conf 3, html 3, woff2 3, zip 3, ini 2, toml 2, cnf 1, dist 1, example 1, pot 1 (18423 files, diagnostic); inflated: zip entries 185, png text chunks 0 (woff2 streams 3, gzip streams 0)
ignore_parity: probes 26; all as expected (diagnostic)
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes (diagnostic)
dist_files: 36 (reference 36; diagnostic)
dist_equal: yes (diagnostic, fresh clone at HEAD 72fc9c98 plus this task's edits, plain `npm ci`; not the gate record)
second_run_identical: yes (diagnostic: `files:`, `tree:` equal across three runs; `git_tree:`, `tracked:`, `executables:`, `ignore_parity:` equal across two)
publish_mode_refusal: untracked derived source refused: yes; working-tree warning printed: yes (real run; it refuses before the privacy gate)
clone_suites: overlaid paths 4 (`.context/praxis/config/commands.json`, `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts`, `THIRD-PARTY.md` from `release-source/THIRD-PARTY.md`); test exit 0, 134 files, 3356 passed + 2 skipped (3358); check:prefix exit 0, `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, operations, release-source`, `clean: 0 hits (891 files scanned, 31 binary skipped)`
new_files_sweep: THIRD-PARTY.md: 0 hits
third_party_classes: 11; reclassified: none
avl: A2 Pending (untouched: the real gate did not run); A6 Refined
tests: 3611 passed / 3611 total (137 files; export-source.test.ts 148, check-prefix-sweep.test.ts 65, check-package-pro.test.ts 89)

**decision: needed** (three privacy items; all three block the real run, and the first stops it today)

The P6 key is now present: the root `.env` keys `EXPORT_PRIVACY_VALUES` (2 items) and `FREEMIUS_PRO_SECRET_KEY` both pass the presence and `min_value_length` checks. The run then stops on the next fail-closed rule. I found the two after it through diagnostic runs (D2), so one maker round can answer all three.

1. **`DB_HOST` in `site/.env` is in neither privacy list.** The real dry run and the validation token both stop with `[export-source] FAILED: privacy: site/.env key(s) in neither privacy.site_env.scan nor not_scanned: DB_HOST; the maker classifies each in scripts/export-source.manifest.yaml before the export runs (decision: needed)`, exit 2. `DB_HOST` is Bedrock's optional database host (`site/config/application.php:93`, `env('DB_HOST') ?: 'localhost'`; `site/.env.example:10` shows it commented out as `'localhost'`). Options: (a) add it to `privacy.site_env.not_scanned` with the reason "Dev configuration, not a secret." (like `DB_NAME` and `DB_USER`); (b) add it to `scan` (only possible if its value is at least 8 characters; I did not probe its length). I recommend (a).
2. **`DB_PASSWORD` is shorter than `min_value_length` 8.** Once item 1 is settled, the run would stop with `privacy: the DB_PASSWORD value is shorter than min_value_length 8 (a short value would match unrelated bytes; a vacuous pass hides a leak)`, exit 2. This is the script's own message from a probe that added `DB_HOST` to `scan` in memory (D2). The value was never printed. Options: (a) move `DB_PASSWORD` to `not_scanned` with a reason such as "The local Docker database password; too short to scan without matching unrelated bytes"; (b) change the dev database password to 8 or more characters (the Docker database and `site/.env` both change, by hand) and keep it scanned; (c) lower `min_value_length` (not recommended: it is `checkSecretValue`'s rule against vacuous passes). I recommend (b) if the password is reused anywhere outside the local stack, otherwise (a).
3. **`EXPORT_PRIVACY_VALUES#2` (the second item) has 67 hits in 67 files.** This comes from a diagnostic dry run over the real stage with the real values (D2). It used a scratch manifest copy that set `DB_HOST` and `DB_PASSWORD` aside. The run ended `FAILED: privacy scan: 67 hit(s) (EXPORT_PRIVACY_VALUES#2); nothing is published`, exit 1. The first item, the Freemius key and the eight salts have 0 hits. Every hit is `form utf8` in a `.md` file, so none is UTF-16, percent-encoded, base64 or inside a ZIP or PNG. The scan folds ASCII case (a psl-4-2 design choice, wider than the prompt's exact bytes), so a hit may be a case variant of the value. I could not split the hits into exact-case and folded-only, because the classifier denied that in-process analysis and I did not pursue it. You know the value, so you can check which kind they are. The three live framework files are a quick place to look. The paths (the script prints names only, and none needed redaction):
   - live framework and template files (4): `.frameworks/brand/routes/review-questions/SKILL.md`, `.frameworks/discovery/routes/review-questions/SKILL.md`, `.frameworks/marketing/routes/review-questions/SKILL.md`, `.context/praxis/templates/generator/audit-synthesis-horizontal.md`
   - brand and discovery records (6): `.context/brand/questions/naming/acronym-affinity-in-category.md`, `.context/brand/subjects/wp-component-editor/sessions/naming-v1.md`, `.context/discovery/frameworks/three-word-brief-voice.md`, `.context/discovery/questions/dharma/value-that-wins-when-values-conflict.md`, `.context/discovery/subjects/wp-component-editor/sessions/archetypes-v1.md`, `.context/discovery/subjects/wp-component-editor/sessions/three-word-brief-voice-v1.md`
   - audits (2): `.context/praxis/audit/2026-05-12-2/overview.md`, `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/finder-dead-code.md`
   - archived spec records (55), by spec: inactive-fields-and-migrations 7, automated-e2e-tests 7, discovery-framework-v2 6, discovery-framework 6, rest-security-hardening 5, manual-worktrees-and-parallel-mode-removal 3, wordpress-integrations 2, praxis-v2 2, frontend-quality-floor-and-budgets 2, docs-voice-remediation 2, audit-route 2, and one each in slash-command-dispatch, sections-field, review-fix-and-lessons, praxis-v3.1, performance-and-flags, live-preview-lifecycle, frontend-flow-restructure, docs-site, content-generation, config-editor-v2, config-editor (full list in § Privacy hit list below).

   Options (the prompt's three): (a) reclassify the files `exclude` (this would cut live framework files and parts of 22 archived specs out of the export); (b) redact the value in the monorepo through a separate task; (c) remove the item from `EXPORT_PRIVACY_VALUES` if it is not personal, or if the hits are only case-folded matches of an ordinary word (then a narrower literal may replace it). I recommend you first check which kind the hits are. Then use (b) for true personal hits, because 4 of the files are live framework sources, or (c) if they are not personal.

After your answers, the next iteration runs Step 8 in full. A2 then flips if the real gate prints `dist_equal: yes`.

# psl-4-2 generator result (iteration 2)

## What this iteration did

Iteration 1's code, tests, manifest, `commands.json` notes and `THIRD-PARTY.md` were still uncommitted and untouched. This iteration:

- updated `release-source/THIRD-PARTY.md` for the two resolved licence items (the `[psl-4-2b → psl-4-2]` and `[psl-4-2a → psl-4-2]` notes);
- updated one header comment in `scripts/export-source.mjs` (the ZIP-level differences at HEAD now include psl-4-2b's two plugin files);
- ran Step 8: the real dry run (stopped on `DB_HOST`), diagnostics for every later gate, the real publish-mode refusal, the full validation set, the kept-clone suites and the cleanup;
- flipped A6 (`Refined`). A2 stays `Pending`.

## The orchestrator's three resolved items

1. **`EXPORT_PRIVACY_VALUES`**: present. The script's own run passed the root-key presence check and the `min_value_length` check for both root keys (the check loops over sources in order: root items, then site scan keys, and it first failed on `DB_PASSWORD`). No `.env` was read in a shell.
2. **`gallery-03.jpg`**: the `THIRD-PARTY.md` row now reads `| `gallery-03.jpg` | 1059 | Clark Street Mercantile | https://unsplash.com/photos/vC-GqGbakJo |`. I re-fetched Picsum's record (`curl https://picsum.photos/id/1059/info`, 2026-12-01): `{"id":"1059","author":"Clark Street Mercantile",…,"url":"https://unsplash.com/photos/vC-GqGbakJo",…}`. Both copies have sha256 `8d3c0fa57f8519546a4829f24b077ba49061ddbe5996597cd498647691bcf016`, and both manifests name `picsum_id: 1059`. All twelve demo photos now have an Unsplash record, so the photographs paragraph's "Unsplash License" claim holds for each.
3. **agent-browser**: the table row now reads "copied from agent-browser 0.9.1 and changed in four files", and a paragraph under the table carries the `[psl-4-2a → psl-4-2]` statement verbatim. The four notices say `See THIRD-PARTY.md`. The export writes `THIRD-PARTY.md` at the repo root (transform `third-party`), so the reference resolves there once the file is committed. In the diagnostic stage it was absent, because the source is still untracked (the one derived-source warning).

## psl-4-2a, 4-2b and 4-2c against the reproducibility gate

**Are `DemoImporter.php` and the demo images free build inputs?** No. `npm run build:free` = `tsc -b && vite build`.
- `tsconfig.app.json` includes `["src", "vite-plugins/feature-flags.d.ts"]`.
- Vite's entries are `src/main.tsx`, `src/preview/preview.ts` and `src/integrations/yoast/index.ts` (`vite.config.ts:20-28`), and its default `publicDir` is the root `public/`.
- Tailwind's walk is pinned to `@source "../src"`.
- `rg -l 'demo-content|DemoImporter|gallery-03'` over `src packages vite-plugins public tsconfig.json tsconfig.app.json tsconfig.node.json build-profiles` finds 0 files. The positive control is the same names hitting in `demo-content/images/manifest.yaml:39` and `includes/DemoImporter.php:384`.
- Both files are plugin-ZIP components outside `dist/`. The diagnostic gate at `72fc9c98` confirmed it empirically: `dist_equal: yes`, 36 files against the 1.0.1 asset.

Consequence for the header statement: at HEAD the github ZIP now differs from 1.0.1 by `includes/Updater/GitHubUpdater.php` (M1) and also by `includes/DemoImporter.php` and `demo-content/images/gallery-03.jpg` (psl-4-2b, unreleased). The wporg ZIP, which the `[psl-3-review → psl-4-2]` note called unchanged, now differs too. I updated the script header's GATES 4 sentence. The gate still claims `dist/` only.

**psl-4-2c**: its test-only change to `src/integrations/yoast/index.test.ts` is in the diagnostic clone and leaves `dist/` byte-equal to 1.0.1. That supports the `[psl-4-2c → psl-4-2]` claim. The binding record is the real gate run, which has not happened yet, so I leave that note open for the next iteration.

## Predecessor output (psl-4-1), quoted with its effect

psl-4-1's Deviations section:

> - D1: The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped. … pre_approved: true, budget_counted: false

Effect: the two jobs probes have rules to find, and both pass (diagnostic). psl-4-1's iteration-1 D2 (`--legacy-peer-deps`) was withdrawn, and the clone uses plain `npm ci` (exit 0).

psl-4-1's `For psl-4-2:` lines:
- `release-source` joins `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS`. Done, and proven by the kept-clone skip line above.
- The `privacy` and `reproducibility` sections need shape validation. Done in `validatePrivacySection()` and `validateReproducibilitySection()` (the channel goes through `channelRules`), fail closed with exit 2.
- The publish mode refuses staged bytes and untracked or intent-to-add derived sources, and keeps working-tree-only changes a warning. Done, before staging. The real refusal is recorded below.
- The gates run inside the `try`, before the `finally`. Done.
- Plain `npm ci` in the clone. Done.
- The spot-check-free note was moved to psl-4-3 by the maker. Not run here.

## Files changed (whole task, uncommitted)

- `/data/projects/wp-component-editor/scripts/export-source.mjs`: privacy, container, ignore-parity, dist-compare and sync functions; directory mode; publish mode; header GATES 1 to 4. This iteration changed only the GATES 4 comment sentence.
- `/data/projects/wp-component-editor/scripts/export-source.test.ts`: 148 cases (59 added in iteration 1). Unchanged this iteration.
- `/data/projects/wp-component-editor/scripts/export-source.manifest.yaml`: transform `third-party`, `privacy.root_env.list_keys`, comments. Unchanged this iteration. The `DB_HOST` and `DB_PASSWORD` classification is the maker's.
- `/data/projects/wp-component-editor/scripts/check-package-pro.mjs`: the `readEnvValue` export and the one-line `readEnvSecretValue` wrapper. `/data/projects/wp-component-editor/scripts/check-package-pro.test.ts`: two parity cases.
- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs` and its test: `release-source` in `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS`, and three cases.
- `/data/projects/wp-component-editor/release-source/THIRD-PARTY.md` (new, untracked): this iteration changed the gallery-03 row and the agent-browser row, and added the agent-browser paragraph.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `notes["export-source"]` and `notes["check-prefix"]` prose.
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/spec.md`: row A6 only (this iteration).
- Generated and gitignored: `build/export-source/` (`dangling-links.txt`, clone logs, the reference ZIP).

## Each gate: design, scope, unread classes

**Privacy** (scope rule (a): its domain comes from its purpose, "no secret or personal value in what is published").
- Values are read in memory by `readEnvValue`: the root `.env` keys, and the `site/.env` `scan` keys. Every `site/.env` key must sit in `scan` or `not_scanned` (this is the rule that fires today). Each value must be at least 8 characters (the rule that `DB_PASSWORD` fails). `git config user.email` must end `@users.noreply.github.com`, and is never printed.
- The domain is every staged file including derived files, every byte, every path name and every archive entry name. Seven forms are scanned per value: ASCII-case-folded UTF-8, UTF-16LE, UTF-16BE and percent-encoded, plus exact base64 at three alignments.
- Containers opened in memory: ZIP entries (stored, deflated, nested), PNG `zTXt`, compressed `iTXt` and `iCCP`, WOFF2 Brotli streams, gzip. It fails closed on WOFF 1.0, PDF, bzip2, xz, zstd, 7z, RAR and CAB.
- The classes were enumerated from the stage (`privacy_classes:` above). A magic-byte census found no gzip, PDF, WOFF 1.0, GIF or WebP.
- Unread classes (in the header, carried to A5): text rendered into pixels (PNG `IDAT`, JPEG scan data); encodings the scan does not build (HTML entities, JSON `\u` escapes, base64url, line-split values); compressed streams without a magic number; ZIP bytes outside every central-directory entry; and any `site/.env` key listed under `not_scanned`.

**Ignore parity.** It checks rule coverage over 21 must-be-ignored and 5 must-not probes. Both sides run with `core.excludesFile=/dev/null`, and the monorepo's own verdicts are read at run time (the nested-site probes are exempt), with `ls-files -ci` and the `!!` check added. It does not read rules that the probe list does not name.

**Reproducibility.** It compares `dist/` only. At HEAD the github ZIP differs from the 1.0.1 asset by `includes/Updater/GitHubUpdater.php` (psl-3-review M1) and by `includes/DemoImporter.php` and `demo-content/images/gallery-03.jpg` (psl-4-2b), all unreleased. `update.json` is comparable only at `f3e071fb`. So no ZIP-level or `update.json` equality is claimed. `channel: github` is validated through `channelRules`. Only github has a published 1.0.1 asset (the wporg ZIP was never uploaded), so no wporg comparison is claimed. The gate does not read the non-`dist/` components of the plugin ZIP.

## Dry-run log `key: value` lines

**Real run** (`npm run export:source -- --dry-run --keep-stage`, exit 2) and the validation token (`npm run export:source -- --dry-run`, exit 2): no `key: value` line. Both stop before staging with the `DB_HOST` line quoted in decision item 1.

**Diagnostic 1** (`node <scratch>/diag.mjs <scratch> run`: `run(['--dry-run','--keep-stage'], { manifestPath: <scratch copy with DB_HOST and DB_PASSWORD under not_scanned> })`, all gates on, real values), exit 1 at the privacy gate. Warnings: the dirty-tree WARNING (9 modified tracked files) and exactly one derived-source warning (`release-source/THIRD-PARTY.md; THIRD-PARTY.md not written`). Then 67 `PRIVACY HIT` lines and:

```
files: 18423
tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f
included: 18421
excluded: 3095
unclassified: 0
derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md
dangling_targets: 37
dangling_refs: 1896
privacy: EXPORT_PRIVACY_VALUES#1=0, EXPORT_PRIVACY_VALUES#2=67, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
privacy_files: 18423
privacy_inflated: zip entries 185, png compressed chunks 0, woff2 streams 3, gzip streams 0
[export-source] FAILED: privacy scan: 67 hit(s) (EXPORT_PRIVACY_VALUES#2); nothing is published. The maker decides: exclude the file, redact it in a separate task, or remove a non-personal value from EXPORT_PRIVACY_VALUES
```

**Diagnostic 2** (`run(['--dry-run','--keep-stage'], { gates: { privacy: false, ignoreParity: true, reproducibility: true } })`, real manifest), exit 0, with the same two warnings:

```
files: 18423
tree: 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f
included: 18421
excluded: 3095
unclassified: 0
derived: .context/praxis/specs/completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md
dangling_targets: 37
dangling_refs: 1896
git_tree: dc8f1011a49212d910a9cc3d071d811b4ca563ed
tracked: 18423
executables: 10
ignore_parity: probes 26; all as expected
npm_ci: exit 0 (6.9s)
build_free: exit 0 (7.3s)
reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
dist_files: 36
dist_reference_files: 36
dist_equal: yes
stage_dir: /tmp/export-source-tqn4Oz
clone_dir: /tmp/export-source-clone-B1wvZu
```

**Diagnostic 3** (privacy off, reproducibility off, so no download) gave the same `files:`, `tree:`, `git_tree:`, `tracked:`, `executables:` and `ignore_parity:` lines. The same call also ran `--privacy-scan release-source` with the scratch manifest: exit 0, all eleven counts 0, `privacy_files: 2`. That covers the untracked `THIRD-PARTY.md`, which the stage cannot carry yet.

Against iteration 1 (`files: 18380`): 43 more files, all spec records and task folders from psl-4-2a, 4-2b and 4-2c and sessions 027 to 029. Their gallery-03 bytes change `tree:`, but not the file count.

## Privacy hit list (EXPORT_PRIVACY_VALUES#2, 67 files, each `form utf8`)

```
.context/brand/questions/naming/acronym-affinity-in-category.md
.context/brand/subjects/wp-component-editor/sessions/naming-v1.md
.context/discovery/frameworks/three-word-brief-voice.md
.context/discovery/questions/dharma/value-that-wins-when-values-conflict.md
.context/discovery/subjects/wp-component-editor/sessions/archetypes-v1.md
.context/discovery/subjects/wp-component-editor/sessions/three-word-brief-voice-v1.md
.context/praxis/audit/2026-05-12-2/overview.md
.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/finder-dead-code.md
.context/praxis/specs/archive/audit-route/progress/session-010.md
.context/praxis/specs/archive/audit-route/tasks/audit-3-1/generator/cross-source-parity-table.md
.context/praxis/specs/archive/automated-e2e-tests/reviews/full-spec-review.md
.context/praxis/specs/archive/automated-e2e-tests/reviews/phase-7.5-review.md
.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-5-2/handoffs/task-creation-result.md
.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-7.5-review/handoffs/human-decision-result-1.md
.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-7.5-review/handoffs/review-fix-result-1.md
.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-7.5-review/handoffs/review-result-1.md
.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-review-full/handoffs/review-result-1.md
.context/praxis/specs/archive/config-editor/tasks/ce-4-review/handoffs/review-fix-result-2.md
.context/praxis/specs/archive/config-editor-v2/tasks/cev2-1-2/handoffs/task-creation-result.md
.context/praxis/specs/archive/content-generation/reviews/phase-7-review.md
.context/praxis/specs/archive/discovery-framework/project-plan.md
.context/praxis/specs/archive/discovery-framework/tasks/disc-3-2/generator/prompt.md
.context/praxis/specs/archive/discovery-framework/tasks/disc-4-2/generator/prompt.md
.context/praxis/specs/archive/discovery-framework/tasks/disc-5-3/generator/category-context.md
.context/praxis/specs/archive/discovery-framework/tasks/disc-5-3/generator/predecessor-output.md
.context/praxis/specs/archive/discovery-framework/tasks/disc-6-2/generator/prompt.md
.context/praxis/specs/archive/discovery-framework-v2/progress/session-005.md
.context/praxis/specs/archive/discovery-framework-v2/reviews/full-spec-review.md
.context/praxis/specs/archive/discovery-framework-v2/reviews/phase-3-review.md
.context/praxis/specs/archive/discovery-framework-v2/tasks/df2-3-1/evaluator/prompt.md
.context/praxis/specs/archive/discovery-framework-v2/tasks/df2-3-1/handoffs/task-creation-result.md
.context/praxis/specs/archive/discovery-framework-v2/tasks/df2-6-1/handoffs/task-creation-result.md
.context/praxis/specs/archive/docs-site/tasks/ds-11-1/handoffs/task-creation-result.md
.context/praxis/specs/archive/docs-voice-remediation/reviews/phase-4-review.md
.context/praxis/specs/archive/docs-voice-remediation/tasks/dvr-4-1/handoffs/process-reflection-documentation.md
.context/praxis/specs/archive/frontend-flow-restructure/tasks/ffr-4-1/handoffs/generator-result-1.md
.context/praxis/specs/archive/frontend-quality-floor-and-budgets/reviews/phase-6-review.md
.context/praxis/specs/archive/frontend-quality-floor-and-budgets/tasks/qfb-3-review/handoffs/task-creation-result.md
.context/praxis/specs/archive/inactive-fields-and-migrations/progress/session-032.md
.context/praxis/specs/archive/inactive-fields-and-migrations/reviews/phase-4-review.md
.context/praxis/specs/archive/inactive-fields-and-migrations/tasks/ifm-4-1/handoffs/task-creation-result.md
.context/praxis/specs/archive/inactive-fields-and-migrations/tasks/ifm-4-2/handoffs/task-creation-result.md
.context/praxis/specs/archive/inactive-fields-and-migrations/tasks/ifm-4-review/handoffs/task-creation-result.md
.context/praxis/specs/archive/inactive-fields-and-migrations/tasks/ifm-4-review/review/prompt.md
.context/praxis/specs/archive/inactive-fields-and-migrations/tasks/ifm-review-full/handoffs/documentation-result-1.md
.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-5-review/handoffs/task-creation-result.md
.context/praxis/specs/archive/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/evaluator/prompt.md
.context/praxis/specs/archive/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/handoffs/task-creation-result.md
.context/praxis/specs/archive/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-final/handoffs/task-creation-result.md
.context/praxis/specs/archive/performance-and-flags/reviews/full-spec-review.md
.context/praxis/specs/archive/praxis-v2/progress/session-034.md
.context/praxis/specs/archive/praxis-v2/reviews/phase-6-re-review.md
.context/praxis/specs/archive/praxis-v3.1/tasks/pv31-5-2/handoffs/process-reflection-generator.md
.context/praxis/specs/archive/rest-security-hardening/progress/session-014.md
.context/praxis/specs/archive/rest-security-hardening/tasks/rsh-1-1/evaluator/prompt.md
.context/praxis/specs/archive/rest-security-hardening/tasks/rsh-1-1/generator/prompt.md
.context/praxis/specs/archive/rest-security-hardening/tasks/rsh-4-1/handoffs/generator-result-1.md
.context/praxis/specs/archive/rest-security-hardening/tasks/rsh-5-review/handoffs/review-fix-result-1.md
.context/praxis/specs/archive/review-fix-and-lessons/tasks/rfl-6-1.md
.context/praxis/specs/archive/sections-field/reviews/phase-3-review.md
.context/praxis/specs/archive/slash-command-dispatch/tasks/scd-2-1/generator/context-references.md
.context/praxis/specs/archive/wordpress-integrations/tasks/wpi-2-2/generator/prompt.md
.context/praxis/specs/archive/wordpress-integrations/tasks/wpi-2-2/handoffs/task-creation-result.md
.context/praxis/templates/generator/audit-synthesis-horizontal.md
.frameworks/brand/routes/review-questions/SKILL.md
.frameworks/discovery/routes/review-questions/SKILL.md
.frameworks/marketing/routes/review-questions/SKILL.md
```

None of these paths is modified in the working tree, so the monorepo files hold the same bytes as the stage.

## Reproducibility input-set statement

`npm run build:free` = `npm run build` = `tsc -b && vite build`. It reads:
- the TypeScript project graph (`tsconfig.json`, `tsconfig.app.json` with `["src", "vite-plugins/feature-flags.d.ts"]`, `tsconfig.node.json`, `vite.config.ts`, `vite-plugins/`, `build-profiles/free.yaml` through the feature-flags plugin);
- the three Rollup entries under `src/`;
- the root `public/` (Vite's default `publicDir`, so `vite.svg` is copied and then stripped by `isStrippedDistPath`);
- Tailwind's pinned sources (`@tailwind utilities source(none)` plus `@source "../src"`), whose walk the root `.gitignore` and `.ignore` filter;
- `package.json` and `package-lock.json` through `npm ci`;
- the process environment (`VITE_*` is refused). `.env*` files are kept out by `envDir: false` (`vite-plugins/shared-config.ts:24`).

Every one is a tracked, included path, so the clone holds the same bytes. The exported `.gitignore` differs from the monorepo's only by the nested-site block, which matches nothing under `src/`. The plugin's PHP, demo content and images are not read. A clone that lacks every excluded path gave the diagnostic `dist_equal: yes`, which is the negative evidence that none of them is an input. There is no difference to diagnose.

## Licence audit (A6)

Enumerated from the stage by extension (png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3), then by third-party markers and file headers.

| Class | Files | Origin | Licence | Source cited |
|---|---|---|---|---|
| Plugin web fonts | 3 woff2 | Bitter, Manrope, Roboto Mono | OFL 1.1 | `OFL-bitter.txt`, `OFL-manrope.txt`, `OFL-roboto-mono.txt` in the tree |
| Rasteriser fonts | 4 ttf (2 families x 2 dirs) | Bitter, Manrope | OFL 1.1 | `OFL.txt` beside each |
| Demo photos | 12 jpg (+12 copies in the starterkit-themes archive) | Lorem Picsum, each record linking an Unsplash page | Unsplash License | `picsum.photos/id/<id>/info` per file (2026-12-01; id 1059 re-fetched this iteration); `unsplash.com/license` (2026-12-01), quoted in `THIRD-PARTY.md` |
| Bedrock project files | `site/` root files, `bedrock-autoloader.php` | Roots | MIT | `site/LICENSE.md` |
| Sage theme | `site/web/app/themes/sage/` | Roots | MIT | `site/web/app/themes/sage/LICENSE.md` |
| Starter themes and kit ZIP | two theme dirs, `starterkit-kit.zip` | first-party on Sage | MIT (each `style.css`) | `style.css` headers; Sage licence |
| shadcn/ui components | `src/components/ui/` | shadcn CLI | MIT | `node_modules/shadcn/LICENSE.md`; `npm view shadcn license` |
| Icon sprites | 3 `sprite.svg` | Tabler Icons outline | MIT | `node_modules/@tabler/icons/LICENSE`; `npm view @tabler/icons license` |
| Template logos | `public/vite.svg`, `src/assets/react.svg` | `create-vite` template | MIT | `npm view create-vite license`; `node_modules/vite/LICENSE.md` |
| PostHog loader | `posthog-snippet.ts` in both sites | PostHog docs snippet, unminified | posthog-js: Apache-2.0 AND MIT | file headers; `npm view posthog-js license` |
| agent-browser skill | `.claude/skills/agent-browser/` (10 files) | agent-browser 0.9.1, four files changed, each with a §4(b) notice (psl-4-2a) | Apache-2.0 | installed package `LICENSE`; `npm view agent-browser license`; the notices at `SKILL.md:6`, `references/session-management.md:1`, both templates `:2` |
| First-party (not in the notice) | `.context` screenshots (1015), site and playground PNGs, wporg assets, og PNGs and SVG sources, `feature-icons.svg`, `test-icons.svg`, two Playwright trace ZIPs | this project | GPL-2.0-or-later | git history; names |

No asset was reclassified, so no reclassification re-run was owed. Limits: the 1,015 `.context` screenshots were classified by directory and name, not viewed one by one. The kit ZIP and the starter themes carry no MIT text of their own. The published 1.0.1 ZIP still holds the old `gallery-03.jpg`.

## Tests

`scripts/export-source.test.ts` 148, `scripts/check-prefix-sweep.test.ts` 65, `scripts/check-package-pro.test.ts` 89. Whole suite 137 files, 3611/3611. No test changed this iteration. After the header-comment edit, `npx vitest run scripts/export-source.test.ts` gives 148/148, and `npx eslint scripts/export-source.mjs` exits 0. The cases, one attribute per `it`, were built in iteration 1:

- **Privacy containers and forms** (16): plain text, path name (redacted segment), PNG tEXt, PNG zTXt, deflated ZIP entry, stored entry, ZIP in ZIP, derived file, case-folding, UTF-16BE, percent, base64 at each alignment, gzip, PDF fails closed, clean stage, `needleForms`. Each asserts that no planted value (plain or folded) reaches stdout or stderr.
- **Fail closed** (10): `EXPORT_PRIVACY_VALUES` absent, empty, commas only; `FREEMIUS_PRO_SECRET_KEY` absent, empty; a scan key absent; a site key in neither list; a 7-character value; the root `.env` missing; the comma split and trim.
- **Directory mode** (4): a planted value (exit 1); a clean directory with `.git/` skipped (exit 0); a missing env file (exit 2); argument errors.
- **Noreply guard** (2), **commit the stage** (1).
- **Ignore parity** (9): the secret, personal and build-output rule classes; `/docs-site/` put back; a monorepo disagreement; a global excludes file; the `!!` check; `ls-files -ci`.
- **Reproducibility pure** (8): equal trees; a changed byte; a missing file; an extra file; a `.map` left in; a comment left in; a sha mismatch before parse; the reference read from an in-memory ZIP.
- **Publish mode** (9): an empty-init sync; a clone sync with a stale file and a changed file; staged bytes refused; the working-tree WARNING; an untracked derived source refused; `--dry-run` plus a path; a working copy inside the repo; a dirty working copy; a working copy that is not its own top level.
- **Prefix sweep** (3), **`readEnvValue` parity** (2).

Iteration 1 ran 37 single-attribute mutants against the script. Each was applied to a backed-up copy and restored, and `cmp` confirmed the restore. Each failed its named test. Two no-op mutants exposed missing tests, which were added. The table is in `generator-result-1.md` § Tests. The script's logic is unchanged since then (only one comment sentence changed), so the table still applies.

## Gates

Run sequentially by the generator at HEAD `72fc9c98` plus this task's uncommitted edits (the release-gate exception), each to a log, with the exit read off the command.

| Gate | Exit | Result |
|---|---|---|
| Step 8.1 `npm run export:source -- --dry-run --keep-stage` | 2 | `privacy: site/.env key(s) in neither … : DB_HOST`; nothing staged |
| Step 8.5 validation token `npm run export:source -- --dry-run` | 2 | same line: RED, blocked on decision item 1 |
| Step 8.2 privacy hits | n/a (diagnostic) | 67 hits, `EXPORT_PRIVACY_VALUES#2` (decision item 3); every other key 0 |
| `readPrivacySources` probe with `DB_HOST` added to `scan` in memory | n/a | `the DB_PASSWORD value is shorter than min_value_length 8` (decision item 2) |
| Step 8.3 second run | diagnostic | `files:`, `tree:` equal over 3 runs; `git_tree:` equal over 2 |
| Step 8.4 publish mode into `mktemp -d` + `git init -b main` (`/tmp/tmp.Ooj6woZtPa`) | 1 | WARNING naming the 9 working-tree-only files, then `FAILED: publish: derived source(s) not in the index: release-source/THIRD-PARTY.md (→ THIRD-PARTY.md); commit them first`; the working copy held only `.git` |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 137 files, 3611 passed |
| `npm run check:prefix` | 0 | `clean: 0 hits (1038 files scanned, 31 binary skipped)` |
| in-process sweep of `release-source/THIRD-PARTY.md` (the prompt's `node -e`) | 0 | `0 hits` |
| `rg -n '\x{2014}' release-source/THIRD-PARTY.md` | 1 | no em dash |
| `--privacy-scan release-source` (scratch manifest) | 0 | all eleven counts 0 |
| Step 5b kept-clone copy (`/tmp/tmp.H1gCzC4yfF/clone`, `cp -a` of the diagnostic clone; `--show-toplevel` = realpath; not under the repo; local identity and `commit.gpgsign false`; 4-path overlay committed) `npm run test -- --run` | 0 | 134 files, 3356 passed, 2 skipped |
| same, `npm run check:prefix` | 0 | the skip line names `release-source` beside the Pro roots and `operations`; 891 files, clean |
| Step 6 cleanup | n/a | 5 directories removed, each realpath under `/tmp/export-source-*` or `/tmp/tmp.*`; glob afterwards empty; `git status --porcelain`: the 9 modified tracked files from iteration 1, `M spec.md`, `?? release-source/THIRD-PARTY.md` and this task's handoffs; docs-site and marketing-site clean; `build/` `!!` |

The red validation token is not a pass. It is the prescribed stop for an unclassified `site/.env` key, escalated as decision item 1.

## AVL

A2 is untouched. It stays `Pending`, because the real gate did not run. The diagnostic `dist_equal: yes` is supporting evidence only.

A6 is flipped to `Refined`, not `Confirmed`. Nothing was reclassified, but the row's wording "redistributable under the repo licence" is not literally true: the third-party items are redistributable under their own licences (OFL, Unsplash, MIT, Apache-2.0), not under the GPL. Two items also needed a fix first (psl-4-2a, psl-4-2b). A6 does not depend on the open privacy decisions: an exclusion only shrinks the include set, and a redaction changes no asset.

`git diff -- .context/praxis/specs/public-source-launch/spec.md`:

```diff
@@ -94,7 +94,7 @@
 | A5 | The privacy scan's value list is complete for the include set | Assumed (medium confidence) | Pending | - | - | - |
-| A6 | Every bundled asset in the include set is redistributable under the repo licence | Assumed (low confidence) | Pending | - | - | - |
+| A6 | Every bundled asset in the include set is redistributable under the repo licence | Assumed (low confidence) | Refined | Phase 4 (psl-4-2; inputs psl-4-2a, psl-4-2b) | psl-4-2's asset-licence audit, enumerated from the export stage at `72fc9c98` (18,423 files; binary classes png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3), then by third-party markers and file headers, written to `release-source/THIRD-PARTY.md` (exported as `THIRD-PARTY.md`). Per class: … `.claude/skills/agent-browser/` under Apache-2.0 (agent-browser 0.9.1), whose four locally changed files carry a section 4(b) change notice since psl-4-2a (`82b415f0`); every other image, ZIP and SVG first-party (git history, names). | Refined: every bundled asset in the include set may be redistributed in the public repo, but the third-party items are redistributed under their own licences (OFL 1.1, Unsplash License, MIT, Apache-2.0), not under the repo's GPL-2.0-or-later, and `THIRD-PARTY.md` lists each with its licence text; no asset was reclassified `exclude`. Two items needed a fix first (psl-4-2b's photo swap, psl-4-2a's change notices). Limits: … A later exclusion only shrinks the include set, so it cannot unsettle this row. |
 | A7 | …
```

(Hunk abridged with `…` here. The full row is in `spec.md:97`.)

Proposed A2 text for the next iteration, once the real gate passes: `Confirmed`; Phase 4 (psl-4-2). Method: `reference_zip_sha256: 5c5346f7…a61842; equals manifest: yes`, `dist_files: 36`, `dist_equal: yes`, from a fresh `git clone` of the committed stage in a second mkdtemp, with plain `npm ci`, `npm run build:free` and package-free's strip on the build side. Outcome: the free `dist/` only; the ZIP differs at HEAD by the unreleased M1 updater fix and psl-4-2b's photo swap; `update.json` is not compared.

## Acceptance Reasoning (node-build-script.md)

- **Source enumeration and hard-exclude set**: unchanged from psl-4-1 (`git ls-files -s -z` per repo, the hard-exclude guard, index-only staging). The publish-mode refusals use the same status data.
- **Build's real input set**: listed above and pinned by `source(none)` plus `@source "../src"`. The claim that excluded paths are not inputs is shown by the clone lacking them while `dist_equal: yes` (diagnostic). psl-4-2b's two changed files are shown not to be inputs, by the tsconfig, entry and `@source` reading and by the zero-hit sweep with its positive control.
- **Subprocess discipline**: `execFile` only, with args arrays, no shell option and no Sync. There is one call site, `runProcess`, with `maxBuffer` 32 MB. Unchanged.
- **Throwaway-copy isolation**: the stage and the clone are `mkdtemp` directories under `os.tmpdir()`, asserted outside the repo. The build runs only in the clone. Every kept directory was removed in Step 6. The monorepo status was unchanged by every run, and the nested repos are clean.
- **Generated artefacts and idempotence**: everything lands in `build/export-source/` (`!!`). Repeat runs gave identical counts and hashes.
- **Build-hook phase and Docker activation**: not applicable.
- **Standalone entry point**: `npm run export:source -- …` fired the `pathToFileURL` guard in every real run above.

## Coordination notes

- `[psl-4-2b → psl-4-2]`: its close condition is met. `THIRD-PARTY.md` carries the 1059 row, and A6 is flipped.
- `[psl-4-2a → psl-4-2]`: met in content. `THIRD-PARTY.md` carries the statement verbatim, and the notices' `See THIRD-PARTY.md` resolves at the export root via transform `third-party`. Resolution in a real stage needs `release-source/THIRD-PARTY.md` committed first.
- `[psl-4-2c → psl-4-2]`: the diagnostic gate at `72fc9c98` gives `dist_equal: yes`. Leave the note open until the real gate records it.
- `[psl-3-review → psl-4-2]`, `[psl-3-6 → psl-4-2]`, `[psl-3-4 → psl-4-2]`, `[psl-3-1, re-carried → psl-4-2]`, `[psl-4-1a → psl-4-2]`: their conditions are met in code and the header, but the real gate has not run. Close them on the next iteration's real `dist_equal: yes`. Note for `[psl-3-review → psl-4-2]`: the wporg ZIP is no longer unchanged at HEAD (psl-4-2b changed two plugin files).
- `[psl-4-1 → psl-4-2]` (four notes: `DOMAIN_ROOTS`, section validation, publish-mode refusals, stage API): done in code and tests, as listed above.
- `[psl-1-6, re-carried → psl-4-2]`: moved to psl-4-3 by the maker. Not run here.

## For psl-4-3

- For psl-4-3: the public README links `THIRD-PARTY.md` (derived from `release-source/THIRD-PARTY.md`, transform `third-party`). It lists each third-party item and ends with the GPL-2.0-or-later line (D13). The agent-browser notices point at it by that bare name.
- For psl-4-3: to run the README's build, test and e2e instructions in a clone, run `npm run export:source -- --dry-run --keep-stage`. It prints `stage_dir:` (a git repo with one commit, which you `git clone`) and `clone_dir:` (already `npm ci`'d and built). Delete both afterwards.
- For psl-4-3: `publish-source.md` Block F re-scans the public clone with `npm run export:source -- --privacy-scan <clone>` (exit 0 clean, 1 hit, 2 could not run; it prints key names and counts only).
- For psl-4-3: the spot-check-free run on a free-only stack is yours (moved by the maker on 2026-11-27).

## For psl-4-4

- For psl-4-4: rehearsal values come from the dry run's `files:`, `tree:` (treeHash) and `git_tree:` (identity-independent). The diagnostic values at `72fc9c98` plus this task's uncommitted edits are `files: 18423`, `tree: 4653e0e6…970f`, `git_tree: dc8f1011…63ed`. They move once this task, `THIRD-PARTY.md` and the maker's privacy decisions are committed.
- For psl-4-4: the publish-mode CLI is `npm run export:source -- <source-wc> [--keep-stage]`. It prints `wc_removed:`, `wc_written:` and `wc_tree:` (which must equal `tree:`). The working copy must be clean, outside the repo and its own top level. The maker commits (signed) and pushes.
- For psl-4-4: the A5 limit line covers what the byte scan cannot read: text rendered into image pixels; encodings not built (HTML entities, JSON escapes, base64url, split values); magic-less compressed streams; ZIP bytes outside central-directory entries; and every `site/.env` key under `not_scanned` (now possibly including `DB_HOST` and `DB_PASSWORD`, per the maker's answers).

## For psl-4-review

- For psl-4-review: the test seam `gates` in `exportSource()` (header TEST SEAM). The CLI never passes it.
- For psl-4-review: the privacy scan searches seven forms per value, including ASCII case folding, which is wider than the prompt's exact bytes. It may be the reason some of the 67 `#2` hits exist, and the maker will know.
- For psl-4-review: the privacy fail-closed checks stop at the first failure. This iteration needed diagnostics to surface three stacked decisions. A one-pass report of every fail-closed reason would save a maker round.
- For psl-4-review: the starter themes and the kit ZIP carry no MIT text of their own.

## Deviations

- D1: Step 8 items 1 to 3 and item 5's validation token did not complete as gate evidence. The real run stopped on the unclassified `site/.env` key `DB_HOST`, so I stopped with `decision: needed` and left A2 untouched. Sanctioning prompt line: "a key added later must be classified before the export runs; on the real run such a key stops you with `decision: needed` naming it: the maker classifies it, never you". This supersedes iteration 1's D1, whose P6 stop is resolved.
  - pre_approved: true
  - budget_counted: false
- D2: After the stop I ran diagnostics so that every open item reaches the maker at once. This repeats iteration 1's D2 and goes further:
  - an in-memory `readPrivacySources` probe with `DB_HOST` added to `scan`, which surfaced decision item 2;
  - a full dry run with the real values and a scratch manifest copy listing `DB_HOST` and `DB_PASSWORD` under `not_scanned`, which surfaced decision item 3's 67 hits;
  - a privacy-off run of gates 2 to 4, which gave `dist_equal: yes` at `72fc9c98`;
  - a git_tree repeat with the download off;
  - a directory-mode scan of `release-source/`;
  - the Step 5b suites on the diagnostic clone.

  No classification was written to the real manifest. All output is key names, counts and paths. Nothing was written outside `/tmp` (removed) and `build/` (gitignored). One further step, a scratch script reading the `#2` value in process to split the hits into exact-case and case-folded counts (counts only), was denied by the auto-mode classifier. I removed the script without running it and did not pursue it another way.
  - pre_approved: false
  - budget_counted: false (additive evidence, not a substitute for a prescribed check; the orchestrator may judge otherwise)
- D3: The reference asset's `section-editor-kit/dist/` is read in memory from the sha-verified ZIP by the script's own ZIP reader, not unzipped into a scratch directory as Step 3.4 words it. The comparison is the same file set and bytes. This is unchanged from iteration 1, and its outcome (`dist_equal: yes` against 36 reference files) is the same.
  - pre_approved: false
  - budget_counted: false

In-scope fixes: the GATES 4 header sentence in `scripts/export-source.mjs` now names psl-4-2b's two ZIP-level differences, because the header must state what differs at HEAD and psl-4-2b changed it (comment only; 148/148 and eslint exit 0 after the edit).

## Lessons applied

- `secret-value-checks-run-in-process`: every presence and length question was answered by the script's own fail-closed messages. No `.env` was read or printed in a shell. The diagnostics passed only option paths and a scratch manifest that holds no value. The one attempt at further in-process value analysis was denied and dropped. The handoff carries key names, counts and paths only.
- `nested-repo-extraction-inheritance-breaks`: ignore parity ran with 26 probes, negative controls, the monorepo's run-time verdicts, `ls-files -ci` and `!!`, with `core.excludesFile=/dev/null` on both sides (all as expected). The kept-clone suites stayed green with the one logged skip naming `release-source`.
- `build-input-set-is-what-the-toolchain-reads`: the input set is enumerated above. psl-4-2b's PHP and image changes were checked against it (tsconfig include, Rollup entries, `publicDir`, `@source`, a zero-hit sweep with a positive control) before relying on the empirical `dist_equal: yes`. The comparison was never widened or normalised.
- `one-mutant-per-asserted-attribute`: one `it` per attribute, and the 37-mutant table from iteration 1 still applies to unchanged logic. The header-comment edit was re-checked with the file's own tests.
- `flip-avl-row-at-validating-phase-not-closure`: A6 is flipped here (`Refined`) from the completed audit. A2 is held, because its validating run (the real gate) is blocked by the privacy decisions. Proposed A2 text is above.
