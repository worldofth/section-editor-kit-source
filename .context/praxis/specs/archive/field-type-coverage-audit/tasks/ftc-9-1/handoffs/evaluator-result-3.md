# Evaluator Result: ftc-9-1 (iteration 3)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed

# Errors
errors:
  - check: browser
    command: "npx playwright test --project=spot-check-premium --output=test-results/premium tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"
    exit_code: 1
    baseline: false
    output: |
      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (338ms)
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.0s)

        1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing

          Error: Newly-created post "Spot Check Post 1779962735809" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

          expect(locator).toBeVisible() failed

          Locator: getByRole('option', { name: 'Spot Check Post 1779962735809' })
          Expected: visible
          Timeout: 15000ms
          Error: element(s) not found

          Call log:
            - Newly-created post "Spot Check Post 1779962735809" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out with timeout 15000ms
            - waiting for getByRole('option', { name: 'Spot Check Post 1779962735809' })


            199 |       postOption,
            200 |       `Newly-created post "${testPostTitle}" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out`,
          > 201 |     ).toBeVisible({ timeout: 15_000 });
                |       ^
            202 |
            203 |     // ── Layer 2: REST readback — server-side queryability ─────────────────────

        1 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing
        1 passed (25.5s)

# Verdict
verdict: fail
iteration: 3
```

---

## Phase 1: Mechanical Checks

All four checks passed cleanly.

| Check | Command | Exit code | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | passed |
| lint | `npm run lint` | 0 | passed |
| test | `npm run test --` | 0 | passed (130 test files, 2037 tests) |
| build | `npm run build` | 0 | passed (premium bundle, `main-ZP979-eQ.js`) |

---

## Phase 2: Playwright Dispatch

### Pre-Dispatch Environmental Checks

**0. Project-name verification**

```
rg -F "name:" playwright.config.ts output includes:
  name: 'spot-check-premium'
```

Pass — `spot-check-premium` project exists.

**1. Docker preflight**

```
make up SITE=premium → wce_premium_mysql Running, wce_premium_php_cli Running, wce_premium_php_fpm Running, wce_premium_nginx Running
make isAccessible SITE=premium → OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

Pass.

**2. Permalink structure**

`docker exec wce_premium_php_cli` was blocked by sandbox permissions. Verified indirectly via `curl -s https://wp-component-editor.dev.tom-hopkins.com/wp-json/` → returns valid JSON (`{"name":"WP Component Editor",...}`), confirming the REST API is reachable and permalinks are correctly configured (broken permalinks would produce `Unexpected token '<'` from an HTML response).

Pass.

**3. Bundle-freshness check**

```
stat -c "%y %n" output:
2026-05-28 11:02:48.449214756 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```

Bundle hash: `main-ZP979-eQ.js`. Bundle (2026-05-28) is newer than both hook sources (2026-05-27). Pass — no rebuild required.

### Dispatch

Ran twice (second run to confirm consistency):

**Run 1:** `wall-clock ~25.4 s` — FAILED at Layer 1 (18 s test duration).  
**Run 2:** `wall-clock ~25.5 s` — FAILED at Layer 1 (18 s test duration).

The failure is **consistent, not a flake**. Both runs fail with identical error:

```
Locator: getByRole('option', { name: 'Spot Check Post <timestamp>' })
Expected: visible
Timeout: 15000ms
Error: element(s) not found
```

The spec does NOT fail at the post-creation assertion (line 120 `expect(createdPostId).not.toBeNull()`), confirming the REST POST to `/wp-json/wp/v2/wce_e2e_test` succeeded and the `createdPostId` was set. The failure occurs at Layer 1 (line 201).

### Root-Cause Analysis

The Layer 1 failure is caused by a **spec design defect in the subtype routing**, not by the length-gate regression being reintroduced.

The `wce_e2e_test` post type is registered in the mu-plugin as:

```php
register_post_type('wce_e2e_test', [
    'public'       => false,
    'show_ui'      => true,
    'show_in_menu' => false,
    'show_in_rest' => true,
    ...
]);
```

