# Evaluator Result: e2e-6-1 (iter-3)

```yaml
# Mechanical Results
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

### Peer-dependency preflight

```
cd /data/projects/wp-component-editor/ && npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'
```
No output — no gaps. The previously documented `@types/node` peer advisory is still not emitted.

### Type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit

EXIT_CODE: 0
```

### Lint

```
> wp-component-editor@0.0.0 lint
> eslint .

EXIT_CODE: 0
```

### Test (Vitest)

111 test files, 1775 tests — all passed. Six `.spec.ts` files under `tests/e2e/free/` and
`tests/e2e/premium/` are not picked up by Vitest (excluded by existing config). EXIT_CODE: 0.

### Build

```
> wp-component-editor@0.0.0 build
> tsc -b && vite build

✓ built in 2.71s
EXIT_CODE: 0
```

---

## Phase 2: Browser Testing (Playwright Dispatch)

### Pre-dispatch F1 verification

`rg -n 'force-recreate' tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts`
confirmed force-recreate calls present in both files:

- `global-setup.ts:111` — `['compose', '-f', freeCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm']`
- `global-setup.ts:116` — same for premiumCompose
- `global-teardown.ts:50` — teardown symmetric reverse
- `global-teardown.ts:55` — same for premiumCompose

### Pre-flight

- `make up-all`: both sites already running — no-op (exit 0)
- `make isAccessible SITE=free`: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `make isAccessible SITE=premium`: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `npm run build:free`: exit 0, built in 2.57s
- `npm run build:premium`: exit 0, built in 2.66s
- `ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php`: rg exit 1 — no leftover mu-plugin

### Dispatch Results

#### spot-check-free

- **exit code: 1**
- **wall-clock: 33844ms** (under 120000ms budget)
- passed: 1 (setup-free authenticate)
- failed: 3

#### spot-check-premium

- **exit code: 1**
- **wall-clock: 35277ms** (under 120000ms budget)
- passed: 1 (setup-premium authenticate)
- skipped: 1 (spot-check-live-preview-fragment-update — createdPostId null / requestUtils issue)
- failed: 2

---

## Errors

