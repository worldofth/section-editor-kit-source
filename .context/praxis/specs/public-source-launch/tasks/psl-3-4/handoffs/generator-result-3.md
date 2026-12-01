github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401
update_json_version: 1.0.0
update_json_last_updated: 2026-11-26T12:43:54Z; from commit 852a60da4805630e3f7dc045a8f06eb2380d5215
update_json_deterministic: yes
php_validator_on_output: valid (iteration 2 run; the file is byte-identical, same sha256)

# psl-3-4 generator result 3 (iteration 3)

Iterations 1 and 2 handoffs still describe everything not named here.

## Evaluator feedback addressed

High: two classes of reason-code disagreement between the JS port and `GitHubUpdater::validate()`: (a) ports PHP reads by leading integer, (b) `https:` with no `//` authority.

Instead of fixing the two named classes and stopping, I built a generated differential first (scratch `gen.mjs`: 71 authority shapes x 4 suffix forms plus whole-URL shapes, 269 inputs; `js.mjs`; `ph.php` run in the free php-cli with `wp eval-file`, temp files removed afterwards). Before the fix: 64+ diffs, including classes the evaluator had not listed. After: 0 diffs on 269 inputs, run three times as I extended the input set.

Fixes in `validateManifest` (`scripts/build-update-json.mjs`), all derived from PHP's recorded answers:
- Port is read as PHP reads an integer: leading whitespace, optional sign, digits, trailing text ignored (`1 2` is port 1, `0x10` port 0, `5 ` and `-0` valid, tab/space-led ports valid). No leading integer, or outside 0-65535, is unparseable (scheme failure).
- A bracketed IPv6 host now also has its port parsed (`[::1]:abc` is a scheme failure, found by the differential).
- `https:` not followed by `//` returns `bad-package-host` (scheme, no host), except one to five digits then `/` or end (`https:80`, `https:99999/x`), which PHP reads as host `https` with a port and no scheme: `bad-package-scheme`. `https:80?q` and `https:123456789/x` are host failures; the differential found both.

Tests (`scripts/build-update-json.test.ts`): added a generated table of 267 distinct package URLs with PHP's recorded answers (`PHP differential: %j`), replacing reliance on hand-picked rows. Comment in the test says to regenerate, not extend by hand. Suite now 3006 tests (was 2739). No fixture case added to `cases.json` (updater and fixture are out of this task's boundaries).

## Files changed this iteration

- `/data/projects/wp-component-editor/scripts/build-update-json.mjs` (package URL authority and scheme-less handling in `validateManifest`)
- `/data/projects/wp-component-editor/scripts/build-update-json.test.ts` (generated differential table)

No chapter, package, config or plugin file changed; `update.json` byte-identical.

## Gates

1. `npm run type-check` exit 0; `npm run lint` exit 0; `npm run test -- --run`: 136 files, 3006 tests passed.
2. Differential: 269 inputs, 0 differences (JS port vs PHP `GitHubUpdater::validate()` in php-cli).
3. `npm run release:free` exit 0 (both `OK: every rule passed`); `[update-json] sha256: 3587fe99...d401`, version 1.0.0, last_updated 2026-11-26T12:43:54Z from 852a60da. `npm run build:update-json` again: same sha256 (deterministic).
4. `make test` not re-run: no PHP, fixture or plugin file changed; the evaluator's iteration-2 run was green (free 938, premium 342).
5. `git status --porcelain scripts`: only intended files.

## Deviations

- Carried: D1 `scripts/prefix-rename/allowlist.yaml:111` pointer (`pre_approved: false`, `budget_counted: true`). Nothing new.

## Lessons applied

- `cross-source-schema-parity`: replaced case enumeration with a generated cross-product differential against PHP's strictest answer, and froze its output as the test table.
- `subprocess-injection-via-args-array`: unchanged; one `execFileAsync` args-array call, no new subprocess.
