# Evaluator Result — pds-3-2 (iteration 1)

## Verdict: pass

## Phase 1 mechanical checks

| # | Command | Exit |
|---|---|---|
| 1 | `npm run type-check` | 0 |
| 2 | `npm run lint` | 0 |
| 3 | `npm run test` (136 files, 2217 tests) | 0 |
| 3b | `npm run test -- scripts/check-package.test.ts` (94 tests) | 0 |
| 4 | `npm run package:free` | 0 |
| 5 | `npm run check:package` | **1** |
| 6 | `npm run check:package -- --allow-placeholder-urls` | **0** |
| 7 | `git status --porcelain` == status-before | identical |

Check 5 output: `PASS` for main-file, no-source-maps, no-dev-cruft, no-symlinks, vendor-no-dev, premium-denylist; `FAIL placeholder-urls` with the single hit `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`; `PASS freshness`; then the 7-entry allowlisted block and `FAILED rules: placeholder-urls`.

Check 6 output: the same, except `BYPASSED placeholder-urls` (hit still printed), the `====` banner ("WARNING: placeholder-URL rule bypassed ... not releasable until pds-6-1 swaps the domains"), and a final `OK (placeholder-urls BYPASSED, not releasable)`. No `FAIL` appears.

## Phase 2a mutation table (scratch copies of `build/`, all run with `--allow-placeholder-urls` unless noted)

| Mutation | Expected | Observed FAIL lines | Exit |
|---|---|---|---|
| `dist/assets/zzz.js.map` added | no-source-maps | no-source-maps | 1 |
| `/*# sourceMappingURL=x.css.map */` appended to `main-CoLAmhiE.css` | no-source-maps | no-source-maps (css:6537) | 1 |
| `includes/.DS_Store` | no-dev-cruft | no-dev-cruft (hidden file) | 1 |
| `docs/a.md` | no-dev-cruft | no-dev-cruft (docs at root) | 1 |
| symlink `starter/lnk` | no-symlinks | no-symlinks | 1 |
| `doctrine/instantiator` (packages-dev) added to `installed.json` | vendor-no-dev | vendor-no-dev | 1 |
| `sek-core` replaced by symlink | vendor-no-dev + no-symlinks (documented) | no-symlinks, vendor-no-dev | 1 |
| `var a=wcpMassMigration;` appended to `main-D5rPvyjM.js` (Tier A) | premium-denylist + freshness (documented) | premium-denylist, freshness | 1 |
| `// section-editor-kit-pro` new line in `AdminPages.php` (Tier B) | premium-denylist | premium-denylist (AdminPages.php:1566) | 1 |
| `Install Section Editor Kit Pro` in `readme.txt` | premium-denylist | premium-denylist (readme.txt:24) | 1 |
| `https://docs.example.invalid/x` in `readme.txt`, NO flag | placeholder-urls x2 | `FAIL placeholder-urls`: readme.txt:24 and section-editor-kit.php:31; `FAILED rules: placeholder-urls` | 1 |
| delete `Requires PHP:` line | main-file | main-file | 1 |

With the flag on, every row printed `BYPASSED placeholder-urls` and the placeholder rule was absent from the `FAILED rules:` line. No unexpected co-failures.

Legitimate content on `base` stays quiet (base passes all rules in Phase 1): `dist/.vite/manifest.json`, `vendor/bin/yaml-lint`, `vendor/opis/string/.editorconfig`, `includes/DemoShortcodes.php` (`you@example.com`), and the global-section strings in the bundle (`globalSectionsTabLabel` etc. present in `main-D5rPvyjM.js`, nothing tripped).

Tier A single-rule proof exists in the unit tests (synthetic Tier A in `.js` and `.css`, 94 tests green).

Exit paths:
- missing dir `<scratch>/nope`: exit 2, message plus "Run npm run package:free".
- `installed.json` = `{not json`: exit 2; `ERROR vendor-no-dev` and every other computed rule result still printed (and `COULD NOT RUN: vendor-no-dev`).
- `installed.json` deleted: exit 1, `FAIL vendor-no-dev: missing`.

## Phase 2b freshness (T3)

