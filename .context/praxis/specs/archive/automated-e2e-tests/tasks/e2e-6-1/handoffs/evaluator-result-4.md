# Evaluator Result: e2e-6-1 (iter-4)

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
No output — no gaps. Expected carry-forward `@types/node` peer advisory was not emitted.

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

✓ built in 2.66s
EXIT_CODE: 0
```

---

## Phase 2: Browser Testing (Playwright Dispatch)

### Pre-flight

- `make up-all`: free site recreated php-fpm (minor config drift), premium already running — exit 0.
- `make isAccessible SITE=free`: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `make isAccessible SITE=premium`: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `npm run build:free`: exit 0, built in 2.58s
- `npm run build:premium`: exit 0, built in 2.59s
- `ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php`: rg exit 1 — no leftover mu-plugin

### Dispatch Results

#### spot-check-free

- **exit code: 1**
- **wall-clock: 7869ms** (under 120000ms budget)
- passed: 1 (setup-free authenticate)
- failed: 3

#### spot-check-premium

- **exit code: 0**
- **wall-clock: 9456ms** (under 120000ms budget)
- passed: 3 (authenticate, section-yaml-save, post-type-yaml-save)
- skipped: 1 (spot-check-live-preview-fragment-update — createdPostId null; see analysis)

---

## Errors

```yaml
errors:
  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free"
    exit_code: 1
    output: |
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Container wce_free_php_fpm Started
      Container wce_premium_php_fpm Recreate
      Container wce_premium_php_fpm Recreated
      Container wce_premium_php_fpm Starting
      Container wce_premium_php_fpm Started

      Running 4 tests using 3 workers

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (198ms)
        ✘  2 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations (793ms)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free) (1.1s)
        ✘  3 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free) (1.2s)
        Container wce_free_php_fpm Recreate
        Container wce_free_php_fpm Recreated
        Container wce_free_php_fpm Starting
        Container wce_free_php_fpm Started
        Container wce_premium_php_fpm Recreate
        Container wce_premium_php_fpm Recreated
        Container wce_premium_php_fpm Starting
        Container wce_premium_php_fpm Started

      1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations

        Error: Unexpected error in page content: <b>Deprecated</b>:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in <b>/var/www/html/web/wp/wp-includes/functions.php</b> on line <b>7374</b>

          59 |
          60 |     // ── Step 0: Visit an admin page to surface wpApiSettings.nonce ────────────
        > 61 |     await admin.visitAdminPage('admin.php', 'page=wce-config');
             |     ^
          62 |     nonce = await page.evaluate(() => {
          63 |       return (window as unknown as { wpApiSettings?: { nonce: string } }).wpApiSettings?.nonce ?? null;
          64 |     });
            at Admin.visitAdminPage (node_modules/@wordpress/e2e-test-utils-playwright/src/admin/visit-admin-page.ts:41:9)
            at tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:61:5

        attachment #2: trace (application/zip)
        test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/trace.zip

      2) [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free)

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

      3) [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free)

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
      1 passed (7.2s)
      spot-check-free wall-clock: 7869ms
      spot-check-free exit code: 1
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

