f0_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955
f1_github_zip_sha256: 400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff
f1_wporg_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955
p0_pro_zip_sha256: c80e25ba8b24237d6238ff9838e5cb9db58c7187e2ea325efb1ccf6da1de1086
p1_pro_zip_sha256: c80e25ba8b24237d6238ff9838e5cb9db58c7187e2ea325efb1ccf6da1de1086
github_wporg_diff: exactly section-editor-kit.php, header line only
plugin_check_wporg: 0; gate result: pass

# psl-3-1 generator result (iteration 1)

## What was implemented

The free packager and its release gate now take a channel. One source tree builds two artifacts. The `github` build carries an `Update URI` header line (and, from psl-3-3 on, `includes/Updater/`). The `wporg` build carries neither, and the gate proves it contains no Plugin Check updater pattern anywhere, `vendor/` included.

- **`channelRules(channel)`** (exported from `scripts/package-free.mjs:292`) is the only place a channel difference lives, as frozen data. Unknown values throw a `PackageFreeError` naming `github, wporg`. Built shape:
  - `github`: `{ channel: 'github', excludedRelPrefixes: [], headerLine: CHANNEL_HEADER_LINE, headerAfter: 'Requires at least:', requiredPaths: [], forbidUpdaterPatterns: false }`. `requiredPaths` stays empty in this task; the comment names psl-3-4 as the task that adds `includes/Updater/GitHubUpdater.php`.
  - `wporg`: `{ channel: 'wporg', excludedRelPrefixes: ['includes/Updater/'], headerLine: null, headerAfter: null, requiredPaths: [], forbidUpdaterPatterns: true }`.
  - `CHANNEL_HEADER_LINE` (`:270`) is `' * Update URI:        https://github.com/worldofth/section-editor-kit'`. It has one leading space and `* `, like the docblock. The padding puts the value at the same column as `Requires PHP:      8.2` and `Requires at least: 6.7`, the lines it sits next to (" * " plus 19 characters).
- **New exported pure helpers in the packager, all shared with the checker:**
  - `CHANNELS`
  - `PLUGIN_MAIN_FILE`
  - `splitChannelArg` (`:332`)
  - `parseChannelArgs` (`:357`)
  - `channelOutputs` (`:373`): the P4 layout `build/<channel>/section-editor-kit/` and `build/<channel>/section-editor-kit.zip`
  - `filterKeptForChannel` (`:386`)
  - `updateUriHeaderLines` (`:411`): WordPress's `get_file_data()` regex for the field, over the first 8 KB, case-insensitive, with `\r` folded to `\n`, copied from `site/web/wp/wp-includes/functions.php:7066`
  - `insertChannelHeader` (`:429`): the github transform. It fails closed unless the first docblock has exactly one `Requires at least:` line and the first 8 KB has no `Update URI:` line. It reuses the anchor line's own line ending (`\n` or `\r\n`) and changes no other byte.
- **Packager flow.** `packageFree(channel)` validates the channel first. `classifyTrackedPaths` is unchanged. `filterKeptForChannel` runs on the kept set before `copyRelFiles`, so the `--classmap-authoritative` classmap is built from the channel's own staged tree. `insertChannelHeader` rewrites only the staged main file, right after the copy and before Composer, so `php -l` lints the transformed file. Output goes to `channelOutputs(channel)`. `assertFinalTree(tree, rules)` now also asserts the excluded-prefix absence, the exact header-line set and `requiredPaths`. `writeZip` gets the channel paths explicitly. The summary prints a `channel:` line: the channel, the excluded count (and files), and whether the header line was inserted.
- **Checker** (`scripts/check-package.mjs`):
  - `RULE_NAMES` gains `updater`, so there are now eight pure rules.
  - `inspectPackage(dir, { channel })`: with no channel or an unknown one, `main-file` and `updater` report `error` (exit 2, fail closed). The other six rules still run.
  - `main-file` per channel: `github` needs exactly one `Update URI:` line, equal to `headerLine`. `wporg` allows none, whatever its value.
  - New `updater` rule (`ruleUpdater`, `:512`):
    - every `requiredPaths` entry must exist as a regular file;
    - for `wporg` only: nothing under `includes/Updater/`; over every PHP file of the artifact, `vendor/` included, none of the 11 installed Plugin Check patterns (`UPDATER_PATTERNS`, `:327`); and no `plugin-update-checker.php` file (`UPDATER_FILE_PATTERN`, `:353`).
    - for `github`: no scan.
  - `compareSource` gets an optional fifth `rules` parameter. With `null` it behaves as before, and the existing tests pin that. With rules, it applies `filterKeptForChannel`, names an artifact file under an excluded prefix as excluded, and requires the main file to be byte-equal to `insertChannelHeader(<source>, rules)`, the packager's own transform.
  - CLI: `--channel=<github|wporg>` is required, even with a positional dir. The default dir is `channelOutputs(channel).tree`. A missing, valueless, unknown or repeated `--channel` exits 2 with a named message (reviewer note R4-L1 applied).
- **Consumers.**
  - `release:free` now runs four steps: github package, github check, wporg package, wporg check.
  - `plugin-check.sh` now defaults to `build/wporg/section-editor-kit`. Its header says a github build always reports `plugin_updater_detected`.
  - `mirror:free`'s `FIXED_PATHS` now read `build/github/`.
  - Prose updated: `pro-sandbox.sh` header, the Makefile help text, `release-mirror/README.md:7`, and the four `commands.json` notes.
  - The two `commands.json` validation values now pass `--channel=wporg`.
- **Legacy outputs removed.** `build/section-editor-kit/` and `build/section-editor-kit.zip` were deleted with `rm -rf` / `rm -f` of exactly those two paths, after F0 and the Step 5 builds. Any reader still on the legacy path now fails loudly instead of reading a stale artifact.

**Implementation notes** (decisions the prompt left open, not deviations):

