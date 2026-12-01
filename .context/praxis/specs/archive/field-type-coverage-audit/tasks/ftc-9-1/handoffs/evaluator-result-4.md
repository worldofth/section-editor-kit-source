# Evaluator Result: ftc-9-1 iter-4

## Status

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Phase 1: Mechanical Checks

All four mechanical checks passed clean.

### 1. `npm run type-check` — exit 0

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

### 2. `npm run lint` — exit 0

```
> wp-component-editor@0.0.0 lint
> eslint .
```

### 3. `npm run test --` — exit 0

```
 Test Files  130 passed (130)
       Tests  2037 passed (2037)
    Start at  11:34:16
    Duration  21.59s
```

### 4. `npm run build` — exit 0

```
site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js   604.48 kB │ gzip: 126.96 kB
✓ built in 2.92s
```

---

## Phase 2: Playwright Dispatch

### Pre-Dispatch Environmental Checks

#### 0. Project-name verification

```bash
cd /data/projects/wp-component-editor/ && rg -F "name:" playwright.config.ts
```

Output:
```
      name: 'setup-free',
      name: 'setup-premium',
      name: 'kitchen-sink-free',
      name: 'kitchen-sink-premium',
      name: 'spot-check-free',
      name: 'spot-check-premium',
```

`spot-check-premium` project name confirmed. Pass.

#### 1. Docker preflight

```
$ make up SITE=premium
Container wce_premium_mysql Running
Container wce_premium_php_cli Running
Container wce_premium_php_fpm Running
Container wce_premium_nginx Running

$ make isAccessible SITE=premium
OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

The `spot-check-premium` project depends only on `setup-premium` (confirmed via `playwright.config.ts` lines 73–81). Free site not required.

#### 2. Permalink structure

```
$ docker exec wce_premium_php_cli wp option get permalink_structure --url=https://wp-component-editor.dev.tom-hopkins.com
/%postname%/
```

Non-empty. Pass.

#### 3. Bundle-freshness check

```
$ stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts

2026-05-28 11:34:52.463478067 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```

Baseline bundle hash: `main-ZP979-eQ.js`. Bundle (2026-05-28 11:34) is newer than both hook sources (2026-05-27). Pass.

### Dispatch

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-premium --output=test-results/premium \
    tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts && \
  END=$(date +%s%3N) && \
  echo "spot-check-premium wall-clock: $((END - START)) ms"
```

**Exit code: 1 (FAILED)**

Wall-clock: 24,900 ms (measured from test runner output: "1 failed 1 passed (24.9s)"). Budget: 120,000 ms.

Full output:

```
 Container wce_free_php_fpm Recreate 
 Container wce_free_php_fpm Recreated 
 Container wce_free_php_fpm Starting 
 Container wce_free_php_fpm Started 
 Container wce_premium_php_fpm Recreate 
 Container wce_premium_php_fpm Recreated 
 Container wce_premium_php_fpm Starting 
 Container wce_premium_php_fpm Started 

Running 2 tests using 1 worker

  ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (314ms)
Failed to load resource: the server responded with a status of 400 ()
Google Maps JavaScript API error: BillingNotEnabledMapError
https://developers.google.com/maps/documentation/javascript/error-messages#billing-not-enabled-map-error
Google Maps JavaScript API error: BillingNotEnabledMapError
https://developers.google.com/maps/documentation/javascript/error-messages#billing-not-enabled-map-error
Failed to load resource: the server responded with a status of 400 ()
Failed to load resource: the server responded with a status of 400 ()
  ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.0s)
 Container wce_free_php_fpm Recreate 
 Container wce_free_php_fpm Recreated 
 Container wce_free_php_fpm Starting 
 Container wce_free_php_fpm Started 
 Container wce_premium_php_fpm Recreate 
 Container wce_premium_php_fpm Recreated 
 Container wce_premium_php_fpm Starting 
 Container wce_premium_php_fpm Started 


  1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 

    Error: Newly-created post "Spot Check Post 1779964538430" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

    [2mexpect([22m[31mlocator[39m[2m).[22mtoBeVisible[2m([22m[2m)[22m failed

    Locator: getByRole('option', { name: 'Spot Check Post 1779964538430' })
    Expected: visible
    Timeout: 15000ms
    Error: element(s) not found

    Call log:
    [2m  - Newly-created post "Spot Check Post 1779964538430" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out with timeout 15000ms
    [2m  - waiting for getByRole('option', { name: 'Spot Check Post 1779964538430' })[22m


      199 |       postOption,
      200 |       `Newly-created post "${testPostTitle}" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out`,
    > 201 |     ).toBeVisible({ timeout: 15_000 });
          |       ^
      202 |
      203 |     // ── Layer 2: REST readback — server-side queryability ─────────────────────
      204 |     // Re-read the nonce from the current page context (a fresh nonce is issued
        at /data/projects/wp-component-editor/tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:201:7

  1 failed
    [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 
  1 passed (24.9s)
```

