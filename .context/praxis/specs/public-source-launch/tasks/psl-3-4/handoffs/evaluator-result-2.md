verdict: iterate
github_zip_sha256: 3109c9b41a7aadd7579851b1f920a69bae064ff1c347d77fdf11ab9d08e01b91
wporg_zip_sha256: 9678ff17f50c104ccfb7cc96ef034e0953715e9a7622a354e5be4308df42d8c2
update_json_sha256: 3587fe990b24d553b9fb7458c0b24edd456c9702b89976281412021e38abd401; deterministic: yes
php_validator_on_output: valid
parity: disagreements: the 26 fixture cases and iteration 1's 11 inputs agree now; my fresh 224-input differential found 10 inputs in 2 new classes where the reason code differs (accept/reject agrees on every input)
required_path_control: not re-run (no input changed since iteration 1: exit 1; failing rules vendor-tree, updater, source-parity, inclusion); requiredPaths re-read: github `["includes/Updater/GitHubUpdater.php"]`, wporg `[]`

# Evaluator Result: psl-3-4 (iteration 2)

Scope: iteration 2 changed only `scripts/build-update-json.mjs` (the authority branch) and `scripts/build-update-json.test.ts`. I re-ran the mechanical checks, determinism and the PHP validator on the output in full, and re-ran the two-validator differential with a fresh input set. The chapter, package-rule and Phase 2 content/refusal checks of iteration 1 are not repeated: no file they depend on changed (the generated `update.json` is byte-identical and `git status` shows no other new edits). Scratch dir `/tmp/tmp.QYroahWO94`; container temp files removed and confirmed absent.

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  php-test: passed
  release-free: passed
  browser: not-applicable
  overall: failed   # one High finding: reason-code parity, two remaining classes

feedback:
  - issue: "The JS port of GitHubUpdater::validate() still returns a different reason code from PHP for two classes of package URL, both outside the 15 + 17 inputs the generator tried. (a) A port that wp_parse_url() reads by its leading digits and ignores the rest (`github.com:1 2`, `github.com:0x10`): PHP parses port 1 / 0 and returns bad-package-host; JS treats the port as non-numeric and returns bad-package-scheme. (b) A string with a scheme and no authority (`https:` and `https:/github.com/...`): PHP's wp_parse_url returns {scheme: https} (no host), so PHP returns bad-package-host; JS's URL_PARTS regex does not match and returns bad-package-scheme."
    why: "The task's contract is one fixture, two validators agreeing on the reason code (lesson cross-source-schema-parity); the prompt rates any disagreement High. Accept/reject agrees on all 224 inputs and no shipped file is affected, so impact is low, but this is the second iteration in which a hand-picked differential left a class unprobed. The fix by case enumeration keeps leaving gaps, so the remedy below stops enumerating."
    suggestion: "Make the port rule follow wp_parse_url exactly: PHP reads the digits after the colon with a leading-integer parse and stops at the first non-digit (so `1 2` is port 1 and `0x10` is port 0), and treats only a port that has no leading digits at all, or is out of range, as unparseable (`abc`, `99999`, `-1` stay scheme). For (b), a URL with the `https:` scheme and no `//` authority must reach the host rule (answer bad-package-host), not the scheme rule. Then run a generated differential, not a hand-picked list: build the cross product of an authority list and the four suffix forms, as my gen script did (the 224 inputs, reproducible below), through both validators, and put every PHP-recorded answer into the Vitest edge table. Optionally add one fixture case per class to cases.json so PHPUnit pins them."
    files: ["scripts/build-update-json.mjs", "scripts/build-update-json.test.ts"]
verdict: iterate
iteration: 2
```

## Phase 1: Mechanical checks

| Check | Command | Exit | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test -- --run` | 0 | 136 files, 2739 tests passed; `scripts/build-update-json.test.ts (99 tests)` ran |
| Docker preflight | `make up SITE=free`, `make up SITE=premium` | 0 | running |
| php-test | `make test` | 0 | free `Tests: 938, Assertions: 8399, Skipped: 1.`; premium `OK (342 tests, 1736 assertions)` (the generator did not re-run it; I did, and the PHP side is unchanged) |
| release-free | `npm run release:free` | 0 | `OK: every rule passed` twice; `[update-json] sha256: 3587fe99…d401` |