- **writeZip defaults.** `writeZip`'s `parentDir` and `outZip` now have no default: a call without them throws a named `PackageFreeError` (`:1011-1021`), and `rootName` keeps its `PLUGIN_SLUG` default. The prompt allowed "make the free call site pass the channel paths explicitly; never leave a default that points at a removed constant". Any default would be a silent channel choice. Pro (`package-pro.mjs:479`) and `pro-test-build.mjs:85` pass all three arguments, and P0 == P1 proves Pro unchanged. The header says so (`package-free.mjs` "Shared with the Pro scripts" paragraph).
- **Other checker flags.** The checker's handling of other flags is unchanged: an unknown non-channel `--flag` is ignored and an extra positional is ignored, as before. Only `--channel` gained a strict contract, in `splitChannelArg`, which both scripts share.
- **Header-line detection mirrors WordPress.** It uses `get_file_data()`'s regex: case-insensitive, first 8 KB, a leading `<?php` allowed. So a lower-case `update uri:` counts, and a line past 8 KB does not. That makes "past 8 KB" an unread class with its own probe (U3).
- **Pattern scan mirrors Plugin Check.** It runs over whole file contents, as `file_preg_match` does, and reports the first match per pattern per file with its line. Plugin Check reports only the first file per pattern.
- **One subprocess-sweep false positive removed.** The rule used `RegExp.prototype.exec`, which the `rg -F 'exec('` subprocess sweep would report. I replaced it with `text.match(re)`, so the sweep hits only the header comments.

## Files changed

- `/data/projects/wp-component-editor/scripts/package-free.mjs`
  - Header rewritten: usage, the channel contract, the layout, where the rules live, the corrected Pro import list, and `writeZip`'s no-default note.
  - Channel section added (`:254-460`).
  - `OUT_TREE`/`OUT_ZIP` removed.
  - `writeZip` requires its paths. `assertFinalTree(tree, rules)` added. `packageFree(channel)` filters and transforms.
  - Entry point parses the argument list first.
- `/data/projects/wp-component-editor/scripts/check-package.mjs`
  - Header: usage, channel rules, the `updater` scope and its unread classes, co-firing pairs, the shared-export list.
  - New imports from the packager. `DEFAULT_ARTIFACT_DIR` removed.
  - `updater` added to `RULE_NAMES`. `PLUGIN_CHECK_VERSION`, `UPDATER_PATTERNS` and `UPDATER_FILE_PATTERN` added.
  - Channel-aware `ruleMainFile`. New `ruleUpdater`, `resolveInspectRules` and `parseCheckArgs`.
  - `inspectPackage` reads `options.channel`; `compareSource` takes the optional `rules`; `main` parses the channel.
- `/data/projects/wp-component-editor/scripts/check-package.test.ts`
  - `inspect()` now passes `channel: 'wporg'` explicitly. New helpers: `githubTree`, `inspectGithub`, `headerWith`, `hitsOf`.
  - New describes: channel option; wporg main-file; github main-file; wporg updater; github updater; Plugin Check transcription; per-channel source-parity; CLI channel contract.
  - Runtime-built strings throughout (`cat(...)`), so the file never carries a whole pattern or the field name.
- `/data/projects/wp-component-editor/scripts/package-free.test.ts`
  - New describes: `channelRules` (plus `channelOutputs`), `parseChannelArgs`, `filterKeptForChannel`, `insertChannelHeader`, and `writeZip`'s no-default contract.
- `/data/projects/wp-component-editor/package.json`: only `release:free` changed. `package:free` and `check:package` stay channel-free entry points.
- `/data/projects/wp-component-editor/scripts/plugin-check.sh`: the `ART_IN` default (`:159`) and the header comment (`:4`, `:13-18`). Nothing else.
- `/data/projects/wp-component-editor/scripts/assemble-release-mirror.mjs`: `FIXED_PATHS` (`build/github/…`) and its comments (`:6-9`, `:21-22`, `:63`, `:123-127`).
- `/data/projects/wp-component-editor/scripts/pro-sandbox.sh`: the header comment "Needs" paragraph only.
- `/data/projects/wp-component-editor/Makefile`: the `plugin-check` help text only. The recipe is unchanged.
- `/data/projects/wp-component-editor/release-mirror/README.md`: line 7 only.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`
  - `validation.package-free` is now `npm run package:free -- --channel=wporg`.
  - `validation.check-package` is now `npm run check:package -- --channel=wporg`.
  - The prose of `notes.package-free`, `notes.release-free`, `notes.check-package` and `notes.plugin-check`. In `notes.check-package`, the bypass example now includes `--channel=<channel>`.
- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml`: one `example:` line pointer changed from `scripts/check-package.mjs:90` to `:174`. This is outside the prompt's file list; see D1.

No new file was created under a shipped plugin or theme tree, so no `git add -N` is needed.

## The installed Plugin Check patterns (ground truth)

Source: `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php`, Plugin Check 2.1.0 (`site/composer.json` require-dev pins `"wpackagist-plugin/plugin-check": "2.1.0"`, and a test asserts the pin). Each `php` value below is the literal as it stands on that line. A test re-reads the installed file and asserts each literal is on its line.

| # | Line | Method | PHP literal | JS `re` | Case | Type / code |
|---|---|---|---|---|---|---|
| 0 | 190 | look_for_plugin_updaters | `'#\'plugin-update-checker\'#'` | `/'plugin-update-checker'/` | sensitive | ERROR plugin_updater_detected |
| 1 | 191 | look_for_plugin_updaters | `'#WP_GitHub_Updater#'` | `/WP_GitHub_Updater/` | sensitive | ERROR |
| 2 | 192 | look_for_plugin_updaters | `'#WPGitHubUpdater#'` | `/WPGitHubUpdater/` | sensitive | ERROR |
| 3 | 193 | look_for_plugin_updaters | `'#class [A-Z_]+_Plugin_Updater#i'` | `/class [A-Z_]+_Plugin_Updater/i` | insensitive | ERROR |
| 4 | 194 | look_for_plugin_updaters | `'#updater\.\w+\.\w{2,5}#i'` | `/updater\.\w+\.\w{2,5}/i` | insensitive | ERROR |
| 5 | 195 | look_for_plugin_updaters | `'#site_transient_update_plugins#'` | `/site_transient_update_plugins/` | sensitive | ERROR |
| 6 | 196 | look_for_plugin_updaters | `'#YahnisElsts\\\\PluginUpdateChecker#'` | `/YahnisElsts\\PluginUpdateChecker/` | sensitive | ERROR |
| 7 | 197 | look_for_plugin_updaters | `'#PucFactory::buildUpdateChecker#'` | `/PucFactory::buildUpdateChecker/` | sensitive | ERROR |
| 8 | 233 | look_for_updater_routines | `'#auto_update_plugin#'` | `/auto_update_plugin/` | sensitive | WARNING update_modification_detected |
| 9 | 234 | look_for_updater_routines | `'#pre_set_site_transient_update_\w+#i'` | `/pre_set_site_transient_update_\w+/i` | insensitive | WARNING |
| 10 | 235 | look_for_updater_routines | `'#_site_transient_update_\w+#i'` | `/_site_transient_update_\w+/i` | insensitive | WARNING |
| file | 157 | look_for_updater_file | `'/plugin-update-checker\.php$/'` | `/plugin-update-checker\.php$/` (path) | sensitive | ERROR plugin_updater_detected |

