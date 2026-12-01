verdict: iterate
github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401; deterministic: yes
php_validator_on_output: valid
parity: disagreements: the 26 fixture cases agree; my own differential found 11 of 45 extra inputs where the reason code differs (all unparseable-authority URLs: PHP `bad-package-scheme`, JS `bad-package-host`); accept/reject agrees on every input
required_path_control: exit 1; failing rules: vendor-tree, updater, source-parity, inclusion (updater is among them)

# Evaluator Result: psl-3-4 (iteration 1)

Scratch dir: `/tmp/tmp.P6CqOqQ2Ig` (literal path reused). Nothing outside `handoffs/` and scratch was written. Container temp files were removed (`ls /tmp` in php-cli found no `update.json` or `extra*` after each run).

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  php-test: passed
  release-free: passed
  browser: not-applicable
  overall: failed   # one High finding (reason-code parity), see feedback

feedback:
  - issue: "The JS port of GitHubUpdater::validate() returns a different reason code from the PHP validator for every package URL whose authority wp_parse_url() cannot parse (empty host, empty or non-numeric port, out-of-range port, empty user-info with empty host). PHP returns `bad-package-scheme`; the JS port returns `bad-package-host`."
    why: "The task's contract is one fixture, two validators agreeing on the reason code (lesson cross-source-schema-parity). The prompt rates any disagreement High. Accept/reject agrees on every input I tried, and the generator's own manifest is built from constants, so no shipped file is affected; the defect is in the port's fidelity and in the shared fixture, which has no case that would catch it."
    suggestion: "In validateManifest, make a URL whose authority is unparseable by wp_parse_url (empty host after stripping user-info and port, or a non-numeric or >65535 port) return 'bad-package-scheme', before the host comparison. Add the recorded PHP answers to the edge-manifest test in scripts/build-update-json.test.ts (the inputs and PHP answers are in the Parity section below). Optionally add one fixture case to cases.json so PHPUnit and Vitest both pin it."
    files: ["scripts/build-update-json.mjs", "scripts/build-update-json.test.ts"]
verdict: iterate
iteration: 1
```

## Phase 1: Mechanical checks

| Check | Command | Exit | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean, no warnings |
| test | `npm run test -- --run` | 0 | 136 files, 2724 tests passed; `scripts/build-update-json.test.ts (84 tests)` ran |
| Docker preflight | `make up SITE=free`, `make up SITE=premium` | 0 | stacks running |
| php-test | `make test` | 0 | free `Tests: 938, Assertions: 8399, Skipped: 1.`; premium `OK (342 tests, 1736 assertions)` |
| `--testdox` | `docker exec sek_free_php_cli … phpunit --testdox tests/Updater/GitHubUpdaterTest.php` | 0 | `OK (66 tests, 119 assertions)`; 26 `matches the shared fixture` lines; a script confirmed every one of the 26 fixture names appears as `data set "<name>"` (0 missing) |
| release-free | `npm run release:free` | 0 | five steps in order (package github, check github, build:update-json, package wporg, check wporg); `OK: every rule passed` twice; `build/github/update.json` exists |

Recorded sha256 values: github ZIP `3109c9b4…e01b91`, wporg ZIP `9678ff17…42d8c2` (both equal psl-3-3's recorded values; this task changes no packaged byte, only `scripts/` and `operations/`), `update.json` `3587fe99…d401`. The packager printed its UNCOMMITTED WARNING because the tree holds this task's own uncommitted edits (the generator noted this); the shas do not depend on it.

## Phase 2: the generated file

- **Content.** `jq` key order: `version, package, url, tested, requires, requires_php, last_updated, sections, sha256`, with `sections` holding `description` and `changelog`. `version` 1.0.0 equals main-file `Version:` (line 6), readme `Stable tag: 1.0.0` and the newest changelog heading `= 1.0.0 =`. `package` is `https://github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip` (no `v`). `sha256` equals `sha256sum build/github/section-editor-kit.zip`. `requires_php` 8.2, `requires` 6.7, `tested` 7.1 equal the header and readme. `sections` are HTML (`<p>`, `<h4>`, `<ul><li>`, `<strong>`, `<code>`, `<a href>`) converted from the readme. The `github` tree's main file carries the `Update URI` line (line 14).
- **Determinism.** `npm run build:update-json` twice more: `3587fe99…d401` three times. `last_updated` `2026-11-26T12:43:54Z` equals `git log -1 --format=%cI -- site/web/app/plugins/section-editor-kit` (`2026-11-26T12:43:54Z`). Clock sweep `rg -n 'Date\.now|new Date\(\)' …`: no hit, `SWEEP_DONE exit=1`. The only `Date` uses are `Date.parse(iso)` and `new Date(time)` inside `normalizeCommitDate`, whose input is the commit date; no wall-clock read is on the output path.
- **Core parses `last_updated`.** `site/web/wp/wp-admin/includes/plugin-install.php:663` runs `strtotime( $api->last_updated )` through `human_time_diff`. In the free php-cli container, `wp eval 'var_dump(strtotime("2026-11-26T12:43:54Z"));'` printed `int(1795697034)`, not false.
- **The PHP updater accepts it.** `build/github/update.json` copied into the container; `\SEKEditor\Updater\GitHubUpdater::validate(json_decode($raw, true))` through `wp eval-file`: `generated => valid bytes=3161 sha=3587fe99…d401` (the same bytes). Both temp files removed.
- **Subprocess sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/build-update-json.mjs; echo "SWEEP_DONE exit=$?"` gave no hit at all, `SWEEP_DONE exit=1`. The one call site is `execFileAsync('git', [...args array])` with `maxBuffer`; the policy is in the header before the call.
- **Fail-closed refusals.** The CLI takes no input path, so I drove the exported `buildFromArtifact` against scratch trees and reproduced the CLI's catch (`[update-json] FAILED:` and exit 1 for `UpdateJsonError`). Control: a scratch copy of the real `github` tree and ZIP builds with exit 0 and the same sha `3587fe99…d401`.
  - `wporg` tree as input: exit 1, `FAILED: …/section-editor-kit.php is not the github build: Update URI header lines [], expected [" * Update URI:        https://github.com/worldofth/section-editor-kit"]`.
  - readme `Stable tag: 1.0.1` against header 1.0.0: exit 1, `FAILED: version mismatch: section-editor-kit.php Version: 1.0.0, readme Stable tag 1.0.1, newest changelog entry 1.0.0; all three must be equal`.
  - missing ZIP: exit 1, `FAILED: …/zip.zip is missing; run \`npm run package:free -- --channel=github\` first`.

