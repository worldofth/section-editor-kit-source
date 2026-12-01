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

      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (192ms)
        ✘  2 [spot-check-premium] › tests/e2e/premium/mass-migration-content-type-scope.spec.ts:178:3 › Content-type scope: top-level field migration via mass-migration REST (ifm-7.6-1) › Preview lists seeded post + Apply migrates top-level field — Layer 1 REST + Layer 2 post-meta (3.0s)

        1) [spot-check-premium] › tests/e2e/premium/mass-migration-content-type-scope.spec.ts:178:3 › Content-type scope: top-level field migration via mass-migration REST (ifm-7.6-1) › Preview lists seeded post + Apply migrates top-level field — Layer 1 REST + Layer 2 post-meta

          Error: Destination key "massNewHandle" must be present in _wce_data.values after apply

          [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([32mexpected[39m[2m) // Object.is equality[22m

          Expected: true
          Received: false

            302 |         Object.prototype.hasOwnProperty.call(storedValues, RULE_TO),
            303 |         `Destination key "${RULE_TO}" must be present in _wce_data.values after apply`,
          > 304 |       ).toBe(true);
                |         ^
            305 |
            306 |       expect(
            307 |         storedValues[RULE_TO],

            at /data/projects/wp-component-editor/tests/e2e/premium/mass-migration-content-type-scope.spec.ts:304:9

      1 failed
        [spot-check-premium] › tests/e2e/premium/mass-migration-content-type-scope.spec.ts:178:3 › Content-type scope: top-level field migration via mass-migration REST (ifm-7.6-1) › Preview lists seeded post + Apply migrates top-level field — Layer 1 REST + Layer 2 post-meta
      1 passed (9.2s)
```

### Root Cause Analysis

This is **NOT** the iter-2 fixture conflict (that was resolved). Containers start and stay up. globalSetup completes. Layer 1 (REST response) assertions all pass — the apply endpoint returns HTTP 200 with `applied: true`, `post_id` matching the seeded post, and `failures: []`. The failure is in Layer 2 (post-meta readback) at line 304.

**Precise failure trace:**

1. The seeded `_wce_data` is `{"values":{},"lostValues":{"ifm_mass_migrate_ok":"migrate-me"}}`. This is a valid legacy-wrapper-shape: two keys, `values` and `lostValues`, both arrays. PHP's `extractValuesAndLostValues` recognises it correctly.

2. The PHP Runner executes: source key found in `lostValues`, destination `massNewHandle` resolved from `fieldConfigs` (it is declared as a text field in `wce_e2e_test.yaml`), no failures. Runner returns `values = {massNewHandle: "migrate-me"}`, `lostValues = {}` (empty PHP array `[]`).

3. `writePostData` receives `result['failures'] = []` — write proceeds. `dataToWrite = {values: {massNewHandle: "migrate-me"}, lostValues: []}`. Written to `_wce_data` via `update_post_meta`. The apply response confirms `applied: true`.

4. The stored meta is now `{"values":{"massNewHandle":"migrate-me"},"lostValues":[]}`. Note: PHP encodes an empty array as `[]` (a JSON array), not `{}` (a JSON object).

5. The Playwright spec's `parseHiddenInputWrapper` reads back this JSON and applies the discriminator:
   ```ts
   const isWrapperShape =
     topLevelKeys.length === 2 &&
     topLevelKeys.includes('values') &&
     topLevelKeys.includes('lostValues') &&
     parsedObj.values !== null &&
     typeof parsedObj.values === 'object' &&
     !Array.isArray(parsedObj.values) &&
     parsedObj.lostValues !== null &&
     typeof parsedObj.lostValues === 'object' &&
     !Array.isArray(parsedObj.lostValues)   // <-- THIS LINE FAILS
   ```
   `parsedObj.lostValues` is `[]` (a JavaScript array because PHP encoded the empty array as `[]`). `Array.isArray([])` returns `true`, so `!Array.isArray(parsedObj.lostValues)` is `false`. `isWrapperShape` is `false`.

6. Because `isWrapperShape` is `false`, `parseHiddenInputWrapper` returns `parsedObj` (the entire raw object `{values: {massNewHandle: "migrate-me"}, lostValues: []}`) instead of `parsedObj.values`. The Layer 2 assertion then checks `hasOwnProperty.call(storedValues, 'massNewHandle')` against the whole object — which does NOT have `massNewHandle` at the top level (it is nested inside `values`). The assertion fails.

**Why this was not caught by PHPUnit:** The PHPUnit test (`test_apply_content_type_scope_persists_top_level_field_migration`) accesses `$stored['values']` and `$stored['lostValues']` directly from the PHP decoded array. PHP's `json_decode` returns `[]` for the empty `lostValues`, and `assertArrayNotHasKey` on an empty array trivially passes. The discriminator bug is specific to the Playwright spec's JavaScript wrapper-shape detection.

**Why the discriminator was not designed to handle this case:** The `parseHiddenInputWrapper` function is a copy of `migrations-recursive-descent.spec.ts:55-75`, which was originally written for the React hidden-input readback context (live editor state). In that context, `lostValues` is always a populated object (it contains orphaned keys being migrated). The post-migration DB state — where `lostValues` has been emptied by the runner — was never exercised in the original spec. The copy-verbatim discipline was correct in intent but the function has an unhandled edge case: empty `lostValues` from PHP encodes as `[]`, not `{}`.

**Required fix in `mass-migration-content-type-scope.spec.ts`:** The `parseHiddenInputWrapper` function's `isWrapperShape` check must treat an empty JSON array `[]` for `lostValues` as a valid wrapper shape. The fix is to relax the `!Array.isArray(parsedObj.lostValues)` condition to also accept `Array.isArray(parsedObj.lostValues) && (parsedObj.lostValues as unknown[]).length === 0`. Alternatively, the function can be replaced with a direct property check: `hasOwnProperty.call(parsedObj, 'values') && hasOwnProperty.call(parsedObj, 'lostValues')` (no array-vs-object distinction required — the key presence is sufficient to identify the wrapper shape). Only the `values` dict needs to be a non-array object for the Layer 2 keying to be safe.

## Pre-Dispatch Environmental Checks

All passing at time of dispatch:

- **Project name**: `spot-check-premium` confirmed in `playwright.config.ts` line 74.
- **Permalink structure**: `/%postname%/` (non-empty, correct).
- **Container env-var propagation**: Check omitted (permission denied for `docker exec ... env`); non-blocking — globalSetup completed cleanly and no env-var gating failure was observed.
- **Leftover mu-plugin**: `site/web/app/mu-plugins/` contains only `bedrock-autoloader.php` and `bedrock-disallow-indexing/` — clean.
- **Bundle freshness**: `dist/assets/` timestamps `2026-05-19 17:06:39` are newer than spec timestamp `2026-05-19 17:04:40` and fixture timestamp `2026-05-19 17:02:42`. No rebuild needed.

## PHPUnit Named-Test Discovery

Confirmed via `--testdox` with the correct bootstrap (`WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php`):

Both new test methods discovered and passing:
- `✔ Preview content type scope enumerates top level field migration`
- `✔ Apply content type scope persists top level field migration`

Full suite: 28 tests, 192 assertions, all green.

Premium suite: 225 tests, 1210 assertions, all green.

## Post-Run Cleanup Verification

All three checks clean:

1. `git status site/web/app/mu-plugins/` — working tree clean (no mu-plugin residue).
2. `git diff tests/e2e/fixtures/` — shows only the generator's additive changes (the `massNewHandle` field declaration and `ifm_mass_migrate_ok → massNewHandle` migration rule). These are the generator's own diff, not test-run mutations.
3. `ls site/web/app/mu-plugins/` — only `bedrock-autoloader.php` and `bedrock-disallow-indexing/`; no wce-e2e file.

## Phase 3 — Qualitative Code Review

Phase 3 is reached only when Phase 1 + Phase 2 are green. Phase 2 failed (browser). Per the prompt rules ("If any check fails, capture verbatim and skip Phase 2 + Phase 3"), full Phase 3 is not applicable. The root-cause analysis above documents the specific finding.

For completeness, the generator-introduced finding is catalogued here:

```yaml
feedback:
  - issue: "parseHiddenInputWrapper rejects the post-migration wrapper shape when lostValues is an empty PHP array"
    why: >
      After the apply handler runs, the PHP Runner returns lostValues as an empty PHP array [].
      PHP's json_encode encodes [] as a JSON array (not a JSON object). The Playwright spec's
      parseHiddenInputWrapper (copied from migrations-recursive-descent.spec.ts) checks
      !Array.isArray(parsedObj.lostValues) as part of its isWrapperShape discriminator.
      Array.isArray([]) returns true in JavaScript, so the check fails, isWrapperShape is false,
      and parseHiddenInputWrapper returns the entire raw object instead of parsedObj.values.
      The Layer 2 assertion then looks for massNewHandle at the top level of the raw object,
      where it does not exist (it is inside .values). This is a generator-introduced bug in
      the test's Layer 2 shape discriminator that surfaces only at post-apply time (when
      lostValues has been emptied by the runner).
    suggestion: >
      Relax the isWrapperShape check in parseHiddenInputWrapper to accept an empty JSON array
      as a valid lostValues value. The minimal fix is to replace:
        !Array.isArray(parsedObj.lostValues)
      with:
        (!Array.isArray(parsedObj.lostValues) ||
         (parsedObj.lostValues as unknown[]).length === 0)
      This treats both {} and [] as valid empty-lostValues states in the wrapper-shape test.
      Alternatively, remove the array-vs-object distinction entirely and use a structural check:
        Object.prototype.hasOwnProperty.call(parsedObj, 'values') &&
        Object.prototype.hasOwnProperty.call(parsedObj, 'lostValues') &&
        parsedObj.values !== null &&
        typeof parsedObj.values === 'object' &&
        !Array.isArray(parsedObj.values)
      (Only the values dict needs to be a non-array object; lostValues content is not read directly.)
      Note: the copy in migrations-recursive-descent.spec.ts is NOT broken because that spec reads
      from the live React hidden input where lostValues is always populated. Only this spec exercises
      the post-apply DB state where lostValues is empty.
    files:
      - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts"
```

## Verdict

```yaml
verdict: fail
iteration: 3
```

### Rationale

This is iteration 3. The browser check failed due to a generator-introduced bug in the Playwright spec's `parseHiddenInputWrapper` function. The function is incompatible with the post-migration DB state where PHP encodes empty `lostValues` as `[]` (a JSON array). This causes the Layer 2 wrapper-shape discriminator to fall back to the flat-shape path, returning the whole raw object instead of `parsedObj.values`, and the destination key assertion fails.

The failure is `baseline: false` — it is introduced by the generator's code. All five other mechanical checks (type-check, lint, test, php-test, build) pass. Layer 1 (REST response) assertions pass. The production code (PHP Runner, write handler) is functionally correct: the apply endpoint executes the migration and writes the result to post meta as confirmed by `applied: true`. Only the Playwright spec's Layer 2 test logic is wrong.

Three iterations have been exhausted. Per the three-failures guardrail, the task is marked `fail`.

**Summary of iteration failures:**
- iter-1 browser: Environmental Docker TTRPC issue (wce_free_php_fpm stuck in created state). Baseline: true.
- iter-2 browser: Generator-introduced migration destination conflict (ifm_mass_migrate_ok → newHandle collided with pre-existing ifm_migrate_ok → newHandle). Baseline: false. Fixed by generator in iter-2 (renamed to massNewHandle).
- iter-3 browser: Generator-introduced parseHiddenInputWrapper bug in Playwright spec — empty lostValues after apply encodes as JSON array [] causing isWrapperShape to be false. Baseline: false.