| Scratch | Change | Result |
|---|---|---|
| f1 | one leading space added to `WysiwygField-BQgjD9PK.js` | exit 1, `FAIL freshness`: `assets/WysiwygField-BQgjD9PK.js: content differs from a fresh build` |
| f2 | delete `UserField-BfHuZ9sU.js` | exit 1, `FAIL freshness`: missing from the artifact |
| f3 | add `dist/assets/extra.js` | exit 1, `FAIL freshness`: `assets/extra.js: extra in the artifact` |
| f4 | `//# sourceMappingURL=x.js.map` as new last line | exit 1, `FAIL no-source-maps` only; freshness PASS (mapping comment normalised) |

After all runs: `git status --porcelain` equals `status-before.txt`, and `diff -r build/section-editor-kit <scratch>/base` is empty (side-effect-free).

## Phase 2c allowlist audit

| Entry | Real file:line | Text contains token | Reason true |
|---|---|---|---|
| `assets/admin-chrome.css` | :11 | yes (` * Paired file: section-editor-kit-pro/assets/admin-chrome.css. Kept`) | yes, inside the file's leading `/* ... */` comment, not rendered |
| `includes/MetaBox.php` | :75 | yes (`is_plugin_active(...)`) | yes, detection only |
| `includes/AdminPages.php` | :551 | yes (`is_plugin_active(...)`) | yes, detection only |
| `includes/AdminPages.php` | :831 | yes (`return is_plugin_active(...)`) | yes, `isPremiumPluginActive()` |
| `includes/AdminPages.php` | :873 | yes (`WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/'`) | yes, `getPremiumFieldTypesDirectory()`, a path only |
| placeholder `linkUrlPlaceholder: "https://example.com"` | `main-D5rPvyjM.js:7316` | yes | input placeholder |
| placeholder `new URL(url, "http://example.com")` | `main-D5rPvyjM.js:19685` | yes | api-fetch parse base |

Count/line strictness: new `section-editor-kit-pro` line in AdminPages fails (m9). Duplicating the MetaBox `is_plugin_active` line fails with `allowlist expects 1 such line(s), found 2` (both lines reported). Nothing leak-classified is allowlisted.

Independent sweeps (`rg -uu`): Tier B 9 tokens over `build/section-editor-kit` return exactly the 5 allowlisted lines. The URL-shaped placeholder regex returns exactly the 2 allowlisted bundle shapes (positive control, so `dist/` is read) plus `section-editor-kit.php:31` (expected leak). All 64 Tier A names (`-w -F`) have 0 hits in `dist/`. Every hit appears in the generator's inventory table. The loaded `TIER_A_IDENTIFIERS` equals the 64 names in the pds-1-2 list (diff empty). `GlobalSections*` is absent by recorded decision.

## 2d / 2e sweeps

- 2d: `SWEEP_DONE exit=1` (no hits in the test file).
- Subprocess sweep: only header-comment hits at `check-package.mjs:16` and `:18`. The single subprocess is `execFileAsync('npm', ['run','build:free'], {cwd, maxBuffer})` at line 679.
- Scope: changed/untracked files are only `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `package.json`, `commands.json`, and this task's `handoffs/` files. `scripts/package-free.mjs`, `site/`, `src/`, `packages/` untouched.

## Phase 3 qualitative

- Purity: `inspectPackage` / `compareDist` / `exitCodeFor` / `formatReport` do no spawning or exiting; only `main` (`check-package.mjs:653`) spawns, prints and sets the exit code. Tests import the real functions and constants.
- Exit 2 beats 1 (`exitCodeFor`, line 601) and computed results are still printed (verified by the `{not json` run). The flag only excludes the `placeholder-urls` name; m8/m12 showed other rules still fail under it.
- Hidden-file rule uses Plugin Check's regex on file entries only (`dist/.vite` dir and `vendor/opis/string/.editorconfig` pass; `.DS_Store` fails).
- Tests: tokens are built at runtime, fixtures live in `mkdtemp` dirs removed `afterEach`, each rule has fire and no-over-fire cases.
- Wiring: `package.json:12` and `commands.json` `notes.check-package` correctly state the expected exit 1 until pds-6-1 and that pds-5-2 uses the flag.
- Handoff truthfulness: (1) 64-name Tier A list verified; (2) exit 1 with only `placeholder-urls` verified; (3) no-source-maps `.map` mutation and exit-2 missing dir verified. All hold.
- Minor, non-blocking: the generator handoff text says the pds-1-2 list has "60" names while the list has 64 (already acknowledged by the generator).

## Cleanup

Scratch dir `/tmp/tmp.iARzTyDnNh` removed after this write.