## Parity results

- Fixture: 26 of 26 cases through PHPUnit (`assertSame`, 26 named testdox lines) and through Vitest (`it.each` over the same `cases.json`, inside the 84 tests that passed). Both read the same file and the same `expect` strings, so they agree on every case.
- Differential of my own: 45 manifests built at run time in scratch, run through `GitHubUpdater::validate` in php-cli and through the exported `validateManifest`. These agreed (accept/reject and code): a different file name under the correct tag (valid in both, PHP checks only the tag segment), build metadata `1.0.0+b5` (valid), `1.0.0-rc.1+b.5` (valid), encoded `+` in the tag (`package-tag-mismatch`), trailing newline on version and on `tested` (`bad-version`, `bad-tested`), 4-part `requires`, backslash and space and tab and percent-encoded host (`bad-package-host`), upper-case scheme (`bad-package-scheme`), upper-case repo path, empty tag, `..` segment, query and fragment on the path, port `0`, host trailing dot, IPv6-style host, int/false/empty `tested`, null `requires`, array `package`, int `version`, leading-zero prerelease, and others.
- **Disagreements (High).** Eleven inputs, all with an authority that `wp_parse_url()` cannot parse. Manifest `version` `1.0.0`, `package` is:

  | package | PHP | JS port |
  |---|---|---|
  | `https:///github.com/worldofth/section-editor-kit/releases/download/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://` | bad-package-scheme | bad-package-host |
  | `https:///` | bad-package-scheme | bad-package-host |
  | `https:///worldofth/section-editor-kit/releases/download/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://:443/worldofth/…/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://@/worldofth/…/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://?x` | bad-package-scheme | bad-package-host |
  | `https://#x` | bad-package-scheme | bad-package-host |
  | `https:////github.com/worldofth/…/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://github.com:abc/worldofth/…/1.0.0/x.zip` | bad-package-scheme | bad-package-host |
  | `https://github.com:99999/worldofth/…/1.0.0/x.zip` | bad-package-scheme | bad-package-host |

  Cause: PHP's `wp_parse_url` returns false for these, so `validate()` stops at the scheme check; the port's `URL_PARTS` regex always yields a host string and falls through to the host rule. The generator's own differential covered the empty-port case (`github.com:`) and fixed it, but not this class. No accept/reject difference was found.