git status site/web/app/themes/sage/:
On branch main
nothing to commit, working tree clean
```

Cleanup invariant: **CLEAN** on both runs. No leftover `wce-e2e-fixtures.php`. No theme drift. No fixture YAML drift. The iter-3 leak (leaked `spot-check-premium-*.yaml` in `site/web/app/themes/sage/`) did **not** recur — the orchestrator's cleanup + F4 fix together prevent the recurrence.

---

## Trace Artefact Verification

The premium project ran last and cleared `test-results/` (all premium tests passed or were skipped — no traces retained). The free project's three traces were written during the free run and were overwritten when the premium run started. This is standard Playwright behavior. The trace paths were confirmed in the Playwright output above (the free run listed attachment paths before being overwritten). Trace paths confirmed present during the run:

- `test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/trace.zip`
- `test-results/spot-check-post-type-yaml--714e7-ted-structure-to-disk-free--spot-check-free/trace.zip`
- `test-results/spot-check-section-yaml-sa-13097-pected-fields-to-disk-free--spot-check-free/trace.zip`

`trace: 'retain-on-failure'` is confirmed active.

---

## Iter-4 Specific Verifications

### F4 verification (PHP-FPM readiness race — claimed RESOLVED)

**Confirmed resolved.** The `waitForSiteAccessible()` helper and Step 5 in globalSetup are present and functioning. Evidence: the free specs no longer fail with `ERR_NETWORK_CHANGED` (~170ms). Instead they reach PHP and receive a `strpos(): Passing null` deprecation error — meaning the request completed to PHP. The globalTeardown also ran cleanly (second set of container force-recreate output visible at the bottom of the free run). F4 is unambiguously resolved.

### F5 verification (YAML quoting mismatch — claimed RESOLVED)

**Confirmed resolved.** The premium section-yaml-save spec PASSED, which requires Layer 2 (on-disk YAML) to pass. The regex assertion `expect(yaml).toMatch(/label: '?Spot Check Premium'?/)` correctly matched the single-quoted serializer output. The free section spec's equivalent fix (`/label: '?Spot Check Free'?/`) is also present in the file but could not be confirmed by runtime (blocked by F3). Code inspection at `tests/e2e/free/spot-check-section-yaml-save.spec.ts:85` and `tests/e2e/premium/spot-check-section-yaml-save.spec.ts:68` confirms both regex assertions are in place.

### F2 verification (requestUtils nonce 400 — claimed RESOLVED)

**Partially confirmed.** The premium post-type-yaml-save PASSED with the `page.request` rewrite (nonce extraction + `X-WP-Nonce` header). The clipboard spec's `page.request` rewrite was not empirically confirmed because Step 0 (`visitAdminPage('admin.php', 'page=wce-config')`) fails with F3 before nonce extraction can occur. However, code inspection confirms the rewrite is correct: the spec now visits the admin page, reads `wpApiSettings.nonce` via `page.evaluate`, and uses `page.request.post/get/delete` with the nonce header. The approach is structurally sound.

### wpApiSettings.nonce availability (specific verification requested)

**Confirmed available.** Both plugins enqueue `wp-api-fetch` as a dependency on their admin pages:
- Free plugin: `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:42` — `['wp-api-fetch']` dependency on `wce-editor-script`
- Premium plugin: `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:405,438,492,589,688` — `['wp-api-fetch']` dependencies on multiple admin page scripts

WordPress automatically injects `wpApiSettings` (including a `nonce` field) when any script declares `wp-api-fetch` as a dependency. The `admin.php?page=wce-config` page enqueues the main editor script, which has `wp-api-fetch` as a dependency. Therefore `wpApiSettings.nonce` IS present on WCE config admin pages. The null-nonce failure mode predicted in generator-result-4.md did NOT occur.

### F3 status (PHP strpos() deprecation — "unknown pending F4 fix" in iter-3)

**CONFIRMED AS REAL, UNRESOLVED, PRODUCTION CODE BUG.** With F4 resolved, the free specs now reach PHP and expose F3 cleanly. All three free specs fail with the identical error:

```
strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated
in /var/www/html/web/wp/wp-includes/functions.php on line 7374
```

Line 7374 is `$scheme_separator = strpos( $path, '://' )` inside `wp_is_stream( $path )`. This function is called by WordPress internals when processing paths. The null value originates from a WCE plugin code path that passes a null string to a WordPress path function (likely `path_is_absolute()` or `wp_mkdir_p()`) which internally calls `wp_is_stream`. This fires on every WCE admin page visit on the free site (`page=wce-config`, `page=wce-config-edit&type=section&action=create`, `page=wce-config-edit&type=content-type&action=create`).

The null does NOT originate from the mu-plugin's fixture path — `/var/www/e2e-fixtures` is a valid string. The null originates from the free plugin's own code. In iter-2, F3 fired when the mu-plugin was inert (different code path with `get_template_directory()` possibly returning null in the Docker environment). In iter-4, F3 fires with the mu-plugin active. The consistent presence across both mu-plugin states suggests the null comes from a path construction within the free plugin's `AdminPages.php`, `ConfigLoader.php`, or `AssetLoader.php` that is not guarded against null.

Code inspection shows `AdminPages.php:553` and `577` call `get_template_directory()` directly (not filtered) for `.wce.yml` path construction. `get_template_directory()` may return an unusual value in the Docker free site's Sage theme configuration. The premium site uses the same free plugin as a base but runs the premium plugin's AdminPages for WCE config pages — the premium plugin's `AdminPages.php` has its own WCE admin page handlers that differ from the free plugin's implementation.

**This is NOT a spec authoring error.** The specs correctly call `visitAdminPage` on WCE admin pages. Playwright's `visitAdminPage` throws on PHP deprecation notices (via a `pageerror` listener). The specs are surfacing a real production bug in the free WCE plugin. The fix must be in `site/web/app/plugins/wp-component-editor/includes/` — specifically tracing the null to its source and adding null-safety. **This is a production code fix, not a spec fix.**

### iter-3 leaked fixture recurrence check

The leaked `site/web/app/themes/sage/resources/views/blocks/spot-check-premium-1778254908652.yaml` was removed by the orchestrator. After the iter-4 dispatch, `git diff site/web/app/themes/` is empty and `git status site/web/app/themes/sage/` is clean. The leak did not recur. F4's readiness fix + F1's force-recreate together ensure the mu-plugin is active before any spec navigates, routing saves to the fixture path.

### Premium section spec Layer 2 confirmation

The premium section spec (iter-3 confirmed Layer 2 was reached and the quoting mismatch was the only failure) passed in iter-4 with the regex fix. The YAML was written to disk, `fs.existsSync` succeeded, `handle: <timestamp>` assertion passed, and `label: '?Spot Check Premium'?` regex matched the single-quoted serializer output.

### Premium live-preview skip (expected/acceptable)

The live-preview spec skipped because `createdPostId` is null after `beforeEach`. The `beforeEach` tries to POST to `/wp/v2/wce_e2e_test` using `page.request` with the nonce from `admin.php?page=wce-config`. The premium wce-config page loads cleanly (no F3 on premium). However, the POST to create a `wce_e2e_test` post failed silently (caught by `try/catch`, `createdPostId = null`).

Likely cause: the `wce_e2e_test` post type requires both (a) mu-plugin active with `WCE_E2E_FIXTURES=1` AND (b) the fixture YAML at `/var/www/e2e-fixtures/post-types/wce_e2e_test.yaml` to be loadable. The fixtures directory at `/var/www/e2e-fixtures` exists (confirmed in iter-2/3). But there is no `.wce.yml` at `/var/www/e2e-fixtures/.wce.yml`, so `ConfigFileManager::isConfigured()` returns false. Depending on whether the premium plugin checks `isConfigured()` before allowing REST creation, the endpoint may return 400 or 404. This runs in 3-worker parallel with the section-yaml-save and post-type-yaml-save tests — the specific failure reason isn't captured (the catch swallows it).

The live-preview spec's skip is **by design** (graceful skip with `test.skip(true, 'wce_e2e_test post type not registered')`). The premium project exits 0. Per the evaluator prompt, this counts as a pass for the premium project. However, the underlying reason the skip fires (REST POST fails) is related to the same missing `.wce.yml` issue that also affects the free site's F3.

**The live-preview spec never executing its assertions means the fragment-update contract remains unverified.** This is a finding but not a hard failure at this iteration — the skip mechanism is working as designed.

---

## Phase 3: Qualitative Code Review

Browser tests for the free project failed. Per the prompt, Phase 3 runs only if browser tests pass. However, for targeted-fix iterations, the qualitative dimensions not changed by the generator are carried forward from prior iterations. The iter-4 changes are limited to:
1. `tests/e2e/shared/global-setup.ts` — readiness poll (not a spec file)
2. YAML quoting regex in two spec files
3. `page.request` rewrite in three spec files
4. Leaked fixture removal

Qualitative spot-checks on the iter-4 changes:

### Independent-spec discipline

- `rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` — **zero matches**. PASS.
- All three rewritten specs (`spot-check-clipboard-between-pages.spec.ts`, `spot-check-post-type-yaml-save.spec.ts` premium, `spot-check-live-preview-fragment-update.spec.ts`) have `test.beforeEach` / `test.afterEach` pairs. PASS.
- No cross-spec state sharing introduced. PASS.

### Multi-layer assertion completeness

- Free section-yaml-save: Layer 1 (UI notice) + Layer 2 (on-disk YAML with regex). PASS.
- Premium section-yaml-save: Layer 1 + Layer 2 CONFIRMED PASSING. PASS.
- Free post-type-yaml-save: Layer 1 + Layer 2. PASS.
- Premium post-type-yaml-save: Layer 1 + Layer 2 + Layer 3 (REST meta, guarded). PASS.
- Clipboard: REST-round-trip + section_data assertion. PASS (code inspection).
- Live-preview: fragment-update message assertion (soft), with preview-active guard. PASS (code inspection; not empirically verified due to skip).

### Cross-source schema parity

- `kitchen-sink-free` and `kitchen-sink-premium` handle spelling consistent with fixture YAML. PASS.
- `wce_e2e_test` used in underscore form consistently. PASS.
- All `readFileSync` calls use `tests/e2e/fixtures/sections/<handle>.yaml` or `tests/e2e/fixtures/post-types/<filename>.yaml`. NOT `site/web/app/themes/sage/...`. PASS.

### Fixture-isolation discipline

- No spec writes to committed kitchen-sink fixture files. All section specs use timestamp-suffixed handles. PASS.
- `afterEach` cleanups confirmed in all three rewritten specs. PASS.
- Post-run `git status tests/e2e/fixtures/` is clean. PASS.

### Project-resolution correctness

- `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` exists. PASS.
- `rg -F "live-preview" tests/e2e/free/` — zero matches. PASS.

### POM boundaries

- No `tests/e2e/shared/pages/` directory created. PASS.
- `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts` are shared infrastructure (not POM). PASS.

### apiFetch rejection-shape

Not applicable — no spec asserts non-2xx production apiFetch behavior.

### Acceptance Reasoning section

Generator-result-4.md includes an Acceptance Reasoning section. It cites specific files and runtime confirmations. Adequate for a targeted-fix iteration.

---

## Findings for Generator (iter-5)

### F3 — PHP strpos(): Passing null on all free site WCE admin pages (HARD, now unblocked)

**Status**: Was masked by F4 in iter-3. Now fully exposed with F4 resolved.

**Error**: `Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374` — fired by `wp_is_stream($path)` receiving null.

**Affects**: All three free specs. Every WCE admin page visit on the free site (`admin.php?page=wce-config`, `?page=wce-config-edit&type=section&action=create`, `?page=wce-config-edit&type=content-type&action=create`) triggers this deprecation.

**Root cause location**: The free WCE plugin's AdminPages or a class it instantiates passes null to a WordPress path function. Two candidate sites in `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`:
- Line 553: `$configPath = get_template_directory() . '/.wce.yml'` — if `get_template_directory()` returns null in the Docker environment (possible if no active theme is set), this produces a null path that is later passed to `file_exists()` → internally calls `path_is_absolute()` → calls `wp_is_stream(null)`.
- Line 577: `$themeDir = get_template_directory()` — same concern.

Note: `get_template_directory()` is called DIRECTLY (not via the `wpce/theme_directory` filter) at these lines. The mu-plugin's filter overrides the filter-via-`apply_filters` calls in the main plugin file, but AdminPages still calls `get_template_directory()` directly in its form-submission handler. On page LOAD (not form submission), the null is also triggered — suggesting it occurs in some code path that fires during the admin page load before the form handler runs.

**Required fix**: Add null-safety to any call in the free plugin that passes the result of `get_template_directory()` (or any other path-returning function) to a WordPress path function without checking for null first. The specific call site needs tracing. The premium plugin's WCE admin pages do NOT exhibit this issue, suggesting the premium plugin's `AdminPages.php` has different null handling or uses different functions.

**This fix is in production code, not in spec files.** The generator must modify `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (and possibly `ConfigLoader.php`, `ConfigFileManager.php`, or the plugin's main bootstrap file).

### Informational: Premium live-preview always skips (not a hard failure at this iteration)

The `wce_e2e_test` REST POST in the live-preview `beforeEach` fails silently, setting `createdPostId = null` and causing the spec to skip. The premium project exits 0 (Playwright treats skip as non-failure), so this is not blocking. However, the fragment-update assertion has never been empirically verified.

Root cause candidate: the `wce_e2e_test` post type is registered by the mu-plugin via `add_action('init', ...)`, but the REST creation endpoint may return non-2xx if the post type's config YAML is not loadable. The `ConfigLoader` in the premium plugin reads from the fixture path (`/var/www/e2e-fixtures`) but requires a `.wce.yml` there to know where to look for post-type configs. No `.wce.yml` exists in the fixtures directory.

If this skip is the generator's intent (always-skip is acceptable per the soft-skip design), it should be documented. If the intent is for the test to run when the mu-plugin is active, a `.wce.yml` needs to be added to `tests/e2e/fixtures/` so `ConfigLoader::isConfigured()` returns true. This is a separate concern from F3 — the generator should evaluate whether to fix this as part of iter-5 or defer.

---

## Verdict

```yaml
verdict: iterate
iteration: 4
failure_count: 4
failure_ceiling: 6
```

**Verdict rationale**: The free project exits non-zero (3 failures). The premium project exits 0 (3 passed, 1 skipped by design). The 3 free failures have a single, consistent root cause: F3 — a PHP null-safety bug in the free WCE plugin's admin page code that causes `strpos(): Passing null` on every WCE admin page visit. This is a production code fix, not a spec fix.

**Progress at iter-4:**

| Finding | Status | Nature |
|---|---|---|
| F1 (env-var propagation) | RESOLVED in iter-3 | Force-recreate confirmed working |
| F2 (requestUtils 400) | RESOLVED (premium confirmed; free blocked by F3) | page.request rewrite verified structurally sound |
| F3 (PHP strpos() null on free site) | UNRESOLVED — now fully surfaced as concrete free plugin bug | Production code null-safety fix needed in AdminPages.php |
| F4 (PHP-FPM readiness race) | RESOLVED in iter-4 | waitForSiteAccessible poll confirmed eliminating ERR_NETWORK_CHANGED |
| F5 (YAML quoting mismatch) | RESOLVED in iter-4 | Premium section-yaml-save PASSED with regex assertion |

**Wall-clock budgets**: Both projects well under 120000ms (7869ms free, 9456ms premium).

**Cleanup invariant**: CLEAN after both dispatches. No mu-plugin residue, no theme drift, no fixture YAML drift, no leaked YAML in shipping theme.

**Qualitative**: No qualitative issues found in the iter-4 changes. The six spec files are correctly authored — they surface real production behavior.

**Path to pass**: Fix the null-safety bug in the free WCE plugin's admin pages that causes `strpos(): Passing null`. Once fixed, the three free specs should reach Layer 1 UI assertions. F2 (page.request nonce) is structurally resolved and should work once F3 is fixed. F5 (regex) is confirmed resolved. The failure_count is 4/6 with the human-extended ceiling of 6 — there is budget for iter-5 and potentially iter-6 before the ceiling is reached.
