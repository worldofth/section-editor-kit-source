# pds-1-1 generator result (iteration 1)

## What was implemented

Plugin Check was installed as a dev-only dependency in the Bedrock root and run against the free `section-editor-kit` plugin, and its output was turned into the frozen inventory at `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`.

Install: `composer show -a wpackagist-plugin/plugin-check` listed `2.1.0` as the latest stable (above `dev-trunk`). It was pinned exactly with `composer require --dev wpackagist-plugin/plugin-check:2.1.0`, run directly in the php-cli container (not through `make composer`, per the prompt). `site/composer.json` now carries `"wpackagist-plugin/plugin-check": "2.1.0"` in `require-dev` (no caret or tilde). The payload landed at `site/web/app/plugins/plugin-check/`, which `site/.gitignore` (`web/app/plugins/*`) ignores; `git status` shows only `site/composer.json` and `site/composer.lock`. Plugin Check was activated on the free site only.

Pinned version: **2.1.0**. WordPress: 6.9.1. Free build at run time: `dist/assets/main-Bv2AQ_Va.js`.

Command lines (all run from the repo root; full text, the stub-directory Pass C recipe and the help excerpt are in the report):

```
Pass S (static):  make wp-cli SITE=free CMD='plugin check section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs --exclude-directories=tests,vendor,bin,cli,docs'
Pass R (runtime): same, plus  --require=./web/app/plugins/plugin-check/cli.php
Per category:     Pass R plus  --categories=<general|plugin_repo|security|performance|accessibility>
Pass C (sek-core): copy packages/sek-core/src into a throwaway /tmp dir in the container with a stub plugin header, then
                  make wp-cli SITE=free CMD='plugin check /tmp/sek-core-check --slug=section-editor-kit --format=strict-json --fields=...'
```

Headline counts:

- Pass S: 266 findings (188 ERROR, 78 WARNING). Pass R: identical, 266 (the free plugin enqueues nothing on the front end, so the five runtime checks, which do run under `--require`, report nothing).
- **`plugin_repo` category errors: 188** (every ERROR in the run is `plugin_repo`).
- Per category (overlapping): general 131E/0W, plugin_repo 188E/69W, security 43E/24W, performance 1E/9W, accessibility 0.
- Pass C (sek-core, the part `vendor` exclusion hides): 2 findings (1 ERROR `ExceptionNotEscaped` at `ArrayRegistry.php:49`, 1 WARNING `error_log` at `:52`).
- All four command lines were re-run once and reproduce the saved output byte-for-byte (Pass S, Pass R, `--categories=plugin_repo`, Pass C).

Disposition tally (53 rows, 268 findings = 266 + 2 from Pass C):

| Disposition | Rows | Findings |
|---|---|---|
| fix:pds-1-2 | 0 | 0 |
| fix:pds-1-3 | 1 | 1 |
| fix:pds-1-4 | 30 | 189 |
| annotate:pds-1-4 | 18 | 74 |
| defer:pds-6-1 | 0 | 0 |
| strip:pds-3-1 | 3 | 3 |
| readme:pds-4-2 | 1 | 1 |
| escalate:human | 0 | 0 |
| out-of-scope | 0 | 0 |