```yaml
errors:
  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (467ms)
        ✘  2 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) (179ms)
        ✘  3 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) (173ms)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › clipboard entry persists section data across page navigations (29.6s)

        1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › clipboard entry persists section data across page navigations

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.get: 400 Bad Request
          Response text:
          0
          Call log:
            - → GET https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin-ajax.php?action=rest-nonce
              - user-agent: Playwright/1.59.1 (x64; manjaro unknown) node/24.9
              - accept: */*
              - accept-encoding: gzip,deflate,br
              - cookie: wordpress_test_cookie=WP%20Cookie%20check; wordpress_test_cookie=WP%20Cookie%20check
            - ← 400 Bad Request
              - cache-control: no-cache, must-revalidate, max-age=0, no-store, private
              - content-security-policy: frame-ancestors 'self';
              - content-type: text/html; charset=UTF-8
              - date: Fri, 08 May 2026 15:59:30 GMT
              - expires: Wed, 11 Jan 1984 05:00:00 GMT
              - referrer-policy: strict-origin-when-cross-origin
              - server: nginx/1.29.3
              - x-content-type-options: nosniff, nosniff
              - x-frame-options: SAMEORIGIN, SAMEORIGIN
              - x-robots-tag: noindex
              - x-xss-protection: 1; mode=block
              - transfer-encoding: chunked
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            58 |
            59 |     // ── Step 1: Create clipboard entry via REST (simulates copy on page 1) ───
          > 60 |     const created = await requestUtils.rest<ClipboardEntry>({
               |                     ^
            61 |       method: 'POST',
            62 |       path: '/wce/v1/clipboard',
            63 |       data: {
              at RequestUtils.setupRest (node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:48:2)
              at RequestUtils.rest (node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:111:3)
              at tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:60:21

          attachment #2: trace (application/zip)
          test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/trace.zip

        2) [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free)

          Error: page.goto: net::ERR_NETWORK_CHANGED at https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=content-type&action=create
          Call log:
            - navigating to "https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=content-type&action=create", waiting until "load"

            46 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
            47 |     // Navigate to the Create New Content Type page.
          > 48 |     await admin.visitAdminPage(
               |                 ^
            49 |       'admin.php',
            50 |       'page=wce-config-edit&type=content-type&action=create',
            51 |     );
              at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:23:18)
              at tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:48:17

          attachment #2: trace (application/zip)
          test-results/spot-check-post-type-yaml--714e7-ted-structure-to-disk-free--spot-check-free/trace.zip

        3) [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free)

          Error: page.goto: net::ERR_NETWORK_CHANGED at https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create
          Call log:
            - navigating to "https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create", waiting until "load"

            53 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
            54 |     // Navigate to the Create New Section page.
          > 55 |     await admin.visitAdminPage(
               |                 ^
            56 |       'admin.php',
            57 |       'page=wce-config-edit&type=section&action=create',
            58 |     );
              at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:23:18)
              at tests/e2e/free/spot-check-section-yaml-save.spec.ts:55:17

          attachment #2: trace (application/zip)
          test-results/spot-check-section-yaml-sa-13097-pected-fields-to-disk-free--spot-check-free/trace.zip

        3 failed
        1 passed (33.2s)
      spot-check-free wall-clock: 33844ms
      spot-check-free exit code: 1

  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-premium"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (645ms)
      [SectionEditor] Container 0: Missing required elements
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) (1.6s)
        -  4 [spot-check-premium] › tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:57:3 › premium build renders preview panel on post edit screen when preview is enabled
        ✘  3 [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) (30.1s)

        1) [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › saves post-type YAML and writes expected structure to disk (premium)

          Test timeout of 30000ms exceeded.

          Error: locator.fill: Target page, context or browser has been closed
          Call log:
            - waiting for getByLabel('File Path')

            83 |     );
            84 |
          > 85 |     await page.getByLabel('File Path').fill(fileName);
               |                                        ^

            at tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:85:40

          attachment #2: trace (application/zip)
          test-results/spot-check-post-type-yaml--18683--structure-to-disk-premium--spot-check-premium/trace.zip

        2) [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › saves section YAML and preserves premium field types through round-trip (premium)

          Error: expect(received).toContain(expected) // indexOf

          Expected substring: "label: Spot Check Premium"
          Received string:    "label: 'Spot Check Premium'
          handle: spot-check-premium-1778256002629
          templatePath: blocks.spot-check-premium-1778256002629
          category: content
          fields: []
          "

            66 |     const yaml = fs.readFileSync(yamlPath, 'utf-8');
            67 |     expect(yaml).toContain(`handle: ${handle}`);
          > 68 |     expect(yaml).toContain('label: Spot Check Premium');
               |                  ^
            69 |     expect(yaml).toContain('category: content');
            70 |

          attachment #2: trace (application/zip)
          test-results/spot-check-section-yaml-sa-8c8a2-through-round-trip-premium--spot-check-premium/trace.zip

        2 failed
        1 skipped
        1 passed (34.6s)
      spot-check-premium wall-clock: 35277ms
      spot-check-premium exit code: 1
```

---

## Post-Run Cleanup Verification

### After spot-check-free

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty — no output)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php
```

### After spot-check-premium

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty — no output)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php

git status tests/e2e/fixtures/:
On branch main
nothing to commit, working tree clean
```

Cleanup invariant: **CLEAN** on both runs. No leftover `wce-e2e-fixtures.php`. No theme drift. No fixture YAML drift.

---

## Trace Artefact Verification

`trace: 'retain-on-failure'` confirmed active. All five failures (3 free + 2 premium) produced `trace.zip` attachments (paths listed in error output above). The free run's traces were overwritten when the premium run started (Playwright clears `test-results/` at start). Premium traces are live on disk.

---

## F1/F2/F3 Status Assessment

### F1 — Env-var propagation: PARTIALLY resolved, new race condition introduced

The force-recreate logic IS present and IS firing — both Playwright dispatches show the containers being recreated:

```
Container wce_free_php_fpm Recreate
Container wce_free_php_fpm Recreated
Container wce_free_php_fpm Starting
Container wce_free_php_fpm Started
Container wce_premium_php_fpm Recreate
...
```

Manual verification confirms env vars ARE set inside the containers after force-recreate:
```
docker exec wce_free_php_fpm env | rg WCE_E2E
WCE_E2E_FIXTURES=1
WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures
```

