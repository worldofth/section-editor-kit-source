# Evaluator Result: sba-2-2

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  php-test: passed
  browser: failed
  overall: failed

# Errors

```yaml
errors:
  - check: browser
    command: "docker exec sek_free_php_cli wp option get permalink_structure --url=https://free.sek.dev.tom-hopkins.com --allow-root ; docker exec sek_premium_php_cli wp option get permalink_structure --url=https://sek.dev.tom-hopkins.com --allow-root"
    exit_code: 0
    baseline: false
    output: |
      # free site
      $ docker exec sek_free_php_cli wp option get permalink_structure --url=https://free.sek.dev.tom-hopkins.com --allow-root
      (empty output)
      exit=0
      $ docker exec sek_free_php_cli wp option get permalink_structure --url=https://free.sek.dev.tom-hopkins.com --allow-root --format=json
      ""

      # premium site
      $ docker exec sek_premium_php_cli wp option get permalink_structure --url=https://sek.dev.tom-hopkins.com --allow-root
      (empty output)
      exit=0
      $ docker exec sek_premium_php_cli wp option get permalink_structure --url=https://sek.dev.tom-hopkins.com --allow-root --format=json
      ""

      # rewrite-rules corroboration (free)
      $ docker exec sek_free_php_cli wp rewrite list --url=https://free.sek.dev.tom-hopkins.com --allow-root
      Warning: No rewrite rules.
      match	query	source

      # rewrite-rules corroboration (premium)
      $ docker exec sek_premium_php_cli wp rewrite list --url=https://sek.dev.tom-hopkins.com --allow-root
      Warning: No rewrite rules.
      match	query	source

      # REST-routing symptom corroboration (free) — path-form /wp-json/ returns the HTML homepage, not JSON
      $ curl -sk -o /tmp/free-wpjson.json -w '%{http_code}\n' https://free.sek.dev.tom-hopkins.com/wp/wp-json/
      200
      $ head -c 400 /tmp/free-wpjson.json
      <!doctype html>
      <html lang="en-US">
        <head>
          <meta charset="utf-8">
          ...
      	<title>SEK Free -</title>
      ...

      # REST-routing symptom corroboration (premium) — same shape
      $ curl -sk -o /tmp/premium-wpjson.json -w '%{http_code}\n' https://sek.dev.tom-hopkins.com/wp/wp-json/
      200
      $ head -c 400 /tmp/premium-wpjson.json
      <!doctype html>
      <html lang="en-US">
      ...
      	<title>SEK Premium -</title>
      ...

      # query-string REST-route form works (confirms the REST engine itself is fine; only pretty-permalink rewrite is unset)
      $ curl -sk -o /tmp/free-restroute.json -w '%{http_code}\n' 'https://free.sek.dev.tom-hopkins.com/wp/?rest_route=/wp/v2/'
      200
      $ head -c 300 /tmp/free-restroute.json
      {"namespace":"wp\/v2","routes":{"\/wp\/v2":{"namespace":"wp\/v2","methods":["GET"],...
```

**Pre-dispatch precondition gap — Playwright dispatch was not attempted.** Per the evaluator prompt's Phase 3 instruction ("any failure is a hard precondition gap — report and stop rather than dispatch into it"), pre-dispatch check 1 (Permalinks) failed on both fresh installs: `permalink_structure` is the empty string (WordPress's default flat/query-string form) on both `sek_free` and `sek_premium`, confirmed independently via `wp option get permalink_structure` (empty, both `--format=json` shows `""`) and `wp rewrite list` (`Warning: No rewrite rules.`) on both sites, and corroborated by `/wp/wp-json/` returning HTTP 200 with the site's HTML homepage instead of JSON (the exact "REST namespace root serves HTML, not JSON" shape) while the query-string REST-route form (`?rest_route=/wp/v2/`) correctly returns JSON — proving the REST engine itself is healthy and only the pretty-permalink rewrite rules were never generated. This matches Playwright-failure-taxonomy entry 3 (`Unexpected token '<'` from REST POST) root-cause class "REST routing... permalink_structure not set to a pretty form" — every one of the Playwright specs' `page.request.post('/wp-json/...')` calls would hit this on dispatch.