Prefixing finding: Plugin Check 2.1.0 reports **nothing** for prefixing. Neither the short `sek`/`SEK` prefix, the theme-facing functions (`sek()`, `sek_text()`, ...), nor the unprefixed bootstrap globals (`$configLoader` and siblings) appear. From the installed source: `Prefixing_Check` hard-codes every result it emits to WARNING (severity 6), and for this plugin `Prefix_Scanner` infers an empty prefix list, so the `PrefixAllGlobals` sniff is not configured and the check is vacuous. So the bootstrap globals are not a `plugin_repo` ERROR (pds-1-4's conditional rename does not apply) and no `escalate:human` row exists.

Design decisions beyond the prompt:

- Plugin Check's JSON items carry no category and the plain `json` format drops the file name, so the commands use `--format=strict-json --fields=file,...`, and categories/checks were attributed by running each category and each of the 34 checks separately (every finding is emitted by exactly one check; 0 unattributed). This is what makes the `Category` column trustworthy.
- Table rows are one per check code per file per disposition. Where one code in one file needs different dispositions (JSON data islands vs plain escapes in `AdminPages.php`/`MetaBox.php`; `AssetLoader.php` MissingVersion; `ConfigFormHandler.php` input reads) the row is split by line so each row has exactly one disposition.
- The sek-core pass uses a throwaway stub plugin directory inside the container because `plugin check` rejects a path that is not an installed plugin or a directory with a plugin header. Nothing in the repository is touched; the stub-induced header/readme findings are excluded and documented.

## Files changed

- `/data/projects/wp-component-editor/site/composer.json` — `require-dev` gains `"wpackagist-plugin/plugin-check": "2.1.0"`.
- `/data/projects/wp-component-editor/site/composer.lock` — lock entry for `wpackagist-plugin/plugin-check` 2.1.0 and new content-hash.
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` — new; the baseline report.
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-1-1/handoffs/generator-result-1.md` and `process-reflection-generator.md` — handoffs.

Untracked on disk but gitignored: `site/web/app/plugins/plugin-check/` (the plugin payload). No plugin source, `readme.txt`, or `commands.json` was edited; no finding was fixed; nothing was committed.

## Deviations

None. Flag spellings in the plan were hypotheses; the installed help and source were followed (`--categories` takes a value, `--format=strict-json` instead of `json`), which the prompt explicitly sanctions.

In-scope notes (not deviations): the free-plugin PHPUnit suite reports one skipped test (665 tests, 3296 assertions, 1 skipped, exit 0), which is unrelated to this change.

## Coordination notes

- **pds-1-4 (PHP compliance).** Work list: every row dispositioned `fix:pds-1-4` or `annotate:pds-1-4` in the report (30 fix rows, 18 annotate rows; Pass C rows B052 and B053 are the sek-core items). Three things to know before starting. (1) B003 (`UnorderedPlaceholdersText`, 8 `Strings.php` findings) can only be fixed by changing msgids to numbered placeholders, which conflicts with the task's "no string literal changes" boundary and its msgid-set `.pot` check; carve out exactly those eight strings. (2) The ABSPATH guards are not Plugin Check findings (the check accepts class-only files); the task's own text still owns them. (3) Many `annotate` rows are ERRORs (`rename()`, `NonEnqueuedScript`, JSON-island and rendered-HTML `OutputNotEscaped`); confirm on the re-run that Plugin Check honours `phpcs:ignore`, or fall back to a code change. `PreviewController`'s `echo $html` and the JSON data islands are the sites most likely to need this.
- **pds-1-3 (fonts).** B051 (`AssetLoader.php:85`, unversioned `sek-fonts` enqueue) is the only trace of the Google Fonts CDN in Plugin Check's output; it disappears with the enqueue. The tool does not otherwise flag the CDN.
- **pds-1-2 (upsell).** Plugin Check does not detect the dist upsell strings, so there are no `fix:pds-1-2` rows; verify that work by the task's own checks.
- **pds-3-1 (packaging).** Rows B004, B005, B044 (`.phpunit.result.cache`, `phpunit.xml.dist`, `.gitignore`) must be stripped from the artifact. Pass C-style sek-core checking must be repeated on the packaged artifact in Phase 5 (sek-core is invisible to Pass S/R).
- **pds-4-2 (readme).** Row B043: `Tested up to: 6.7` vs the current WordPress release Plugin Check reads from the WordPress.org API at run time (7.1 on 2026-10-02); take the target from a fresh run.
- **pds-6-1 (production domains).** No row, because Plugin Check misses both: the `localhost` check's regex needs `/` right after the host so `http://localhost:4321/` (`SEK_DOCS_BASE_URL`) escapes it, and `plugin_header_fields` accepts the GitHub `Plugin URI`. Both remain manual items for that task.
- **Environment hazard for evaluators.** The free plugin's dev `vendor/` has `nikic/php-parser` 5.8.0; Plugin Check bundles 4.19.5. An isolated `--checks=direct_file_access` (or a direct `Prefix_Scanner` call) crashes with `ParserFactory::create()` undefined unless `--skip-plugins=section-editor-kit` is added. The full passes are unaffected (byte-identical with and without the skip). Use the full-pass command lines for count comparison.
- No `escalate:human` rows exist, so no human-decision note is required from documentation.

## Lessons applied

- `verify-framework-specifics-against-installed-source`: the plugin version came from `composer show -a`, not memory. Every flag and behaviour was taken from the installed `wp help plugin check` and the plugin's own source (`Plugin_Check_Command`, `CLI_Runner`, `Prefixing_Check`, `Prefix_Scanner`, `LocalhostSniff`, `Direct_File_Access_Check`). This corrected three plan hypotheses: `--categories` takes a value despite the help synopsis, plain `json` omits the file name, and runtime checks are absent without the early `--require`. It also produced the prefixing and coverage-gap findings.
- `test-failures-never-out-of-scope`: `make test` was run after the composer change; both suites are green (free: 665 tests, 3296 assertions, 1 skipped; premium: 314 tests, 1651 assertions). The `direct_file_access` crash in a single-check run was investigated to a cause (php-parser version clash in the dev tree), shown not to affect the full passes, and recorded in the report rather than left as an unexplained failure.

## Verification performed

- `make test`: free OK (665 tests, 1 skipped), premium OK (314 tests); exit 0.
- Each recorded command line re-run once; output identical to the saved baseline run.
- `rg -n 'plugin-check' site/composer.json` shows the bare `2.1.0`.
- `git status`: only `site/composer.json`, `site/composer.lock`, the new `pcp-baseline.md` and the task handoffs; the plugin payload is gitignored (`git check-ignore` confirms `site/.gitignore:2:web/app/plugins/*`).