Evidence that F1 is working for the premium site: the premium `spot-check-section-yaml-save` reached Layer 2 — the YAML file was written to `tests/e2e/fixtures/sections/spot-check-premium-1778256002629.yaml` (the `fs.existsSync` passed, `readFileSync` read content). F1's core fix is confirmed working.

However, the free site save-path specs fail with `net::ERR_NETWORK_CHANGED` (error 2 and 3 in spot-check-free), which is a NEW failure mode not present in iter-2. In iter-2, these failed with `strpos(): Passing null` (PHP deprecation). The change from PHP-level deprecation to network-level connection failure indicates the PHP-FPM container IS restarting (env vars are now in play) but **the container's socket is not ready by the time the spec tests navigate**. The `ERR_NETWORK_CHANGED` fires within ~170ms of the spec starting (very fast failure), consistent with a connection-refused or mid-restart state on the PHP-FPM socket listener.

Root cause: `globalSetup` Step 4 calls `docker compose up -d --force-recreate php-fpm` and returns when Docker reports "Started". But PHP-FPM takes 1–2 additional seconds to bind its UNIX socket after the container is reported started. The `setup-free` authenticate test (467ms) completes after the force-recreate but the authentication request may hit nginx cache or the brief FPM startup window. The actual spec tests, which run concurrently with 3 workers immediately after setup-free, navigate to admin pages within the first 170ms and race with the FPM socket bind.

**This is a new finding F4: no readiness poll after force-recreate.** The fix requires a health poll loop after the force-recreate calls (e.g., retry `make isAccessible` until both sites are healthy, or a dedicated PHP-FPM socket poll) before `globalSetup` exits.

### F2 — requestUtils nonce request returns 400: NOT resolved

The clipboard spec continues to fail with the identical error to iter-2:
```
GET /wp/wp-admin/admin-ajax.php?action=rest-nonce → 400, body "0"
cookie: wordpress_test_cookie=WP%20Cookie%20check (only — no wordpress_logged_in)
```

The auth files WERE regenerated (timestamps confirm: `free.json` at 15:59, `premium.json` at 17:00). Inspecting `playwright/.auth/free.json`, the `wordpress_logged_in_*` cookies ARE present with the correct domain and both `/` and `/wp/` paths. The storageState is correct.

The 400 is caused by `requestUtils`'s separate `APIRequestContext` not sending the `wordpress_logged_in` cookie when it makes the AJAX nonce request. The request headers show only `wordpress_test_cookie`. This means `requestUtils.setupRest()` is constructing its own HTTP request context without the browser's session cookies, and that separate context's cookie jar does not contain the `wordpress_logged_in` cookie.