This is a fresh-install completeness gap in the generator's rebuild, not an outside-repo blocker: the generator's handoff numbered install sequence (`wp core install` → activate plugins → seed test page → `make test` re-scaffold) never runs `wp rewrite structure '/%postname%/'` (or equivalent) or otherwise sets pretty permalinks on either site, and WordPress does not default to a pretty structure on a fresh `wp core install`. The prior (pre-rebuild) sites presumably carried this setting in their now-replaced database; the rebuild reset it to WordPress's default.

Because this is a hard precondition gap, per the prompt no `npx playwright test` dispatch was attempted — `browser_checkpoints` is empty and per-project wall-clocks are N/A this iteration. Post-run cleanup verification (mu-plugin residue, theme diff) was spot-checked anyway as a sanity check (see Phase 3 section below) and is clean, but is not the substantive gate this iteration since no run occurred.

# Browser Checkpoints
No checkpoints — dispatch was not attempted (see Errors above).

# Qualitative Feedback

- issue: "Transient test-suite timeout on the first `npm run test --` invocation, not reproducible in isolation."
  why: "`npm run test --` initially returned exit=1 with 1 failed test (`tests/e2e/shared/triage-summariser.test.ts > summarise() > header has all required fields with correct types`, `Error: Test timed out in 5000ms`) when run concurrently with `make up SITE=free`/`SITE=premium` and `make test` (php-test) in the same evaluation session — heavy concurrent Docker/PHPUnit load on the host. Two subsequent re-runs (one isolated single-file run, one full clean re-run of the whole suite with no other work in flight) both passed cleanly: 130/130 test files, 2048/2048 tests, 0 failures. `triage-summariser.test.ts` is unrelated to any sba-2-2 rename surface (docker, domains, env vars, mu-plugin, CLI, Playwright config) — it is a wall-clock timing assertion (`testTimeout` budget of 5000ms) that is sensitive to host CPU contention, not a functional regression. Classified as evaluator-induced environmental flake, not a generator defect — `status.test` is reported `passed` on the strength of the two clean, reproducible re-runs, consistent with the generator's own reported 2048/2048 baseline."
  suggestion: "No action needed for this task. If this specific test recurs as a flake across future evaluator/CI runs under load, consider raising its `testTimeout` or isolating it into a suite that does not run concurrently with heavy Docker preflight commands."
  files: ["tests/e2e/shared/triage-summariser.test.ts"]

# Verdict
verdict: iterate
iteration: 1
```

---

## Phase 1: Mechanical Checks (Collect-All)

| Check | Command | Result |
|---|---|---|
| type-check | `npm run type-check` | exit=0, clean (`tsc -b --noEmit`, no output) |
| lint | `npm run lint` | exit=0, clean (`eslint .`, no output) |
| test | `npm run test --` | First attempt (concurrent with Docker preflight): exit=1, 1/2048 failed (timeout flake, see Qualitative Feedback). Isolated re-run of the failing file: exit=0, 14/14 passed. Full clean re-run (no concurrent load): exit=0, **130/130 files, 2048/2048 tests passed.** Reported as `passed`. |
| php-test (make test) | Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`) all exit=0; both sites `OK: ... returned HTTP 200`. `make test` (runs against premium container, both suites): exit=0. Free plugin suite: **462/462 tests, 1401 assertions, 1 skipped** (matches documented baseline). Premium suite (`WP_TESTS_LOAD_SEK_PRO=1`): **255/255 tests, 1358 assertions, OK.** Gating-default preserved — `Makefile`'s `test` target still runs the premium suite unconditionally inside the same `if [ -d ... ]` structure, only the env-var name changed (`WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO`); the premium test count (255) matches the generator's reported baseline, confirming no gating-default regression. |
| CLI suite | `cd cli && npm test` | exit=0, **6/6 test files, 51/51 tests passed.** |

