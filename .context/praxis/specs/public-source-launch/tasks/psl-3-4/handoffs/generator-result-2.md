github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401
update_json_version: 1.0.0
update_json_last_updated: 2026-11-26T12:43:54Z; from commit 852a60da4805630e3f7dc045a8f06eb2380d5215
update_json_deterministic: yes
php_validator_on_output: valid

# psl-3-4 generator result 2 (iteration 2)

Iteration 1's handoff (`generator-result-1.md`) still describes everything not named here; this file records only what changed.

## Evaluator feedback addressed

High: the JS port of `GitHubUpdater::validate()` returned `bad-package-host` where PHP returns `bad-package-scheme` for a package URL whose authority `wp_parse_url()` cannot parse (empty host, empty or non-numeric port, port over 65535).

Fix, in `validateManifest` of `scripts/build-update-json.mjs` (one block, before the host comparison):

- The authority is split into user-info (up to the last `@`), host and port (after the last `:`, unless the host is a bracketed IPv6 literal).
- An empty host, or a non-empty port that is not `+?digits` or exceeds 65535, returns `bad-package-scheme`.
- Otherwise the host rule is unchanged: host not exactly `github.com`, any non-empty port, or any user-info returns `bad-package-host`. An empty port (`github.com:`) is still valid.

Tests (`scripts/build-update-json.test.ts`): the 11 evaluator inputs are now rows of the PHP edge table, each expecting `bad-package-scheme`. Added 4 more rows whose PHP answers I recorded: user-info with a valid host (`bad-package-host`), port `0` (`bad-package-host`), signed port `+80` (`bad-package-host`) and `-1` (`bad-package-scheme`). The file now has 99 tests (was 84).

## Differential against PHP (free php-cli, `wp eval-file`, temp file removed afterwards)

- Run 1, 15 inputs (the 11 evaluator inputs plus port 0, `u:p@github.com`, `[::1]`, port 65535): 15 of 15 agree. My first draft of the fix stripped user-info and produced one DIFF (`https://u:p@github.com/...`: PHP `bad-package-host`, JS `valid`); I fixed it (user-info is a host failure) before finishing, and the test row pins it.
- Run 2, 17 further authority shapes (`github.com:`, `@github.com`, `u@github.com`, `a@b@github.com`, `github.com:80@x`, `:-1`, `:+80`, `: `, `GitHub.com`, `github.com.`, `[::1]:80`, `[::1]`, `:`, `@`, `:@`, `:00443`, `:65536`): 16 agree. One DIFF (`github.com:+80`, PHP accepts `+80` as a port) fixed by allowing an optional leading `+`; re-run after the fix gives zero DIFF lines.
- The 26 fixture cases still pass in both runners (Vitest run below; the PHP test and fixture are untouched, so PHPUnit is unaffected).

I did not add a fixture case to `cases.json` (optional in the feedback): the updater class and the fixture are outside this task's boundaries, and the recorded PHP answers now live in the Vitest edge table.

## Files changed this iteration

- `/data/projects/wp-component-editor/scripts/build-update-json.mjs` (the authority branch in `validateManifest`)
- `/data/projects/wp-component-editor/scripts/build-update-json.test.ts` (15 added edge rows)

No chapter, package, config or plugin file changed. The generated `update.json` is byte-identical (same sha256: the manifest is built from constants that never hit the new branch).

## Gates

1. `npm run type-check` exit 0; `npm run lint` exit 0; `npm run test -- --run`: 136 files, 2739 tests passed (was 2724).
2. `npm run release:free`: exit 0; `[update-json] sha256: 3587fe99...d401`, version 1.0.0, package for 1.0.0, `last_updated: 2026-11-26T12:43:54Z`, commit `852a60da4805630e3f7dc045a8f06eb2380d5215`. Identical to iteration 1, so determinism holds across the change.
3. `make test` was not re-run: no PHP, fixture or plugin file changed this iteration, and iteration 1's run (free 938 tests, premium 342 tests) plus the evaluator's re-run were green. The PHP validator was exercised directly by the two differentials above.
4. Low notes from the evaluator (Block F `wc -l` under pipefail with zero matches; Block N fallback fence echoing names without exiting): both pre-existing or non-blocking, left as is.

## Deviations

- Carried from iteration 1: D1 `scripts/prefix-rename/allowlist.yaml:111` pointer (`pre_approved: false`, `budget_counted: true`). Nothing new this iteration.

## Lessons applied

- `cross-source-schema-parity`: the class the fixture missed (unparseable authorities) is now pinned with PHP-recorded answers, and I ran a second differential on top of the first rather than trusting the 11 listed inputs; the second one found the `+80` edge.
- `subprocess-injection-via-args-array`: unchanged; the script still has one `execFileAsync` args-array call and no new subprocess.