Recorded sha256: github ZIP `3109c9b4…e01b91`, wporg ZIP `9678ff17…42d8c2` (both equal to iteration 1 and psl-3-3), `update.json` `3587fe99…d401`; `npm run build:update-json` run twice more: the same sha256 three times, so determinism holds across the fix. The PHP validator, run on the generated file through `wp eval-file` in the free php-cli container: `valid`. `requiredPaths` for `github` lists the updater class, `wporg` is `[]`.

## Parity (the failing item)

Fixture: 26 of 26 cases agree (PHPUnit and Vitest read one `cases.json`; both suites green). Iteration 1's 11 inputs: fixed, agree.

Fresh differential: 224 manifests built at run time (`version` 1.0.0, valid `sha256`), 52 authority shapes (`github.com` with ports `:`, `:443`, `:0`, `:65535`, `:65536`, `:abc`, `:99999`, `:-1`, `:+80`, `:00443`, `: `, `:1 2`, `:0x10`, `:+`, `:+0`, `:80:90`, user-info forms, bracketed IPv6 forms, case and dot variants, empty and `@`/`:` only) each in four forms (bare, with the release path, with `?q=1`, with `#f`) plus 28 extra whole-URL shapes (scheme-only, one-slash, three- and four-slash, `HTTP`, `//host`, scheme-less, a different file name, encoded `+`, trailing-slash and no-file paths). Run through the exported `validateManifest` and through `GitHubUpdater::validate()` in php-cli. 214 agree, 10 differ:

| package | PHP | JS port |
|---|---|---|
| `https://github.com:1 2/worldofth/section-editor-kit/releases/download/1.0.0/x.zip` (and the bare, `?q=1` and `#f` forms, 4 inputs) | bad-package-host | bad-package-scheme |
| `https://github.com:0x10/…` (4 forms) | bad-package-host | bad-package-scheme |
| `https:` | bad-package-host | bad-package-scheme |
| `https:/github.com/worldofth/section-editor-kit/releases/download/1.0.0/x.zip` | bad-package-host | bad-package-scheme |

`wp_parse_url()` itself, in the container: `"https:"` gives `{scheme: https}`; `"https:/github.com/x"` gives `{scheme, path}`; `"https://github.com:1 2/x"` gives `{host: github.com, port: 1, path}`; `"https://github.com:0x10/x"` gives `{host, port: 0, path}`. So PHP reaches its host rule for all four, and the JS port stops at the scheme rule. Both validators reject all ten; there is no accept/reject difference.

Reproduce: scratch holds `gen.py` (writes `in.json`), `js.mjs` (JS reason codes) and `ph.php` (copied with `in.json` into the container, run with `wp eval-file --allow-root`, removed afterwards).

## Qualitative review

- Everything iteration 1 judged sound stays sound: the output file is unchanged, the script reads only the finished artifact, the single subprocess call is unchanged, and the chapter and `commands.json` checks stand.
- The iteration-2 fix is correct for the cases it names (iteration 1's 11 inputs, `+80`, port 0, user-info, empty port). The remaining gaps come from porting `wp_parse_url`'s port parse by regex instead of by its rule (leading digits win).
- Not an iterate item: the Low notes from iteration 1 (Block F `wc -l` under pipefail with zero matches; Block N fallback fence echoes without exiting) and D1 (allowlist pointer) are unchanged.

## Verdict

`iterate`. All mechanical checks, determinism, the PHP validator on the output and every iteration-1 chapter finding hold. One High finding remains: the two parity classes above. The fix is small (the port parse and the no-authority case) and does not touch the generated file; the next evaluator can re-run the 224-input differential (zero differences expected) and should add inputs of its own.