This is a structural issue with how `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setup({ storageStatePath })` populates its `APIRequestContext`. The fix likely requires using `page.request` (which shares the browser context's cookies) rather than the separate `requestUtils` HTTP context for the clipboard REST calls. This is a **spec authoring fix** in `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`.

### F3 — PHP strpos() deprecation: status changed, not confirmed resolved

In iter-2, both free save-path specs failed with `strpos(): Passing null to parameter #1`. In iter-3, they fail with `net::ERR_NETWORK_CHANGED` instead. The deprecation error would have required the PHP-FPM container to be running and serving the request (to emit the deprecation). The network error fires before PHP serves anything. We therefore cannot confirm F3 is resolved — it may be resolved (F1 routing ConfigLoader to the fixture path), or it may still be present but masked by the earlier F4 failure. F3's status is **unknown pending F4 fix**.

---

## New Findings

### F4 — No readiness poll after force-recreate in globalSetup (HARD)

**Root cause**: `globalSetup` Step 4 calls `docker compose up -d --force-recreate php-fpm` for both containers. `execFileSync` returns when Docker exits 0 ("Started"), but PHP-FPM needs 1–2 seconds to fully bind its socket. The spec tests begin within ~170ms of `setup-free` completing and race with the socket bind.

**Symptom**: `net::ERR_NETWORK_CHANGED` on both free save-path specs at ~170ms elapsed. This is a network-level connection failure before PHP serves any response — distinct from iter-2's PHP-level `strpos()` deprecation.

**Required fix**: after the two `execFileSync` force-recreate calls in `globalSetup`, add a readiness poll that retries `make isAccessible SITE=free` and `make isAccessible SITE=premium` in a retry loop (e.g., max 10 retries × 500ms backoff) before globalSetup exits. The poll should retry, not just call once — a single `make isAccessible` call immediately after `execFileSync` may succeed by hitting nginx (which is still running) while PHP-FPM is still binding its socket. The poll should use `execSync` with a small sleep or a TCP connect check against the PHP-FPM socket path (e.g., via `waitForLocalhost` or a retry loop on HTTP status).

**Alternative**: use `docker compose up --wait` if the compose file defines a healthcheck on the php-fpm service. This would block until the healthcheck passes rather than requiring a separate retry loop.

**Affects**: `spot-check-free` (both free save-path specs — section-yaml-save and post-type-yaml-save). Also likely affects `spot-check-premium` post-type-yaml-save (different symptom — "Target page, context or browser has been closed" after visitAdminPage navigated — could be a PHP crash caused by a partially-ready FPM pool).

### F5 — Spec assertion YAML quoting mismatch in premium section-yaml-save (HARD)

**Location**: `tests/e2e/premium/spot-check-section-yaml-save.spec.ts:68`

**Observed**: The YAML serializer writes labels containing spaces as `label: 'Spot Check Premium'` (single-quoted form). The spec asserts:
```ts
expect(yaml).toContain('label: Spot Check Premium');
```

But the actual file contains:
```
label: 'Spot Check Premium'
```

**F1 status confirmation**: This failure confirms F1 is working for the premium site — the YAML was written (Layer 1 success notice visible, file exists, handle assertion passed). The only failure is the label assertion quoting mismatch.

**Required fix**: Change the assertion to match the actual YAML serializer output. Either:
```ts
expect(yaml).toContain("label: 'Spot Check Premium'");
```
or use a regex that handles both quoted and unquoted forms. Verify what the YAML serializer emits for label values in other specs (e.g., free section spec) to ensure the fix is consistent.

**Check the free section spec too**: `tests/e2e/free/spot-check-section-yaml-save.spec.ts` has a similar label assertion. Verify it would pass or fail with the same quoting behavior (the free spec fails before reaching Layer 2 due to F4, so we can't confirm from this run — but the authoring pattern is the same and likely has the same bug).

---

## Qualitative Code Review

Phase 3 is not run in full since browser tests failed. However, the premium section-yaml-save failure surfaced a spec authoring correctness issue (F5 above). The iter-1/iter-2 qualitative dimensions (independent-spec discipline, multi-layer assertion architecture, POM boundaries, fixture-isolation, cross-source schema parity) remain as reported in iter-1 and iter-2 — no regressions introduced in iter-3 (the only iter-3 changes are in `global-setup.ts` and `global-teardown.ts`, not in spec files).

---

## Verdict

```yaml
verdict: fail
iteration: 3
```

**Verdict rationale**: This is iteration 3. The prompt rule is explicit: "On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`." Both Playwright dispatches exit non-zero with genuine spec failures.

**Failure inventory at iteration 3:**

| Finding | Status | Nature |
|---|---|---|
| F1 (env-var propagation) | Partially resolved — env vars reach containers, but F4 race condition masks success on free site | Fixed mechanism, new side-effect |
| F2 (requestUtils 400 on nonce) | NOT resolved — storageState cookies are present but `requestUtils` separate context doesn't send them | Spec authoring fix needed |
| F3 (PHP strpos deprecation) | Unknown — masked by F4's earlier network failure | Status unknown |
| F4 (no readiness poll after force-recreate) | NEW — introduced by F1 fix | globalSetup fix needed |
| F5 (YAML quoting mismatch in premium section assertion) | NEW — identified from first Layer-2-reaching run | Spec assertion fix needed |

**Wall-clock budgets**: Both projects under 120000ms (33844ms free, 35277ms premium). Budget not the issue.

**Cleanup invariant**: CLEAN after both dispatches. No mu-plugin residue, no theme drift, no fixture YAML drift.

The task requires a documentation step. The implementation is not yet pass-eligible; F2 and F4 and F5 are unresolved concrete failures that prevent all six specs from passing. The human should review this result and determine the path forward (a new task, additional iterations outside the Praxis iteration guardrail, or direct remediation).