No missing `wordpress_test` database issue — the generator's `make test SITE=premium` re-scaffold step (run during generation) had already created it; this evaluator's `make test` run against the persisted site state succeeded cleanly.

## Phase 2: Infrastructure Verification

### 2a. Ledger-scoped residual sweeps

Independently reproduced zero-residual sweeps for all 30 sba-2-2-assigned forms (28 at authoring + 2 generator-added, all `status: done` in the ledger — verified via `rg -c '\| done \| sba-2-2 \|'` = 30, `\| pending \| sba-2-2 \|` = 0):

| Pattern swept | Hits | Disposition |
|---|---|---|
| `wce_free_*` container names | 1 (`docker/README.md:164`) | Expected survivor — docs prose, sba-2-3 scope |
| `wce_premium_*` container names | 1 (`docker/README.md:165`) | Expected survivor — docs prose, sba-2-3 scope |
| `wpce-free` / `wpce-premium` (compose project names) | 0 | Clean |
| `WCE_E2E_FIXTURES` | 2 (`tests/e2e/shared/regression-test-evidence.md:179,188`) | Expected survivor — docs prose (historical incident narrative), sba-2-3 scope per generator's own coordination note |
| `wce-e2e-fixtures.php` | 5 (`tests/e2e/shared/{regression-test-evidence,regression-test-evidence-rerun,regression-test-evidence-rerun-2,cleanup-invariant}.md`) | Expected survivor — docs prose, sba-2-3 scope |
| `.wce.yml` | 0 | Clean |
| `wce_e2e_test` (+ `_tabs`, `_descent_test`) | 10, all in `tests/e2e/shared/regression-test-evidence*.md` | Expected survivor — docs prose, sba-2-3 scope |
| `wce_env_path` | 0 | Clean |
| `wceData` / `WCEDATA_*` | 1 (`regression-test-evidence-rerun-2.md:179`, docs prose) / 0 | Expected survivor / clean |
| `__wceCapturedPostMessages__`, `__wcePatchedPostMessage__`, `WCE_PM_CAPTURE`, `__WCE_BUNDLED__`, `WCE_E2E_Post_Search_Handler`, `wce-kitchen-sink`, `wce-cli`, `wce_descent_test`, `wce_e2e_test_tabs` | 0 each | Clean |
| `WP_TESTS_LOAD_WPCE_PRO` | 0 | Clean |
| `CONTAINER_PREFIX := wce_` | 0 | Clean |
| `wce-free-rt` / `wce-free-service` / `wce-premium-rt` / `wce-premium-service` | 0 each | Clean |
| `wce-premium-wt-rt` | 1 (`docker/README.md:238`) | Expected survivor — docs prose, sba-2-3 scope |
| `wp-component-editor.dev.tom-hopkins.com` | 5, all in `docker/README.md` | Expected survivor — docs prose, sba-2-3 scope |
| `free.wp-component-editor` | 2, both in `docker/README.md` | Expected survivor — docs prose, sba-2-3 scope |

Every surviving hit falls into the prompt's named expected-survivor category (docs prose belonging to sba-2-3) — no unauthorized residue found from any sba-2-2 row. `package-lock.json`/`cli/package-lock.json` diffs confirmed minimal (`name` field only, per Lockfile note).

### 2b. Three-layer env-var propagation probe

```
$ docker exec sek_free_php_fpm sh -c 'env | grep "^SEK_E2E"'
SEK_E2E_FIXTURES=
SEK_E2E_FIXTURES_PATH=
probe exit=0

$ docker exec sek_premium_php_fpm sh -c 'env | grep "^SEK_E2E"'
SEK_E2E_FIXTURES=
SEK_E2E_FIXTURES_PATH=
probe exit=0

$ docker exec sek_free_php_fpm sh -c 'env | grep -i "WCE_E2E"' ; echo exit=$?
exit=1   # (1 = clean, zero WCE_E2E residue)

$ docker exec sek_premium_php_fpm sh -c 'env | grep -i "WCE_E2E"' ; echo exit=$?
exit=1   # (1 = clean, zero WCE_E2E residue)

$ rg -n 'WCE_E2E' docker/ tests/e2e/ Makefile
tests/e2e/shared/regression-test-evidence.md:179: ... (docs prose, expected survivor)
tests/e2e/shared/regression-test-evidence.md:188: ... (docs prose, expected survivor)
SWEEP_DONE exit=0   # (only prose survivors, no code/config residue)
```

