github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401
update_json_version: 1.0.0
update_json_last_updated: 2026-11-26T12:43:54Z; from commit 852a60da4805630e3f7dc045a8f06eb2380d5215
update_json_deterministic: yes
php_validator_on_output: valid (earlier run; the file is byte-identical, same sha256 after this retry's release:free and a second build:update-json)

# psl-3-4 generator result 4 (maker-approved retry, scoped to the port-length finding)

Iterations 1 to 3 handoffs describe everything not named here. The deliverables, chapters and generated file were not re-shaped.

## Finding addressed

Evaluator-result-3 High: the JS port answered `bad-package-host` where `GitHubUpdater::validate()` answers `bad-package-scheme` when the package URL's port text is longer than 5 characters.

## The rule, from the installed behaviour

PHP's C source is not installed as readable text in the container, so the ground truth is `wp_parse_url()`/`GitHubUpdater::validate()` in the free php-cli itself, probed by a generated differential (lesson `verify-framework-specifics-against-installed-source`). The result matches php_url.c's `if (e - p > 5) return NULL` check: a port text over 5 bytes makes `parse_url` fail whatever its value, `wp_parse_url()` is false, and the updater stops at the scheme rule. The IPv6 bracket case (`[::1]:123456`) follows the same rule; the differential confirms it.

## Files changed

- `/data/projects/wp-component-editor/scripts/build-update-json.mjs`: in `validateManifest`, a port text longer than 5 bytes (`Buffer.byteLength(portText) > 5`) answers `bad-package-scheme` before the leading-integer read. One condition plus a comment.
- `/data/projects/wp-component-editor/scripts/build-update-json.test.ts`: a second generated table `PORT_LENGTH` (432 rows, PHP's recorded answers) and its `it.each`; the 267-row table is unchanged.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json`: exactly one case appended ("package port text longer than 5 characters ...", `https://github.com:000443/...`, `expect: bad-package-scheme`). Existing 26 cases unchanged. Under `tests/`, so no shipped byte moves.

## Differential (JS port vs PHP in php-cli, `wp eval-file`)

- Widened set A (62,421 inputs): schemes (`https://`, `https:`, `http://`) x user-info (none, `u:p@`, `u:123456@`) x hosts (github.com, GitHub.com, x, IPv6 bracketed, unclosed bracket, empty, a 300-character host, a 260-character dotted host) x 77 port texts (lengths 0 to 20: zero-led, signed, whitespace-led, trailing text, hex, exponent, non-ASCII digits and letters, a second colon, whitespace only) x paths (none, `/`, the release path, a 10,000-character path) x suffixes. Result: **0 differences**. PHP answers: 33,639 scheme, 28,773 host, 6 path, 3 valid.
- Re-run of the evaluator's iteration-3 style random set B (4,000 inputs from the earlier generator, including `:00000000000000000065`): **0 differences**.
- Before the fix the same class differed (confirmed with the examples in the evaluator's table via the earlier `j2.mjs`); after it, all agree.
- Other length axes probed and found not to matter: host length (300 characters), user-info length, path length (10,000 characters), whole-URL length. No rule change needed.
- Container temp files (`/tmp/in.json`, `/tmp/update.json`, `/tmp/ph.php`, `/tmp/ph.json`) removed afterwards (exit 0).

## Parity table (new case)

| case | PHP expect | JS result |
|---|---|---|
| package port text longer than 5 characters (`:000443`) | bad-package-scheme | bad-package-scheme |

All 27 fixture cases: both runners agree.

## Gates

1. `npm run type-check` exit 0; `npm run lint` exit 0; `npm run test -- --run`: 136 files, 3439 tests passed (was 3006; +432 PORT_LENGTH rows, +1 fixture case in the Vitest parity run).
2. `make test` exit 0: free `Tests: 939, Assertions: 8400, Skipped: 1.` (was 938: the PHPUnit provider picked up the new fixture case); premium `OK (342 tests, 1736 assertions)`.
3. Differential: 62,421 + 4,000 inputs, 0 differences.
4. `npm run release:free` exit 0 (both `OK: every rule passed`). `sha256sum`: github ZIP `3109c9b4...e01b91`, wporg ZIP `9678ff17...42d8c2`, `update.json` `3587fe99...d401`, all equal to the first run. `npm run build:update-json` again: same sha256.
5. `git status --porcelain`: only the three intended files plus the orchestrator's pre-existing modifications (`tasks/index.yaml`, `generator/prompt.md`).

## Acceptance Reasoning

The finding was a class (port text over 5 bytes), not an instance, so the fix is the rule and the proof is a cross-product probe over length and shape against the strictest answer (PHP), then frozen into a regenerated table and one fixture row that PHPUnit pins. The artifact is a function of the plugin tree only, and the tree did not change, so the three sha256s staying equal is the check that no shipped byte moved.

## Deviations

- None new. D1 (`scripts/prefix-rename/allowlist.yaml:111` pointer, `pre_approved: false`, `budget_counted: true`) is carried from iteration 1. The `cases.json` addition is the retry prompt's own pre-approved boundary extension.

## For psl-3-review

- The one-row fixture addition makes the PHPUnit free count 939.

## Lessons applied

- `cross-source-schema-parity`: one fixture case added so both runners pin the class; the differential's strictest comparator is PHP's `validate()` answer.
- `verify-framework-specifics-against-installed-source`: the rule was taken from `wp_parse_url()`'s behaviour in the installed php-cli, over a generated length/shape cross product, not from the one example.
- `subprocess-injection-via-args-array`: no new subprocess; unchanged.
