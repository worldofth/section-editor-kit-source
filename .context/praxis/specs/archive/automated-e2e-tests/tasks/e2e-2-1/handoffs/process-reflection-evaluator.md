```yaml
agent_step: evaluator
tool_friction:
  - pattern: "docker exec permission denied for reading .env and running mysql (iteration 1)"
    detail: "When diagnosing the free site HTTP 500, attempted docker exec to read /var/www/html/web/.env and to run mysql -e 'SHOW DATABASES;'. Both were denied by the permission system. Had to diagnose the issue indirectly via docker logs, curl output, and the error page HTML (which fortunately included the database name in the error message — 'wordpress_premium database could not be selected'). The root cause was identifiable without the blocked commands but required an extra round of curl probing."
    count: 2
  - pattern: "stash-test echo ordering — exit code captured from git stash pop, not from target command (iteration 1)"
    detail: "First attempt at stash-test for the test suite used the pattern `git stash && npm run test -- 2>&1 | tail -20; echo 'EXIT:$?'; git stash pop` — the $? captured was git stash pop's exit (0), not npm run test's exit. The failure was visually obvious (the test output showed the same 99-suite failure), so the baseline classification was still correct. A cleaner pattern would be to capture the test exit separately before running git stash pop."
    count: 1
  - pattern: "isAccessible failure during Docker pre-check triggered unexpected diagnosis path (iteration 1)"
    detail: "The free site returned HTTP 500 (Cannot select database) immediately on make isAccessible. This required a multi-step diagnosis: curl for HTTP code, curl for error body, docker logs for container state, rg for DB name in error output. Each step was clean but the overall path was longer than expected because the site has been broken since May 3rd."
    count: 1
  - pattern: "URL trailing-slash behavior not immediately obvious from RequestUtils API surface (iteration 2)"
    detail: "The iteration-2 generator fix added /wp to the setup project baseURLs but omitted the trailing slash. To diagnose why the login still POSTed to /wp-login.php (not /wp/wp-login.php), had to: (1) read the login.js source to confirm it uses relative 'wp-login.php', (2) read the RequestUtils.setup implementation to confirm it passes baseURL to requestContext, (3) use node -e to verify the WHATWG URL resolution behavior. Three sequential reads/executions were needed before the root cause was clear. The fix is a single character (/wp vs /wp/) but the path to understanding it required source-diving into node_modules."
    count: 3
clean_runs:
  - "All Phase 3 structural greps (rg -c, rg -F for storageState, dependencies, testMatch, project names) returned expected counts on first attempt in both iterations."
  - "Read of node_modules/@wordpress/e2e-test-utils-playwright/build/request-utils/login.js identified the relative URL construction on first attempt."
  - "Read of node_modules/@wordpress/e2e-test-utils-playwright/build/request-utils/index.js confirmed the setup() method passes baseURL to the request context cleanly."
  - "node -e URL resolution verification ran cleanly and confirmed the trailing-slash hypothesis on first attempt."
  - "Both setup spec runs (setup-free, setup-premium) produced consistent, actionable error traces on first attempt."
  - "git status --short, git diff, and all structural grep checks ran correctly on first attempt."
  - "make isAccessible SITE=free and make isAccessible SITE=premium both returned HTTP 200 immediately — no Docker startup needed."
  - "Baseline classification in iteration 2 was immediate (same error set, same files, generator diff unchanged from iteration 1 for src/)."
suggestions:
  - "For the stash-test echo ordering issue: the evaluator prompt could include an explicit pattern showing how to capture the command exit separately — e.g., `git stash && npm run test -- > /tmp/test-out.txt 2>&1; TEST_EXIT=$?; git stash pop; cat /tmp/test-out.txt; echo EXIT:$TEST_EXIT`. The current prompt shows the pattern but doesn't warn about the $? capture ordering pitfall."
  - "For the WHATWG URL trailing-slash behavior: the generator prompt (general.md or a Playwright-specific advisory) should explicitly note that when using RequestUtils with a Bedrock /wp subdirectory, the setup project baseURL must end with a trailing slash (/wp/ not /wp). The hint 'RequestUtils hardcodes wp-login.php as a relative URL; WHATWG URL resolution replaces the last path segment unless the base has a trailing slash' would have saved the generator one iteration entirely."
  - "For the root test-results/ gitignore gap: the e2e-1-1 task or its evaluator prompt should include a check for test-results/ (root) in .gitignore alongside tests/e2e/test-results/. Playwright's default outputDir is the project root, not the e2e subdirectory — this mismatch was always a latent issue that surfaced when setup specs first ran and created the directory."
```

---

## Iteration 3 addendum

```yaml
tool_friction:
  - pattern: "bat alias caused bash cat attempt to fail for node_modules source read"
    detail: "Attempted to read node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts via bash — failed with 'No such file or directory' because only the build/ version exists (no src/ in the package). Switched to the Read tool on the build/ path which worked immediately."
    count: 1

  - pattern: "Build exit code inconsistency across iterations"
    detail: "npm run build (tsc -b && vite build) exited 2 in iteration 2 but exited 0 in iteration 3, despite printing the same 99 TS2305 errors to stdout both times. Ran build twice in iteration 3 to confirm the exit code. The variation appears related to whether prior tsc incremental build artifacts exist. The baseline classification is unaffected (all errors are in src/) but the inconsistency required an extra run to confirm."
    count: 2

clean_runs:
  - "Reading node_modules/.../build/request-utils/rest.js and index.js gave complete picture of WP_BASE_URL issue on first attempt — no re-reads needed."
  - "All structural invariant greps (six project count, storageState paths x2 each, dependencies x2 each, testMatch x2) ran first-try and returned expected results."
  - "REST API probe (curl /wp-json/) on both sites confirmed HTTP 200 immediately."
  - "git status --short playwright/ and test-results/ confirmed the tests-never-commit invariant on first attempt."

suggestions:
  - "The generator prompt for this task (and future tasks using @wordpress/e2e-test-utils-playwright) should document the dual-URL requirement: (1) use.baseURL must be the WordPress subpath with trailing slash (e.g., /wp/) because login.js uses relative URLs; (2) env.WP_BASE_URL must be the site root without trailing slash because setupRest()'s getAPIRootURL() call passes it as an absolute URL overriding the request context. Passing baseURL to RequestUtils.setup() alone is NOT sufficient — the package's config.js reads WP_BASE_URL at module load time and setupRest() uses it directly. This two-URL design is undocumented in the package README and only visible by reading node_modules build sources."
  - "The evaluator prompt should add a note under 'Browser Phase Failure': ECONNREFUSED on localhost:8889 in the setupRest() call indicates the WP_BASE_URL module-level constant is being used instead of the instance baseURL. Instruct the evaluator to read node_modules/@wordpress/e2e-test-utils-playwright/build/request-utils/rest.js and build/config.js to confirm, then report the finding with the dual-URL fix guidance."
```
