github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
phpunit_new_file: 66 tests, 119 assertions, OK
make_test: free 938 tests (1 pre-existing skip), premium 342 tests, exit 0
plugin_check_wporg: exit 0, gate pass, counts equal the Phase 2 baseline
sandbox: 4 scenarios + plugins_api as expected, teardown verified
gate_result: pass

# psl-3-3 generator result (iteration 1)

## What was implemented

A self-contained GitHub updater for the free plugin's `github` build, with no third-party library and no api.github.com request.

- `SEKEditor\Updater\GitHubUpdater` (`includes/Updater/GitHubUpdater.php`). `register()` adds exactly two filters:
  - `update_plugins_github.com` (priority 10, 4 args). The basename guard returns the first argument unchanged for any plugin file but this one. For SEK it returns the array `slug, version, url, package, tested, requires_php, requires`, or `false` on any failure.
  - `plugins_api` (priority 10, 3 args). It answers `plugin_information` for the slug `section-editor-kit` and passes everything else through.
- The fetch is `wp_safe_remote_get('https://github.com/worldofth/section-editor-kit/releases/latest/download/update.json', timeout 5, redirection 5, limit_response_size 256 KB)`. A transport error, a non-200, an undecodable body or a validation failure is a failure.
- The cache is the site transient `sekeditor_github_release`: `['ok' => true, 'manifest' => …]` for 12 hours, `['ok' => false]` for 1 hour. A cache hit (either value) makes no request. `force-check` bypasses the cache.
- The main file gained `define('SEKEDITOR_PLUGIN_FILE', __FILE__)` and a `file_exists()`-guarded loader.
- A fixture, `tests/fixtures/update-json/cases.json`, carries the validation contract for two runners (this PHPUnit test and psl-3-4's Vitest).
- The mirror README § Updates is true for 1.0.1 and later.

**Implementation notes** (decisions the prompt left open, not deviations):

- **Header-check decision: yes.** `register()` adds no filter unless the plugin's own header carries exactly `Update URI: https://github.com/worldofth/section-editor-kit`, read with `get_file_data($pluginFile, ['UpdateURI' => 'Update URI'])`. Reason: without the header core never calls the update filter for SEK, but the `plugins_api` filter would still fetch from GitHub when someone opens "View details" on a dev site. The header check keeps dev sites fully inert (the plan's stated intent). Seam: `protected function declaresGithubUpdateUri(): bool`, overridden by the test subclass. The real method is also tested against temp plugin files (header present, absent, a foreign URI, a look-alike URI). The cost is one 8 KB `get_file_data()` read per request.
- **Force-check seam: `filter_input(INPUT_GET, 'force-check', FILTER_UNSAFE_RAW)`.** Chosen over a raw `$_GET` read because that needs sanitising and has no nonce to check. It is read-only (a flag that only bypasses a cache, as `update-core.php:1061` does with `! empty( $_GET['force-check'] )`). It also requires `current_user_can('update_plugins')`. The method is `protected function isForceCheck(): bool`, overridden in tests; the docblock records why.
- **Extra check: package tag equals version.** The prompt left it optional. The class docblock says so, and the reason code is `package-tag-mismatch`. It also catches a `..` traversal in the tag segment. psl-3-4 writes exactly `…/releases/download/{version}/section-editor-kit.zip`.
- **Package host rule also rejects user-info and an explicit port** (`bad-package-host`), so `https://github.com@evil.example/…` and `https://github.com:8443/…` fail.
- **`external => true` in the `plugins_api` object.** Not in the prompt's field list. `install_plugin_information()` shows a "WordPress.org Plugin Page" link when `$api->slug` is set and `$api->external` is empty (`plugin-install.php`, the `empty( $api->external )` branch), which would link to a wordpress.org page that does not exist. Read from the installed core, not memory.
- **`url`/`homepage` handling:** the manifest `url` goes through `esc_url_raw($url, ['https'])`, and an empty result falls back to `https://www.sectioneditorkit.com`. `last_updated` goes through `sanitize_text_field`. Absent optional fields come back as `''`.
- **Optional-field rule:** `tested`, `requires`, `requires_php` are "present" when the key exists with a non-null value; present means a string matching `^\d+\.\d+(\.\d+)?$` (an int or float fails, which is why the fixture's `8.2` number is a failure).
- **Transient name** `sekeditor_github_release` is safe against all eleven Plugin Check patterns (none puts `update_` after `site_transient_`).
- The class is not `final` and is instance-based (`register()` is `(new static($file))->addHooks()`), so the test subclass can override the two seams. The hooks are `[$this, 'filterUpdate']` and `[$this, 'filterPluginsApi']`, so the tests assert them through `$GLOBALS['wp_filter']`.

## Predecessor note (read live: handoff-runtime-read)

Read `psl-3-1/handoffs/generator-result-1.md` and `psl-3-2/handoffs/generator-result-2.md` (the highest numbers; psl-3-2 iteration 1 is carried by iteration 2).

- psl-3-1 D1 (quoted): "I changed one line outside the prompt's file list. In `scripts/prefix-rename/allowlist.yaml:71`, the `sek-core-tooling-names` rule's `example:` pointer went from `scripts/check-package.mjs:90` to `scripts/check-package.mjs:174`." Effect on this task: none (I edit no script). It is a reminder that the allowlist holds line-number pointers; I touched no pointed file, and `check:prefix` is clean.
- psl-3-2 D1 (carried, quoted): "`scripts/prefix-rename/allowlist.yaml` pointer `:174` to `:295`." psl-3-2 D2 (quoted): "changed `src/editor/bootstrap.test.tsx`, outside the prompt's file list." Effect: none on the updater; I read the unchanged `channelRules('github')` (`requiredPaths` empty) and the `vendor-tree` and `inclusion` rules, and both pass with the new file.
- psl-3-1's Coordination notes for psl-3-3 shaped the work: the updater directory is `includes/Updater/` (the `wporg` build drops it and its gate fails on any entry there); the loader and `SEKEDITOR_PLUGIN_FILE` ship in `wporg` and must match none of the 11 patterns (checked, below); the source main file gets no `Update URI` line.
- psl-3-1's recorded shas (github `400a08b0…`, wporg `0b9781b8…`) are superseded by this task's, below; both change because the tree changed (the class, the loader and the constant).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Updater/GitHubUpdater.php` (new, `git add -N`)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`: the `SEKEDITOR_PLUGIN_FILE` constant and the `file_exists()`-guarded loader, after `SEKEDITOR_VERSION`. Nothing else.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Updater/GitHubUpdaterTest.php` (new, `git add -N`)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json` (new, `git add -N`)
- `/data/projects/wp-component-editor/release-mirror/.github/README.md`: § Updates paragraph only.

No docs-site, script, Pro or `operations/` file was touched. The version stays `1.0.0`. The updater adds no translatable string, and `make check-pot` reports both `.pot` files up to date.

## The class's public surface and hooks

- `GitHubUpdater::register(string $pluginFile): void` (static)
- `__construct(string $pluginFile)`, `addHooks(): void`
- `filterUpdate($update, $pluginData, $pluginFile, $locales = [])` and `filterPluginsApi($result, $action, $args)` (hook callbacks)
- `GitHubUpdater::validate(mixed $manifest): ?string` (static, pure; `null` valid, else a reason code)
- Constants: `SLUG`, `UPDATE_URI`, `MANIFEST_URL`, `HOMEPAGE`, `PACKAGE_HOST`, `PACKAGE_PATH_PREFIX`, `CACHE_KEY`, `SUCCESS_TTL` (43200), `FAILURE_TTL` (3600)
- Protected seams: `isForceCheck()`, `declaresGithubUpdateUri()`

Hooks added (and only these): `update_plugins_github.com` (10, 4), `plugins_api` (10, 3). No `update_plugins` transient write, no `auto_update_plugin`, no notice, no option.

## Validation rules and reason codes

Checks run in this order; the first failure wins and rejects the whole manifest.

| Code | Rule |
|---|---|
| `not-object` | not an array, or a non-empty list (a scalar, a list, `null` from an undecodable body) |
| `missing-version` | no `version` key |
| `bad-version` | not a string, or not semver (`MAJOR.MINOR.PATCH`, optional pre-release and build, no leading `v`, no leading zeros) |
| `missing-package` | no `package` key |
| `bad-package-scheme` | not a string, does not parse, or scheme is not `https` |
| `bad-package-host` | host is not exactly `github.com`, or user-info, or a port is present |
| `bad-package-path` | path does not start `/worldofth/section-editor-kit/releases/download/` |
| `package-tag-mismatch` | the first path segment after that prefix is not equal to `version` |
| `bad-tested` / `bad-requires` / `bad-requires-php` | present and non-null, but not a string of shape `^\d+\.\d+(\.\d+)?$` |

## The fixture's case list (`tests/fixtures/update-json/cases.json`, 26 cases)

Each case is `{ "name", "manifest", "expect" }`; `expect` is `valid` or a reason code.

| # | name | expect |
|---|---|---|
| 1 | valid, every Data Models field (version, package, url, tested, requires, requires_php, last_updated, sections.description, sections.changelog, sha256) | valid |
| 2 | valid, optional fields absent | valid |
| 3 | valid, pre-release and build parts (`1.0.1-rc.1+build.5`) | valid |
| 4 | manifest is null (an undecodable body) | not-object |
| 5 | manifest is a scalar | not-object |
| 6 | manifest is a list | not-object |
| 7 | version missing | missing-version |
| 8 | version is not semver (`1.0`) | bad-version |
| 9 | version has a leading v | bad-version |
| 10 | version is not a string (`101`) | bad-version |
| 11 | version has a leading zero (`01.0.1`) | bad-version |
| 12 | package missing | missing-package |
| 13 | package is not a string | bad-package-scheme |
| 14 | package is http | bad-package-scheme |
| 15 | package has no scheme | bad-package-scheme |
| 16 | package host is foreign (`evil.example`) | bad-package-host |
| 17 | package host is a look-alike (`github.com.evil.example`) | bad-package-host |
| 18 | package carries user-info that hides the host (`github.com@evil.example`) | bad-package-host |
| 19 | package names an explicit port | bad-package-host |
| 20 | package repo path is foreign (`/worldofth/other/…`) | bad-package-path |
| 21 | package path is not a release download (`/archive/…`) | bad-package-path |
| 22 | package tag differs from version | package-tag-mismatch |
| 23 | package tag segment is a path traversal | package-tag-mismatch |
| 24 | tested is not version-shaped | bad-tested |
| 25 | requires is not version-shaped | bad-requires |
| 26 | requires_php is not version-shaped (a number) | bad-requires-php |

The fixture was generated from a scratch script and is plain JSON, 2-space indented, one trailing newline.

## Tests (PHPUnit, `tests/Updater/GitHubUpdaterTest.php`)

`vendor/bin/phpunit --testdox tests/Updater/GitHubUpdaterTest.php` (one file per invocation) exit 0: `OK (66 tests, 119 assertions)`. The provider reads the fixture (one yielded case per entry, named by `name`); no fixture case is copied into the test.

- Validation (26 provider cases, plus 2 guards): `Validate matches the shared fixture with data set "<name>"` for every case; `Fixture exercises every documented reason code and the valid case`; `Fixture case names are unique`.
- Basename guard: foreign file gets `false` back with no request; foreign file gets another plugin's answer back unchanged (`assertSame`) with no request.
- Update response: valid manifest returns the array with the exact keys and values (`assertSame`); absent optional fields are `''` and `url` falls back to the homepage; a `javascript:` url falls back; the manifest is fetched from the github.com URL (never `api.github.com`) with `timeout` 5; the redirect allowance is at least 2 and `reject_unsafe_urls` is true; no `update_plugins` transient is written.
- Cache: a cache hit makes no request; force-check bypasses the cache; force-check refetches over a cached failure and recovers; the success TTL is 43200 and the timeout option is within 5 s of now+12 h; the failure TTL is 3600 and likewise.
- Fail-soft (provider, 7 cases): a 404, a 500, a non-JSON body, a JSON scalar, a JSON list, a manifest that fails validation and a `WP_Error` timeout each return `false` and the second call makes no request; a failure leaves another plugin's answer alone.
- `plugins_api`: the object has exactly the 12 keys in order with every value asserted; a `<script>` in the changelog is gone and `<ul><li>` survives; an `onclick` is stripped from the description; another slug, another action and array args pass the first argument through with no request; a fetch failure returns the first argument unchanged; `plugins_api` and the update filter share one cached fetch.
- Registration: a file with the exact header registers exactly `plugins_api` and `update_plugins_github.com`, one callback each (through `$GLOBALS['wp_filter']`, never `has_filter` counts); a file without the header, with a foreign `Update URI`, and with a look-alike registers none; the dev plugin file registered none at bootstrap; `SEKEDITOR_PLUGIN_FILE` is the main file; the header seam on registers the two filters; off registers none; core's `apply_filters('update_plugins_github.com', …)` applies the guard end to end.

**Code-level mutants** (each applied with `perl \Q…\E` on a `cp -p` backup of the class, the mutated line quoted with `rg -n -F`, then restored and confirmed with `cmp`; each run exit non-zero):

| Mutant | Line after mutation | Failing tests |
|---|---|---|
| basename guard removed | `if (false) {` (`:128`) | 4 (both foreign-file tests, the failure/foreign test, core dispatch) |
| tag check removed | `if (false) {` (`:225`) | the 2 `package-tag-mismatch` fixture cases |
| exact-host check removed | `if (false \|\| isset($parts['user']) …` (`:217`) | the foreign and look-alike host cases |
| scheme check removed | `false` in place of the scheme test | the http and no-scheme cases |
| success TTL set to the failure TTL | `…, self::FAILURE_TTL);` (`:286`) | the 12-hour test |
| changelog `wp_kses_post` removed | `'changelog' => ($this->optionalString(…))` (`:183`) | the script-stripping test |
| failure not cached | `null;` in place of the failure `set_site_transient` | the 1-hour test and all 7 fail-soft cases |
| force-check ignored | `if (true) {` (`:274`) | both force-check tests |
| header check removed | `if (false) {` (`:109`) | 7 registration tests |
| timeout 30 | `'timeout' => 30,` (`:298`) | the timeout test |

## Listing and classmap checks (by content)

```
--- github listing
    13836  2026-01-01 00:00   section-editor-kit/includes/Updater/GitHubUpdater.php      rg exit=0
--- wporg listing (rg 'includes/Updater/')                                                 rg exit=1 (no hit)
--- github classmap   'SEKEditor\\Updater\\GitHubUpdater' => $baseDir . '/includes/Updater/GitHubUpdater.php',   rg exit=0
--- wporg classmap (rg -c -F 'Updater')                                                    rg exit=1 (no hit)
--- wporg main file:  26: define('SEKEDITOR_PLUGIN_FILE', __FILE__);  31-32: the file_exists() guard and the register() call
--- github main file: 14:  * Update URI:        https://github.com/worldofth/section-editor-kit
```

## Plugin Check (wporg build)

`bash scripts/plugin-check.sh` exit 0, `gate result: pass`. Gate counts `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`. `pass_counts` (ERRORs/WARNINGs): A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0, equal to psl-3-1's run and the Phase 2 baseline. A `jq` count of `plugin_updater_detected` plus `update_modification_detected` items over the whole report is 0. No first-party prefix item beyond the accepted one; no `inlined_react_dom` item. No difference to explain.

Pre-build `rg` sweep of the 11 patterns (7 case-sensitive, 4 with `-i`) over the main file and the class: every pattern exit 1 (no hit).

## Sandbox scenarios (verbatim; the `github` ZIP installed in the disposable sandbox)

Preconditions: `ss -ltn 'sport = :8089' | tail -n +2` printed nothing; `up` exit 0 with `egress to https://api.freemius.com: HTTP 200 (reachable)`; `install-free` installed `section-editor-kit active 1.0.0`. In the sandbox, the plugin header reads `https://github.com/worldofth/section-editor-kit`, `class_exists('SEKEditor\Updater\GitHubUpdater')` is true and `has_filter('update_plugins_github.com')` is true (so the real `get_file_data()` header path and the `file_exists()` loader both work in the built artifact). Each snippet clears `sekeditor_github_release` and `update_plugins`, adds one `pre_http_request` stub answering the wordpress.org update-check URL (`{"plugins":[],"translations":[],"no_update":[]}`, 200) and the `update.json` URL per scenario, calls `wp_update_plugins()`, and prints the result.

```
--- newer (manifest 9.9.9, valid package)
scenario=newer installed=1.0.0
where=response
new_version=9.9.9 package=https://github.com/worldofth/section-editor-kit/releases/download/9.9.9/section-editor-kit.zip slug=section-editor-kit id=https://github.com/worldofth/section-editor-kit
requests={"update.json":1,"api.wordpress.org update-check":1}
cache={"ok":true,"manifest":{"version":"9.9.9", … }}
plugins_api class=stdClass
version=9.9.9 download_link=https://github.com/worldofth/section-editor-kit/releases/download/9.9.9/section-editor-kit.zip
sections={"description":"<p>Desc <strong>bold<\/strong><\/p>","changelog":"<ul><li>Item<\/li><\/ul>alert(1)"}
requests after plugins_api={"update.json":1,"api.wordpress.org update-check":1}

--- same (manifest at the installed 1.0.0)
where=no_update
new_version=1.0.0 package=https://github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip slug=section-editor-kit id=https://github.com/worldofth/section-editor-kit
requests={"update.json":1,"api.wordpress.org update-check":1}

--- foreign (package host evil.example)
where=absent
requests={"update.json":1,"api.wordpress.org update-check":1}
cache={"ok":false}

--- live (no update.json stub; the wordpress.org stub kept)
where=absent
requests={"update.json":1,"api.wordpress.org update-check":1}
update.json status seen by the updater=404
cache={"ok":false}
```

- `newer`: SEK is under `response` with `new_version` `9.9.9`; `plugins_api('plugin_information', ['slug' => 'section-editor-kit'])` returns a `stdClass` with `version` `9.9.9`, and the changelog `<script>` tag is gone (its text `alert(1)` remains, as `wp_kses_post` strips tags only). The `plugins_api` call made no second request (the cached manifest served it).
- `same`: under `no_update`.
- `foreign`: absent from both, failure cached.
- `live` (as found, 2026-11-26): the live URL answered `404` (the 1.0.0 mirror release has no `update.json` asset), SEK is absent from both lists and the failure is cached. This is the expected live state until psl-3-4 and the 1.0.1 release attach `update.json`.

Teardown: `bash scripts/pro-sandbox.sh down` exit 0 (`no sek-pro-sandbox container, no volume, port 8089 refuses`); `curl -sS -o /dev/null -w '%{http_code}\n' --max-time 5 http://127.0.0.1:8089/` exit 7 (`Failed to connect`); `docker ps --filter name=sek-pro-sandbox --format '{{.Names}}'` printed nothing; `ss` printed nothing.

## README: before and after, and the sweep

Before (`release-mirror/.github/README.md:28`):

> Until the plugin is listed on WordPress.org, updates are manual: download the new ZIP and upload it the same way, and WordPress offers to replace the installed copy. Listing the plugin on WordPress.org is planned, but it has no date, and it is not promised that copies installed from GitHub will then update themselves.

After:

> A copy installed from the release ZIP at version 1.0.1 or later finds new releases through WordPress's own Plugins and Updates screens, which read the `update.json` attached to the latest release. A copy at version 1.0.0 has no updater, so update it once by hand: download the new ZIP and upload it the same way, and WordPress offers to replace the installed copy. Listing the plugin on WordPress.org is planned, but it has no date, and it is not promised that copies installed from GitHub will then update themselves.

The wp.org sentence is unchanged (a plan, no promise); no em dash.

Sweep `rg --hidden -n -i 'updat|manual' release-mirror/` (2 hits before my edit):

| Hit | Disposition |
|---|---|
| `release-mirror/.github/README.md:13` ("…installs the plugin under the wrong folder name, so it does not receive updates by that name") | Still true: the basename guard is `section-editor-kit/section-editor-kit.php`, so a wrongly named folder gets no update. Unchanged. |
| `release-mirror/.github/README.md:28` | Rewritten (above). |

No other `release-mirror/` file matched.

## Gates

All ran sequentially from `/data/projects/wp-component-editor/`.

| # | Command | Exit | Result |
|---|---|---|---|
| 1 | `git add -N` on the class, the test, the fixture | 0 | `git status --porcelain` after: ` A …/includes/Updater/GitHubUpdater.php`, ` M …/section-editor-kit.php`, ` A …/tests/Updater/GitHubUpdaterTest.php`, ` A …/tests/fixtures/update-json/cases.json` (the README edit followed later) |
| 2 | `make ps SITE=free`, `make ps SITE=premium` | 0 | both stacks up (no `make up` needed) |
| — | `php -l` of the class, the test and the main file (free `php-cli`) | 0 | no syntax errors |
| — | `phpunit --testdox tests/Updater/GitHubUpdaterTest.php` | 0 | 66 tests, 119 assertions |
| 2 | `make test` | 0 | free `Tests: 938, Assertions: 8399, Skipped: 1` (the skip is `Enqueue yoast integration enqueues when wpseo current`, pre-existing); premium `OK (342 tests, 1736 assertions)` |
| 3 | `npm run release:free` | 0 | github: `413 files, 477 zip entries`, `sha256 3109c9b4…1b91`, `OK: every rule passed`; wporg: `412 files, 475 zip entries` (`excluded 1 kept file(s) under ["includes/Updater/"]`), `sha256 9678ff17…d8c2`, `OK: every rule passed`; all 12 rules PASS in both, including `updater`, `vendor-tree`, `inclusion`, `source-parity`. The "UNCOMMITTED release-input source" warning is expected. |
| 3 | listing and classmap checks | see above | github has the file and the classmap entry; wporg has neither |
| 4 | `bash scripts/plugin-check.sh` | 0 | `gate result: pass`; counts equal the baseline |
| 5 | sandbox `up`, `install-free`, 4 scenarios + `plugins_api`, `down` | 0 | as above; teardown verified |
| — | `npm run check:prefix` | 0 | `clean: 0 hits (1032 files scanned, 31 binary skipped)` |
| — | `npm run check:free-source` | 0 | `clean: 277 files scanned, 0 hits` |
| — | `make check-pot` | 0 | both `.pot` files up to date |
| 6 | `git status --porcelain` | 0 | only the 5 intended files (3 intent-to-add `A`, 2 `M`) plus this task's `handoffs/` |

Reference shas at this tree: github `3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91`, wporg `9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2` (psl-3-1's were `400a08b0…`/`0b9781b8…`; both change because the tree changed).

I ran no `npm run test`, `type-check` or `lint`: no TypeScript or script file changed. `release:free` ran once and `plugin-check.sh` once, never concurrently.

## For psl-3-4

- The fixture is `site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json` (26 cases of `{ name, manifest, expect }`). Your `update.json` generator's validation must map each `expect` code identically: `valid`, `not-object`, `missing-version`, `bad-version`, `missing-package`, `bad-package-scheme`, `bad-package-host`, `bad-package-path`, `package-tag-mismatch`, `bad-tested`, `bad-requires`, `bad-requires-php`. The checks run in the order of the class docblock and the first failure wins; the shapes are `version` semver without `v`, `package` exactly `https://github.com/worldofth/section-editor-kit/releases/download/{version}/section-editor-kit.zip` (the updater's tag-segment rule), and `tested`/`requires`/`requires_php` strings of shape `^\d+\.\d+(\.\d+)?$` (a number fails: write strings).
- Add `'includes/Updater/GitHubUpdater.php'` to `channelRules('github').requiredPaths` in `scripts/package-free.mjs` (the file now exists and is tracked by intent-to-add; the orchestrator's commit makes it real). Update the `has an empty requiredPaths list until psl-3-4 …` test in `scripts/check-package.test.ts` and the github expectation in `scripts/package-free.test.ts`.
- The updater reads `sections.description` and `sections.changelog` as strings (HTML through `wp_kses_post`), `last_updated` as a string, and `url` as an https URL (anything else falls back to the marketing site). `sha256` is accepted and ignored.
- psl-3-1's reference shas for the packager reproducibility gate (psl-4-2) are superseded by the two above.

## For psl-3-6

- No sandbox harness change was needed: `up` passed the Freemius egress check at 2026-11-26, so the runtime check ran in full.
- The live `update.json` URL returns `404` on the 1.0.0 mirror release today, so a 1.0.0 install cannot see any release until 1.0.1 is published with `update.json` attached. After publishing 1.0.1, re-run the `live` scenario (`scen-live.php` pattern: stub only the wordpress.org update-check URL, leave the `update.json` URL unstubbed) against an installed 1.0.1 and read the served status; the expected result is `no_update` with "View details" working.
- Field of reality worth checking live once 1.0.1 exists: the real redirect chain (302, 302, 200 via `release-assets.githubusercontent.com`) under `wp_safe_remote_get`, which the stubs here could not exercise.

## For psl-5-1

- `docs-site/src/content/docs/getting-started/download.mdx:42-67` (§ "Update the plugin", `## Update the plugin` at `:42`, `## Check the download` at `:68`): "Updates are manual for now" (`:44`) and the closing paragraph "Listing SEK on WordPress.org is planned … Until that is settled, update by uploading the new ZIP." become false for 1.0.1+ installs. A 1.0.1+ copy updates from Plugins and Updates; a 1.0.0 copy needs one manual upgrade. Not edited here.

## Deviations

None.

## Lessons applied

- `one-mutant-per-asserted-attribute`: one `it` per validation rule and per behaviour, with the fixture's 26 cases as the validation mutants (a data provider over `cases.json`, one yielded case per entry named by `name`, no copy). I then ran ten code-level mutants (basename guard, tag check, exact host, scheme, success TTL, changelog kses, failure caching, force-check, header check, timeout), each with the mutated line quoted and restored by `cmp`, each failing its own named tests (table above). The foreign-plugin guard has two tests (a `false` first argument and a non-false foreign answer), and registration is asserted through `$GLOBALS['wp_filter']`, never a `has_filter` count.
- `verify-framework-specifics-against-installed-source`: core's contract was read from the installed WordPress 7.1.2: `wp-includes/update.php` `wp_update_plugins()` (the precondition at `:472-488`, the `Update URI` block at `:508-600`, the filter at `:555`, `new_version`/`id`/`plugin` set by core), `wp-admin/update-core.php:1061` for the `force-check` read, and `plugin-install.php` `install_plugin_information()` for the fields "View details" reads (which led to `external`). Plugin Check's patterns were taken from the installed file's eleven patterns (via psl-3-1's recorded transcription) and swept with `rg` before the build, and Plugin Check's own run confirms no updater item.
- `prefer-escaping-fix-over-annotation`: the description and changelog pass through `wp_kses_post` in code, and `url`, `last_updated` are sanitised with `esc_url_raw` and `sanitize_text_field`; there is no `phpcs:ignore` or other annotation anywhere in the class.
- `cross-source-schema-parity`: the validation contract lives in one fixture authored for two runners (this PHPUnit test and psl-3-4's Vitest), against the strictest comparator (`assertSame`, exact key order and types, `expect` as the reason code string), with the reason codes documented in the class docblock and again in this handoff as the shared contract. The test also asserts the fixture covers every documented code, so a code added to one side and not the fixture is caught.
