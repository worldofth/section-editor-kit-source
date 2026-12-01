# Evaluator Result: e2e-6-1 (iter-1)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed

# Browser Phase: Playwright Dispatch

## Pre-flight
- make up-all: both sites already running — no-op (exit 0)
- make isAccessible SITE=free: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- make isAccessible SITE=premium: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- npm run build:free: exit 0, built in 2.39s
- npm run build:premium: exit 0, built in 2.80s
- ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php: zero matches (exit 1) — no leftover mu-plugin

## Dispatch Results

### spot-check-free
- exit code: 1
- wall-clock: 32133ms (under 120000ms budget)
- passed: 1 (setup-free authenticate)
- failed: 3

### spot-check-premium
- exit code: 1
- wall-clock: 33675ms (under 120000ms budget)
- passed: 1 (setup-premium authenticate)
- skipped: 1 (spot-check-live-preview-fragment-update — requestUtils.rest() in beforeEach failed silently, createdPostId set to null, test.skip triggered)
- failed: 2

## Post-Run Cleanup Verification

git status site/web/app/mu-plugins/:
```
On branch main
nothing to commit, working tree clean
```

git diff site/web/app/themes/:
```
(empty — no output)
```

ls site/web/app/mu-plugins/:
```
bedrock-disallow-indexing
bedrock-autoloader.php
```

Cleanup invariant: CLEAN. No leftover wce-e2e-fixtures.php. No theme drift. No fixture YAML drift.

## Trace Artefact Verification

playwright.config.ts has NO `trace` configuration at the project or global level. No `trace.zip` files
were written for any of the five failing tests. The test-results directories contain only `error-context.md`.
This is a finding (see Findings section).

# Errors

