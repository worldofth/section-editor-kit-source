# Evaluator Result: e2e-6-1 (iter-2)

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
`cd /data/projects/wp-component-editor/ && npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'`
No output — no new gaps. The previously documented `@types/node` peer advisory is no longer emitted.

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
111 test files, 1775 tests — all passed. The six new `.spec.ts` files are not picked up by Vitest (they live under `tests/e2e/free/` and `tests/e2e/premium/`, outside Vitest's include pattern). The `tests/e2e/shared/triage-summariser.test.ts` (14 tests) continues to pass. EXIT_CODE: 0.

### Build
```
> wp-component-editor@0.0.0 build
> tsc -b && vite build
✓ built in 2.82s
EXIT_CODE: 0
```

---

## Phase 2: Browser Testing (Playwright Dispatch)

### Pre-flight
- `make up-all`: both sites already running — no-op (exit 0)
- `make isAccessible SITE=free`: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `make isAccessible SITE=premium`: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `npm run build:free`: exit 0, built in 2.59s
- `npm run build:premium`: exit 0, built in 2.64s
- `ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php`: rg exit 1 — no leftover mu-plugin

### Dispatch Results

#### spot-check-free
- **exit code: 1**
- **wall-clock: 31679ms** (under 120000ms budget)
- passed: 1 (setup-free authenticate)
- failed: 3

#### spot-check-premium
- **exit code: 1**
- **wall-clock: 32697ms** (under 120000ms budget)
- passed: 1 (setup-premium authenticate)
- skipped: 1 (spot-check-live-preview-fragment-update — createdPostId null, test.skip triggered)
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

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (231ms)
        ✘  2 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) (1.0s)
        ✘  3 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) (1.0s)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › clipboard entry persists section data across page navigations (29.5s)

        1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › spot-check-clipboard-between-pages (free) › clipboard entry persists section data across page navigations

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
              - date: Fri, 08 May 2026 15:41:40 GMT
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

        2) [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free)

          Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

            46 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
            47 |     // Navigate to the Create New Content Type page.
          > 48 |     await admin.visitAdminPage(
               |     ^
            49 |       'admin.php',
            50 |       'page=wce-config-edit&type=content-type&action=create',
            51 |     );
              at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:41:9)
              at tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:48:5

          attachment #2: trace (application/zip)
          test-results/spot-check-post-type-yaml--714e7-ted-structure-to-disk-free--spot-check-free/trace.zip

        3) [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free)

          Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

            53 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
            54 |     // Navigate to the Create New Section page.
          > 55 |     await admin.visitAdminPage(
               |     ^
            56 |       'admin.php',
            57 |       'page=wce-config-edit&type=section&action=create',
            58 |     );
              at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:41:9)
              at tests/e2e/free/spot-check-section-yaml-save.spec.ts:55:5

          attachment #2: trace (application/zip)
          test-results/spot-check-section-yaml-sa-13097-pected-fields-to-disk-free--spot-check-free/trace.zip

        3 failed
          [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › clipboard entry persists section data across page navigations
          [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free)
          [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free)
        1 passed (30.9s)
      spot-check-free wall-clock: 31679ms
      spot-check-free exit code: 1

  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-premium"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (233ms)
      [SectionEditor] Container 0: Missing required elements
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) (1.7s)
        -  3 [spot-check-premium] › tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:57:3 › spot-check-live-preview-fragment-update (premium) › premium build renders preview panel on post edit screen when preview is enabled
        ✘  4 [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) (30.6s)

        1) [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium)

          Test timeout of 30000ms exceeded.

          Error: page.goto: Target page, context or browser has been closed
          Call log:
            - navigating to "https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=content-type&action=create", waiting until "load"


            78 |   }) => {
            79 |     // ── Layer 1: UI ──────────────────────────────────────────────────────────
          > 80 |     await admin.visitAdminPage(
               |                 ^
            81 |       'admin.php',
            82 |       'page=wce-config-edit&type=content-type&action=create',
            83 |     );
              at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:23:18)
              at tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:80:17

          attachment #2: trace (application/zip)
          test-results/spot-check-post-type-yaml--18683--structure-to-disk-premium--spot-check-premium/trace.zip

        2) [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium)

          Error: expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: false

            63 |     // ── Layer 2: On-disk YAML ────────────────────────────────────────────────
            64 |     // Verify the file was written at the fixture path (not the shipping theme).
          > 65 |     expect(fs.existsSync(yamlPath)).toBe(true);
               |                                     ^
            66 |     const yaml = fs.readFileSync(yamlPath, 'utf-8');
            67 |     expect(yaml).toContain(`handle: ${handle}`);
            68 |     expect(yaml).toContain('label: Spot Check Premium');
              at tests/e2e/premium/spot-check-section-yaml-save.spec.ts:65:37

          attachment #2: trace (application/zip)
          test-results/spot-check-section-yaml-sa-8c8a2-through-round-trip-premium--spot-check-premium/trace.zip

        2 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › saves post-type YAML and writes expected structure to disk (premium)
          [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › saves section YAML and preserves premium field types through round-trip (premium)
        1 skipped
        1 passed (32.1s)
      spot-check-premium wall-clock: 32697ms
      spot-check-premium exit code: 1
```

---

## Post-Run Cleanup Verification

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

Cleanup invariant: **CLEAN**. No leftover `wce-e2e-fixtures.php`. No theme drift. `git status tests/e2e/fixtures/` also clean — no fixture YAML drift.

---

## Trace Artefact Verification

`trace: 'retain-on-failure'` is confirmed active in `playwright.config.ts` — the three failures in `spot-check-free` each emitted `trace.zip` attachments (listed in failure output above). The two failures in `spot-check-premium` both have `trace.zip` at:

- `test-results/spot-check-post-type-yaml--18683--structure-to-disk-premium--spot-check-premium/trace.zip`
- `test-results/spot-check-section-yaml-sa-8c8a2-through-round-trip-premium--spot-check-premium/trace.zip`

The free project's `test-results/` directories were overwritten when the premium run started (Playwright clears `test-results/` at the start of each run). This is expected Playwright behavior. The traces were generated during the free run and referenced in the output but no longer on disk.

---

## Root Cause Analysis

### The env-var propagation gap is not resolved

The generator's iter-2 deliverable added the volume mount (`../../tests/e2e/fixtures:/var/www/e2e-fixtures`) to both docker-compose files and changed `globalSetup.ts` to set `FIXTURES_PATH = '/var/www/e2e-fixtures'`. The volume mount is confirmed live:

```
docker exec wce_free_php_fpm ls /var/www/e2e-fixtures
→ post-types, sections, views
```

However, the env-var propagation mechanism relies on this chain: **runner `process.env` → container startup `environment:` block → PHP-FPM pool `env[]` directive → `getenv()` in PHP**. This chain works at **container startup time only**. When `make up-all` started the containers, `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` were not set in the host shell, so both containers were started with `WCE_E2E_FIXTURES=` (empty).

When `globalSetup` runs during `npx playwright test`, it calls `process.env['WCE_E2E_FIXTURES'] = '1'` — this changes the runner's Node.js process environment. But the already-running PHP-FPM containers cannot retroactively pick up this change. Docker inspects confirm both containers have `WCE_E2E_FIXTURES=` baked in:

```
docker inspect wce_free_php_fpm --format='{{range .Config.Env}}{{println .}}{{end}}' | rg WCE_E2E
→ WCE_E2E_FIXTURES=
→ WCE_E2E_FIXTURES_PATH=
```

Therefore `getenv('WCE_E2E_FIXTURES')` returns `''` inside PHP during every test request, the mu-plugin returns early (`if (getenv('WCE_E2E_FIXTURES') !== '1') return;`), the `wpce/theme_directory` filter is never installed, and the `wce_e2e_test` post type is never registered.

**Consequence per test:**

| Test | Failure Mode | Root Cause |
|---|---|---|
| free/section-yaml-save | PHP deprecation in `admin.visitAdminPage()` | `strpos(): Passing null` in `wp-includes/functions.php:7374`, triggered when loading WCE config page on free site (mu-plugin inert; WCE falls back to shipping config which may produce a null path) |
| free/post-type-yaml-save | Same PHP deprecation | Same — config page load fails on free site |
| free/clipboard | `requestUtils.rest()` 400 on nonce request | `GET /wp/wp-admin/admin-ajax.php?action=rest-nonce` returns 400 (body: `0`); session cookies from `playwright/.auth/free.json` are not valid for this nonce endpoint (possible cookie/session mismatch with the new `/wp/` baseURL) |
| premium/section-yaml-save | Layer 2 fails: `fs.existsSync(yamlPath)` → false | Layer 1 passes (UI shows "Config saved successfully.") but PHP writes to shipping theme path, not fixture path, because mu-plugin filter is inactive |
| premium/post-type-yaml-save | `admin.visitAdminPage()` "Target page closed" | `beforeEach` REST call to `POST /wp/v2/wce_e2e_test` fails silently (post type not registered); the resulting error corrupts the browser context, causing `visitAdminPage` to fail |
| premium/live-preview | Skipped (createdPostId null) | Same cause as above — `wce_e2e_test` post type not registered, `beforeEach` catch sets `createdPostId = null` |

### New failure on free/clipboard (400 on nonce endpoint)

In iter-1, the clipboard spec failed with 404 on `/wp-login.php`. In iter-2, it fails with 400 on `admin-ajax.php?action=rest-nonce`. This is a new failure mode introduced by the baseURL change. Analysis: `requestUtils` uses the cached `storageState` from `playwright/.auth/free.json`, which contains a `nonce` and a `rootURL`. The `rootURL` in the storage state is `https://free.wp-component-editor.dev.tom-hopkins.com/index.php?rest_route=/` (pretty permalinks off form). The `requestUtils.setupRest()` method makes a GET to `admin-ajax.php?action=rest-nonce` to fetch a fresh nonce. The 400 response (body `0`) indicates WordPress is rejecting the request — the session cookies sent with the request are `wordpress_test_cookie` only (no `wordpress_logged_in` cookie included in this particular AJAX request), which WordPress rejects as unauthenticated. The `storageState` cookies may need refresh, or the nonce endpoint behavior differs with the `/wp/` baseURL cookie paths.

### PHP deprecation on free site (not premium)

The free site (plugin: `wp-component-editor`) and premium site (plugin: `wp-component-editor-pro`) appear to have different code paths when rendering the WCE config editor admin page. The PHP deprecation fires on the free site navigation but not on the premium site. The `strpos(): Passing null` in `wp-includes/functions.php:7374` is triggered by the WCE plugin passing a null string to `strpos()`. This is likely in the free plugin's ConfigLoader or AdminPages when the fixture path is not mounted (the WCE config discovers no `.wce.yml` and returns null from a path construction). This is a PHP 8.x deprecation (strict typing); the premium build may handle the null case differently or go through a different code path.

---

## Qualitative Code Review

### Phase 3 scope

Per prompt instructions, Phase 3 runs ONLY if mechanical checks AND browser tests pass. Mechanical checks passed but browser tests failed, so Phase 3 qualitative review is not required. However, the iter-1 qualitative review was clean on all dimensions (independent-spec discipline, multi-layer assertions, cross-source schema parity, fixture-isolation, POM boundaries, Acceptance Reasoning), and the six spec files are **unchanged from iter-1**. No new spec files were introduced in iter-2. The only code changes in iter-2 are `playwright.config.ts`, `docker/free-site/docker-compose.yml`, `docker/premium-site/docker-compose.yml`, and `tests/e2e/shared/global-setup.ts` — none are spec files.

For completeness, confirming the unchanged qualitative dimensions:
- `rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` — zero matches. PASS.
- `ls tests/e2e/shared/pages/` — directory does not exist. PASS.
- `ls tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` — exists. PASS.
- `rg -F "live-preview" tests/e2e/free/` — zero matches. PASS.

---

## Findings for Generator (iter-3)

### F1 — Env-var propagation is runtime-dead: containers must be started with WCE_E2E_FIXTURES pre-set (HARD)

**Root cause**: `globalSetup` sets `process.env['WCE_E2E_FIXTURES'] = '1'` in the Playwright runner process. This does not propagate to already-running Docker containers. The containers read `${WCE_E2E_FIXTURES:-}` from the host shell **at startup time** (when `docker compose up` was run). To reach PHP-FPM, `WCE_E2E_FIXTURES=1` must be set in the host shell BEFORE running `docker compose up`, so it gets baked into the container's environment at creation time.

**Required fix**: `globalSetup` must ensure the PHP-FPM containers are running with `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures`. The only way to achieve this without manual operator intervention is for `globalSetup` to restart the PHP-FPM containers with the required env vars. One approach:

```ts
// In globalSetup, after verifying accessibility:
// Restart PHP-FPM with env vars pre-set so they are baked into the container.
execSync(
  `WCE_E2E_FIXTURES=1 WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures docker compose -f docker/free-site/docker-compose.yml up -d php-fpm`,
  { cwd: PROJECT_ROOT, stdio: 'pipe' }
);
execSync(
  `WCE_E2E_FIXTURES=1 WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures docker compose -f docker/premium-site/docker-compose.yml up -d php-fpm`,
  { cwd: PROJECT_ROOT, stdio: 'pipe' }
);
```

And in `globalTeardown`, restart PHP-FPM with the vars absent (or empty) to restore the inert production state:

```ts
execSync(
  `docker compose -f docker/free-site/docker-compose.yml up -d php-fpm`,
  { cwd: PROJECT_ROOT, stdio: 'pipe' }
);
execSync(
  `docker compose -f docker/premium-site/docker-compose.yml up -d php-fpm`,
  { cwd: PROJECT_ROOT, stdio: 'pipe' }
);
```

This is the only runtime-correct solution. The current approach (setting `process.env` in the runner) is a no-op for already-running containers and does not activate the mu-plugin.

**Affects**: all six specs indirectly (the mu-plugin is inert without this fix). The four save-path specs and the live-preview spec are directly blocked. The clipboard spec is blocked by F2 (see below).

### F2 — requestUtils nonce request returns 400 (new failure in iter-2, free clipboard) (HARD)

**Failure mode**: `GET https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin-ajax.php?action=rest-nonce` returns HTTP 400, body `0`. This is a WordPress AJAX failure response indicating the request was rejected as unauthenticated.

**Cause**: The `playwright/.auth/free.json` storage state (written by `setup-free`) contains `wordpress_logged_in_*` cookies with `path: "/wp/"`. When `requestUtils` makes the nonce request, it sends only `wordpress_test_cookie` cookies (not the session cookies), causing WordPress to reject it. The stored `nonce` in the JSON may also be stale.

This failure is distinct from the iter-1 404 (which was a wrong URL). Now the URL is correct but the authentication state is not applied correctly for the nonce endpoint.

**Required fix**: The `requestUtils` fixture in this task's context uses the `storageState` from `playwright/.auth/free.json`, but the session cookies are not being included in the AJAX request. This may be because `requestUtils` constructs its own `APIRequestContext` separately from the browser's `BrowserContext`, and the separate context does not inherit the browser's cookies. The spec must either:
1. Delete `playwright/.auth/free.json` and let it be regenerated from the new `/wp/` baseURL (the `setup-free` project may have stored the nonce/rootURL based on the old baseURL structure), OR
2. Use `page.request` instead of `requestUtils` for the clipboard REST calls (the browser's request context has the correct session cookies from `storageState`).

**Note**: This failure is partially independent of F1. Even after F1 is resolved, F2 must be separately addressed. The clipboard spec does not depend on the mu-plugin env vars, but it does depend on `requestUtils.rest()` working correctly.

**Diagnostic step**: delete `playwright/.auth/free.json` and `playwright/.auth/premium.json` and let the `setup-*` projects regenerate them on the next run with the corrected `/wp/` baseURL. This may clear the stale nonce/rootURL that is causing the 400.

### F3 — PHP deprecation on free site: `strpos(): Passing null` in `wp-includes/functions.php:7374` (HARD)

**Failure mode**: `admin.visitAdminPage('admin.php', 'page=wce-config-edit&type=section&action=create')` throws `Error: Unexpected error in page content: <b>Deprecated</b>: strpos(): Passing null to parameter #1 ($haystack)`. The free site's WCE plugin passes null to `strpos()` when the fixture path is not configured (no `.wce.yml` in the default location). Playwright's `visitAdminPage` uses a `pageerror` listener that treats PHP deprecation notices as errors and throws.

**Cause**: When the mu-plugin is inert (F1 not resolved), the WCE plugin's `ConfigLoader` attempts to find the config at its default location (shipping theme). With no `.wce.yml` accessible (fixture path not mounted), it may return null from some path function, which then gets passed to `strpos()` in WordPress core code. This does NOT occur on the premium site — likely because the premium plugin's `ConfigLoader` handles the null path case differently or does not call the same code path on page load.

**Required fix**: This is likely resolved by fixing F1 (the mu-plugin becomes active, fixture path is correctly set, and ConfigLoader finds `.wce.yml`). However, it should be investigated independently — the WCE free plugin should not emit a PHP deprecation regardless of the fixture state. If the deprecation persists after F1 is resolved, it indicates a bug in the free plugin's null-safety that needs a separate fix.

---

## Verdict

```yaml
verdict: iterate
iteration: 2
```

**All three findings (F1, F2, F3) must be resolved before the suite can pass:**

- F1 (env-var propagation) is the primary blocker — the mu-plugin is completely inert without containers being started with `WCE_E2E_FIXTURES=1`. The `globalSetup`/`globalTeardown` pair must restart the PHP-FPM services with the required env vars.
- F2 (requestUtils 400 on nonce) is a new regression in iter-2 introduced by the baseURL change. The auth storage state may need to be invalidated and regenerated. This blocks the clipboard spec.
- F3 (PHP deprecation on free site) blocks the two free save-path specs. It is likely resolved by F1 but must be confirmed.

Wall-clock budgets remain compliant (31679ms and 32697ms, both under 120000ms).
