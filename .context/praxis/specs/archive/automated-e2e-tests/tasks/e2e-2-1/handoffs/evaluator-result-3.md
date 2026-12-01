# Evaluator Result: e2e-2-1 (iteration 3)

## Mechanical Results

```yaml
status:
  typecheck: failed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

## Errors

```yaml
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 2
    baseline: true
    output: |
      > wp-component-editor@0.0.0 type-check
      > tsc -b --noEmit

      src/CompoundFields.integration.test.tsx(13,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/CrossFeature.integration.test.tsx(13,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      [... identical 99-file @testing-library/dom peer-dependency error set as confirmed baseline in iteration 1 —
           stash-test in iteration 1 confirmed identical failure set at HEAD; generator's diff in all three iterations
           touches only playwright.config.ts, tests/e2e/auth/*.setup.ts, and .gitignore — no src/ files. Baseline
           classification carries forward. All errors are in src/**/*.test.tsx.]

  - check: browser
    command: "npx playwright test --project=setup-free"
    exit_code: 1
    baseline: false
    output: |
      Running 1 test using 1 worker

        ✘  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site (29.0s)


        1) [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site ────────

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.head: connect ECONNREFUSED ::1:8889
          Call log:
            - → HEAD http://localhost:8889/
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip,deflate,br
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            18 |   });
            19 |
          > 20 |   await requestUtils.setupRest();
                 |   ^
            21 | });
            22 |

          Error Context: test-results/setup-free.setup.ts-authenticate-against-free-site-setup-free/error-context.md

        1 failed
          [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site ─────────
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Docker pre-check: free site accessibility"
    status: passed
    note: "make isAccessible SITE=free returned HTTP 200."

  - description: "Docker pre-check: premium site accessibility"
    status: passed
    note: "make isAccessible SITE=premium returned HTTP 200."

  - description: "REST API probe: free site"
    status: passed
    note: "curl https://free.wp-component-editor.dev.tom-hopkins.com/wp-json/ → 200."

  - description: "REST API probe: premium site"
    status: passed
    note: "curl https://wp-component-editor.dev.tom-hopkins.com/wp-json/ → 200."

  - description: "npx playwright test --project=setup-free — RequestUtils.setupRest() call"
    status: failed
    expected: "setupRest() discovers the REST API root via HEAD request to the WordPress site and returns a nonce"
    observed: "setupRest() attempts HEAD http://localhost:8889/ — ECONNREFUSED ::1:8889. The fix from iteration 3 (trailing slash on baseURL) resolved the iteration-2 404 on wp-login.php. The login() call would now resolve to /wp/wp-login.php correctly. However, setupRest() internally calls getAPIRootURL(this.request) which does request.head(config_1.WP_BASE_URL). config_1.WP_BASE_URL is a module-level constant read from process.env.WP_BASE_URL at startup, defaulting to 'http://localhost:8889'. This is an absolute URL — Playwright's request context passes it verbatim, bypassing the context's own baseURL. The instance-level this.baseURL (correctly set to the WordPress site URL via RequestUtils.setup()) is never consulted by setupRest(). The result is that every call to setupRest() will try to HEAD localhost:8889 unless WP_BASE_URL is set as an environment variable before Playwright starts."

  - description: "setup-premium run — not attempted"
    status: failed
    expected: "setup-premium would succeed after setup-free passes"
    observed: "Not run — setup-free failed. Same root cause applies: setup-premium's baseURL is also set correctly with trailing slash, but setupRest() in setup-premium.setup.ts will also fail on localhost:8889 for the same reason."

  - description: "storage state materialisation: playwright/.auth/free.json and playwright/.auth/premium.json"
    status: failed
    expected: "Both files exist with correct-origin cookies, non-trivial size"
    observed: "Neither file created — both setup specs failed before writing storage state."

  - description: "tests-never-commit invariant: playwright/ and tests/e2e/test-results/"
    status: passed
    note: "git status --short playwright/ → no output. tests/e2e/test-results/ does not exist. test-results/ (root) exists on disk but produces no git status output — the .gitignore fix from iteration 3 is working correctly."
```

## Qualitative Feedback

```yaml
feedback:
  - issue: "setupRest() uses module-level WP_BASE_URL env var, not the instance's baseURL — the RequestUtils.setup(baseURL) approach cannot work without also setting process.env.WP_BASE_URL"
    why: "The @wordpress/e2e-test-utils-playwright package's setupRest() function calls getAPIRootURL(this.request), which internally does request.head(config_1.WP_BASE_URL). config_1.WP_BASE_URL is resolved at module load time from process.env.WP_BASE_URL, defaulting to 'http://localhost:8889'. This is passed as an absolute URL argument to request.head(), which overrides the request context's baseURL entirely. The instance-level this.baseURL set via RequestUtils.setup({ baseURL }) only controls the request context's baseURL for relative-path requests (like the 'wp-login.php' call in login()). For the getAPIRootURL HEAD call, the absolute URL always wins. This means the generator's design — routing per-environment baseURL through RequestUtils.setup() — correctly fixes the login() POST path (the trailing slash fix works for that), but cannot fix the setupRest() discovery step without an additional mechanism. This root cause was masked in iteration 2: the trailing-slash bug caused a 404 on wp-login.php before setupRest() was even called. With the trailing slash fixed, login() would now succeed, but then setupRest()'s internal getAPIRootURL call immediately fails on localhost:8889."
    suggestion: |
      Two viable approaches:

      1. Set WP_BASE_URL env var per-project in playwright.config.ts using the `env` key (available in Playwright project config):
         {
           name: 'setup-free',
           testDir: 'tests/e2e/auth',
           testMatch: /setup-free\.setup\.ts$/,
           use: { baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/' },
           env: { WP_BASE_URL: 'https://free.wp-component-editor.dev.tom-hopkins.com' },
         }
         Note: WP_BASE_URL should be the site root WITHOUT /wp/ (no trailing slash) — the package uses it as the base for the Link header discovery HEAD request, and WordPress serves its Link: <.../wp-json/> header from the site root, not from the wp-admin subpath. Verify by curling: curl -I https://free.wp-component-editor.dev.tom-hopkins.com/ and checking the Link header.

      2. Replace setupRest() entirely with a manual implementation in each setup spec — call requestUtils.login() for the nonce, then manually write the storageState JSON. This avoids the env var dependency but means duplicating setupRest()'s logic. Approach (1) is preferred: it is surgical, stays within the package's documented API surface, and requires only a one-line env addition per setup project in playwright.config.ts.

      The setup spec files themselves are correct — they call setupRest() which is the right API. The fix is entirely in playwright.config.ts's project definitions.
    files:
      - "playwright.config.ts"

  - issue: "WP_BASE_URL value for REST API discovery: site root, not /wp/ subpath"
    why: "When approach (1) above is implemented, WP_BASE_URL must be set to the site root (e.g., 'https://free.wp-component-editor.dev.tom-hopkins.com') not the wp subpath. WordPress serves the REST API Link header from the homepage, not from wp-admin. Using the /wp/ subpath as WP_BASE_URL would cause getAPIRootURL to HEAD /wp/ and attempt to parse a Link header that may not be present or may differ. The four primary project baseURLs (which already omit /wp) confirm this: the site root is the correct discovery URL. The setup project baseURLs need /wp/ only because login() uses relative paths ('wp-login.php') that must resolve under /wp/. These are two different URLs for two different purposes and must not be conflated."
    why_supplemental: "This is a cross-source-schema-parity concern: the setup project needs baseURL = site_root/wp/ (for login) AND WP_BASE_URL = site_root (for REST discovery). These are different and both must be correct."
    suggestion: "Set env.WP_BASE_URL = 'https://free.wp-component-editor.dev.tom-hopkins.com' (no trailing slash, no /wp) and env.WP_BASE_URL = 'https://wp-component-editor.dev.tom-hopkins.com' for premium. Keep baseURL as-is with /wp/ trailing slash."
    files:
      - "playwright.config.ts"
```

## Baseline Acknowledgement

The `@testing-library/dom` peer-dependency gap causes type-check errors across 99 `src/**/*.test.tsx` files. The stash-test pattern confirmed identical failure sets at HEAD in iteration 1; the generator's diff across all three iterations touches only `playwright.config.ts`, `tests/e2e/auth/*.setup.ts`, and `.gitignore` — no `src/` files. All type-check errors are classified `baseline: true`. The `test` check exited 0 (Vitest reports 99 failed suites but exits code 0 in this configuration). The `build` check also exited 0 this iteration (same errors in output but the build still emits successfully — consistent with baseline behavior).

## Phase 3 Structural Checks (all pass)

All structural invariants confirmed:
- Six projects in `playwright.config.ts`: confirmed (`rg -c "name: '"` → 6)
- Both setup projects with `testMatch`: confirmed (both regex directives present, each unique)
- `storageState: 'playwright/.auth/free.json'` — 2 occurrences: confirmed
- `storageState: 'playwright/.auth/premium.json'` — 2 occurrences: confirmed
- `dependencies: ['setup-free']` — 2 occurrences: confirmed
- `dependencies: ['setup-premium']` — 2 occurrences: confirmed
- Cross-source parity: `STORAGE_STATE` constant appears in each setup spec, matches config literals byte-for-byte
- No hardcoded credentials: only `process.env.WP_USER ?? 'admin'` and `process.env.WP_PASS ?? 'admin'`
- Both maintenance-reminder comment blocks removed: confirmed (rg returns no matches)
- `testIgnore` parallel-worktrees exclude preserved: confirmed
- No `globalSetup`/`globalTeardown`: confirmed
- No new packages: `git diff package.json package-lock.json` → empty
- No shared setup helper file: `tests/e2e/auth/` contains exactly `setup-free.setup.ts` and `setup-premium.setup.ts`
- No fixture/mu-plugin/spec changes under `tests/e2e/mu-plugin/`, `tests/e2e/fixtures/`, or `*.spec.ts` additions: confirmed

## Root Cause Summary

Three iterations have been spent on this task. The progression of failures reveals two separate bugs:

- **Iterations 1–2**: `login()` POST was hitting 404 because the baseURL `'https://...com/wp'` (no trailing slash) caused WHATWG URL resolution to strip `wp` from `'wp-login.php'`, resulting in `POST /wp-login.php` instead of `POST /wp/wp-login.php`. Fixed in iteration 3.

- **Iteration 3** (this evaluation): With the trailing-slash fix, `login()` would now succeed. But `setupRest()`'s internal `getAPIRootURL()` call uses `config_1.WP_BASE_URL` (module-level env var, defaults to `http://localhost:8889`) as an absolute URL, bypassing the request context's baseURL entirely. ECONNREFUSED on localhost:8889. This was masked in iteration 2 because the 404 terminated the test before `setupRest()` reached the discovery HEAD request.

The fix for iteration 4 (if this weren't the 3rd call) would be: add `env: { WP_BASE_URL: '...' }` to each setup project in `playwright.config.ts`. Since this is iteration 3, verdict is `fail`.

## Verdict

```yaml
verdict: fail
iteration: 3
next_step: human-review
```

### Summary of Remaining Issues

1. **Critical — setupRest() bypasses instance baseURL, uses WP_BASE_URL env var**: `@wordpress/e2e-test-utils-playwright`'s `setupRest()` internally calls `getAPIRootURL(this.request)` which does `request.head(config_1.WP_BASE_URL)` where `WP_BASE_URL` is a module-level constant from `process.env.WP_BASE_URL` (default `'http://localhost:8889'`). Passing `baseURL` to `RequestUtils.setup()` sets the request context's baseURL for relative-path calls (fixing `login()`), but does not affect the absolute-URL argument passed to `request.head()` in `getAPIRootURL`. The fix is to add `env: { WP_BASE_URL: 'https://free.wp-component-editor.dev.tom-hopkins.com' }` (and the premium equivalent) to each setup project in `playwright.config.ts`. `WP_BASE_URL` must be the site root without `/wp/` — the REST API Link header is served from the homepage, not the wp subpath.

2. **All structural invariants (testMatch, storageState paths, dependencies wiring, cross-source parity, credential patterns, comment removal, testIgnore) pass.** The only remaining blocker is the env var issue above.