(Container names `sek_free_php_fpm`/`sek_premium_php_fpm` confirmed live via `make ps SITE=free`/`SITE=premium` before the probe — both `Up`. `rg` is not installed inside the FPM containers; `grep` used instead for the in-container probe, `rg` retained for the host-side repo sweep.)

Both KEYS present in both containers' env with empty values — inertness-at-rest confirmed. Zero `WCE_E2E`-form residue in code/config anywhere in the three layers.

`env[SEK_E2E_FIXTURES]`/`env[SEK_E2E_FIXTURES_PATH]` confirmed present in both `yz-custom-pool.conf` files; `SEK_E2E_FIXTURES: ${SEK_E2E_FIXTURES:-}` / `SEK_E2E_FIXTURES_PATH: ${SEK_E2E_FIXTURES_PATH:-}` confirmed present (×2 each, both service blocks) in both compose files — empty-default form preserved.

`WP_TESTS_LOAD_SEK_PRO` confirmed in `Makefile:109` (rename-only; `if [ -d ... ]` unconditional-run structure unchanged — see Phase 1 php-test result: premium suite count 255 matches baseline, confirming no gating-default regression). `WP_TESTS_LOAD_WPCE_PRO` sweep returned zero hits repo-wide.

### 2c. Fresh-install verification

```
$ docker exec sek_free_php_cli wp plugin list --url=https://free.sek.dev.tom-hopkins.com --allow-root
name                 status  update     version  update_version  auto_update
contact-form-7       active  none       6.1.6                    off
section-editor-kit   active  none       1.0.0                    off
wordpress-seo        active  available  27.6     28.0             off
bedrock-autoloader   must-use                                     off

$ docker exec sek_premium_php_cli wp plugin list --url=https://sek.dev.tom-hopkins.com --allow-root
name                     status  update     version  update_version  auto_update
contact-form-7           active  none       6.1.6                    off
section-editor-kit       active  none       1.0.0                    off
section-editor-kit-pro   active  none       1.0.0                    off
wordpress-seo            active  available  27.6     28.0             off
bedrock-autoloader       must-use                                     off

$ docker exec sek_free_php_cli wp option get siteurl --url=https://free.sek.dev.tom-hopkins.com --allow-root
https://free.sek.dev.tom-hopkins.com/wp

$ docker exec sek_premium_php_cli wp option get siteurl --url=https://sek.dev.tom-hopkins.com --allow-root
https://sek.dev.tom-hopkins.com/wp

$ docker exec sek_free_php_cli wp theme list --url=https://free.sek.dev.tom-hopkins.com --allow-root
name               status    ...
sage               active    ...
twentytwentyfive   inactive  ...

$ docker exec sek_premium_php_cli wp theme list --url=https://sek.dev.tom-hopkins.com --allow-root
name               status    ...
sage               active    ...
twentytwentyfive   inactive  ...
```

`section-editor-kit` (+`-pro` on premium) ACTIVE by new plugin-directory path on both sites; NO plugin listed under any old `wp-component-editor*` path; sage theme active on both; `siteurl` matches the new domains on both. `docker exec ... wp` was not sandbox-blocked — no curl fallback needed for this check.

Tmpfs license-bypass barrier re-verified independently: `docker exec sek_free_php_cli ls -la /var/www/html/web/app/plugins/section-editor-kit-pro/` → empty directory (only `.`/`..`), confirming the generator's tmpfs-path fix (targeting `section-editor-kit-pro` instead of the stale `wp-component-editor-pro`) is effective on the free site.

### 2d. Scope containment