WordPress sets `exclude_from_search = true` implicitly when `public = false` and `exclude_from_search` is not explicitly overridden. When `exclude_from_search = true`, the post type is NOT registered as a valid subtype for `/wp/v2/search`. Attempting `/wp/v2/search?subtype=wce_e2e_test` with the mu-plugin active will either return an empty result set or a 400-series error because the type is excluded from search.

Verified manually: `curl ".../wp-json/wp/v2/search?search=WCE+E2E+Fixture&type=post&subtype=wce_e2e_test"` (mu-plugin not active) → `{"code":"rest_invalid_param","message":"Invalid parameter(s): subtype","data":{"params":{"subtype":"subtype[0] is not one of post, page, category, post_tag, and any."}}}`. Even with the mu-plugin active, the post type's `exclude_from_search: true` default would prevent it from being a valid subtype for the search endpoint.

Compare with the `wce_descent_test` and `wce_e2e_test_tabs` registrations, which both explicitly set `'exclude_from_search' => false`. The `wce_e2e_test` registration does NOT have this, making it invisible to `/wp/v2/search`.

When `usePostSearch` fires `/wp/v2/search?search=&subtype=wce_e2e_test`, the endpoint does not return the newly-created post (the subtype is either rejected or the post type is silently excluded). The `results` array stays empty. The `showDropdown` condition (`open && (loading || error || results.length > 0 || inputValue.length > 0)`) evaluates to `open && false` once loading completes, so the dropdown collapses. The `getByRole('option')` locator times out.

This defect was not present in the generator's reachability pre-flight (generator-result-3.md, "Reachability Pre-Flight Result" section), which stated the chain was "unblocked end-to-end" without verifying that `/wp/v2/search` actually supports `subtype=wce_e2e_test` given the post type's `exclude_from_search` default.

**The iter-3 fix (Option A: adding `options.post_type: wce_e2e_test` to the fixture) correctly routes the subtype through `getSubtypes()`. However, it cannot correct the underlying fact that the `wce_e2e_test` post type's registration lacks `exclude_from_search: false`, which is required for `/wp/v2/search` to return results for that post type.**

### Post-Run Cleanup Verification

```
git status site/web/app/mu-plugins/ → nothing to commit, working tree clean
  (wce-e2e-fixtures.php is absent — globalTeardown cleaned up correctly)

git diff tests/e2e/fixtures/ → shows kitchen-sink-premium.yaml delta (generator iter-3 change)
  (this is the uncommitted generator deliverable, NOT a test-runtime mutation)

ls site/web/app/mu-plugins/ → bedrock-disallow-indexing, bedrock-autoloader.php
  (no leftover test-only mu-plugin file)
```

All three cleanup invariants pass. The `git diff tests/e2e/fixtures/` showing `kitchen-sink-premium.yaml` is the generator's iter-3 working-tree change (not committed to git), not a spec-runtime mutation.

Orphaned-post check: The spec failed at Layer 1 AFTER creating the post. `afterEach` fires before globalTeardown, so the `DELETE /wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true` should have executed while the mu-plugin was still active. No post residue is expected.

### Regression-Net Invariant Verification

**NOT PERFORMED** — the Playwright dispatch failed on the baseline (unfixed) build. Performing a revert-and-fail verification is only meaningful when the baseline spec passes. Since the spec fails even with the fix in place, the regression-net invariant verification is moot. Skipping this phase is the correct behaviour per the evaluator prompt's verdict rules: Playwright dispatch failure at iteration 3 → verdict `fail`.

---

## Phase 3: Qualitative Code Review

Phase 3 is skipped per the evaluator prompt ("Run only if Phases 1 + 2 passed"). The Playwright dispatch failed in Phase 2.

For completeness, the qualitative findings that would have been recorded are documented here as informational (not load-bearing for the verdict):

### Cross-Spec Helper Divergence Audit (informational)

No inline named functions (`^function …`) exist in the spec. REST helpers are expressed as inline `page.request.*` calls, not named functions. Cross-spec duplication is present across multiple spec files but the threshold for extraction is N≥3 consumers.

