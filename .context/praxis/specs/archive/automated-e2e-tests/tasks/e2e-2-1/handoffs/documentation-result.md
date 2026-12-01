# Documentation Result — e2e-2-1

## Task Status

**Task**: e2e-2-1 - Auth setup specs (REST-based login) + four-project topology + per-environment storageState writers  
**Status**: PASSED  
**Session File**: `.context/praxis/specs/automated-e2e-tests/progress/session-004.md`  
**Overall Complexity**: 4 iterations (3 evaluator failures before pass)

## Index Updates Completed

### Progress Index
- Incremented `total_sessions` from 3 to 4.
- Updated `last_session` from 3 to 4.
- Appended session-4 entry with task_id `e2e-2-1`, status `passed`, lessons_applied `[cross-source-schema-parity]`.

### Tasks Index (e2e-2-1 Entry)
- **status**: updated from `pending` to `passed`.
- **failure_count**: set to `3` (reflects 3 evaluator iterations returning iterate/fail before iteration 4 passed).
- **last_failure_reason**: cleared to empty string (task passed).
- **lessons**: updated from `[]` to `[cross-source-schema-parity]` (generator reported applying this lesson as a guidance-driven discipline).
- **deviations**: added 4 entries:
  - `storageStatePath` vs `storageState` API parameter (v1.45.0 contract, budget_counted: true).
  - Trailing slash on `/wp/` baseURL for WHATWG URL resolution (budget_counted: true).
  - `WP_BASE_URL` env var must be set before imports in setup spec (budget_counted: true).
  - Per-site Docker env overrides for concurrent free+premium operation (budget_counted: false, orchestrator-level deviation discovered during evaluator iteration 1).

### Tasks Index (Top-Level Fields)
- **current_phase**: remains `2` (correct — Phase 2 advancement past 2 occurs after e2e-2-review passes).
- **next_task**: updated from `e2e-2-1` to `e2e-2-review` (e2e-2-1 now passed, e2e-2-review dependencies satisfied).

### Phase Completion Status
**Not all Phase 2 tasks passed yet**: e2e-2-1 is passed, but e2e-2-review is still pending. Phase 2 will be complete once e2e-2-review passes.

## Commit Message

