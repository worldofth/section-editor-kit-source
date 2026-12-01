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
    baseline: false
    output: |
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Container wce_free_php_fpm Started
      Container wce_premium_php_fpm Recreate
      Container wce_premium_php_fpm Recreated
      Container wce_premium_php_fpm Starting
      Container wce_premium_php_fpm Started
      Error: [globalSetup] Site "free" not accessible within 30000ms: Error: Command failed: make isAccessible SITE=free
      make: *** [Makefile:76: isAccessible] Error 1

         at tests/e2e/shared/global-setup.ts:53

        51 |     }
        52 |   }
      > 53 |   throw new Error(
             |         ^
        54 |     `[globalSetup] Site "${site}" not accessible within ${timeoutMs}ms: ${String(lastErr)}`,
        55 |   );
        56 | }
          at waitForSiteAccessible (/data/projects/wp-component-editor/tests/e2e/shared/global-setup.ts:53:9)
          at globalSetup (/data/projects/wp-component-editor/tests/e2e/shared/global-setup.ts:166:5)
      [globalTeardown] mu-plugin not found at teardown — assuming earlier cleanup or failed setup.
```

### Root Cause Analysis

This is **NOT** a repeat of the iter-1 TTRPC environmental issue. Containers start successfully (no TTRPC error). The failure is caused by a **generator-introduced bug in `wce_e2e_test.yaml`** that crashes the free WordPress site.

**Diagnostic trace:**

1. globalSetup copies `wce-e2e-fixtures.php` to `site/web/app/mu-plugins/`, sets `WCE_E2E_FIXTURES=1`, and force-recreates both php-fpm containers.
2. After force-recreate, `make isAccessible SITE=free` returns HTTP 500 on every poll attempt for the full 30-second window, exhausting the timeout.
3. The free nginx access log confirms HTTP 500 from Traefik for 30+ seconds: `172.18.0.4 - - [19/May/2026:15:52:29 +0000] "GET / HTTP/1.1" 500`.
4. The WordPress debug log on the free container shows the actual PHP fatal error:

```
PHP Fatal error:  Uncaught RuntimeException: WP Component Editor: Migration conflict in config "wce_e2e_test": two migration rules both target the destination path "newHandle". Each migration destination must be unique within a config.
  in /var/www/html/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:436
```

5. `ConfigLoader::validateMigrationsConflicts` (line 435-443) throws when two migration rules share the same `to` destination. The current `wce_e2e_test.yaml` has:
   - `ifm_migrate_ok → newHandle` (pre-existing rule, line 14-15)
   - `ifm_mass_migrate_ok → newHandle` (added by generator, line 18-19)
   Both target `newHandle`, triggering the conflict.

6. This crash occurs on **every** WordPress request to the free site (ConfigLoader runs at plugin load time on every request), causing the 30-second 500 window and the globalSetup timeout.

7. The free site is fine when `WCE_E2E_FIXTURES=1` is NOT set (containers start with empty env), but crashes when the env var activates the mu-plugin's `wpce/theme_directory` filter, which causes the ConfigLoader to load the `wce_e2e_test.yaml` fixture. The fixture conflict is the root cause.

**Why iter-1 missed this:** The evaluator-1's qualitative Audit 5 noted the fixture diff was "additive-only" and passed — it confirmed no deletions/modifications of existing rules. But it did not verify that the new destination (`newHandle`) was unique across all rules. The PHPUnit tests used the `page` post type, whose config has no migration conflict, so they passed independently.

**Required fix:** The generator must change the `to:` value in the new migration rule to a fresh, unique destination handle — one that does not appear in any other `to:` field in the same config. For example: `to: ifm_mass_migrate_handle` (and add the corresponding field declaration to `wce_e2e_test.yaml`). The Playwright spec's Layer 1 and Layer 2 assertions must be updated to reference the new destination handle, and the `beforeEach` seed data must use the new handle as the destination for the WP-CLI `wp post meta set` command.

## Qualitative Feedback

```yaml
feedback:
  - issue: "Migration destination conflict in wce_e2e_test.yaml — two rules target newHandle"
    why: >
      ConfigLoader validates that each migration destination is unique within a config
      (ConfigLoader.php lines 426-443). The generator added `ifm_mass_migrate_ok → newHandle`
      but `newHandle` is already the destination of the pre-existing `ifm_migrate_ok` rule.
      This conflict causes a PHP Fatal RuntimeException on every WordPress request to any site
      that loads the wce_e2e_test config, crashing the free site for the full duration of
      globalSetup's 30-second accessibility window and preventing Playwright from running.
    suggestion: >
      Change `to: newHandle` in the new migration rule to a dedicated handle — e.g.,
      `to: massNewHandle` — and add a new field declaration for `massNewHandle` in the
      `wce_e2e_test.yaml` fields array. Update the Playwright spec's Layer 1 assertions
      (rule.to === 'massNewHandle'), Layer 2 assertion (destination key present with migrated
      value), the `lostValues` seed key expectation, and the `beforeEach` WP-CLI seed command.
      The Playwright spec's `pathTo` assertion must also reference the new handle.
    files:
      - "tests/e2e/fixtures/post-types/wce_e2e_test.yaml"
      - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts"
```

## Verdict

```yaml
verdict: iterate
iteration: 2
```

### Rationale

The browser phase failed due to a generator-introduced fixture bug, not an environmental issue. The `wce_e2e_test.yaml` migration conflict (duplicate destination `newHandle`) crashes the free WordPress site whenever `WCE_E2E_FIXTURES=1` is active, preventing globalSetup from completing. This is `baseline: false` — the diff caused the failure.

All five other mechanical checks (type-check, lint, test, php-test, build) remain green.

**Generator action required:** Fix the migration destination conflict as described in the qualitative feedback above. The new rule's `to:` value must be a handle that is unique within `wce_e2e_test.yaml`'s migrations array. Add the corresponding field declaration. Update the Playwright spec's assertions and seed data to match the new destination handle.

**Human action required:** None. The environment is healthy — containers start and run correctly. The failure is in the generator's diff.
