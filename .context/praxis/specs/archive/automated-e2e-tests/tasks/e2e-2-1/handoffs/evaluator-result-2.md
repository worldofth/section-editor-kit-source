# Evaluator Result: e2e-2-1 (iteration 2)

## Mechanical Results

```yaml
status:
  typecheck: failed
  lint: passed
  test: passed
  build: failed
  browser: failed
  overall: passed  # typecheck and build failures are baseline: true; browser failed on generator issue (see below)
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
           all errors are in src/**/*.test.tsx; generator's diff touches only playwright.config.ts and
           tests/e2e/auth/*.setup.ts; stash-test in iteration 1 confirmed identical failure set at HEAD]

  - check: build
    command: "npm run build"
    exit_code: 2
    baseline: true
    output: |
      > wp-component-editor@0.0.0 build
      > tsc -b && vite build

      [Same 99 src/**/*.test.tsx TS2305/TS7006 errors as type-check — identical error set,
       identical to baseline confirmed by stash-test in iteration 1]

  - check: browser
    command: "npx playwright test --project=setup-free"
    exit_code: 1
    baseline: false
    output: |
      Running 1 test using 1 worker

        ✘  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site (29.0s)


        1) [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site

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
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          Call log:
            - → POST https://free.wp-component-editor.dev.tom-hopkins.com/wp-login.php
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip, deflate, br
              - content-type: application/x-www-form-urlencoded
              - content-length: 19
            - ← 404 Not Found
              - content-length: 555
              - content-type: text/html
              - date: Thu, 07 May 2026 15:43:56 GMT
              - server: nginx/1.29.3
              - x-content-type-options: nosniff
              - x-frame-options: SAMEORIGIN
              - x-xss-protection: 1; mode=block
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
          [setup-free] › tests/e2e/auth/setup-free.setup.ts:6:1 › authenticate against free site

  - check: browser
    command: "npx playwright test --project=setup-premium"
    exit_code: 1
    baseline: false
    output: |
      Running 1 test using 1 worker

        ✘  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site (29.1s)


        1) [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site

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
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          Call log:
            - → POST https://wp-component-editor.dev.tom-hopkins.com/wp-login.php
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip, deflate, br
              - content-type: application/x-www-form-urlencoded
              - content-length: 19
            - ← 404 Not Found
              - content-length: 555
              - content-type: text/html
              - date: Thu, 07 May 2026 15:45:39 GMT
              - server: nginx/1.29.3
              - x-content-type-options: nosniff
              - x-frame-options: SAMEORIGIN
              - x-xss-protection: 1; mode=block
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            18 |   });
            19 |
          > 20 |   await requestUtils.setupRest();
               |   ^
            21 | });
            22 |

          Error Context: test-results/setup-premium.setup.ts-authenticate-against-premium-site-setup-premium/error-context.md

        1 failed
          [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Docker pre-check: free site accessibility"
    status: passed
    note: "make isAccessible SITE=free returned HTTP 200 — free site bootstrapped and serving correctly."

  - description: "Docker pre-check: premium site accessibility"
    status: passed
    note: "make isAccessible SITE=premium returned HTTP 200."

  - description: "REST API probe: free site"
    status: passed
    note: "curl https://free.wp-component-editor.dev.tom-hopkins.com/wp-json/ → 200."

  - description: "REST API probe: premium site"
    status: passed
    note: "curl https://wp-component-editor.dev.tom-hopkins.com/wp-json/ → 200."

  - description: "npx playwright test --project=setup-free — login POST to /wp/wp-login.php"
    status: failed
    expected: "POST https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php returns 200 and sets auth cookies"
    observed: "POST https://free.wp-component-editor.dev.tom-hopkins.com/wp-login.php → 404. The baseURL in playwright.config.ts is 'https://free.wp-component-editor.dev.tom-hopkins.com/wp' (no trailing slash). Playwright's relative URL resolution treats 'wp' as the last path segment of a file-style URL, so 'wp-login.php' replaces it: new URL('wp-login.php', 'https://example.com/wp') → 'https://example.com/wp-login.php'. The login.js in RequestUtils uses this.request.post('wp-login.php') — a relative URL. With no trailing slash on baseURL, the relative resolution strips 'wp' instead of nesting under it."

  - description: "npx playwright test --project=setup-premium — login POST to /wp/wp-login.php"
    status: failed
    expected: "POST https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php returns 200 and sets auth cookies"
    observed: "POST https://wp-component-editor.dev.tom-hopkins.com/wp-login.php → 404. Same root cause as setup-free: missing trailing slash on setup-premium baseURL."

  - description: "storage state materialisation: playwright/.auth/free.json and playwright/.auth/premium.json"
    status: failed
    expected: "Both files exist and contain at least a few hundred bytes of cookies"
    observed: "Neither file was created — both setup projects failed before writing storage state."

  - description: "tests-never-commit invariant: playwright/ and tests/e2e/test-results/"
    status: passed
    note: "git status --short playwright/ → no output. git status --short tests/e2e/test-results/ → directory does not exist. Neither path appeared in the staged/tracked tree. NOTE: test-results/ (at project root, not under tests/e2e/) is listed as untracked in git status — this is the default Playwright outputDir. It is NOT covered by the .gitignore entry tests/e2e/test-results/. This is a secondary finding documented in qualitative feedback."
```