```
[e2e-2-1]: feat - Auth setup specs and per-environment storageState wiring

Add tests/e2e/auth/setup-free.setup.ts and setup-premium.setup.ts using
RequestUtils.setupRest() from @wordpress/e2e-test-utils-playwright. Extend
playwright.config.ts to define setup-free and setup-premium projects with
testMatch regexes; wire each of the four primary projects (kitchen-sink-free,
kitchen-sink-premium, spot-check-free, spot-check-premium) with per-project
storageState and dependencies pointing at the matching setup project.
Credentials are read from WP_USER/WP_PASS env vars with the project's
documented 'admin'/'admin' fallback for local dev. Storage state files
land at playwright/.auth/{free,premium}.json (gitignored).

Fixes per-site Docker .env configuration to enable concurrent free+premium
Docker stacks. Per-site .env files now declare site-specific DB_NAME,
WP_HOME, WP_SITEURL in addition to shared docker/.env. Both docker-compose.yml
files inject these vars into php-fpm and php-cli services; both php-fpm configs
add env directives so variables are not stripped at request time. Adds
test-results/ (root-level) to .gitignore for Playwright's default outputDir.
Creates .claude/settings.json with Playwright subagent permissions.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

## Key Findings from Iterations

### Iteration 1
Baseline implementation: two setup specs using RequestUtils.setupRest(), six-project config structure, storageState paths and dependency wiring.

### Iteration 2
Discovery: baseURL was missing `/wp` subpath for setup projects. The primary projects use the site root (no `/wp`), but setup projects need `wp-login.php` relative-path resolution, requiring `/wp/` in baseURL. Fix: adjusted setup project baseURLs.

### Iteration 3
Discovery: WHATWG URL resolution treats `baseURL: 'https://...com/wp'` (no trailing slash) as file-style, so `new URL('wp-login.php', baseURL)` resolves to `/wp-login.php` instead of `/wp/wp-login.php`. Fix: added trailing slash (`/wp/`).

### Iteration 4
Discovery: `@wordpress/e2e-test-utils-playwright`'s `setupRest()` calls `getAPIRootURL(this.request)` which does `request.head(config_1.WP_BASE_URL)` where `WP_BASE_URL` is a module-level constant read from `process.env` at require() time (default: `'http://localhost:8889'`). The instance-level baseURL set via RequestUtils.setup() only controls relative-path resolution; absolute URLs in request.head() bypass the context's baseURL. Fix: set `process.env.WP_BASE_URL` as the first statement (before imports) in each setup spec. CJS compilation ensures this assignment executes before the package's module-level constant is evaluated.

### Docker Infrastructure (Discovered Evaluator Iteration 1)
Root cause: shared `site/.env` contained hardcoded `DB_NAME='wordpress_premium'`, forcing one Docker stack to receive HTTP 500. Solution: added per-site .env overrides with site-specific DB_NAME, WP_HOME, WP_SITEURL; both docker-compose.yml files inject these into container environments; both php-fpm configs add env directives. Shared site/.env trimmed to truly shared values (DB_USER, DB_PASSWORD, DB_HOST, WP_ENV, salts). Free site database bootstrapped (was empty due to env flip).

## Lessons Captured

### Applied: cross-source-schema-parity
Ensured STORAGE_STATE constants in setup specs match config-level storageState declarations byte-for-byte. Project names (setup-free, setup-premium) appear consistently across testMatch regexes and dependencies arrays. Credential env var patterns match commands.json conventions. Reduced iteration count by preventing cross-file drift.

### Candidate: env-var-timing
Module-level constants in Node.js packages are evaluated at module-load time. When package behavior depends on process.env values that become constants, the env var must be set before the module is loaded. In CJS, source-order matters: `process.env.FOO = 'value'` before `import Bar` compiles to the assignment before the require() call. Setting env vars in playwright.config.ts's `env` key affects the test process environment but not module-level constant evaluation order — different mechanism. Generator reported applying this lesson as discovery-driven discipline; flagged as candidate for lesson capture in session prose.

## Files in Commit Diff

- `.gitignore` — Added `test-results/` entry (root-level).
- `playwright.config.ts` — Extended with six projects, per-project baseURL, dependencies, storageState wiring.
- `tests/e2e/auth/setup-free.setup.ts` — New file.
- `tests/e2e/auth/setup-premium.setup.ts` — New file.
- `docker/free-site/.env` — New per-site env file.
- `docker/premium-site/.env` — New per-site env file.
- `docker/free-site/docker-compose.yml` — Added environment injection block.
- `docker/premium-site/docker-compose.yml` — Added environment injection block.
- `docker/free-site/php/yz-custom-pool.conf` — Added env directives for PHP-FPM.
- `docker/premium-site/php/yz-custom-pool.conf` — Added env directives for PHP-FPM.
- `docker/README.md` — Updated "First-Time Database Bootstrap" section.
- `.claude/settings.json` — New praxis-pipeline infrastructure file.

## Validation Summary

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | Failed (baseline) | 99 `src/**/*.test.tsx` files, identical to HEAD, unrelated to this task |
| Lint | Passed | No issues in new or modified files |
| Test | Passed | 330 tests in non-React suites pass; 99 React suites fail (baseline) |
| Build | Passed | Vite successfully builds; tsc fails on same peer dep (baseline) |
| Browser | Passed | setup-free: 1 passed (722ms). setup-premium: 1 passed (1.2s). storageState files materialized with correct-origin cookies |

## Test Artefact Disposition

- `playwright/.auth/free.json` — Exists, 2044 bytes, contains cookies with origin `free.wp-component-editor.dev.tom-hopkins.com`, gitignored.
- `playwright/.auth/premium.json` — Exists, 2215 bytes, contains cookies with origin `wp-component-editor.dev.tom-hopkins.com`, gitignored.
- `test-results/` (root-level) — May exist at runtime but is gitignored.
- `tests-never-commit invariant held**: No commit-eligible test artefacts.

## Next Steps

Task e2e-2-1 is complete and passed. The phase pipeline now proceeds to e2e-2-review, the Phase 2 review task, which will examine the auth setup and project topology before Phase 2 closes and Phase 3 begins.

No blockers for the next task. All dependencies for e2e-2-review (only e2e-2-1) are satisfied.