errors:
  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (121ms)
      Failed to load resource: the server responded with a status of 404 ()
      Failed to load resource: the server responded with a status of 404 ()
        ✘  3 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › spot-check-clipboard-between-pages (free) › clipboard entry persists section data across page navigations (29.1s)
        ✘  2 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) (30.0s)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) (30.0s)


        1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › spot-check-clipboard-between-pages (free) › clipboard entry persists section data across page navigations 

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.post: 404 Not Found
          Response text:
          <html>
          <head><title>404 Not Found</title></head>
          <body>
          <center><h1>404 Not Found</h1></center>
          <hr><center>nginx/1.29.3</center>
          </body>
          </html>

          Call log:
            - → POST https://free.wp-component-editor.dev.tom-hopkins.com/wp-login.php
              - user-agent: Playwright/1.59.1 (x64; manjaro unknown) node/24.9
              - accept: */*
              - accept-encoding: gzip,deflate,br
              - content-type: application/x-www-form-urlencoded
              - content-length: 22
            - ← 404 Not Found
              - content-length: 153
              - content-type: text/html
              - date: Fri, 08 May 2026 14:23:16 GMT
              - server: nginx/1.29.3
              - x-content-type-options: nosniff
              - x-frame-options: SAMEORIGIN
              - x-xss-protection: 1; mode=block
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
              at RequestUtils.setupRest (/data/projects/wp-component-editor/node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:48:2)
              at RequestUtils.rest (/data/projects/wp-component-editor/node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:111:3)
              at /data/projects/wp-component-editor/tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:60:21

          Error Context: test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/error-context.md

        2) [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) 

          Test timeout of 30000ms exceeded.

          Error: locator.fill: Target page, context or browser has been closed
          Call log:
            - waiting for getByLabel('File Path')


            54 |     // top-level scalar fields (Enable Preview switch, Preview Debounce number).
            55 |     // Fill the file path so ConfigFileManager writes to the correct location.
          > 56 |     await page.getByLabel('File Path').fill(fileName);
               |                                        ^
            57 |
            58 |     await page.getByRole('button', { name: 'Save Config' }).click();
            59 |
              at /data/projects/wp-component-editor/tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:56:40

          Error Context: test-results/spot-check-post-type-yaml--714e7-ted-structure-to-disk-free--spot-check-free/error-context.md

        3) [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) 

          Test timeout of 30000ms exceeded.

          Error: locator.fill: Target page, context or browser has been closed
          Call log:
            - waiting for getByLabel('Label')


            59 |
            60 |     // Fill the standard section metadata fields.
          > 61 |     await page.getByLabel('Label').fill('Spot Check Free');
               |                                    ^
            62 |     await page.getByLabel('Handle').fill(handle);
            63 |     await page.getByLabel('Template Path').fill(`blocks.${handle}`);
            64 |     await page.getByLabel('Category').fill('content');
              at /data/projects/wp-component-editor/tests/e2e/free/spot-check-section-yaml-save.spec.ts:61:36

          Error Context: test-results/spot-check-section-yaml-sa-13097-pected-fields-to-disk-free--spot-check-free/error-context.md

        3 failed
          [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › spot-check-clipboard-between-pages (free) › clipboard entry persists section data across page navigations 
          [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) 
          [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) 
        1 passed (31.4s)
      spot-check-free wall-clock: 32133ms
      spot-check-free exit code: 1

  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-premium"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (1.7s)
      Failed to load resource: the server responded with a status of 404 ()
        -  4 [spot-check-premium] › tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:57:3 › spot-check-live-preview-fragment-update (premium) › premium build renders preview panel on post edit screen when preview is enabled
      Failed to load resource: the server responded with a status of 404 ()
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) (30.0s)
        ✘  3 [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) (30.0s)


        1) [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) 

          Test timeout of 30000ms exceeded.

          Error: locator.fill: Target page, context or browser has been closed
          Call log:
            - waiting for getByLabel('File Path')


            83 |     );
            84 |
          > 85 |     await page.getByLabel('File Path').fill(fileName);
               |                                        ^
            86 |
            87 |     await page.getByRole('button', { name: 'Save Config' }).click();
            88 |
              at /data/projects/wp-component-editor/tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:85:40

          Error Context: test-results/spot-check-post-type-yaml--18683--structure-to-disk-premium--spot-check-premium/error-context.md

        2) [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) 

          Test timeout of 30000ms exceeded.

          Error: locator.fill: Target page, context or browser has been closed
          Call log:
            - waiting for getByLabel('Label')


            49 |     );
            50 |
          > 51 |     await page.getByLabel('Label').fill('Spot Check Premium');
               |                                    ^
            52 |     await page.getByLabel('Handle').fill(handle);
            53 |     await page.getByLabel('Template Path').fill(`blocks.${handle}`);
            54 |     await page.getByLabel('Category').fill('content');
              at /data/projects/wp-component-editor/tests/e2e/premium/spot-check-section-yaml-save.spec.ts:51:36

          Error Context: test-results/spot-check-section-yaml-sa-8c8a2-through-round-trip-premium--spot-check-premium/error-context.md

        2 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:75:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) 
          [spot-check-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) 
        1 skipped
        1 passed (33.0s)
      spot-check-premium wall-clock: 33675ms
      spot-check-premium exit code: 1

# Root Cause Analysis

## Failure A: admin.visitAdminPage() — "Target page, context or browser has been closed"

Affects: spot-check-section-yaml-save.spec.ts (free + premium), spot-check-post-type-yaml-save.spec.ts (free + premium).

The `spot-check-free` project has `baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com'` (bare
domain, no `/wp/`). The `admin.visitAdminPage('admin.php', '...')` method in
`@wordpress/e2e-test-utils-playwright` builds the navigation path as `path.join('wp-admin', adminPath)`,
yielding `https://free.wp-component-editor.dev.tom-hopkins.com/wp-admin/admin.php?...`. The WordPress admin
for this project is at `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?...`
(WordPress installed in the `/wp/` subdirectory). The navigation lands on a 404 or nginx error page, which
closes the browser context, and the subsequent locator.fill() call fails with "Target page, context or
browser has been closed".

The same failure mode affects the premium project with `baseURL: 'https://wp-component-editor.dev.tom-hopkins.com'`.

The `setup-free` and `setup-premium` projects correctly use `baseURL: '...dev.tom-hopkins.com/wp/'` (with
`/wp/` suffix) for `RequestUtils.setup()`. The spot-check projects use the bare domain — which is correct
for pretty-permalink URL navigation — but the `admin.visitAdminPage()` fixture builds `wp-admin/` not
`wp/wp-admin/`. This mismatch was introduced in e2e-2-1's `playwright.config.ts` configuration and is
undetectable until specs that call `admin.visitAdminPage()` are authored.

The predecessor briefing (e2e-6-1/generator/predecessor-briefing.md line 56) states the bare-domain
baseURL is for "pretty-permalink admin paths through the bare-domain prefix" — this claim is incorrect
for `visitAdminPage()`, which hard-codes the `wp-admin/` prefix. The generator followed the briefing
faithfully but the briefing contained a false claim about the suitability of the bare-domain baseURL
for `visitAdminPage()`.

**This is an infrastructure bug in playwright.config.ts (pre-existing, introduced in e2e-2-1) that the
generator prompt explicitly forbids fixing.** The generator must work around it in the spec code itself.

**Required fix for generator (iter-2)**: Replace `admin.visitAdminPage(...)` calls with `page.goto()`
using fully-qualified absolute URLs that include the `/wp/wp-admin/` path. Example:

```ts
await page.goto(
  `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create`
);
```

Or alternatively, use the project's configured `baseURL` to construct the URL dynamically:

```ts
const adminUrl = new URL('/wp/wp-admin/admin.php', 'https://free.wp-component-editor.dev.tom-hopkins.com');
adminUrl.searchParams.set('page', 'wce-config-edit');
adminUrl.searchParams.set('type', 'section');
adminUrl.searchParams.set('action', 'create');
await page.goto(adminUrl.toString());
```

However, since the generator cannot hard-code the baseURL (it varies between projects), the better
approach is to use `page.context().request` and the `storageState` nonce to derive the admin URL from the
project `baseURL`. The cleanest fix is a helper that prepends `/wp/wp-admin/` instead of `/wp-admin/`:

```ts
await page.goto('/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create');
```

Playwright resolves relative URLs against the project `baseURL`. Since `spot-check-free` `baseURL` is
`https://free.wp-component-editor.dev.tom-hopkins.com`, this produces the correct absolute URL.

**Escalation note for the orchestrator**: The `playwright.config.ts` `spot-check-*` projects should also
have their `baseURL` corrected to match `setup-*` projects (`/wp/` suffix), so `admin.visitAdminPage()`
works transparently for all future specs. This is a one-line fix per project entry. The evaluator cannot
make this change; surface it as a Phase 6 infrastructure correction.

## Failure B: requestUtils.rest() — "Failed to setup REST API" (404 on /wp-login.php)

Affects: spot-check-clipboard-between-pages.spec.ts (free), spot-check-live-preview-fragment-update.spec.ts
(premium, silent — beforeEach catch sets createdPostId = null).

`requestUtils.rest()` calls `setupRest()` when no `storageState` nonce is present. `setupRest()` calls
`this.login()`, which POSTs to the relative URL `wp-login.php` against the project `baseURL`. For
`spot-check-free` (`baseURL: https://free.wp-component-editor.dev.tom-hopkins.com`), this resolves to
`https://free.wp-component-editor.dev.tom-hopkins.com/wp-login.php` — 404. The correct login URL is
`https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`.

**Root cause is the same as Failure A**: the `spot-check-*` project `baseURL`s lack the `/wp/` subdirectory
prefix. The `requestUtils` fixture's `login()` method builds `wp-login.php` as a relative URL against
the `baseURL`; without `/wp/`, it 404s.

**Note on the premium live-preview spec**: The test.skip pattern for `createdPostId === null` correctly
prevents a hard failure when `beforeEach` REST setup fails. However, this makes the test silently skip
rather than fail, which means the infrastructure failure goes undetected. When Failure B is fixed (via
the `playwright.config.ts` `baseURL` correction), the live-preview spec will re-engage.

**Required fix for generator (iter-2)**: Same root cause as Failure A. Once `playwright.config.ts`
`spot-check-*` baseURLs are corrected to include `/wp/`, `requestUtils.rest()` will resolve `wp-login.php`
against the correct path. If the generator cannot modify `playwright.config.ts`, the spec must either:
(a) set `process.env.WP_BASE_URL` at the module level before import (same pattern as setup specs), OR
(b) construct the `requestUtils` manually using `RequestUtils.setup({ user, baseURL: baseURLWithWp, ... })`
at the start of each test rather than relying on the project's built-in `requestUtils` fixture.

However, approach (b) is complex. The correct fix at the infrastructure level is to update
`playwright.config.ts`. The generator should escalate this to the orchestrator as a blocking prerequisite
for iter-2, not attempt a workaround in spec code that duplicates the setup-spec login logic.

## Trace Artefact Absence

`playwright.config.ts` has no `trace:` configuration at the global level or at any project level.
Playwright does not write `trace.zip` by default — `trace: 'on-first-retry'` or similar must be
explicitly configured. The five failing test result directories contain only `error-context.md`, no
`trace.zip`. This means the triage-summariser's `wrapTrace()` function (e2e-5-1) has no input to
process for these failures.

**Required fix**: Add `trace: 'on-first-retry'` (or `'retain-on-failure'`) to `playwright.config.ts`
at the top-level `use:` block so all projects write traces for failing tests. This may be added in
`playwright.config.ts` top-level `use:` alongside the existing `devices['Desktop Chrome']` spread.

# Qualitative Findings

feedback:
  - issue: "admin.visitAdminPage() unusable with spot-check-* project baseURL (infrastructure gap)"
    why: >
      The spot-check-free and spot-check-premium projects in playwright.config.ts use bare-domain
      baseURLs without the /wp/ subdirectory prefix. The admin.visitAdminPage() fixture from
      @wordpress/e2e-test-utils-playwright constructs the navigation path as wp-admin/<adminPath>,
      which resolves to /wp-admin/... against the bare domain — 404. The WordPress admin is at
      /wp/wp-admin/... This is an infrastructure bug in playwright.config.ts introduced in e2e-2-1
      that the generator was not permitted to fix. The generator must work around it in spec code by
      replacing admin.visitAdminPage() calls with page.goto('/wp/wp-admin/admin.php?...') using
      root-relative paths (which Playwright resolves against baseURL correctly).
    suggestion: >
      Replace all admin.visitAdminPage(adminPage, query) calls in the four affected specs with
      page.goto('/wp/wp-admin/' + adminPage + (query ? '?' + query : '')). This works because
      Playwright resolves root-relative paths against the project baseURL. The escalation path for
      permanently fixing this is updating playwright.config.ts spot-check-* baseURLs to
      'https://free.wp-component-editor.dev.tom-hopkins.com/wp/' and
      'https://wp-component-editor.dev.tom-hopkins.com/wp/', matching the setup-* projects.
    files:
      - "tests/e2e/free/spot-check-section-yaml-save.spec.ts"
      - "tests/e2e/premium/spot-check-section-yaml-save.spec.ts"
      - "tests/e2e/free/spot-check-post-type-yaml-save.spec.ts"
      - "tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts"

  - issue: "requestUtils.rest() fails with 404 on /wp-login.php (same baseURL infrastructure gap)"
    why: >
      requestUtils.rest() calls setupRest() → login() → POST wp-login.php relative to the project
      baseURL. Without the /wp/ prefix, the request goes to /wp-login.php (404). This affects
      spot-check-clipboard-between-pages.spec.ts (hard failure) and
      spot-check-live-preview-fragment-update.spec.ts (silent skip via createdPostId === null guard).
      The clipboard spec cannot be tested at all until this is resolved.
    suggestion: >
      The correct infrastructure fix is updating playwright.config.ts. If the generator cannot modify
      playwright.config.ts in iter-2, add process.env.WP_BASE_URL = 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/'
      as a module-level assignment BEFORE the import in spot-check-clipboard-between-pages.spec.ts,
      matching the pattern used in setup-free.setup.ts. This will allow requestUtils.rest() to resolve
      wp-login.php against the correct /wp/ subpath. Same fix for the premium live-preview spec.
      However, note that process.env.WP_BASE_URL is a module-level constant in the library — it must
      be set before the first import of @wordpress/e2e-test-utils-playwright in the spec file.
    files:
      - "tests/e2e/free/spot-check-clipboard-between-pages.spec.ts"
      - "tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts"

  - issue: "No trace configuration in playwright.config.ts — trace.zip never written for failing tests"
    why: >
      playwright.config.ts has no trace: setting. Playwright does not write trace.zip by default.
      All five failing tests have test-results directories containing only error-context.md — no
      trace.zip. The triage-summariser (e2e-5-1) requires trace.zip input from wrapTrace(). Without
      traces, run-e2e cannot invoke the triage-summariser on failure. This is a gap in the
      playwright.config.ts setup that was not caught in prior phases because no specs existed until
      this task.
    suggestion: >
      Add trace: 'retain-on-failure' to the top-level use: block in playwright.config.ts alongside
      the existing ...devices['Desktop Chrome'] spread. The generator cannot modify playwright.config.ts
      per the prompt; escalate to the orchestrator as a required infrastructure fix before iter-2.
      The generator may note this as a deviation in iter-2 if the config is not updated.
    files:
      - "playwright.config.ts"

# Qualitative Checks (Dimensions Not Flagged)

## Independent-Spec Discipline
- rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/: zero matches. PASS.
- All six specs have test.beforeEach and/or test.afterEach for setup/teardown. PASS.
- No cross-spec state sharing. Each spec uses spec-local variables. PASS.

## Multi-Layer Assertion Completeness
- spot-check-section-yaml-save.spec.ts (free): Layer 1 (page.getByText('Config saved successfully.')), Layer 2 (fs.existsSync + readFileSync + yaml.toContain). PRESENT.
- spot-check-section-yaml-save.spec.ts (premium): Layer 1 + Layer 2. PRESENT.
- spot-check-post-type-yaml-save.spec.ts (free): Layer 1 + Layer 2. PRESENT.
- spot-check-post-type-yaml-save.spec.ts (premium): Layer 1 + Layer 2 + Layer 3 (REST). PRESENT.
- spot-check-live-preview-fragment-update.spec.ts: observable side-effect assertion (editorRoot visible + previewActive check + fragment message race). PRESENT (with known soft-assertion for message).
- spot-check-clipboard-between-pages.spec.ts: REST round-trip assertion (created.section_handle, found.section_data.toMatchObject). PRESENT.

## Cross-Source Schema Parity
- kitchen-sink-free: clipboard spec uses correctly; comment in section save spec. No drift.
- kitchen-sink-premium: comment in live-preview spec only. No drift.
- wce_e2e_test: underscore form used throughout premium specs. No drift.
- readFileSync paths: tests/e2e/fixtures/sections/ and tests/e2e/fixtures/post-types/ — no shipping-theme paths. PASS.
- No wce-e2e-test (hyphen form) drift found.

## Fixture-Isolation Discipline
- Four save-path specs create timestamp-suffixed handles (spot-check-free-${Date.now()}, etc.).
- None write to committed kitchen-sink-{free,premium}.yaml fixtures.
- afterEach unlinkSync with ENOENT tolerance. PASS.
- Confirmed by post-run cleanup verification: git status tests/e2e/fixtures/ is clean.

## Project-Resolution Correctness
- spot-check-live-preview-fragment-update.spec.ts exists only under tests/e2e/premium/. PASS.
- rg -F "live-preview" tests/e2e/free/: zero matches. PASS.

## apiFetch Rejection-Shape
- No spec uses apiFetch or tests non-2xx response paths. NOT APPLICABLE.

## POM Boundaries
- No tests/e2e/shared/pages/ directory created. PASS.
- No shared helpers introduced (all three uses of shared context go through test fixtures directly). PASS.

## Acceptance Reasoning Quality
- Generator's handoffs/generator-result-1.md includes a substantive Acceptance Reasoning section with
  rg -F counts for every identifier, file+line citations for Layer 1 and Layer 2 assertions, and a
  teardown-mechanism table. Concrete, not boilerplate. PASS.

# Verdict

verdict: iterate
iteration: 1
```

## Summary for Generator (iter-2)

**Blocking failures** (both require resolution before the suite can pass):

1. **admin.visitAdminPage() builds wrong admin path** — The `spot-check-*` project `baseURL`s in
   `playwright.config.ts` do not include `/wp/`. The `admin.visitAdminPage()` fixture constructs
   `wp-admin/<path>` which navigates to a 404, closing the browser context. Fix: replace all
   `admin.visitAdminPage(adminPage, query)` calls with
   `page.goto('/wp/wp-admin/' + adminPage + (query ? '?' + query : ''))`. Root-relative paths are
   resolved by Playwright against the project `baseURL`, producing the correct full URL.
   Affects: all four save-path specs.

2. **requestUtils.rest() cannot authenticate** — The `requestUtils` fixture's `login()` POSTs to
   `wp-login.php` relative to the project `baseURL`, hitting 404 (correct path is `/wp/wp-login.php`).
   Fix: add `process.env.WP_BASE_URL = '<siteURL>/wp/'` as a module-level assignment BEFORE the
   `import { test, expect } from '@wordpress/e2e-test-utils-playwright'` line in the two affected specs.
   This is the same pattern as `tests/e2e/auth/setup-free.setup.ts` line 5. The module-level env var
   assignment must precede the import to take effect at library load time.
   - For `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`: add
     `process.env.WP_BASE_URL = 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/';` before
     the import line.
   - For `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`: add
     `process.env.WP_BASE_URL = 'https://wp-component-editor.dev.tom-hopkins.com/wp/';` before
     the import line.

**Escalation to orchestrator** (infrastructure changes the generator cannot make):
- Add `trace: 'retain-on-failure'` to `playwright.config.ts` top-level `use:` block.
- Correct `spot-check-free` project `baseURL` from `'https://free.wp-component-editor.dev.tom-hopkins.com'`
  to `'https://free.wp-component-editor.dev.tom-hopkins.com/wp/'`.
- Correct `spot-check-premium` project `baseURL` from `'https://wp-component-editor.dev.tom-hopkins.com'`
  to `'https://wp-component-editor.dev.tom-hopkins.com/wp/'`.
  (These changes would make the admin.visitAdminPage() and requestUtils.rest() fixes unnecessary in
  the spec files — the specs could remain as authored. But since the generator cannot modify
  playwright.config.ts, the spec-level workarounds above are the path forward for iter-2.)
