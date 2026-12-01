# Evaluator Result: ifm-7.6-1

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  php-test: passed
  browser: failed
  overall: failed
```

## Errors

```yaml
errors:
  - check: browser
    command: "npx playwright test --project=spot-check-premium tests/e2e/premium/mass-migration-content-type-scope.spec.ts --output=test-results/spot-check-premium"
    exit_code: 1
    baseline: true
    output: |
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Error response from daemon: failed to create task for container: failed to start shim: start failed: failed to create TTRPC connection: unsupported protocol: Yunix
      Error: Command failed: docker compose -f /data/projects/wp-component-editor/docker/free-site/docker-compose.yml up -d --no-deps --force-recreate php-fpm

         at tests/e2e/shared/global-setup.ts:151

        149 |     const premiumCompose = path.resolve(PROJECT_ROOT, 'docker/premium-site/docker-compose.yml');
        150 |
      > 151 |     execFileSync(
            |     ^
        152 |       'docker',
        153 |       ['compose', '-f', freeCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm'],
        154 |       { stdio: 'inherit', env: { ...process.env } },
          at globalSetup (/data/projects/wp-component-editor/tests/e2e/shared/global-setup.ts:151:5)
      [globalTeardown] mu-plugin not found at teardown — assuming earlier cleanup or failed setup.
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Error response from daemon: failed to create task for container: failed to start shim: start failed: failed to create TTRPC connection: unsupported protocol: Yunix
      [globalTeardown] PHP-FPM force-recreate failed — containers may still have WCE env vars set. Run `docker compose -f docker/{free,premium}-site/docker-compose.yml up -d --force-recreate php-fpm` manually.
      Error: Command failed: docker compose -f /data/projects/wp-component-editor/docker/free-site/docker-compose.yml up -d --no-deps --force-recreate php-fpm

      wall-clock: 1787 ms / 120000 ms budget
```

### Baseline Classification

The browser failure is `baseline: true`. Investigation confirms this is a pre-existing Docker daemon issue unrelated to the generator's diff:

1. `docker inspect wce_free_php_fpm --format '{{.State.Status}}'` returns `created` — the container is stuck in created state and cannot be started.
2. Direct `docker compose -f docker/free-site/docker-compose.yml up -d --no-deps php-fpm` reproduces the identical TTRPC error outside of Playwright.
3. `wce_free_php_fpm` was created at `2026-05-19T15:17:11Z`. The most recent successful Playwright run (`migrations-recursive-descent`, `test-results/migrations-recursive-descent/.last-run.json` status: passed) completed at 11:33 local time today — before the broken container was created.
4. The generator's diff contains no changes to Docker configuration, compose files, or globalSetup. The three changed files are `RestEndpointsTest.php`, `wce_e2e_test.yaml`, and the new untracked `mass-migration-content-type-scope.spec.ts`.

The failure is a Docker daemon TTRPC issue on the host that is outside the generator's scope to repair. Escalation to the human for manual remediation is required before the browser phase can re-run. The repair is: bring the free-site php-fpm container back to a running state (e.g., by restarting the Docker daemon or rebuilding the image).

## PHPUnit Named-Test Discovery

Confirmed via `--testdox` with the correct bootstrap (`WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php`):

Both new test methods discovered and passing:
- `✔ Preview content type scope enumerates top level field migration`
- `✔ Apply content type scope persists top level field migration`

Full suite: 28 tests, 192 assertions, all green.

Note: running `--testdox` against `RestEndpointsTest.php` with the wrong bootstrap (the premium-plugin's own `tests/bootstrap.php`) fails with `Error: Class "WCEPro\UsageTable" not found`. The correct invocation uses the free-plugin bootstrap with `WP_TESTS_LOAD_WPCE_PRO=1` as the `make test` command does.

## Post-Run Cleanup Verification

Post-Playwright-dispatch checks (all clean):
1. `git status site/web/app/mu-plugins/` — working tree clean (no mu-plugin residue)
2. `git diff tests/e2e/fixtures/` — shows only the generator's additive change to `wce_e2e_test.yaml` (not a test-run mutation)
3. `ls site/web/app/mu-plugins/ | rg wce-e2e` — only `bedrock-autoloader.php` and `bedrock-disallow-indexing/`; no wce-e2e file

## Phase 3 — Qualitative Code Review

### Task-Specific Audits

**Audit 1: Multi-layer assertion completeness**

PHPUnit:
- `test_preview_content_type_scope_enumerates_top_level_field_migration` — Layer 1 assertions: REST status 200, `pending_changes` shape, postId, `rule.from/to`, `currentValue`, `pathFrom`, `pathTo`, `proposedShape`. No Layer 2 post-meta assertion — appropriate, because a preview endpoint does not write to the database. The Layer 2 assertion belongs to the apply test.
- `test_apply_content_type_scope_persists_top_level_field_migration` — Layer 1: `applied: true`, `post_id`, empty `failures`. Layer 2: `get_post_meta` decodes `_wce_data`, asserts `heading` absent from `values` and `lostValues`, `new_heading` present in `values` with the migrated value. Both layers present. PASS.

Playwright (`mass-migration-content-type-scope.spec.ts`):
- Single test covers Layer 1a (GET preview — status 200, `pending_changes` entry with rule, `currentValue`, `pathFrom`, `pathTo`, `proposedShape`), Layer 1b (POST apply — status 200, `applied: true`, empty `failures`), and Layer 2 (WP-CLI `post meta get` → `parseHiddenInputWrapper` → source key absent, destination key present with migrated value). Both layers unconditionally present. PASS.

**Audit 2: Cross-plugin contract preservation**

- `rg "^use WCE\\\\" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — returns exactly one match: `use WCE\ConfigLoader;`. PASS.
- `rg "^use WCEPro\\\\" site/web/app/plugins/wp-component-editor/` — zero matches. PASS.

**Audit 3: No path-find-then-loop walker in content-type branch**

`findAffectedPagesByHandle` appears only at line 1205 (inside `if ($scopeType === 'section')` branch). The content-type branch (lines 1208–1229) uses `get_posts(['post_type' => $scopeHandle, ...])` — flat enumeration with no descent. PASS.

**Audit 4: Fixture-isolation discipline**

The Playwright spec creates a throwaway `wce_e2e_test` post in `beforeEach` via `wp post create --post_type=wce_e2e_test ...` and force-deletes it in `afterEach`. No committed shipped fixture is used as a save target. PASS.

**Audit 5: Additive-only fixture edits**

`git diff tests/e2e/fixtures/post-types/wce_e2e_test.yaml` shows only two added lines:
```
+  - from: ifm_mass_migrate_ok
+    to: newHandle
```
The existing `ifm_migrate_ok` and `ifm_migrate_fail` rules are unchanged. PASS.

**Audit 6: PHPUnit class discovery**

Both new methods discovered and passing — confirmed above with `--testdox`. PASS.

**Audit 7: Bundle rebuild evidence**

The generator introduced no `.tsx`/`.ts` source edits in `src/`. The `npm run build` completed during Phase 1 and produced fresh dist assets timestamped `2026-05-19 16:14:15`. The new spec file is timestamped `2026-05-19 16:10:05` — older than the dist bundle. No rebuild gap. PASS.

### Standard Audits

- `git diff` reviewed in full: three files changed (handoff index, RestEndpointsTest.php, wce_e2e_test.yaml) plus one new untracked file (mass-migration-content-type-scope.spec.ts). All changes are additive and scoped to test code.
- No barrel exports introduced.
- No `from "@/lib"` import shape in any changed or new file.
- No `console.log` / `console.error` in any changed or new file.
- Playwright spec import: `import { test, expect } from '@wordpress/e2e-test-utils-playwright'` and `import { execFileSync } from 'node:child_process'` — both direct, correct.

## Verdict

```yaml
verdict: iterate
iteration: 1
```

### Rationale

The browser phase failed at `globalSetup` due to a pre-existing Docker TTRPC failure on `wce_free_php_fpm` (baseline: true). All five other mechanical checks (type-check, lint, test, php-test, build) passed. The PHPUnit discovery check confirms both new methods run and pass. The qualitative review found no issues.

The verdict is `iterate` (not `pass`) because the browser check did not complete, per the no-baseline-pass-exception rule. The failure is environmental and outside the generator's scope — the required fix is for the human to restore the `wce_free_php_fpm` container to a running state before re-dispatching.

**Generator action required:** None from a code perspective. The implementation is correct. The re-run is blocked on the Docker environment fix described above.

**Human action required:** Restore `wce_free_php_fpm` to a running state. The TTRPC error suggests a Docker daemon shim issue. Restarting the Docker daemon (`sudo systemctl restart docker`) should recover the container. After recovery, re-dispatch the evaluator (iteration 2) to run the browser check.