## Phase 3: the required updater path

`node -e 'import("./scripts/package-free.mjs").then(m=>console.log(JSON.stringify(m.channelRules("github").requiredPaths)))'` printed `["includes/Updater/GitHubUpdater.php"]`; the `wporg` list is `[]` (unchanged, as before this task). Live control on my own scratch copy of `build/github/section-editor-kit` with `includes/Updater/GitHubUpdater.php` deleted: `node scripts/check-package.mjs --channel=github <scratch>` exit 1, `FAIL updater` printed, last line `FAILED rules: vendor-tree, updater, source-parity, inclusion` (vendor-tree, source-parity and inclusion co-fire because the classmap and the tracked source name the missing file). Positive control: the real `github` tree exits 0, `OK: every rule passed`.

## Phase 4: the chapters

- **Coverage.** `rg -n -e 'build/section-editor-kit($|[^-])' operations/` has one hit, `release-wporg-svn.md:549`, the dated measurement the generator dispositioned as historical. Channel-path hits: release-free 16, release-pro 3, release-wporg-svn 15, README 1. psl-3-1's consumer-table rows routed to psl-3-4 (release-free, release-pro `:14,247,250`, README `:27,:31`, release-wporg-svn rows) are all edited. `rg -n -F 'specs/go-live/' operations/release-free.md` prints nothing (exit 1). The stale path remains in `launch.md:26`, `release-pro.md:27`, `accounts.md:25,26,29,130,502` and is in the generator's `For psl-3-review:` line, not edited here: in scope as routed. The archived `release_commit` `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3` matches `execute-result-1.md:7`.
- **Extraction and syntax.** All 51 fences of the three edited chapters extracted by heading into scratch (`<chapter>-<letter>-<n>.sh`). `bash -n` after the placeholder swap: 51 of 51 exit 0. Opening lines: every fence starts `set -euo pipefail` then an absolute `cd`; the four `cd <SVN_WC>` fences in `release-wporg-svn.md` (`H-2`, `H2-1`, `I-2`, `I2-1`) are unchanged and `<SVN_WC>` is the chapter's absolute-path placeholder. `&&`/bare-`!` sweep over edited blocks: only the two `( cd … && … )` subshell hits in `release-wporg-svn-E-2.sh` (sequencing, pre-existing). Cross-block state: python pass, control `['from_other_block', 'never_set']` (2 of 2), real chapters 0 unset reads. `curl -g`: no `curl` URL in Blocks N or P holds a bracket or brace (hit sweep exit 1). Irreversible-verb sweep: no edited block adds an irreversible step; K, M and O stay first steps of their own blocks and Block N still stops at "Save draft. Do not publish."
- **Pipefail class.** `rg -n '\|\s*(head|rg -q|grep -q)' operations/release-free.md`: lines 88-92 and 102 are single `sed` or two-line `printf` writers, 478/503/535 one commit or tag object, 529 one line; 205 is prose. All pre-existing and small; none in an edited fence. The new Block F extraction writes to files first. Low note: `ok_lines="$(rg -o -F … | wc -l)"` under `pipefail` stops the block silently with exit 1 when rg finds zero matches, so the "expected 2, saw 0" message cannot print for zero; the block still stops, and a zero-OK log cannot get past the earlier `npm run release:free | tee` anyway.
- **Block F.** Extracts each channel's sha256 from its own line: `rg -o` of the `channel:` and `zip:` lines into one file, then `sed -n '/^  channel: *github/{n;s/.*sha256 //p;}'` (and the `wporg` twin) and `sed -n 's/^\[update-json\] sha256: //p'`. I ran this extraction half against my `release:free` log (copied lines only): github `3109c9b4…`, wporg `9678ff17…`, update.json `3587fe99…`, and `OK: every rule passed` counted 2. Compares each to `sha256sum` of the file, refuses identical ZIPs, checks the `sha256` and `package` fields of `update.json`, loops the top-folder check over both ZIPs, and records all three shas plus version and `last_updated`. `inputs` includes `scripts/build-update-json.mjs`.
- **Block G.** Judges `build/wporg/section-editor-kit` (the script's default, confirmed at `scripts/plugin-check.sh:13,159`) and says why; the `jq '.gate.plugin_repo_errors' build/pcp-report.json` pointer returns keys `count`, `items` on the existing report.
- **Block I.** Reads `build/github/` everywhere: tree-exists check, sha check against `<RELEASE_SHA256>`, `unzip -q` of the `github` ZIP, `diff -rq` against it.
- **Block N.** New local fence checks both digests, the `sha256` field and the `version` before anything is dragged; I ran its commands against the real files with the real values: `both release assets are the recorded files`, exit 0. Step 4 names both files exactly; step 6 compares each digest; the fallback fence checks both saved files. The file-name checks in the fallback fence only echo and do not exit; the original single-asset check was the same (`git show HEAD:operations/release-free.md`, line 564), so this is a carried-over Low note, not new. Block O step 2 and Pass cover two assets.
- **Block P.** Second fence writes every header block and body to a file first, reports first hop and final status (200 required), body sha256 against `<UPDATE_JSON_SHA256>`, `jq -e .` parse, `version`, `sha256` field, the package URL's chain (200) and served sha256. Local stand-in with the placeholders replaced, run against `build/github/update.json` copied to scratch: parse, `version` 1.0.0, `sha256` field equal to the ZIP's: `stand-in OK`, exit 0. The live URL checks (status chain, served bytes, package hop) are proven only at psl-3-6 after a release carrying both assets is published.
- **Frontmatter.** `release-free.md` `unrun_blocks: [D, F, G, I, N, O, P]` with `status: proven` unchanged; the blocks with changed fences or steps (F, G, I, N, O, P) are listed, H's Record path correction is prose. `release-pro.md` `[A…I]` and `release-wporg-svn.md` `[A…K]` already list every block. The README Chapters table rows for all three chapters match each chapter's frontmatter exactly (status and block lists compared line by line).
- **Other chapters.** `release-pro.md` names the `wporg` free build and why (Pro's `Requires Plugins` resolves from wordpress.org). `release-wporg-svn.md` uses `build/wporg/` throughout and `<WPORG_ZIP_SHA256>` (11 uses); its one `<RELEASE_SHA256>` mention is a pointer saying it is the GitHub asset's value, not used. `README.md:27` names `build/github/section-editor-kit/`.
- **Allowlist pointer.** `scripts/prefix-rename/allowlist.yaml:111` `release-free.md:162` to `:164`: the prefix-sweep test is green inside the 2724-test run. It sits outside the generator's boundary list and is recorded as D1, `pre_approved: false`; it is a one-number pointer that follows a moved line, and a red suite would not be pass-eligible, so I do not hold it against the task.

## Phase 5: qualitative review

- The script reads only the finished artifact (tree header, readme, ZIP bytes) and builds nothing; the one non-artifact input is the commit date (documented). Refuses a tree whose `Update URI` lines differ from the packager's own `channelRules('github').headerLine`.
- The JS validator is a faithful port for every documented rule, anchors included (exact host equality, path prefix, anchored semver, the `\A…\z` versus `^…$` difference is harmless without the multiline flag): 26 of 26 fixture cases and 34 of 45 of my extras agree, but not the unparseable-authority class above. That is the single defect.
- `commands.json`: valid JSON; `validation.build-update-json`, `notes.build-update-json` and the rewritten `notes.release-free` name all five steps and the three artefacts, true against `package.json` and the script; `notes.check-package` now says github's required list is the updater class.
- Chapter prose stays in the chapters' voice and adds no GitHub-behaviour claim that a block does not check (the 404-without-`update.json` claim is backed by Block P's status check, the `plugin_updater_detected` claim by `scripts/plugin-check.sh:17`).
- Coordination notes for the review (not iterate items): stale comments in `scripts/check-package.mjs` (header "github: none until psl-3-4", `channelRulesOverride` doc) and `scripts/package-free.mjs` header, plus the stale `specs/go-live/` paths, are in the generator's `For psl-3-review:` line and are correctly left alone.

## Verdict

`iterate`. Every mechanical check and every chapter check passes; the sole finding is the High reason-code disagreement above. The fix is one branch in `validateManifest` plus recording the 11 PHP answers in the edge test; the shas are unaffected, so the generated `update.json` should not change, and the iteration-2 evaluator can re-run the differential list (it is reproducible from the table above) and confirm zero disagreements.