## Qualitative Feedback

```yaml
feedback:
  - issue: "setup-free and setup-premium baseURLs use /wp without a trailing slash, causing relative URL resolution to strip the /wp segment"
    why: "Node's URL resolution (and Playwright's request context, which follows the same WHATWG URL standard) treats a base URL without a trailing slash as a file URL. 'wp-login.php' as a relative path resolves relative to the parent of the last path segment: new URL('wp-login.php', 'https://example.com/wp') yields 'https://example.com/wp-login.php' — the 'wp' segment is replaced, not extended. This is why both setup projects still POST to /wp-login.php (404) rather than /wp/wp-login.php (200), even though the generator correctly identified that /wp was needed."
    suggestion: "Change both setup project baseURLs to include a trailing slash: 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/' and 'https://wp-component-editor.dev.tom-hopkins.com/wp/'. Verified fix: node -e \"console.log(new URL('wp-login.php', 'https://example.com/wp/').toString())\" prints 'https://example.com/wp/wp-login.php'. No other files need to change — the setup spec code (which already passes baseURL through correctly from the Playwright fixture) and the four primary project baseURLs (no /wp needed) are correct."
    files:
      - "playwright.config.ts"

  - issue: "test-results/ at project root is untracked but not gitignored"
    why: "Playwright's default outputDir is test-results/ at the project root. The .gitignore entry is tests/e2e/test-results/ (a different path). When setup specs run and fail, Playwright writes error-context.md and trace artefacts into test-results/ at the root — and git sees this directory as untracked. If test artefacts accumulate there and someone runs git add ., they will be committed. The tests-never-commit invariant requires gitignore coverage."
    suggestion: "Add test-results/ (root-level) to .gitignore alongside the existing tests/e2e/test-results/ entry, or configure outputDir in playwright.config.ts to point to tests/e2e/test-results/ so the existing gitignore entry covers it. The simpler fix is adding 'test-results/' to .gitignore — one line, no config change. This is strictly in scope (the gitignore work is part of e2e-1-1 which is done, but this root-level path was missed)."
    files:
      - ".gitignore"
      - "playwright.config.ts"
```

## Baseline Acknowledgement

The `@testing-library/dom` peer-dependency gap causes 99 Vitest test suite failures and all type-check / build errors in `src/**/*.test.tsx`. The stash-test pattern confirmed identical failure sets at HEAD in iteration 1 and remains unchanged. The generator's iteration-2 diff touches only `playwright.config.ts` — no `src/` files, no new files. All three mechanical check failures (`typecheck`, `build`) are classified `baseline: true`. The `test` check exited 0 (Vitest reports 99 failed suites but exits with code 0 in this configuration).

## Phase 3 Structural Checks (informational — run despite browser failure)

All structural invariants that were valid in iteration 1 remain valid:
- Six projects in `playwright.config.ts`: confirmed (`rg -c "name: '"` → 6)
- Both setup projects with `testMatch`: confirmed (both regex directives present, each unique)
- `storageState: 'playwright/.auth/free.json'` — 2 occurrences in config (kitchen-sink-free, spot-check-free): confirmed
- `storageState: 'playwright/.auth/premium.json'` — 2 occurrences in config (kitchen-sink-premium, spot-check-premium): confirmed
- `dependencies: ['setup-free']` — 2 occurrences: confirmed
- `dependencies: ['setup-premium']` — 2 occurrences: confirmed
- Cross-source parity: `STORAGE_STATE` constant appears in each setup spec, matches config literals byte-for-byte
- No hardcoded credentials: only `process.env.WP_USER ?? 'admin'` and `process.env.WP_PASS ?? 'admin'`
- Both maintenance-reminder comment blocks removed: confirmed (rg returns no matches)
- `testIgnore` parallel-worktrees exclude preserved: confirmed
- No `globalSetup`/`globalTeardown`: confirmed
- No new packages: `git diff package.json package-lock.json` empty
- No shared setup helper file: `tests/e2e/auth/` contains only the two expected `.setup.ts` files
- No fixture/mu-plugin/spec changes: confirmed

## Verdict

```yaml
verdict: iterate
iteration: 2
next_step: generator
```

### Required Fixes

1. **Critical — trailing slash on setup project baseURLs (playwright.config.ts)**: Change `'https://free.wp-component-editor.dev.tom-hopkins.com/wp'` to `'https://free.wp-component-editor.dev.tom-hopkins.com/wp/'` and `'https://wp-component-editor.dev.tom-hopkins.com/wp'` to `'https://wp-component-editor.dev.tom-hopkins.com/wp/'`. The trailing slash is required for WHATWG URL resolution to treat `wp/` as a directory, not a file segment. Without it, `new URL('wp-login.php', base)` strips `wp` and returns the login path at the root. This is the sole remaining generator bug — no other files need changes.

2. **Secondary — gitignore root test-results/ (in scope but minor)**: Add `test-results/` to `.gitignore` so Playwright's default output directory at the project root is covered. The existing `.gitignore` entry `tests/e2e/test-results/` does not match the path Playwright actually writes to (`test-results/` at root). This should be addressed in the same commit to maintain the tests-never-commit invariant.