Pattern 8 is `#auto_update_plugin#` in the installed file. The plan's transcription, `auto_update_plugin\b`, is the 2.2.0 form (research Q1) and is not used.

Plugin Check selects files with `filter_files_by_extension($files, 'php')` (`Abstract_File_Check.php:78-103`, a case-sensitive `pathinfo` extension equality), so the rule reads exactly the files whose path ends `.php`. The `Update URI` check is the `look_for_update_uri_header` header check (`:111-145`). This project mirrors it in `main-file` and is stricter: a wporg build may carry no `Update URI` line at all.

## CLI contracts

**`node scripts/package-free.mjs --channel=<github|wporg>`** (also `npm run package:free -- --channel=…`). Exactly one `--channel=<value>` and nothing else. Every refusal is one line and exit 1, before any build. Observed:

```
(no args)                          [package-free] FAILED: no channel given: pass --channel=<github|wporg>                     exit=1
--channel                          [package-free] FAILED: --channel needs a value: pass --channel=<github|wporg> (one argument, with "=")  exit=1
--channel=foo                      [package-free] FAILED: unknown channel "foo": expected one of github, wporg (--channel=<github|wporg>)  exit=1
--channel=github --channel=wporg   [package-free] FAILED: --channel given 2 times (github, wporg): pass exactly one --channel=<github|wporg>  exit=1
--channel=wporg extra              [package-free] FAILED: unexpected argument: extra (the only argument is --channel=<github|wporg>)  exit=1
github                             [package-free] FAILED: no channel given: pass --channel=<github|wporg>                     exit=1
```

**`node scripts/check-package.mjs --channel=<github|wporg> [artifactDir] [--allow-placeholder-urls]`**. The channel is required. The default dir is `build/<channel>/section-editor-kit`. Observed against `/tmp`:

```
(no channel)                       check-package: could not run: no channel given: pass --channel=<github|wporg>   exit=2
--channel=foo                      check-package: could not run: unknown channel "foo": expected one of github, wporg (--channel=<github|wporg>)  exit=2
--channel=wporg --channel=github   check-package: could not run: --channel given 2 times (wporg, github): pass exactly one --channel=<github|wporg>  exit=2
--channel                          check-package: could not run: --channel needs a value: pass --channel=<github|wporg> (one argument, with "=")  exit=2
```

Each is followed by a `Usage:` line. A judged run prints `check-package: judging <dir> as the <channel> channel's artifact` before the report.

## Dry-run inventory of the `updater` rule over the real builds

The rule has no allowlist, so there was nothing to empty. A pre-change sweep of the F0 tree (`build/section-editor-kit/`) with the same 11 regexes and the file-name pattern found 274 PHP files and 0 hits. The rule over the real outputs gave:

```
wporg php files 274 (vendor 242) updater pass [] main-file pass []
github php files 274 (vendor 242) updater pass [] main-file pass []
wporg updater rule over the github tree: []
```

There was no hit under third-party `vendor/`, so no `decision: needed` paragraph was required. Positive control on a `cp -a` scratch copy of `build/wporg/section-editor-kit`:

- planted `// auto_update_plugin` at `vendor/symfony/yaml/Dumper.php:186`;
- planted `// WP_GitHub_Updater` at `includes/helpers.php:186`;
- ran `node scripts/check-package.mjs --channel=wporg <scratch>`: exit 1.

Output:

```
FAIL updater
  includes/helpers.php:186: [ERROR plugin_updater_detected '#WP_GitHub_Updater#'] // WP_GitHub_Updater
  vendor/symfony/yaml/Dumper.php:186: [WARNING update_modification_detected '#auto_update_plugin#'] // auto_update_plugin
FAIL source-parity
  includes/helpers.php: content differs from the tracked plugin source
PASS freshness
FAILED rules: updater, source-parity
```

The `includes/` plant fires `updater` and `source-parity`. The third-party `vendor/` plant fires `updater` alone. Both co-firing pairs are documented in the header.

## Consumer table (enumeration-independent sweeps, before edits)