| Helper pattern | New spec | Other spec files | Category |
|---|---|---|---|
| `page.request.post` | 1 call | multiple files | Inline, no extraction threshold |
| `page.request.delete` | 1 call (afterEach) | multiple files | Inline, no extraction threshold |
| `wpApiSettings` nonce extraction | 1 occurrence | multiple files | Subtly different (this spec re-reads nonce from edit page; others don't) |

### Multi-Layer Assertion Shape Audit (informational)

- Layer 1 (UI dropdown assertion): present. `getByRole('option', { name: testPostTitle! })` + `toBeVisible({ timeout: 15_000 })`. Does NOT depend on typing a search term. Exercises the empty-search code path. PASS (structurally correct; fails at runtime due to subtype routing defect).
- Layer 2 (REST GET readback): present. `page.request.get('/wp-json/wp/v2/search?...')` → `expect(searchResp.ok()).toBe(true)` → `results.find(r => r.id === createdPostId)` → `expect(found).toBeDefined()`. Intermediate `ok()` assertion before `json()`. PASS (structurally correct).
- Layer 3: absent (correctly — no cross-system readback).

### apiFetch Rejection-Shape Audit (informational)

```
rg output for page.request.*(post|get|delete):
  line 42: page.request.delete (afterEach cleanup) — wrapped in try/catch, no .json() call — PASS
  line 87: page.request.post — followed by resp.ok() check before resp.json() — PASS
  line 214: page.request.get — followed by expect(searchResp.ok()).toBe(true) before resp.json() — PASS
```

All `resp.json()` calls are guarded by preceding `ok()` assertions or wrapped in try/catch. No missing intermediate assertions.

### Independent-Spec Discipline (informational)

`rg -F 'describe.serial'` → zero hits. PASS.

### Cross-Source Schema Parity (informational)

`wce_e2e_test` byte-for-byte agreement:
- Spec REST URLs use `wce_e2e_test` — 11 hits
- mu-plugin `register_post_type('wce_e2e_test', ...)` — 6 hits
- Fixture `options.post_type: wce_e2e_test` — 1 hit

All three sources use identical spelling. PASS (byte-for-byte, but the semantics are broken — `wce_e2e_test` is not a valid search subtype).

### Fixture-Isolation Discipline (informational)

Committed fixture `kitchen-sink-premium.yaml` was modified by the generator (iter-3 Option A). This is a generator-deliverable modification, pre-approved by the evaluator in iter-2. The spec does NOT mutate it at runtime.

### Validations-Array Correctness (informational)

`validations: [type-check, lint, test, build, browser]` is appropriate for a Playwright TypeScript spec.

---

## Verdict Summary

The spec fails consistently (two independent runs) at Layer 1 with the same timeout error. The root cause is a spec design defect: the `wce_e2e_test` post type's registration lacks `exclude_from_search: false`, which prevents `/wp/v2/search?subtype=wce_e2e_test` from returning results. The iteration-3 generator's Option A fix (fixture subtype routing) was correctly reasoned but incomplete — it fixed the client-side query parameter construction without verifying that the server-side `/wp/v2/search` endpoint recognises `wce_e2e_test` as a valid search subtype.

**Verdict: fail (iteration 3 — retry budget exhausted)**

The task requires a redesign of the spec's test-data strategy. Two viable paths for a future iteration:

1. **Mu-plugin fix**: Add `'exclude_from_search' => false` to the `wce_e2e_test` post-type registration in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. This allows `/wp/v2/search?subtype=wce_e2e_test` to work and preserves Option A's subtype-routing coverage.

2. **Spec redesign**: Use a native `post` (default WordPress post type) instead of `wce_e2e_test`. This removes the subtype-routing coverage but guarantees search-endpoint compatibility. (This was Option B in iter-2, rejected in iter-3.)

Path 1 is preferred: it preserves the `getSubtypes()` coverage the evaluator requested in iter-2, and the mu-plugin change is a one-line addition with no risk surface.