### Root-Cause Analysis — Critical Finding

The `exclude_from_search => false` fix (iter-4) does NOT resolve the actual failure. The root cause is different from the diagnosis in `generator-result-4.md`.

**Actual root cause: `WP_REST_Post_Search_Handler` only accepts `public=true` post types as valid subtypes.**

The WordPress core class `WP_REST_Post_Search_Handler::__construct()` (at `/var/www/html/web/wp/wp-includes/rest-api/search/class-wp-rest-post-search-handler.php`) builds the valid subtypes list as:

```php
$this->subtypes = array_diff(
    array_values(
        get_post_types(
            array(
                'public'       => true,
                'show_in_rest' => true,
            ),
            'names'
        )
    ),
    array( 'attachment' )
);
```

This query filters on **`public => true`**. The `wce_e2e_test` post type has `public => false`, so it is never included in `$this->subtypes`, regardless of `exclude_from_search`. When the test submits `GET /wp/v2/search?subtype=wce_e2e_test`, the REST controller validates the subtype against `$this->subtypes` and returns:

```json
{
  "code": "rest_invalid_param",
  "message": "Invalid parameter(s): subtype",
  "data": {
    "status": 400,
    "params": {
      "subtype": "subtype[0] is not one of post, page, category, post_tag, and any."
    }
  }
}
```

This was verified directly against the running site (with mu-plugin deployed and PHP-FPM force-recreated with `WCE_E2E_FIXTURES=1`):

```bash
# Confirmed: WCE_E2E_FIXTURES=1 in the running php-fpm container
$ docker exec wce_premium_php_fpm env | grep WCE
WCE_E2E_FIXTURES=1
WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures

# Confirmed: wce_e2e_test is registered with public=0, exclude_from_search=0, show_in_rest=1
$ docker exec -e WCE_E2E_FIXTURES=1 wce_premium_php_cli wp eval \
  'global $wp_post_types; $type = get_post_type_object("wce_e2e_test"); echo "public=".(int)$type->public.", exc=".(int)$type->exclude_from_search.", show_in_rest=".(int)$type->show_in_rest."\n";' \
  --url=https://wp-component-editor.dev.tom-hopkins.com
found: public=0, exc=0, show_in_rest=1

# Confirmed: REST search STILL returns 400 even with mu-plugin active
$ curl -s -k "https://wp-component-editor.dev.tom-hopkins.com/wp-json/wp/v2/search?search=&subtype=wce_e2e_test&type=post&per_page=5"
{"code":"rest_invalid_param","message":"Invalid parameter(s): subtype","data":{"status":400,...}}
```

The `exclude_from_search => false` fix addresses a different constraint (`get_posts(['post_type' => 'any'])` query behavior) but has no effect on whether `/wp/v2/search?subtype=wce_e2e_test` accepts the subtype.

**Implication for generator-result-4.md's Layer 2 claim:**

The generator's note that "The `/wp/v2/search?type=post` endpoint returns posts of all types filtered by title; no `subtype=` filter, so the `wce_e2e_test` post is included regardless of the `exclude_from_search` status" is also **incorrect**. When no `subtype` is given, `WP_REST_Post_Search_Handler::search_items()` falls back to `$this->subtypes`, which is still the `public=true` set only. A `wce_e2e_test` post (non-public) would NOT appear in `/wp/v2/search?search=<title>&type=post` either.

### Correct Fix Direction for the Generator

There are two viable paths:

**Path A — mu-plugin fix (preferred, minimal blast radius):** Register `wce_e2e_test` with a WordPress filter that adds it to the REST search handler's valid subtypes. Use `rest_post_search_subtypes` filter (available since WP 5.5):

```php
add_filter('rest_post_search_subtypes', function ($subtypes) {
    $subtypes[] = 'wce_e2e_test';
    return $subtypes;
}, 10, 1);
```

This filter directly appends to the `$subtypes` array that the controller validates against. Combined with `exclude_from_search => false` (already added), this makes `/wp/v2/search?subtype=wce_e2e_test` return valid results and the `search_items` WP_Query will use `wce_e2e_test` as the post type.

