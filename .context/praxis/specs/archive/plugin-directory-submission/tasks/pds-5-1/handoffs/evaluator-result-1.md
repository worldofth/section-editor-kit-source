# Evaluator Result: pds-5-1 (call 1 of 3)

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed            # php-test: make test exit 0, free 844 tests / 8191 assertions / 1 skipped, premium 317 / 1659; identical to generator baseline
  build: not-applicable
  browser: not-applicable
  plugin-check: passed    # make plugin-check exit 0, gate green (no gating items; the "exit 1 expected gating set" case did not arise)
  overall: passed

errors: []

feedback:
  - issue: "make cannot surface the script's exit codes 1 vs 2 (GNU make maps any failing recipe to 2)"
    why: "The 0/1/2 contract only holds for `bash scripts/plugin-check.sh` and its last stdout line. Documented honestly in Makefile help, script header (scripts/plugin-check.sh:17-26) and notes.plugin-check; the prompt's one-line wrapper cannot do better. My mutants were run via the script directly."
    suggestion: "None required. Informational for pds-5-2 and the documentation step: use `bash scripts/plugin-check.sh` when 1 vs 2 matters."
    files: ["Makefile:196-197", "scripts/plugin-check.sh"]
  - issue: "Teardown-failure -> exit 2 path (scripts/plugin-check.sh:111-127) was verified by reading only"
    why: "No safe way to force a teardown failure from outside without touching shared mysql."
    suggestion: "None. Logic is correct: TEARDOWN_FAILED set per resource, rc forced to 2."
    files: ["scripts/plugin-check.sh:92-127"]

