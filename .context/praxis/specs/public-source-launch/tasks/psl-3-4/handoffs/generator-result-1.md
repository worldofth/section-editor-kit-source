github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401
update_json_version: 1.0.0
update_json_last_updated: 2026-11-26T12:43:54Z; from commit 852a60da4805630e3f7dc045a8f06eb2380d5215
update_json_deterministic: yes
php_validator_on_output: valid

# psl-3-4 generator result 1

## What was implemented

Three deliverables.

1. `scripts/build-update-json.mjs` writes `build/github/update.json`, the asset the psl-3-3 updater reads from `releases/latest/download/update.json`. It reads only the finished `github` artifact, builds nothing, and fails closed with a named `[update-json] FAILED: ...` line. It is chained into `npm run release:free` right after the `github` check, so `release:free` now produces three artefacts (the `github` ZIP, `update.json`, and the `wporg` ZIP).
2. The `github` channel now requires `includes/Updater/GitHubUpdater.php` (`channelRules('github').requiredPaths`). A `github` build without the class fails the `updater` rule, with `vendor-tree`, `source-parity` and `inclusion` co-firing (the control is below).
3. The `operations/` chapters follow the two-channel build and the second asset: `release-free.md` Blocks F, G, I, N, O and P (plus the opening, the placeholders and Block H's Record path), `release-pro.md` (installs the `wporg` free build), `release-wporg-svn.md` (every path is the `wporg` build, its sha placeholder is `<WPORG_ZIP_SHA256>`), and `operations/README.md`.

Design decisions that were not dictated:

- `url` is the release page (`.../releases/tag/<version>`), not the marketing site: "View details" should open the notes of the version being offered, and the page exists for exactly the tag the updater names. The updater falls back to the marketing site only when `url` is absent.
- `sections.changelog` carries every changelog entry, newest first, not only the newest: a site updating from 1.0.1 to 1.0.4 should see 1.0.2 to 1.0.4. The updater caps a body at 256 KB, so the script fails closed above `MAX_MANIFEST_BYTES` (262144, mirrored from `HTTP_MAX_BYTES`).
- `last_updated` is the UTC committer date of the last commit that touched the plugin (`git log -1 --format='%H %cI' -- site/web/app/plugins/section-editor-kit`), normalised to `YYYY-MM-DDTHH:MM:SSZ`. PHP's `strtotime()` parses it (confirmed in php-cli: `1795697034 = 2026-11-26T12:43:54+00:00`; core runs the value through it at `plugin-install.php:663`). Bookkeeping commits outside the plugin do not move it; uncommitted plugin edits do not either (the header says so).
- `release-pro.md` installs the `wporg` free build beside Pro, because Pro declares `Requires Plugins: section-editor-kit`, which WordPress resolves from wordpress.org.

## Predecessor Deviations (read live, handoff-runtime-read)

Read the highest numbered `generator-result-*.md` of psl-3-1, psl-3-2 (iteration 2) and psl-3-3, and their progress sessions (016 to 018).

- psl-3-1 D1 (quoted): "I changed one line outside the prompt's file list. In `scripts/prefix-rename/allowlist.yaml:71`, the `sek-core-tooling-names` rule's `example:` pointer went from `scripts/check-package.mjs:90` to `scripts/check-package.mjs:174`." Effect: the allowlist holds line-number pointers, so any edit above a pointed line breaks `check-prefix-sweep.test.ts`. I edited no line of `check-package.mjs` (the pointer is still `:295` and `const SEK_CORE_SRC_DIR` is still on line 295), but my `release-free.md` edit moved a different pointer; see D1 below.
- psl-3-2 D1 (carried): pointer `:174` to `:295`; D2: `src/editor/bootstrap.test.tsx` changed outside the file list. Effect: none on this task.
- psl-3-3: "Deviations: None." Its `For psl-3-4:` lines shaped the work: the fixture is `FREE/tests/fixtures/update-json/cases.json` (26 cases), the reason codes and their order come from the class docblock, `package` must be exactly `https://github.com/worldofth/section-editor-kit/releases/download/{version}/section-editor-kit.zip`, `tested`/`requires`/`requires_php` are version-shaped strings, and `includes/Updater/GitHubUpdater.php` goes into `requiredPaths`. Its shas (`github 3109c9b4…`, `wporg 9678ff17…`) are reproduced exactly by my build: this task changed no packaged byte (the `requiredPaths` edit is outside the built tree).
- Open `[psl-3-1 → psl-3-4]` notes read with the `rg` command: requiredPaths (done), the operations path sweep (done, only `release-wporg-svn.md:549` remains), the allowlist pointer (checked, see above), and `release-pipeline.md` (routed to the documentation step, see `For psl-3-5` below).

## Files changed

- `/data/projects/wp-component-editor/scripts/build-update-json.mjs` (new) — the generator, below.
- `/data/projects/wp-component-editor/scripts/build-update-json.test.ts` (new) — 84 Vitest cases.
- `/data/projects/wp-component-editor/scripts/package-free.mjs` — `channelRules('github').requiredPaths` is `['includes/Updater/GitHubUpdater.php']`; the two comments naming this task are updated (header at `:36-40`, the rule's comment).
- `/data/projects/wp-component-editor/scripts/package-free.test.ts` — the github `channelRules` expectation (title and `requiredPaths`).
- `/data/projects/wp-component-editor/scripts/check-package.test.ts` — the `has an empty requiredPaths list` test now asserts the one entry; `githubTree()` now carries the mapped updater class (a realistic github build) and `githubTreeWithoutUpdater()` is the old tree; the four `main-file` github tests add the class so they still isolate `main-file`; the `requiredPaths` tests judge the real rules (missing, regular file, directory) and one keeps the `channelRulesOverride` seam covered; two redundant double-adds of the class were removed.
- `/data/projects/wp-component-editor/package.json` — `build:update-json`; `release:free` chain.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json` — `validation.build-update-json`, `notes.build-update-json`, rewritten `notes.release-free`, and `notes.check-package` (github's list is the updater class, not empty).
- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml` — D1 below (`operations/release-free.md:162` to `:164`).
- `/data/projects/wp-component-editor/operations/release-free.md`, `release-pro.md`, `release-wporg-svn.md`, `README.md` — see "Chapter edits".
- Not changed on purpose: `scripts/check-package.mjs` (its header still says "github: none until psl-3-4", and editing it would move the allowlist pointer; routed below), the updater class, the plugin, the mirror template.

## The script's interface and field derivations

`npm run build:update-json` (`node scripts/build-update-json.mjs`), no arguments. Exported pure core: `validateManifest`, `headerField`, `parseReadme`, `changelogVersions`, `inlineToHtml`, `readmeToHtml`, `buildManifest`, `serializeManifest`, `normalizeCommitDate`, `buildFromArtifact`, `REASON_CODES`, `MAX_MANIFEST_BYTES`, `UpdateJsonError`. The CLI (`buildUpdateJson`) makes the one `git log` call, guarded by the `pathToFileURL` main-module check. Exit codes: 0 written, 1 named `[update-json] FAILED:`, 2 could not run. Greppable output: `[update-json] sha256 | version | package | last_updated | last_updated_commit: <value>`.

Fail-closed refusals (all tested): missing `build/github/section-editor-kit/`; missing ZIP; missing main file or readme; a main file whose `Update URI` header lines differ from `[channelRules('github').headerLine]` (read through the packager's own `updateUriHeaderLines`); no `Version:` or `Requires PHP:` header; a readme without `Requires at least`, `Tested up to`, `Stable tag`, a non-empty Description or Changelog section, or a `= X.Y.Z =` entry; a mismatch between the header version, the `Stable tag` and the newest changelog heading; any reason code from the validation port; a file over 262144 bytes.

Fields, in the Data Models order (also the byte order): `version` (main `Version:`), `package` (`https://github.com/worldofth/section-editor-kit/releases/download/<version>/section-editor-kit.zip`), `url` (release page), `tested` (readme `Tested up to`), `requires` (readme `Requires at least`), `requires_php` (main `Requires PHP:`), `last_updated`, `sections.description` (readme Description), `sections.changelog` (readme Changelog, every entry), `sha256` (of the `github` ZIP).

Byte determinism: fixed key order, `JSON.stringify(…, null, 2)` plus one trailing newline, no clock (a test greps the source for `Date.now(` and an argument-less `new Date(`).

Subprocess discipline: exactly one call site (`git log`), `execFileAsync` with an args array, no shell, `maxBuffer` 32 MB; the policy is in the header comment before the first call. The five-pattern `rg -F` sweep (`exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true`) over the script returns no hit at all (rc 1), because the header words the policy without the call forms and the regex `.exec(` calls were replaced by `String#match`.

## The markup converter's rules

`readmeToHtml` (pure, total, deterministic): `= heading =` becomes `<h4>`; a run of `* ` lines becomes one `<ul><li>…</li></ul>`; any other text run becomes one `<p>` with its lines joined by a space; blocks are joined by one `\n`; blank lines end a block. `inlineToHtml` escapes `& < > "` first, lifts backtick code spans out as placeholders (so markup inside backticks stays literal), then converts `[text](http(s)://url)` to `<a href>` (a `javascript:` URL stays text), then `**bold**`. Not supported, and rendered as a paragraph: numbered lists, `-` lists, italics, images. `=== Title ===` and `== Section ==` lines are told apart from `= entry =` by a negative lookahead (the first test run caught the title line being read as a section).

## Tests

`scripts/build-update-json.test.ts`: 84 tests (Vitest, `mkdtempSync` artifacts, never `build/`):

- the shared fixture: 26 cases through `it.each`, plus the fixture reaches 26+, covers every reason code, and every `expect` is a known code (29 tests);
- 15 edge manifests whose answers were recorded from the PHP validator itself in php-cli (explicit port 443, empty port `github.com:`, upper-case scheme and host, query string, fragment, trailing newlines, null values, `{}` and `[]`, tag sub-path, no path, extra key), plus the docblock-order test and the `{}`/`[]` test;
- the happy path (validates, key order, field derivation, description and every changelog entry, serialisation and the reported sha256);
- 15 refusals (missing tree, ZIP, main file, readme, `Update URI` line absent or foreign, `Version:`, `Requires PHP:`, each readme field, sections, changelog entry, `Stable tag` mismatch, changelog mismatch, header mismatch, non-semver version through the port, bad `tested`, over the size cap);
- determinism (two builds equal, injected `last_updated`, no clock in the source, `normalizeCommitDate` across offsets);
- the real plugin source (read-only) builds a valid manifest;
- `headerField` (4), `parseReadme` and `changelogVersions` (3), the converter (9).

Totals: this file 84/84; whole Vitest suite 136 files, 2724 tests, all green (final run). PHPUnit via `make test`: free suite `Tests: 938, Assertions: 8399, Skipped: 1` (OK but one skipped on purpose, as the runbook describes), premium `OK (342 tests, 1736 assertions)`.

### Parity table (fixture `cases.json`, 26 cases; PHP expect is the fixture's `expect`, asserted by `GitHubUpdaterTest` with `assertSame`)

| # | case | PHP expect | JS result |
|---|---|---|---|
| 1 | valid, every Data Models field | valid | valid |
| 2 | valid, optional fields absent | valid | valid |
| 3 | valid, pre-release and build parts | valid | valid |
| 4 | manifest is null (an undecodable body) | not-object | not-object |
| 5 | manifest is a scalar | not-object | not-object |
| 6 | manifest is a list | not-object | not-object |
| 7 | version missing | missing-version | missing-version |
| 8 | version is not semver | bad-version | bad-version |
| 9 | version has a leading v | bad-version | bad-version |
| 10 | version is not a string | bad-version | bad-version |
| 11 | version has a leading zero | bad-version | bad-version |
| 12 | package missing | missing-package | missing-package |
| 13 | package is not a string | bad-package-scheme | bad-package-scheme |
| 14 | package is http | bad-package-scheme | bad-package-scheme |
| 15 | package has no scheme | bad-package-scheme | bad-package-scheme |
| 16 | package host is foreign | bad-package-host | bad-package-host |
| 17 | package host is a look-alike | bad-package-host | bad-package-host |
| 18 | package carries user-info that hides the host | bad-package-host | bad-package-host |
| 19 | package names an explicit port | bad-package-host | bad-package-host |
| 20 | package repo path is foreign | bad-package-path | bad-package-path |
| 21 | package path is not a release download | bad-package-path | bad-package-path |
| 22 | package tag differs from version | package-tag-mismatch | package-tag-mismatch |
| 23 | package tag segment is a path traversal | package-tag-mismatch | package-tag-mismatch |
| 24 | tested is not version-shaped | bad-tested | bad-tested |
| 25 | requires is not version-shaped | bad-requires | bad-requires |
| 26 | requires_php is not version-shaped | bad-requires-php | bad-requires-php |

0 mismatches. The differential run against the PHP class also found one real divergence in my first port, fixed before it shipped: `https://github.com:/…` (empty port) is valid in PHP (`wp_parse_url` reports no port), while my first port called it a host failure. The port now strips a trailing `:`, and the recorded edge test pins it. No fixture or PHP change was needed.

## The generated `update.json` (verbatim)

```json
{
  "version": "1.0.0",
  "package": "https://github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip",
  "url": "https://github.com/worldofth/section-editor-kit/releases/tag/1.0.0",
  "tested": "7.1",
  "requires": "6.7",
  "requires_php": "8.2",
  "last_updated": "2026-11-26T12:43:54Z",
  "sections": {
    "description": "<p>Section Editor Kit (SEK) is a section system for classic WordPress themes. A developer defines each section type once, as a YAML config file in the theme with a PHP template beside it. Editors compose pages from that bounded set of sections and edit their values in the WordPress admin, with a live preview of the page as they work.</p>\n<p>The work divides three ways, and each part lives where it can be reviewed and kept:</p>\n<ul><li><strong>Config lives in the theme.</strong> A <code>.sek.yml</code> file in the theme root names a folder of section configs and a folder of post type configs. A section config lists the section's fields. A post type config lists the sections that post type can use. Because these are files in the theme, they are versioned and reviewed with the rest of its code.</li><li><strong>Content is stored as JSON in post meta.</strong> A page's sections and their values are saved in the <code>_sekeditor_data</code> post meta field. When a user without the <code>unfiltered_html</code> capability saves, each value is sanitized for its field type, the same line WordPress draws for post content.</li><li><strong>The theme owns the markup.</strong> Each section renders through its own template in the theme, and a page template prints the page's sections with the <code>sekeditor_render_sections()</code> template tag. SEK provides the editor and the render step; the HTML is the theme's.</li></ul>\n<p>When a post type has a SEK config, the SEK editor replaces WordPress's editor on that post type's edit screen. A post type without a config keeps its usual editor.</p>\n<p>Field types include text, rich text, numbers, dates and times, links, images, files, galleries, embeds, menus, posts, terms, users, repeaters, tabs, and Google Maps address, location, and map fields. Copying a section puts it on your section clipboard, so you can add it to another page.</p>\n<h4>Classic themes only</h4>\n<p>SEK targets classic themes, which render pages through PHP template files. Block themes are not supported.</p>\n<h4>See it working first</h4>\n<p>On a classic theme with no SEK config, the Sections screen offers <strong>Install demo sections</strong>: two example sections, a page template, and a demo page. Nothing is written to the theme until you confirm a screen that lists every change, and the demo can be removed again. Installation below says exactly what it writes.</p>\n<h4>Documentation</h4>\n<p>Guides and reference live on <a href=\"https://docs.sectioneditorkit.com/\">the SEK documentation site</a>. The project's home page is <a href=\"https://www.sectioneditorkit.com\">the SEK website</a>.</p>",
    "changelog": "<h4>1.0.0</h4>\n<p>The first public release.</p>"
  },
  "sha256": "3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91"
}
```

3161 bytes. `sha256sum build/github/update.json` is `3587fe99…d401` (the header line). The `sha256` field equals `sha256sum build/github/section-editor-kit.zip`, and `package` names the `Version:` from the main header (1.0.0).

## Deliverable 2: the control (a github build without the updater)

`cp -a build/github/section-editor-kit <scratch>/gh-noupdater`, delete `includes/Updater/GitHubUpdater.php`, `node scripts/check-package.mjs --channel=github <scratch>/gh-noupdater`: exit 1, `FAILED rules: vendor-tree, updater, source-parity, inclusion`.

- `updater`: `includes/Updater/GitHubUpdater.php: required in the github build, missing` (the rule under test).
- Co-fires, all expected: `vendor-tree` (the classmap and static map name the missing file: `vendor/composer/autoload_classmap.php:245` and `autoload_static.php:298`), `source-parity` (`missing from the artifact (present in the tracked plugin source)`) and `inclusion` (`PHP file in the plugin source (tracked by git) that the github build would ship, absent from the artifact`).
- Positive control: the unmodified `build/github/section-editor-kit` passes (`OK: every rule passed`, exit 0). The scratch copy was removed.

## Chapter edits (`chapter Block <X>: before → after`)

`release-free.md`:

- opening: "ends with a ZIP whose sha256 you have recorded" → `release:free` builds both channels and writes `update.json`; three sha256 values; only the `github` build and `update.json` are GitHub release assets; the `wporg` ZIP is for Plugin Check and wp.org; Part 2 makes a release "carrying two assets".
- placeholders: `<RELEASE_SHA256>` "sha256 of `build/section-editor-kit.zip`" → "of `build/github/section-editor-kit.zip`, the GitHub release asset"; new `<WPORG_ZIP_SHA256>` and `<UPDATE_JSON_SHA256>`; `<DRAFT_ASSET_PATH>` joined by `<DRAFT_UPDATE_JSON_PATH>`; `<LAST_RELEASE_COMMIT>` row: `.context/praxis/specs/go-live/tasks/gl-7-2/handoffs/execute-result-<n>.md` → `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` plus its `release_commit` (`d7d0ab72…`).
- Part 1 lead: "Builds and checks the artifact and records its sha256" → both channels, `update.json`, three sha256 values.
- Block F: intro and the first fence: single-channel `release:free` → the five-step chain; `inputs` gains `scripts/build-update-json.mjs`; the `printed="$(rg -o 'sha256 …' | head -n 1 | cut …)"` first-match extraction → per-channel extraction (`rg -o` of the `channel:` and `zip:` lines to a file, then `sed` for the line after each channel's `channel:` line) plus `[update-json] sha256:`; each compared to `sha256sum` of `build/github/section-editor-kit.zip`, `build/wporg/section-editor-kit.zip`, `build/github/update.json`; `OK: every rule passed` must appear twice (counted with `rg -o -F … | wc -l`); the two ZIPs must differ; `update.json`'s `sha256` field equals the `github` ZIP's, its `package` names its own version; the top-folder check loops over both ZIPs (`unzip -Z1 … > file` form kept). Both spot-check fences: `build/section-editor-kit.zip` → `build/github/section-editor-kit.zip`. Pass and Record rewritten for three shas, `update.json version` and `last_updated`.
- Block G: "against `build/section-editor-kit/`" → "against `build/wporg/section-editor-kit/` (the script's default)", with why (only `wporg` is judged; a `github` build always shows `plugin_updater_detected`); Pass gains "no `plugin_updater_detected` item appears" and where to see it (`jq '.gate.plugin_repo_errors' build/pcp-report.json`).
- Part 2 lead and the mirror paragraph: `build/section-editor-kit/` and `build/section-editor-kit.zip` → the `build/github/` paths and two assets.
- Block H Record: `.context/praxis/specs/go-live/tasks/gl-7-2/handoffs/execute-result-<n>.md` → `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md`.
- Block I: opening sentence and its two prose mentions, the missing-tree check (`build/section-editor-kit/section-editor-kit.php` → `build/github/…`), the sha check (`build/section-editor-kit.zip` → `build/github/section-editor-kit.zip`), `unzip -q` and the `diff -rq` message → the `github` ZIP.
- Block N: now "Draft the release and check the assets"; a new local fence checks `build/github/section-editor-kit.zip` and `build/github/update.json` against `<RELEASE_SHA256>` and `<UPDATE_JSON_SHA256>`, `update.json`'s `sha256` field and its `version` before anything is dragged; step 4 drags two files by exact name (`section-editor-kit.zip`, `update.json`); step 6 compares each draft digest; the download fallback fence checks both saved files and names; Pass and Record cover two assets.
- Block O: step 2, Pass and Record: one asset and digest → two assets and two digests.
- Block P: the ZIP fence is unchanged in its commands; a second fence (all headers and bodies written to files first): `releases/latest/download/update.json` first hop and final status (must be 200), body sha256 equals `<UPDATE_JSON_SHA256>`, `jq -e .` parses it, `version` is `<VERSION>`, its `sha256` field equals `<RELEASE_SHA256>`, its `package` URL reaches 200 through its redirects and serves a file with sha256 `<RELEASE_SHA256>`; Pass and Record extended.

`release-pro.md`:

- opening (what must be true first): `build/section-editor-kit.zip` → `build/wporg/section-editor-kit.zip`, with one sentence of why (Pro's `Requires Plugins` resolves from wp.org).
- Block F: the missing-ZIP check and the message, and `scripts/pro-sandbox.sh install-free build/section-editor-kit.zip` → `build/wporg/section-editor-kit.zip`.

`release-wporg-svn.md` (every `build/section-editor-kit` path → `build/wporg/section-editor-kit`, every `<RELEASE_SHA256>` → `<WPORG_ZIP_SHA256>`):

- opening (`:16`): "Block F of that chapter records `<RELEASE_SHA256>` and `<RELEASE_COMMIT>`" → three values recorded; this chapter uses the `wporg` ZIP's `<WPORG_ZIP_SHA256>` and `<RELEASE_COMMIT>`.
- placeholder table (`:28`): meaning now the `wporg` ZIP's sha256, "not the GitHub release asset".
- Block E (`:159`, `:169`, `:171`, `:241`): the Block F description, `zip=build/section-editor-kit.zip`, the sha check and its Record.
- Block F (`:252`, `:253`, `:258`, `:264`): the ZIP path, the sha check, the upload path, the Record.
- Block H (`:304-306`, `:325`): sha check, `unzip -q`, `diff -rq` against the tree, `src=`.
- Block H2 (`:372`): `src=`.
- Block I (`:418`, `:432-434`, `:437`, `:445`, `:480`): prose, sha check, unzip, diff, echo, `src=`, Record.
- Block I2 (`:493`): `src=`.
- Block J (`:552`): prose `ls build/section-editor-kit` → `ls build/wporg/section-editor-kit` (prose, no fence).
- `:549` is a dated measurement on the old build and stays as written (historical record).

`README.md`:

- `:27`: "`build/section-editor-kit/`" → "`build/github/section-editor-kit/`" (the `github` artifact).
- `:31`: the free artifact flows from `npm run release:free` (the `github` build with `update.json` to the public repo, the `wporg` build to WordPress.org).
- Chapters table, `release-free.md` row: description names both channels and `update.json`; "Not yet run" `D, I` → `D, F, G, I, N, O, P`; the closing "Last set by" sentence names this task.

## Frontmatter changes

- `release-free.md`: `unrun_blocks: [D, I]` → `[D, F, G, I, N, O, P]`. F, G, N, O, P had text changed (fences or steps) and re-enter; I was already listed and its paths changed. `status: proven` is unchanged. Blocks A, B, C, D, E, H, J, K, L, M keep their state (no fence or step changed; Block H's Record path correction is prose).
- `release-pro.md` and `release-wporg-svn.md`: no change, every block is already listed (both chapters are `unproven`).
- README Chapters table: the `release-free.md` row copies the new list; the other rows already matched.

## Pipefail sweep (`rg -n '\|\s*(head|rg -q|rg -qF|grep -q)' operations/release-free.md`)

- Old Block F `printed="$(rg -o … "$tmp/release-free.log" | head -n 1 | cut …)"`: replaced (it is now ambiguous with two channels); the new extraction writes to files and reads them.
- Block B `sed -n … | head -n 1` (lines 88 to 92) and `printf … | sort -V | head -n 1` (102): the writer is one `sed` over one file (one line, a handful at most) or a two-line `printf`; cannot overflow a pipe buffer, kept.
- Block J and K `git cat-file -p HEAD | rg -qF` (478, 503) and Block L `git cat-file tag … | rg -qF` (535): one commit or tag object (a few hundred bytes), kept. Line 529 `printf '%s\n' "$tag" | rg -q`: one line, kept.
- Line 205 is prose about the earlier incident. No new fence I wrote ends in an early-exit reader: every new `rg -i '^HTTP/'` and every body read goes through a file, and the `unzip -Z1` lines keep the redirect-to-file form.

## Gates

Run sequentially by me; the evaluator re-runs them.

1. `npm run type-check` exit 0; `npm run lint` exit 0 (the first lint run printed one `Unused eslint-disable directive` warning in my new script; I removed the directive and re-ran: clean); `npm run test -- --run`: 136 files, 2724 tests, exit 0 (final run, after the allowlist fix below).
2. Docker preflight (`docker compose … exec php-cli php -v`: PHP 8.2.30) then `make test`: exit 0, free `Tests: 938, Assertions: 8399, Skipped: 1`, premium `OK (342 tests, 1736 assertions)`. PHPUnit's `GitHubUpdaterTest` (the fixture's other runner) passed.
3. `npm run release:free`: exit 0, five steps in order, both checkers `OK: every rule passed`, `build/github/update.json` exists, parses (`JSON.parse` via `node -e`), its `sha256` field equals `sha256sum build/github/section-editor-kit.zip` (`3109c9b4…e01b91`), its `package` names `1.0.0`. ZIP shas: github `3109c9b4…e01b91`, wporg `9678ff17…42d8c2`, identical to psl-3-3's, so this task changed no packaged byte. Note: the working tree had uncommitted edits (this task's own) at that run, so the packager printed its WARNING; the shas do not depend on it.
4. Determinism: a second `npm run build:update-json` gave the same `3587fe99…d401`, and `cmp` of the saved first file against the second reported identical. `last_updated` is `2026-11-26T12:43:54Z`, from commit `852a60da4805630e3f7dc045a8f06eb2380d5215` (`git log -1 --format='%H %cI' -- site/web/app/plugins/section-editor-kit` gives the same). I re-ran it once more after my last script edit: same sha.
5. The PHP validator on the output: copied `build/github/update.json` and a scratch script into the free php-cli container (`docker compose … cp`), `wp eval-file` with `--allow-root` from `/var/www/html`, called `\SEKEditor\Updater\GitHubUpdater::validate(json_decode($raw, true))`. Output: `generated: NULL` (valid), `bytes: 3161`, `sha256: 3587fe99…d401` (the same bytes), and `strtotime(last_updated): 1795697034 = 2026-11-26T12:43:54+00:00`. The same run printed the 15 edge answers recorded in the Vitest test. Both container files were removed afterwards (`ls /tmp` in the container found neither).
6. Deliverable 2's control: exit 1, rules `vendor-tree, updater, source-parity, inclusion` (see above). Positive control exit 0.
7. Chapters: `rg -n -e 'build/section-editor-kit($|[^-])' operations/` lists only `release-wporg-svn.md:549` (historical); `rg -n -F 'specs/go-live/' operations/release-free.md` prints nothing (rc 1); `rg -c -e 'build/(github|wporg)/section-editor-kit' operations/` gives 16 (release-free), 3 (release-pro), 15 (release-wporg-svn), 1 (README); the README Chapters table matches each chapter's frontmatter (printed side by side); all 51 bash fences in the three edited chapters start with `set -euo pipefail` and an absolute `cd`, except the four pre-existing `release-wporg-svn.md` fences that `cd <SVN_WC>` (a placeholder for an absolute path, unchanged by me); `bash -n` passes on every fence of Blocks F, N and P; I executed Block F's extraction half against the saved `release:free` log (all values extracted, exit 0), and Block N's local fence with the real values (`both release assets are the recorded files`). Nothing was run against GitHub, the mirror or the network.
8. `git status --porcelain`: ` M` on `.context/praxis/config/commands.json`, `operations/README.md`, `release-free.md`, `release-pro.md`, `release-wporg-svn.md`, `package.json`, `scripts/check-package.test.ts`, `scripts/package-free.mjs`, `scripts/package-free.test.ts`, `scripts/prefix-rename/allowlist.yaml`; `??` on `scripts/build-update-json.mjs` and `scripts/build-update-json.test.ts` (new; I ran no `git add`, so the orchestrator's commit must include them: `build:update-json` fails without the script, and Block F's dirty-input stop lists `scripts/build-update-json.mjs`). `build/` is `!!` (ignored). Plus this task's `handoffs/`.

## Acceptance Reasoning

- Source enumeration: this script enumerates nothing from git. It reads the finished `github` artifact only (`build/github/section-editor-kit/` and the ZIP), and the one git read is `git log -1` for the date. The tree's provenance is proven by the `Update URI` header check against `channelRules('github').headerLine` (a `wporg` tree is refused: tested). No hard-exclude set applies, because nothing is copied.
- Build input set: the script builds nothing, so no bundler or Tailwind scan applies (the prompt excludes the throwaway-copy and input-set sections). Its inputs are the two files it reads (`section-editor-kit.php`, `readme.txt`), the ZIP bytes and one commit date; the shared-fixture test and the real-plugin-source test pin the first two.
- Subprocess patterns: one call site, `scripts/build-update-json.mjs:452` (`execFileAsync('git', ['-C', REPO_ROOT, 'log', '-1', '--format=%H %cI', '--', PLUGIN_REL], { maxBuffer: MAX_BUFFER })`), `MAX_BUFFER` 32 MB (`:85`-ish constant), policy in the header comment (`:72-79`) before the call. The five-pattern sweep returns no hit.
- Isolation: nothing to isolate (read-only over `build/`, one write to `build/github/update.json`). The test suite never touches `build/`.
- Gitignore and idempotence: `build/` is `!!` ignored; the output is regenerated by the script alone; two runs give the same sha (gate 4); the writes are one file, so the file-count contract is "one `update.json`".
- Hook and entry point: `release:free` runs it after the `github` check (so it describes a verified ZIP); `npm run build:update-json` fires the `pathToFileURL` main-module guard (it printed the greppable lines in gates 3 and 4). It has no framework hook and no skip guard: a missing artifact is a named failure by design, since a release without `update.json` must not proceed.
- The strictest comparator: PHPUnit's `assertSame` compares the reason-code string; the JS asserts `toBe` on the same string, and the fixture-coverage test asserts every documented code is present.

## For psl-3-5

- `release:free` now produces three artefacts: `build/github/section-editor-kit.zip`, `build/github/update.json`, `build/wporg/section-editor-kit.zip`. `package.json` has `build:update-json`.
- `.context/praxis/diagrams/architecture/release-pipeline.md` is still `outdated` and still owed its redraw (the open `[psl-3-1/psl-3-2/psl-3-3 → psl-3-4]` notes route it to the documentation step): channel builds, the eighth `updater` rule (github: requires `includes/Updater/GitHubUpdater.php`; wporg: forbids it and the Plugin Check patterns), the `vendor-tree` entry and INCLUSION node psl-3-2 added, `build:update-json` after the github check, and the three artefacts. The diagram change is not in my boundary.
- `docs-site/…/getting-started/download.mdx:42-67` (psl-3-3's `For psl-5-1` line) is unchanged.

## For psl-3-6

- New placeholders the run must record from Block F: `<RELEASE_SHA256>` (github ZIP), `<WPORG_ZIP_SHA256>`, `<UPDATE_JSON_SHA256>`; new draft-path placeholder `<DRAFT_UPDATE_JSON_PATH>` (Block N). Use the greppable `[update-json] sha256 | version | package | last_updated | last_updated_commit` lines for the rehearsal comparison: the file is byte-identical for the same plugin tree, with `last_updated` pinned to the last plugin commit (today `852a60da4805630e3f7dc045a8f06eb2380d5215`, `2026-11-26T12:43:54Z`; a later commit that touches the plugin will move it, bookkeeping commits will not).
- Blocks the run must follow, now in `unrun_blocks`: F, G, I, N, O, P (plus D, which was already there). After a clean run, remove each letter from `release-free.md` and the README row, per the README contract. Block P's second fence is the first check of `releases/latest/download/update.json`: it returns 404 on the 1.0.0 mirror release today, so it can only pass once 1.0.1 (or the first release carrying `update.json`) is published with both assets.
- Block F's first fence needs a clean committed tree: the new script files must be committed first (it lists `scripts/build-update-json.mjs` in its dirty-input stop).
- The extraction in Block F was exercised against a saved log, not by a live `release:free` on a clean tree.

## For psl-3-review

- Stale `.context/praxis/specs/go-live/` paths in chapters outside this task's scope (they should read `.context/praxis/specs/archive/go-live/`): `launch.md:26`, `release-pro.md:27`, `accounts.md:25, :26, :29, :130, :502` (line numbers from task creation; re-run `rg -n -F 'specs/go-live/' operations/`).
- `scripts/check-package.mjs` header (`:190-191`) still says "github: none until psl-3-4", and the `channelRulesOverride` doc comment (`resolveInspectRules`, about `:1265`) still says "while the real github list is empty". Both are stale now. I left them: they sit above or near the allowlist's `SEK_CORE_SRC_DIR` pointer (`:295`), and a header edit shifts it. `scripts/package-free.mjs` header also still says "With no includes/Updater/ in the source yet, the wporg ZIP is byte-identical to the pre-channel build/section-editor-kit.zip".
- `scripts/prefix-rename/allowlist.yaml` holds line-number `example:` pointers into prose (`operations/release-free.md:164`, `operations/README.md:29`) and scripts: each edit above a pointed line is a red suite (second occurrence after psl-3-1 D1; the line-content anchor routed by psl-3-1 would remove the class).
- `.context/praxis/templates/evaluator/prompt.md:102` and `generator/product-docs-content.md:33` (psl-3-1's routing) are still open.

## Coordination notes

- Closes (for the evaluator to confirm): `[psl-3-1/psl-3-3 → psl-3-4] requiredPaths` (done, proven by the control above), the fixture parity note (the Vitest runner reads the same fixture and maps all 26 `expect` values identically), the operations path note (only `:549` remains), and the `check-prefix-sweep` pointer note (`check-package.mjs:295` unchanged and the sweep test green; a different pointer needed the D1 fix).
- Left open: `release-pipeline.md` redraw (documentation step).

## Deviations

- D1: I changed `scripts/prefix-rename/allowlist.yaml:111` (`example: operations/release-free.md:162` to `:164`), a file outside the prompt's file list. My edits to `release-free.md` added two lines to the placeholder table above the `SEK_TIER_A_EOF` heredoc, which moved the pointed line, and `check-prefix-sweep.test.ts` ("every allowlist example is a real tracked line its pattern matches") failed in the full suite. The value, pattern and reason are unchanged; only the pointer follows the moved line. I fixed it inside the task because a red suite is not pass-eligible (lesson `test-failures-never-out-of-scope`); the alternative was to keep the placeholder table two lines shorter, which the prompt's three new placeholders rule out.
  - pre_approved: false. The Boundaries list does not name the file.
  - budget_counted: true

## Lessons applied

- `cross-source-schema-parity`: one fixture, two validators. The 26 shared cases drive both `GitHubUpdaterTest` (`assertSame`) and this task's Vitest (`toBe` on the same code string), authored against the strict comparator; the coverage test fails if a documented code is missing from the fixture. I also ran a PHP-side differential over 15 edge manifests the fixture lacks, which found a real divergence in my first port (empty port `github.com:`), fixed in the port and pinned in the test, not in an expectation. The `{}`/`[]` JSON-decode difference is handled by following PHP and tested.
- `subprocess-injection-via-args-array`: the one `git log` call is `execFileAsync` with an args array, no shell, 32 MB `maxBuffer`, policy in the header before it; the five-pattern `rg -F` sweep returns nothing (I replaced two `RegExp#exec` calls with `String#match` so the sweep has no false positive).
- `runbook-corrections-follow-the-record`: the corrections come from the record, not from memory: the `gl-7-2` `release_commit` (`d7d0ab72…`) was read from the archived `execute-result-1.md` before it went into the placeholder row; the `specs/go-live/` sweep covered the whole of `release-free.md` (`:26` and Block H's Record), the other chapters' stale paths are listed for review rather than silently edited; every edited block re-entered `unrun_blocks`, and the README table was updated from the frontmatter, not the other way round; I executed the extraction halves of the changed fences against real data (the saved log, the real files) instead of only reading them, which is where the per-channel sha extraction was proven to pick the right line.
- `pipefail-early-exit-reader`: swept `release-free.md` with `rg -n '\|\s*(head|rg -q|rg -qF|grep -q)'`; the one growable writer (`rg -o … release-free.log | head -n 1`, now ambiguous too) was replaced by file-based extraction; every other hit is a one-line or one-object writer and is dispositioned above; the new Block P and N fences write every header block and body to a file before reading it, and the `unzip -Z1 … > file` form is kept.