**Path B — Post-type registration change:** Change `wce_e2e_test` to `'publicly_queryable' => true` in addition to `'public' => false` and add the `rest_post_search_subtypes` filter. (`publicly_queryable` alone does not affect the search handler constructor's `public=true` query — the filter is still required.)

**Path C — Spec-side change:** Change the spec to use a post type that IS public and IN the REST search handler's subtypes list (e.g., use `post` or `page` as the test post type). This avoids the mu-plugin change entirely but requires changing `kitchen-sink-premium.yaml` to use a standard post type instead of `wce_e2e_test`. This path is simpler but deviates from the existing fixture design.

**Recommended path: Path A** — one filter line in the mu-plugin, inside the `add_action('init', ...)` block, registered only when `WCE_E2E_FIXTURES=1`. No change to post-type properties; no change to fixture YAML; no change to spec logic.

### Post-Run Cleanup Verification

```
$ git status site/web/app/mu-plugins/
nothing to commit, working tree clean

$ git diff tests/e2e/fixtures/
--- a/tests/e2e/fixtures/sections/kitchen-sink-premium.yaml
+++ b/tests/e2e/fixtures/sections/kitchen-sink-premium.yaml
@@ -25,6 +25,8 @@ fields:
     handle: referenced_post
     type: post-object
     description: A single-post relational selector for kitchen-sink coverage
+    options:
+      post_type: wce_e2e_test

$ ls site/web/app/mu-plugins/ 2>/dev/null
bedrock-disallow-indexing/
bedrock-autoloader.php
```

**Cleanup assessment:**

- `git status site/web/app/mu-plugins/` — clean. globalTeardown removed the mu-plugin file. Pass.
- `ls site/web/app/mu-plugins/` — no leftover `wce-e2e-fixtures.php`. Pass.
- `git diff tests/e2e/fixtures/` — non-empty, shows `options.post_type: wce_e2e_test` added to `kitchen-sink-premium.yaml`. **This is a pre-existing uncommitted generator change from iter-2/3, NOT caused by the test dispatch.** The test run did not mutate any committed fixture file; this diff predates the eval dispatch and is part of the generator's deliverable. Not a cleanup failure.
- Leftover posts: `docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test` shows only the pre-seeded fixture post (id=346, "WCE E2E Fixture Post for post-object"). No "Spot Check Post …" posts remain. `afterEach` REST DELETE executed. Pass.

### Regression-Net Invariant Verification

**Skipped.** The regression-net invariant verification (revert `usePostSearch.ts` → rebuild → dispatch → expect FAIL → restore → rebuild → dispatch → expect PASS) requires the spec to pass in the baseline state. Since the spec FAILS on the restored (non-reverted) codebase, the invariant verification cannot produce meaningful evidence in this iteration — both the "reverted" and "restored" states would produce FAIL, and a pass on the restored state would not be achievable until the underlying REST search issue is fixed.

The regression-net invariant verification is deferred to the next iteration (iter-5) after the generator applies the correct fix.

---

## Errors

```yaml
errors:
  - check: browser
    command: >-
      npx playwright test --project=spot-check-premium --output=test-results/premium
      tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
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

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (314ms)
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.0s)

        1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 

          Error: Newly-created post "Spot Check Post 1779964538430" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

          expect(locator).toBeVisible() failed

          Locator: getByRole('option', { name: 'Spot Check Post 1779964538430' })
          Expected: visible
          Timeout: 15000ms
          Error: element(s) not found

          Call log:
            - waiting for getByRole('option', { name: 'Spot Check Post 1779964538430' })

          > 201 |     ).toBeVisible({ timeout: 15_000 });
                |       ^

        1 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3
        1 passed (24.9s)
```

---

## Phase 3: Qualitative Review

Skipped per evaluator rules — Phase 3 is only run when Phases 1 + 2 passed. The Playwright dispatch failed. Findings relevant to the failure are in the Phase 2 root-cause analysis above.

---

## Verdict

```yaml
verdict: iterate
iteration: 4
next_step: generator
```

**Summary for generator:**

The `exclude_from_search => false` fix applied in iter-4 is the wrong fix. The actual blocker is that `WP_REST_Post_Search_Handler` builds its valid-subtypes list from `get_post_types(['public' => true, 'show_in_rest' => true])` — it requires `public=true`. A `public=false` post type with only `exclude_from_search=false` is still rejected as an invalid subtype at REST parameter validation time (HTTP 400), before any WP_Query runs.

**Required fix:** Add a `rest_post_search_subtypes` filter to the mu-plugin (inside the `WCE_E2E_FIXTURES=1` env-gate and the `add_action('init', ...)` block) that appends `'wce_e2e_test'` to the valid subtypes array. This is a one-line filter:

```php
add_filter('rest_post_search_subtypes', function ($subtypes) {
    $subtypes[] = 'wce_e2e_test';
    return $subtypes;
}, 10, 1);
```

With this filter in place, `/wp/v2/search?subtype=wce_e2e_test` will accept the subtype, the `search_items` query will execute against `wce_e2e_test` posts, and the SearchCombobox dropdown will receive results. The spec and all other files remain unchanged.

Note: The generator's Layer 2 claim ("The `/wp/v2/search?type=post` endpoint returns posts of all types") was also verified as incorrect — without a subtype the handler also searches only `public=true` types. However, Layer 2 uses a title-match approach and the assertion may still pass via a different mechanism once Layer 1 is fixed; verify in iter-5.