`git diff HEAD --name-only` — 60 tracked files + 3 untracked (`generator-result-1.md`, `process-reflection-generator.md`, `site/web/app/plugins/section-editor-kit/cli/sek.js`). `git diff HEAD --name-only | rg '^src/'` — zero hits (clean, no runtime-code touch). No plugin PHP touched beyond `tests/` files (PHPUnit doc-comment renames only, verified below) — matches "sba-2-1 owned those" boundary.

`README.md` / `features-summary.md` diffs — confirmed via `git diff` to be exactly the three-line `wce add-section`/`add-type`/`edit-type` CLI usage-example blocks, nothing else touched in either file.

`docker/README.md` diff — confirmed via `git diff` to be exactly the one targeted `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` line inside the "Free + premium test suites" code fence — matches row 200's `locations_sample`. No other prose in `docker/README.md` touched (its stale `wce_free_*`/`wce_premium_*`/`wce-premium-wt-rt`/domain mentions elsewhere in the file are untouched, correctly deferred to sba-2-3 per 2a above).

`commands.json` diff — confirmed via `git diff`: only the 12 `wordpress.*`/`.free.*`/`.premium.*` URL/domain values changed; every key name (`domain`, `login-url`, `admin-url`, `new-page-url`, etc.) unchanged.

`Makefile` diff — confirmed via `git diff`: `CONTAINER_PREFIX` and `WP_TESTS_LOAD_WPCE_PRO`→`WP_TESTS_LOAD_SEK_PRO` only, gating `if`/`else` structure byte-identical apart from the var name.

Ledger: 30/30 sba-2-2-assigned rows `status: done`, 0 pending (2a). Task assignment summary and changelog updated (confirmed present in `rename-ledger.md`'s changelog entry for `sba-2-2`, spot-checked above).

`package-lock.json` / `cli/package-lock.json`: `name` field only (`wp-component-editor`→`section-editor-kit`, `wce-cli`→`sek-cli`), confirmed via targeted diff grep — no dependency-tree churn.

`docker/{free,premium}-site/.env` (untracked): `APP_URL`/`WP_SITEURL` values updated to the new domains on both sites, confirmed by direct read.

## Phase 3: Browser Testing — Playwright-Dispatch Variant

Pre-dispatch checks:

0. **Project names**: `rg -F "name:" playwright.config.ts` → `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium` — matches the generator's handoff-recorded final names exactly. PASS.
1. **Permalinks**: **FAILED** — see Errors section above. Both sites' `permalink_structure` is empty; `wp rewrite list` reports "No rewrite rules" on both; `/wp/wp-json/` returns HTML (200) instead of JSON on both, while the query-string REST-route form works, isolating the gap to unset pretty-permalink rewrite rules specifically (not a broader REST/routing failure).
2. **Env propagation**: already proven clean in 2b. PASS.
3. **Leftover mu-plugin**: `ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'` → exit=1 (clean, no leftover). PASS.
4. **Bundle freshness**: `git diff HEAD --name-only | rg '^src/'` → exit=1 (empty, clean — no `src/` edits this task). PASS.

Because check 1 failed, **Playwright was not dispatched** — no `npx playwright test` invocation was run for either `free` or `premium` projects this iteration, per the prompt's explicit "report and stop rather than dispatch into it" instruction. No per-project wall-clocks to report.

**Post-run cleanup verification** — not applicable (no dispatch occurred, so no run-induced state to clean up). Spot-checked anyway as a sanity baseline: `git status site/web/app/mu-plugins/` clean (no output); `git diff site/web/app/themes/` shows only the legitimate `sage/package.json` CLI-path fix (no e2e-injected content); `ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'` empty. All three clean.

## Phase 4: Qualitative Review

Not reached — Phase 3 did not complete cleanly (pre-dispatch precondition gap). Per the prompt, qualitative review only runs "when Phases 1–3 are clean."

## What Was NOT Modified

No source code, config, ledger, or site state was modified beyond the read-only probes and the idempotent `make up`/`isAccessible` preflights (both already running; preflight was a no-op confirmation) specified as in-scope for this evaluator.