Pass 1 (`rg -n --hidden -e 'build/section-editor-kit($|[^-])' …` with the prompt's excludes plus `!.git/**`) found 60 hits before the edits and 45 after. Pass 2 (`'build', PLUGIN_SLUG` / `join(REPO_ROOT, 'build'` / `'build',` in `scripts/`) and pass 3 (`rg -F 'package:free'`, 55 hits) were reconciled into the same table.

| path:line | reader | disposition |
|---|---|---|
| `scripts/package-free.mjs:4,5,750`; `:185-187` (`OUT_TREE`/`OUT_ZIP`, pass 2) | packager header, constants, writeZip doc | edited here (`channelOutputs`). Two new header lines (`:48`, `:183`) name the removed path as history: historical record |
| `scripts/check-package.mjs:1,91,839,895` | checker header, `DEFAULT_ARTIFACT_DIR`, messages | edited here (default `channelOutputs(channel).tree`; messages name `--channel=<channel>`) |
| `scripts/plugin-check.sh:4,13,154` | harness default and header | edited here (`build/wporg/section-editor-kit`, plus the github `plugin_updater_detected` note) |
| `scripts/assemble-release-mirror.mjs:6,19,61`; `:122-123` (pass 2) | `FIXED_PATHS` and comments | edited here (`build/github/…`) |
| `scripts/pro-sandbox.sh:32` | header comment | edited here (header only; the script takes the ZIP as an argument) |
| `release-mirror/README.md:7` | maintainer note (not mirrored) | edited here |
| `.context/praxis/config/commands.json:175,180,181`, `:176` (pass 3), `:26-27` (validation) | notes and validation values | edited here (prose; key names unchanged) |
| `Makefile:196` (pass 3) | `plugin-check` help text | edited here (help text only) |
| `package.json:13` (pass 3) | `release:free` | edited here (four-step chain). `:11` is the `package:free` definition itself and stays channel-free |
| `operations/release-free.md:27,261,278,283,295,312,330,352,410,420,421,429,430,553` | release chapter | psl-3-4 (not edited) |
| `operations/release-pro.md:14,247,250` | Block F installs the free ZIP | psl-3-4 |
| `operations/README.md:27`; `:31` (pass 3) | handbook topology | psl-3-4 |
| `operations/release-wporg-svn.md:28,169,252,258,304,305,306,325,372,432,433,434,445,493,552`; `:159` (pass 3) | SVN chapter | psl-3-4. `:549` is a dated measurement on the old path ("the build present on 2026-10-16"): historical record, which psl-3-4 should keep as written |
| `.context/praxis/diagrams/architecture/release-pipeline.md:68,69,81,99,148,225` (plus 17 pass-3 prose lines naming `package:free` / `release:free`) | pipeline diagram | routed prose: this task's documentation step |
| `.context/praxis/diagrams/architecture/go-live-topology.md:46` | topology diagram | routed prose: documentation step |
| `.context/praxis/templates/evaluator/prompt.md:102` | `rg -uu` example naming `build/section-editor-kit/` | template prose: `For psl-3-review:` |
| `.context/praxis/templates/generator/product-docs-content.md:33` | tells a reader to run `package:free` with no channel | template prose: `For psl-3-review:` |
| `scripts/assemble-release-mirror.test.ts:69`, `:81-82` (pass 2) | builds its own fixture under its temp root | test-fixture layout (stays; reads no real build output; it does not assert `FIXED_PATHS`, 33/33 pass) |
| `src/index.css:25`, `eslint.config.js:19`, `.gitignore:58`, `templates/generator/general.md:462`, `templates/composition-diagram.md:858,1267` | name the script only | names the script only (stay true) |
| `scripts/check-package.mjs` comments (`:38,176,560,881,895,1025,1040`), `scripts/check-package-pro.mjs:908` (`replaceAll('package:free','package:pro')` on compareDist hits), `commands.json:177,179,181` ("never run at the same time as package:free"), the test files' names | name the script | names the script only |
| `scripts/pro-test-build.mjs:31,32,47`, `scripts/package-pro.mjs:135` (pass 2) | Pro paths | out of scope (Pro's `build/section-editor-kit-pro*` is unchanged) |

After the edits, the remaining pass-1 hits are only the rows above marked psl-3-4, routed prose, template prose, test-fixture or historical: `operations/` 34, diagrams 7, `evaluator/prompt.md` 1, `assemble-release-mirror.test.ts` 1, and the two historical lines in the packager header.

## Tests

Totals: `scripts/check-package.test.ts` 193 and `scripts/package-free.test.ts` 50, so 243 in the two files (141 before this task). The full suite has 135 files and 2571 tests, all passing. Every planted mutant below is its own `it` and asserts which rule fires (`expectOnlyFailing`). I reproduced each one's failing rule and first message with a scratch driver (`mutants.mjs`, same plants) and quote them here. Each mutated line is quoted, as the lesson asks.

**wporg main-file**
- W1 `" * Update URI:        https://github.com/worldofth/section-editor-kit"` after `Requires at least:` → `FAIL main-file: section-editor-kit.php: Update URI header line in the wporg build (must carry none; Plugin Check reports plugin_updater_detected): "* Update URI:        https://github.com/worldofth/section-editor-kit"`
- W2 `" * Update URI: https://wordpress.org/plugins/section-editor-kit/"` (the form Plugin Check accepts) → `FAIL main-file: … "* Update URI: https://wordpress.org/plugins/section-editor-kit/"`
- lower-case field name → `FAIL main-file` (test only)

**wporg updater, one plant per pattern in `includes/Thing.php:2`.** The rule is the only failing rule in every case.
- P0 `$slug = 'plugin-update-checker';` → `[ERROR plugin_updater_detected '#\'plugin-update-checker\'#']`
- P1 `$u = new WP_GitHub_Updater();` → `[ERROR plugin_updater_detected '#WP_GitHub_Updater#']`
- P2 `$u = new WPGitHubUpdater();` → `[ERROR … '#WPGitHubUpdater#']`
- P3 `class ACME_Plugin_Updater {}` → `[ERROR … '#class [A-Z_]+_Plugin_Updater#i']`
- P4 `$host = 'updater.acme.net';` → `[ERROR … '#updater\.\w+\.\w{2,5}#i']`
- P5 `add_filter('site_transient_update_plugins', 'f');` → `[ERROR … '#site_transient_update_plugins#']`
- P6 `use YahnisElsts\PluginUpdateChecker\v5\Factory;` → `[ERROR … '#YahnisElsts\\\\PluginUpdateChecker#']`
- P7 `$c = PucFactory::buildUpdateChecker('x');` → `[ERROR … '#PucFactory::buildUpdateChecker#']`
- P8 `add_filter('auto_update_plugin', '__return_true');` → `[WARNING update_modification_detected '#auto_update_plugin#']`
- P9 `add_filter('pre_set_site_transient_update_themes', 'f');` → `[WARNING … '#pre_set_site_transient_update_\w+#i']` (+1). The plant necessarily also contains `_site_transient_update_themes`, so pattern 10 co-fires, as it would in Plugin Check. The test asserts both, in order.
- P10 `add_filter('_site_transient_update_core', 'f');` → `[WARNING … '#_site_transient_update_\w+#i']`

**Case variants of the four case-insensitive patterns.** Each fails `updater` on the same pattern.
- V3 `class acme_plugin_updater {}`
- V4 `$host = 'UPDATER.ACME.NET';`
- V9 `PRE_SET_SITE_TRANSIENT_UPDATE_THEMES` (+1, pattern 10)
- V10 `_SITE_TRANSIENT_UPDATE_CORE`

**Case-flag proof for the seven case-sensitive patterns.** Each swapped-case plant passes every rule, as in Plugin Check: `$SLUG = 'PLUGIN-UPDATE-CHECKER';`, `$U = NEW wp_gIThUB_uPDATER();`, `$U = NEW wpgIThUBuPDATER();`, `ADD_FILTER('SITE_TRANSIENT_UPDATE_PLUGINS', 'F');`, `USE yAHNISeLSTS\pLUGINuPDATEcHECKER\V5\fACTORY;`, `$C = pUCfACTORY::BUILDuPDATEcHECKER('X');`, `ADD_FILTER('AUTO_UPDATE_PLUGIN', '__RETURN_TRUE');`.

**Other wporg cases**
- W3 `includes/Updater/GitHubUpdater.php` → `FAIL updater: includes/Updater: under includes/Updater/, which the wporg build excludes` (+ the file's own line)
- W4 an empty `includes/lib/plugin-update-checker.php` → `FAIL updater: includes/lib/plugin-update-checker.php: [plugin_updater_detected '/plugin-update-checker\.php$/'] updater file name (look_for_updater_file)`
- W5 P1's plant at `vendor/acme/lib/src/Up.php:2` → `FAIL updater: vendor/acme/lib/src/Up.php:2: [ERROR plugin_updater_detected '#WP_GitHub_Updater#'] …`. This proves the vendor scope. A sek-core `src/` plant fails too (test).
- U1 (unread class, non-PHP) P1's text in `dist/assets/x.js` and P8's in `readme.txt` → all rules PASS. None fires; justified in the header because Plugin Check reads only `.php`.
- U2 (unread class, `.inc`) → all rules PASS (justified: the extension must be exactly `php`; source-parity catches it in the CLI).
- U3 (unread class, past 8 KB) an `Update URI` line after 9 KB → all rules PASS (justified: WordPress reads 8 KB).

**github**
- G0 the clean github tree → all PASS
- G1 missing line → `FAIL main-file: section-editor-kit.php: 0 Update URI header lines in the github build, expected exactly one (…)`
- G2 `" * Update URI:        https://github.com/someone-else/section-editor-kit"` → `FAIL main-file: … Update URI header line is " * Update URI:        https://github.com/someone-else/section-editor-kit", expected " * Update URI:        https://github.com/worldofth/section-editor-kit" for the github build`
- G3 the line twice → `FAIL main-file: … 2 Update URI header lines in the github build, expected exactly one …`
- padding-only change → `FAIL main-file` (test)
- G4 P1's plant in includes/ → all PASS (no scan for github)
- `includes/Updater/` file in github → all PASS
- G5 `channelRulesOverride` with `requiredPaths: ['includes/Updater/GitHubUpdater.php']` and the file absent → `FAIL updater: includes/Updater/GitHubUpdater.php: required in the github build, missing`. Present → PASS. A directory at that path → `FAIL updater`.

**No channel**
- N1 no `options.channel` → `ERROR main-file` and `ERROR updater`: `could not run: no channel given (inspectPackage needs options.channel, github or wporg); …`. Exit code 2.
- An unknown channel → the same two errors, naming the accepted values.

**source-parity, per channel**
- S1 a wporg artifact carrying `includes/Updater/GitHubUpdater.php` from a source that has it → `includes/Updater/GitHubUpdater.php: in the artifact, but the wporg channel excludes includes/Updater/`. The same artifact without it passes.
- S2 a github artifact missing it → `includes/Updater/GitHubUpdater.php: missing from the artifact (present in the tracked plugin source)`. With it → pass.
- S3 the github line after `Version:` → `section-editor-kit.php: content differs from the tracked plugin source with the github header line inserted after "Requires at least:"`
- S4 a wporg main file carrying the line → `section-editor-kit.php: content differs from the tracked plugin source`
- github untransformed, missing and symlinked main file → named hits (test)
- a source main file with two `Requires at least:` lines → `error` result
- `rules` omitted → the pre-channel comparison (pass with an Updater file in both)

**CLI** (`execFile` with an args array against a scratch dir)
- no `--channel` → exit 2, `check-package: could not run: no channel given: pass --channel=<github|wporg>`
- `--channel=svn` → exit 2, `unknown channel "svn": expected one of github, wporg`
- `--channel=wporg --channel=github` → exit 2, `--channel given 2 times (wporg, github)`
- `parseCheckArgs` defaults the dir per channel

**Transcription**
- `PLUGIN_CHECK_VERSION` equals the `site/composer.json` pin.
- Each `php` literal is found on its recorded line of the installed file. The installed file is present here; the test skips with a logged reason when it is absent.
- Each JS regex's `source` and `flags` equal the PHP literal's body and flags, after undoing PHP single-quote escaping.

**package-free.test.ts**
- `channelRules`: both shapes, frozen; `svn`, `''`, `undefined` and `GitHub` each throw `expected one of github, wporg`.
- `channelOutputs`: the layout for both channels; `svn` throws.
- `parseChannelArgs`: ten refusals (none, bare `--channel`, space-separated value, empty value, unknown, repeated, the same channel twice, extra positional, extra flag, positional channel name), each a `PackageFreeError` with a named message, plus both accepts.
- `filterKeptForChannel`: wporg drops `includes/Updater/GitHubUpdater.php` and keeps `includes/UpdaterNote.php` (a prefix, not a stem); github keeps everything.
- `insertChannelHeader`:
  - inserts once after `Requires at least:`, and removing the line gives back the input byte for byte;
  - CRLF is preserved;
  - wporg returns the text unchanged;
  - refuses no `Requires at least:` line (`found 0`), two lines (`found 2`), an existing line in three forms (the github value, another value, a lower-case field), and a file with no docblock;
  - a later docblock's `Requires at least:` line is ignored;
  - applies to the committed main file, which has no `Update URI` line.
- `writeZip()` and `writeZip({ parentDir })` reject with a `PackageFreeError`; the source text pins the free call site.

**Code-level mutants of the checker** (each applied with `perl \Q…\E` to `scripts/check-package.mjs`, the mutated line quoted with `rg -n -F`, then restored from a `cp -p` backup and confirmed with `cmp`):
- (a) skip `vendor/` in the scan (`:527 … || e.rel.startsWith('vendor/')) continue`) → 2 tests failed (vendor scope, sek-core scope).
- (b) drop the `i` flag on pattern 3 (`:333 re: /class [A-Z_]+_Plugin_Updater/ }`) → 3 failed (the case-flag count, the case-variant plant, the PHP/JS equivalence).
- (c) source-parity ignores excluded prefixes (`:980 const prefix = null`) → 1 failed (S1).
- (d) main-file stops comparing the github value (`:492 } else if (false) {`) → 2 failed (different value, padding).

## Parity outputs (Step 5, verbatim)

**Step 2, F0 == F1-wporg:**

```
400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff  build/github/section-editor-kit.zip
0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955  build/wporg/section-editor-kit.zip
0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955  <scratchpad>/f0.zip
F0 == F1-wporg (cmp: identical)
```

`<scratchpad>/f0.zip` is a copy of `build/section-editor-kit.zip`, taken right after F0.

**Step 3, github versus wporg by content** (both unzipped into a `mktemp -d` dir):

```
--- diff -r
diff -r /tmp/tmp.pVUjt2i3Z9/g/section-editor-kit/section-editor-kit.php /tmp/tmp.pVUjt2i3Z9/w/section-editor-kit/section-editor-kit.php
14d13
<  * Update URI:        https://github.com/worldofth/section-editor-kit
diff -r exit=1
```

Exactly one file differs, and the difference is exactly `headerLine`.

**Step 4, the listing checks:**

```
--- github header count
1
exit=0
--- wporg header count
exit=1
--- github Updater listing
exit=1
--- wporg Updater listing
exit=1
--- top folder
section-editor-kit
section-editor-kit
```

`unzip -l … | rg 'includes/Updater/'` prints nothing for either channel today. The github hit arrives once psl-3-3 creates the directory.

**Step 5, P1 == P0.** `npm run release:pro` exit 0, `zip: 1552.1 KB, sha256 c80e25ba8b24237d6238ff9838e5cb9db58c7187e2ea325efb1ccf6da1de1086`, `OK: every rule passed`. Its "UNCOMMITTED release-input source" warning is expected: `PRO_SOURCE_STATUS_PATHS` includes `scripts/package-free.mjs`.

**Idempotence.** A second `npm run release:free` after the last checker edit gave the same two shas (github `400a08b0…`, wporg `0b9781b8…`), with `412 files, 475 zip entries` for each channel and `OK: every rule passed` twice.

## Plugin Check (wporg build, the new default)

`bash scripts/plugin-check.sh` (no `ARTIFACT`) exit 0:

```
[plugin-check] artifact: /data/projects/wp-component-editor/build/wporg/section-editor-kit (412 files, Version 1.0.0)
gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)
gate result: pass
```

`build/pcp-report.json` `pass_counts` (ERRORs/WARNINGs): A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0. These equal the Phase 2 baseline exactly. Items per pass by type and code:

- A, A_repo: none.
- V and V_repo (identical):
  - ERROR `WordPress.Security.EscapeOutput.ExceptionNotEscaped` 457
  - ERROR `WordPress.Security.EscapeOutput.OutputNotEscaped` 8
  - ERROR `missing_direct_file_access_protection` 12
  - WARNING `…PrefixAllGlobals.InvalidPrefixPassed` 1
  - WARNING `…PrefixAllGlobals.NonPrefixedFunctionFound` 1
  - WARNING `…PrefixAllGlobals.NonPrefixedVariableFound` 12
- K, K_repo: ERROR `no_plugin_readme` 1, `plugin_header_missing_plugin_description` 1, `plugin_header_no_license` 1 (the stub header).

Watch points:

- **First-party `PrefixAllGlobals`.** The only first-party item is the one accepted `InvalidPrefixPassed` at `includes/AdminPages.php:1`, in V and V_repo. The other 13 `PrefixAllGlobals` items are in `vendor/symfony/deprecation-contracts/function.php:23` and the Composer-generated `vendor/autoload.php` / `vendor/composer/*`, which are third-party and counted, not gated.
- **Updater codes.** No `plugin_updater_detected` or `update_modification_detected` item appears in any pass (a `jq` count over every pass returned 0).
- **The gate's own counts** are all 0. No `inlined_react_dom` item appeared.

## Gates

All gates ran sequentially from `/data/projects/wp-component-editor/`, one at a time. The free stack was brought up with `make up SITE=free` (exit 0).

| # | Command | Exit | Result |
|---|---|---|---|
| F0 | `npm run release:free` (tree as found, HEAD `48a1c937`) | 0 | `OK: every rule passed`; `zip: 1965.5 KB, sha256 0b9781b8…5955`; `sha256sum build/section-editor-kit.zip` equal |
| P0 | `npm run release:pro` | 0 | `sha256 c80e25ba…1086`, `OK: every rule passed`; no if-pro skip |
| — | `npx vitest run scripts/check-package.test.ts scripts/package-free.test.ts` | 0 | 243 passed |
| — | `npm run type-check` (right after the test edits) | 0 | |
| 5.1 | `npm run release:free` (all four steps) | 0 | github `sha256 400a08b0…2aff` OK; wporg `sha256 0b9781b8…5955` OK; uncommitted-source WARNING expected |
| 5.2 | `cmp build/wporg/section-editor-kit.zip <F0 copy>` | 0 | identical |
| 5.3 | `diff -r` of both unzipped trees | 1 | one file, one line (above) |
| 5.4 | listing checks | 0 / 1 / 1 / 1 | as above |
| 5.5 | `npm run release:pro` | 0 | P1 `c80e25ba…1086` == P0 |
| — | `rm -rf build/section-editor-kit; rm -f build/section-editor-kit.zip` | 0 | legacy outputs gone (`ls build/` shows only `github/`, `wporg/`, Pro, freemius, pro-sandbox, pcp) |
| 5.6 | `bash scripts/plugin-check.sh` | 0 | `gate result: pass`; counts equal the baseline |
| 5.7 | `npm run type-check` | 0 | |
| 5.7 | `npm run lint` | 0 | |
| 5.7 | `npm run test -- --run` (first run) | 1 | 1 failure: `check-prefix-sweep.test.ts` "every allowlist example is a real tracked line" (`sek-core-tooling-names example scripts/check-package.mjs:90`). My header edit had moved `SEK_CORE_SRC_DIR` to `:174`; fixed by D1 |
| — | `npx vitest run scripts/check-prefix-sweep.test.ts` | 0 | 54 passed |
| — | `npm run check:prefix` | 0 | `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| — | `npm run check:free-source` | 0 | `clean: 277 files scanned, 0 hits` |
| 5.7 | `npm run type-check`, `npm run lint`, `npm run test -- --run` (final, after the last edit) | 0, 0, 0 | 135 files, 2571 tests passed |
| — | `npm run release:free` (final, idempotence) | 0 | same two shas; both `OK: every rule passed` |
| — | `rg -n -F` for `exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true` over both scripts | — | hits only in the two header comments (`check-package.mjs:123,125`; `package-free.mjs:208,213`) |
| 5.8 | `git status --porcelain` | 0 | the 12 files in Files changed, plus this task's `handoffs/` once written |

## Acceptance Reasoning (node-build-script.md § Acceptance Reasoning)

- **Source enumeration.**
  - Unchanged: `trackedPluginPaths()` runs `git(['ls-files', '--', PLUGIN_REL])` through `execFileAsync`; `classifyTrackedPaths` is untouched; the hard-exclude belt (`HARD_EXCLUDE_DIR_NAMES`, `HARD_EXCLUDE_NAME_PATTERNS`) is untouched.
  - New: `filterKeptForChannel` filters the kept set per channel before staging.
  - `assertFinalTree(tree, rules)` still asserts the strip-list, hard-exclude and `.map` absence on the final tree. It now also asserts the channel's excluded-prefix absence, the exact header-line set and `requiredPaths`. Both channels passed it (both `emitted …` lines printed).
- **Build input set.** No input-set change was made. This task changes what is copied and how one staged file is transformed, not what `build:free`, Vite or Tailwind read (`SOURCE_STATUS_PATHS` and `DISCOVERABLE_CONFIG_PATHSPECS` are unchanged, and their locked-text test still passes).
- **Subprocess discipline.**
  - `package-free.mjs`: the four-pattern header comment is at `:207-219`, beside `const execFileAsync = promisify(execFile)` at `:221`. Call sites, each with an args array, no shell and `maxBuffer: MAX_BUFFER` (32 MB):
    - `git` `:701`
    - compose `docker` `:778`
    - `docker image ls` `:811`
    - fallback `docker run` `:834`
    - `find` `:874`
    - `zip` `:1027`
    - `npm run build:free` `:1115`
  - `check-package.mjs`: the header is at `:122-127`; `execFileAsync` is at `:167`. Call sites: `git ls-files` `:1158` and `npm run build:free` `:1182`, both with a 32 MB `maxBuffer`.
  - psl-3-1 added no subprocess call site; the channel checks are pure, and both headers say so. The five-pattern `rg -F` sweep hits only those header comments, after I replaced `RegExp.prototype.exec` with `String.prototype.match`.
  - The locked texts are intact: `git(['status', '--porcelain', '--', ...SOURCE_STATUS_PATHS, ...DISCOVERABLE_CONFIG_PATHSPECS])`; `viteEnvKeys(process.env)` before `execFileAsync('npm', ['run', 'build:free']` in both scripts; the checker's `viteEnvKeys` import from `./package-free.mjs`. The `package-free.test.ts` locks pass.
- **Throwaway-copy isolation.** Unchanged: `mkdtempSync(join(os.tmpdir(), 'sek-package-free-'))`, removed in `finally`. The github header transform writes only the staged `section-editor-kit.php`. The source main file is untouched (`git status` shows no plugin-tree change). Every run printed `release-input git status unchanged by packaging`, from the start/end snapshot comparison.
- **Gitignore and idempotence.** `git status --porcelain --ignored -- build/github build/wporg …` prints `!! build/`. Two `release:free` runs gave identical shas per channel and the same file-count contract (412 files, 475 ZIP entries).
- **Build hook.** Not applicable: no framework build hook; the scripts are standalone CLIs.
- **Standalone entry point.** The portable guard is unchanged: `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href` (`package-free.mjs:1265`; the checker's at its end). `npm run package:free -- --channel=<…>` fires it, as the four `release:free` steps show.
- **Docker activation.** Not applicable to this task's artifacts beyond `plugin-check.sh`. That harness installs and activates `build/wporg/section-editor-kit` in a disposable stock WordPress inside the free stack (activation and starter smoke passed; exit 0).
- **Paired checker shape.**
  - Pure rule-per-result core: `updater` is a pure result; a missing channel is an `error` result, not an exception.
  - Positional dir kept, with the required channel.
  - The generator's own lists and transform are reused: `channelRules`, `filterKeptForChannel`, `insertChannelHeader`, `updateUriHeaderLines`.
  - Co-firing pairs are documented in the header.
  - Scope rule (a): the whole artifact is the scan domain; the unread classes (non-PHP, non-`php` extensions, header past 8 KB) are listed with reasons and each has a probe (U1, U2, U3).
  - Scope rule (b): source-parity covers the channel-filtered copied set and the transformed main file.
  - Dry-run inventory recorded above.
- **Second packager on exported helpers (in reverse).** Every Pro import is kept, with its signature. Pro is proven unchanged by sha: P0 == P1 == `c80e25ba…1086`.

## Coordination notes

- For psl-3-2: read `channelRules(channel)` (exported from `scripts/package-free.mjs`) for the inclusion rule; never branch on a channel name. The updater directory prefix is `channelRules('wporg').excludedRelPrefixes[0]` = `'includes/Updater/'`. `filterKeptForChannel(kept, rules)` is the exported filter, applied after `classifyTrackedPaths`. `channelOutputs(channel)` gives `{ dir, tree, zip }`.
- For psl-3-3:
  - Put the updater under `includes/Updater/`. The wporg build drops every kept path under that prefix before staging, and the wporg gate fails on any entry there.
  - Any updater-related code outside that directory (the loader with its `file_exists` guard, `SEKEDITOR_PLUGIN_FILE`) ships in the wporg build. It must match none of the 11 `UPDATER_PATTERNS` (`scripts/check-package.mjs:327`). Pattern 4, `/updater\.\w+\.\w{2,5}/i`, is case-insensitive, so a string like `Updater.Foo.php` or `updater.example.json` outside `includes/Updater/` fires it. Pattern 10, `/_site_transient_update_\w+/i`, fires on any `_site_transient_update_*` text.
  - The wporg main file must stay byte-equal to the source, so the source main file must not gain an `Update URI` line. Only the github build inserts it (`insertChannelHeader` refuses a source that has one).
  - New files under the plugin tree need `git add -N` before packaging.
- For psl-3-4:
  - Add `'includes/Updater/GitHubUpdater.php'` to `channelRules('github').requiredPaths` in `scripts/package-free.mjs` once psl-3-3 has created it. The `updater` rule and `assertFinalTree` then enforce it. The mechanism is already proven by G5 and the directory-in-place test.
  - Update the test `has an empty requiredPaths list until psl-3-4 …` (`scripts/check-package.test.ts`) and the `channelRules` github expectation in `scripts/package-free.test.ts`.
  - Add the `update.json` step to `release:free`.
  - Own every `operations/` hit in the consumer table: `release-free.md` 14 lines, `release-pro.md` 3 (Block F installs the free ZIP, which must now name a channel's ZIP), `README.md` `:27`/`:31`, and `release-wporg-svn.md` 16 lines plus `:159`. `release-wporg-svn.md:549` is a dated historical measurement that stays as written. The wp.org upload and SVN chapters must read `build/wporg/`; the GitHub release chapter must read `build/github/`.
- For psl-4-2: the reproducibility gate should compare per channel and read `channelRules` / `channelOutputs` from `scripts/package-free.mjs`. Today's reference shas: github `400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff`, wporg `0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955`, at HEAD `48a1c937` plus this task's uncommitted edits. Both change once psl-3-3 adds files.
- For psl-3-review:
  - `.context/praxis/templates/evaluator/prompt.md:102` names `build/section-editor-kit/` as the `rg -uu` example; it should become `build/wporg/section-editor-kit/` (or `build/<channel>/…`).
  - `.context/praxis/templates/generator/product-docs-content.md:33` tells a reader to run `package:free` / `check:package` with no channel; the bare commands now fail, so it should name `npm run release:free` or `--channel=wporg`.
  - `scripts/prefix-rename/allowlist.yaml` holds line-number `example:` pointers, so any edit above the pointed line in a script breaks `check-prefix-sweep.test.ts` (D1). Consider a line-content anchor instead of a line number.
- Documentation step (routed prose): `.context/praxis/diagrams/architecture/release-pipeline.md:68,69,81,99,148,225` (and its prose naming the two-step `release:free`) and `go-live-topology.md:46` still show the single `build/section-editor-kit` layout and the two-step chain.

## Deviations

- D1: I changed one line outside the prompt's file list. In `scripts/prefix-rename/allowlist.yaml:71`, the `sek-core-tooling-names` rule's `example:` pointer went from `scripts/check-package.mjs:90` to `scripts/check-package.mjs:174`. The checker's new header moved `const SEK_CORE_SRC_DIR = …` from line 90 to line 174, and `check-prefix-sweep.test.ts` ("every allowlist example is a real tracked line its pattern matches") failed in the full suite. The value, pattern and reason are unchanged; only the line pointer follows the moved line. `check:prefix` stays at 0 hits, and the sweep test is 54/54. I fixed it inside the task because a red suite is not pass-eligible (lesson `test-failures-never-out-of-scope`). The only alternative was to keep `SEK_CORE_SRC_DIR` on line 90 by not writing the header the prompt requires.
  - pre_approved: false. The prompt's Boundaries list does not name this file. `generator/general.md`'s in-scope override covers "a latent bug in a Boundaries-listed file", which is not this case.
  - budget_counted: true

## Lessons applied

- `enumerate-then-reconcile-for-completeness-contracts`:
  - I ran the three sweeps independently of the prompt's list: the anchored legacy-path sweep (60 hits before, 45 after, with `--hidden`), the `'build', PLUGIN_SLUG` / `join(REPO_ROOT, 'build'` pass, and the `package:free` prose pass (55). I reconciled every hit to one disposition in the consumer table.
  - That turned up rows the prompt did not list: `operations/release-wporg-svn.md:159` and `:549` (historical), `operations/README.md:31`, the `commands.json` bypass example that would now fail without a channel (edited), and the two historical lines in my own header.
  - Gate-scope facet: the checker header lists the `updater` rule's unread classes (non-PHP, non-`php` extensions, header past 8 KB), each with its reason and a planted probe (U1, U2, U3) recording that no rule fires and why.
- `one-mutant-per-asserted-attribute`:
  - one `it` per pattern (11), per case variant (4) and per case-sensitive flag (7);
  - for wporg, one each for an `Update URI` line (foreign and wp.org forms), an `includes/Updater/` file, a `plugin-update-checker.php` file, the vendor scope and the non-PHP probe;
  - for github, one each for a missing line, another value, two lines, padding, no scan and missing `requiredPaths`;
  - four source-parity attribute mutants and three CLI refusals.
  - Each asserts which rule fires. Each mutated line is quoted with its failing message above. The co-firing P9 plant asserts both patterns in order (facet b).
  - Four code-level mutants of the checker each failed their own tests.
- `subprocess-injection-via-args-array`: I added no new call site in either script (the channel work is pure), and both headers say so. The new CLI test uses `execFile(process.execPath, [script, ...args])`, an args array with no shell. The five-pattern `rg -F` sweep over both scripts hits only the header comments; I replaced the one `RegExp#exec` false positive with `match`.
- `schema-generation-invariant`: the build outputs stay generated and gitignored (`!! build/`). Only the packager writes them, and the legacy outputs were deleted, not hand-moved. Freshness was proven by content: a byte-for-byte `cmp` of the wporg ZIP against F0, a `diff -r` of the two channels' unzipped trees, and two identical rebuilds. The checker computes the github main file's expected bytes with the packager's own `insertChannelHeader`, never a second implementation.
- `verify-framework-specifics-against-installed-source`:
  - Every pattern and case flag was copied from the installed `Plugin_Updater_Check.php` (2.1.0, `:157`, `:190-197`, `:233-235`), never from the plan or the research. The plan's `auto_update_plugin\b` is the 2.2.0 form, and the installed file has `#auto_update_plugin#`.
  - The `.php`-only file selection came from `Abstract_File_Check.php:78-103`, and the whole-content match from `file_preg_match` (`:133-142`).
  - The `Update URI` line detection copies WordPress's `get_file_data()` regex and 8 KB read from `wp-includes/functions.php:7038-7066`.
  - A test re-reads the installed file and asserts each literal on its line, and asserts the version pin from `site/composer.json`.