verdict: pass
next_step: documentation
iteration: 1
```

## Commands and exit codes

- Preflight: `make up SITE=free`, `make up SITE=premium` exit 0; `make isAccessible` both HTTP 200 (after a 10 s wait). `git status --porcelain` before: only Makefile, scripts/plugin-check.sh, commands.json and this task's handoffs files; no separate helper files (smoke PHP, vendor mu-plugin, parse/report PHP are quoted heredocs, lines 243-400, 548-676).
- `npm run package:free`: exit 0.
- `make test`: exit 0. Free `Tests: 844, Assertions: 8191, Skipped: 1.`; premium `OK (317 tests, 1659 assertions)`.
- Artifact hash (`find build/section-editor-kit -type f ... | sha256sum`) before and after every harness run (clean runs, premium run, all mutants, evidence runs): `3203b40d50f714886954b51a5f07da45d02d8ad276be0304737bd691c4666029`, unchanged.
- `make plugin-check` (run 1): exit 0. `make plugin-check SITE=premium` (run 2): exit 0, free stack used, report identical to run 1 apart from `generated_at` (jq diff with `passes` removed; counts identical), mysql database list unchanged (`information_schema mysql performance_schema sys wordpress_free wordpress_free_showcase wordpress_test`).

## Per-pass counts (runs 1 and 2 identical, also equal to generator's)

| Pass | ERROR | WARNING | total |
|---|---|---|---|
| A | 0 | 1 | 1 |
| A_repo | 0 | 1 | 1 |
| V | 477 | 83 | 560 |
| V_repo | 477 | 83 | 560 |
| K | 3 | 0 | 3 |
| K_repo | 3 | 0 | 3 |

Gate: `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`, result `pass`. Gating items: **none** (matches generator's "Artifact findings for pds-5-2": only the Pass A WARNING `missing_composer_json_file`, 5 sek-core `NonPrefixedNamespaceFound` WARNINGs, K ignored stub-only items `plugin_header_missing_plugin_description`, `plugin_header_no_license`, `no_plugin_readme`, 490 third-party vendor items).

## Teardown proofs (after every run: 2 clean, 4 mutants, 1 leftover-sweep run)

Every time: `SHOW DATABASES LIKE 'wordpress_pcp'` empty; `SELECT user FROM mysql.user WHERE user='pcp_harness'` empty; `test -e /tmp/pcp-wp` exit=1; `test -e /tmp/pcp-sek-core-check` exit=1. Root password passed via `MYSQL_PWD`. Script uses the single fixed names `wordpress_pcp` / `pcp_harness` (lines 58-59).

## Report (build/pcp-report.json)

- WordPress pinned 7.1.2 = `site/web/wp/wp-includes/version.php:19`. Plugin Check 2.1.0 = `site/composer.json:50`. `latest_offer` 7.1.3 = curl of api.wordpress.org offers[0].current. Readme `Tested up to: 7.1`; `latest_major_minor_newer_than_tested_up_to: false` (major.minor comparison, correct). Observation for pds-5-2 (note `[pds-4-review -> pds-5-2]`): 7.1.3 is out; B043 stays absent while 7.1 is the latest major.minor.
- `check_environment`: probe `production 0` (environment_type production, wp_debug 0); script exits 2 on any other value (line 511).
- Six passes with counts, path_forms all `relative`, activation exit 0 with empty artifact_lines, 23 smoke assertion lines (all PASS plus DONE), commands per pass recorded, gate block with three error counts.

## Passes are what they claim (read of scripts/plugin-check.sh)

- Pass A has no `--exclude-directories`; A_repo adds `--categories=plugin_repo`; `--require="$PC_DIR/cli.php"` points at the stock install (line 526).
- Pass V mu-plugin drops only `vendor` from `wp_plugin_check_ignore_directories` (lines 272-283), copied before V (533), removed after V_repo (536-537) and before K, with a check it is gone.
- Pass K copies `vendor/section-editor-kit/sek-core/src/.` to `/tmp/pcp-sek-core-check/src` with a stub header (540-541); the report counts only items whose normalised path starts with `src/` (report.php:596, 608-614). `plugin-review.xml:26` has `<exclude-pattern>*/vendor/*</exclude-pattern>`, confirming why K exists.
- Gate reads only the `-repo` runs; V partition by path relative to the plugin root (report.php:579-605).

## Own planted controls (different codes from the generator's)

Mutant `core` (copy of the artifact; `evalplanted.phar` stub and `EvalControl.php` with `echo $u;` of `$_GET['y']` and `parse_url()`), via `ARTIFACT=<copy> bash scripts/plugin-check.sh`: exit **1**.
- `gate.sek_core_plugin_repo_errors` count 3: `vendor/section-editor-kit/sek-core/src/evalplanted.phar` `phar_files`; same file `application_detected`; `.../EvalControl.php:4` `WordPress.Security.EscapeOutput.OutputNotEscaped`.
- `gate.sek_core_stub_plugin_repo_errors` count 4: `src/evalplanted.phar` `phar_files`, `application_detected`; `src/EvalControl.php:4` OutputNotEscaped; `src/EvalControl.php:5` `WordPress.WP.AlternativeFunctions.parse_url_parse_url`.
- `parse_url` items in `passes.V_repo`: 0 (absent, as required). Items naming `Eval` in `passes.A`: 0; A stayed 0 ERROR / 1 WARNING. Counts V 480/85, K 7/6.
- Third-party count stayed 490. The gated partition and Pass K are proven to count planted errors.

## Exit-code mutants (scratch copies, never build/)

| Mutant | Exit | Result |
|---|---|---|
| main file renamed (`renamed.php`) | 2 | `HARNESS ERROR: ARTIFACT lacks section-editor-kit.php at its root`; preflight, no state touched |
| `planted.sh` at root plus `bad name.txt` | 1 | gate `plugin_repo_errors` 2: `planted.sh` `application_detected`, `bad name.txt` `badly_named_files` |
| `.gitignore` at root | 1 | `.gitignore` `hidden_files` type **ERROR** (A_repo 1 ERROR), so production, debug-off conditions confirmed |
| `starter/` dir removed (smoke failure, own addition) | 1 | 6 `SMOKE FAIL` lines (`install-ok` `source-read-failed`, ...), `exit=1 FAIL: 6 smoke failure(s)`; proves the smoke asserts for real. This run also started with a planted leftover database `wordpress_pcp`, user `pcp_harness`, `/tmp/pcp-wp/junk/f` and `/tmp/pcp-sek-core-check`: the pre-run sweep logged and removed all four, then the run completed and teardown was clean |

## Smoke

Order matches `DemoContentHandler.php` (`handleInstallStarter`: `install()` at 151, `import`/`pageId` ~169-170, `recordPageId` ~183; `handleRemoveStarter`: `uninstall()` 229 then `demoImporter->remove(starter)` ~249). Smoke.php:336-398 constructs `ConfigLoader`, `DemoImporter`, `StarterInstaller($themeDir, SEK_PLUGIN_DIR.'starter', get_stylesheet_directory())`; asserts files written in theme dir, page created and starter-marked, files and page removed, theme dir snapshot restored. Debug log: baseline 0 lines, activation 0, smoke 0 (no artifact or environment lines). Attribution: markers `section-editor-kit|SEK\\|sek_` first (`MARK_RE`, line 62), then baseline set, then deactivated-artifact evidence run (lines 414-452).

## Credentials and topology

- `rg -n -e 'mysql8' -e 'sek_free_' -e 'sek_premium_' -e 'docker exec ' scripts/plugin-check.sh; echo "SWEEP_DONE exit=$?"` printed only `SWEEP_DONE exit=1` (no matches).
- `rg -n -i 'password' pcp-1.log` -> one hit, line 4: `creating database wordpress_pcp and user pcp_harness (random password, grants on wordpress_pcp.* only)`; no value printed. The report contains no password.
- Password: `head -c 48 /dev/urandom | base64` per run (200-201); hand-off via stdin (`--prompt=dbpass`, `--prompt=admin_password`, 216, 221); `CREATE USER ... IDENTIFIED BY` sent on mysql stdin (205-209). Grant `GRANT ALL ON wordpress_pcp.* TO 'pcp_harness'@'%'`. Root password only as `$MYSQL_ROOT_PASSWORD` inside a single-quoted `sh -c` in the mysql container (line 74). All container calls through `docker compose -f docker/free-site/docker-compose.yml` service names `php-cli` and `mysql`.
- Makefile `git diff`: a single added target (`plugin-check: ## ...` plus one `@bash ./scripts/plugin-check.sh` line), no SITE usage, so it always uses the free stack.

## Dev site untouched

`plugin list --status=active --field=name` before and after: `contact-form-7`, `plugin-check`, `section-editor-kit`, `starterkit-classic` (identical); `theme list --status=active`: identical. `git status --porcelain -- site/` empty. `git status --porcelain` at the end equals the start snapshot.

## Token

`commands.json` parses (`jq -e .` exit 0); `validation.plugin-check` = `make plugin-check`; `notes.plugin-check` covers prerequisites, exit codes (and the make 1-vs-2 caveat), `ARTIFACT=`, the report path, Pass V and K with reasons, the gate over `-repo` runs, and the no-concurrency rule; consistent with the script.

## Qualitative review

- `set -Eeuo pipefail` (45), ERR and EXIT traps installed (129-131) before the first state change (`STATE_TOUCHED=1` at 185); teardown uses `set +e` with separate statements per resource (96-106), failures accumulate and force exit 2 (116-120).
- Pre-run sweep drops by exact name and removes the stock path as root (186-195); proven by the leftover test above.
- Heredocs quoted (`<<'PHP'`), variable expansions quoted, no `eval`. Parse slices from the first `[{` and handles "No errors found" (parse.php:246-259). Versions derived (151-154), not literals.
- Handoff truthfulness spot-check: (1) 410-file artifact, 1.2.0, make test counts 844/317, matched my run; (2) pass counts and gate numbers matched; (3) mutant behaviour (hidden-file ERROR under production, activation-failure case) consistent with my `.gitignore` result. D1, D2, D3 deviations are honest; none affects the verdict.
- No findings requiring generator iteration.
