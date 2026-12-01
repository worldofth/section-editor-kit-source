# Playwright Failure Taxonomy

Reference catalogue of recognisable Playwright-dispatch failure signatures observed during the `automated-e2e-tests` Phase 6 spot-check authoring iterations. Each entry names the signature, the root-cause class, the resolution, and a sample diagnosis chain. Use this catalogue as a triage aid when a Playwright dispatch fails — match the trace output's shape against the entries below before opening a generic debugging session.

This file is referenced from the Phase 6+ Playwright-dispatch evaluator variant (see `evaluator/prompt.md`). When the evaluator authors a Playwright dispatch and a test fails, the first triage step is to read this taxonomy and classify the failure shape. Entries here are NOT exhaustive — new shapes encountered in future phases should be appended with the same five-element structure.

## Entry Format

Each entry follows this shape:

- **Signature**: the literal error message or trace marker that identifies the failure shape.
- **Root-cause class**: the layer at which the underlying gap lives (network, plugin activation, REST routing, browser lifecycle, environment).
- **Resolution**: the fix that closes the gap; "out-of-scope" when the fix lives outside spec authoring (typically a Phase N task or operator action).
- **Sample diagnosis chain**: how a triager arrives at the root cause from the signature, in 3–5 steps.

---

## 1. `ERR_NETWORK_CHANGED`

**Signature**: Playwright trace contains `net::ERR_NETWORK_CHANGED` against the storageState write or against an early `page.goto()` call. Often paired with a setup-spec failure at the very first request.

**Root-cause class**: Network — the host machine's network stack changed (VPN connect/disconnect, Wi-Fi handoff, Docker bridge reconfigured) between Playwright's connection-pool init and the first request. Not a code defect.

**Resolution**: Re-dispatch the run. If it persists across two dispatches in a row, investigate the host network (Docker daemon restart, `docker network prune`, VPN state). The error is environmental and is NOT a finding for the spec author or the generator — escalate to the human operator.

**Sample diagnosis chain**:
1. Trace shows the failure is on the very first `page.goto()` or storageState write, before any spec body executed.
2. The error message includes `ERR_NETWORK_CHANGED` (or `ERR_NETWORK_IO_SUSPENDED`).
3. `docker ps` shows the WordPress container is running and `make isAccessible` passes against the WP URL.
4. Conclusion: transient host-network blip. Re-dispatch.

---

## 2. `strpos(): Passing null to parameter`

**Signature**: PHP fatal error or warning surfaced in the response body or in `getPageError()` output: `strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated` (or similar `null`-passed-to-string-function warnings). Often surfaces when `getPageError()` aborts the test with a non-render error.

**Root-cause class**: Plugin activation / theme deprecation — typically `twentytwentyfive` or a similar shipped theme emits PHP 8.x deprecation warnings into the response body during admin-screen render. The warnings are real (a string-typed function received `null`), but they are environmental noise from the theme/plugin layer, not the spec under test.

**Resolution**: 
- If `WP_DEBUG_DISPLAY` is `true` in the running environment, suppress for E2E runs only via the `WCE_E2E_FIXTURES`-conditional toggle in `site/config/environments/development.php` (Phase 6 review-fix M2 pattern).
- Errors continue to land in `debug.log` per `WP_DEBUG_LOG`; the suppression only affects inline rendering.
- If the warnings come from a project-owned plugin (not a shipped theme), the right fix is to repair the null-handling in the plugin code; do NOT suppress.

**Sample diagnosis chain**:
1. Trace shows a `getPageError()` failure on a routine admin-page navigation.
2. Reading the captured page HTML shows a PHP warning block at the top of the body (`Warning: strpos(): Passing null...`).
3. The file path in the warning points to `wp-content/themes/twentytwentyfive/...` (or another shipped theme), not to a project-owned file.
4. Confirm `WP_DEBUG_DISPLAY` is enabled in the dev environment.
5. Resolution: scope the suppression to E2E runs via `WCE_E2E_FIXTURES`; interactive dev sessions keep inline display.

---

## 3. `Unexpected token '<'` from REST POST

**Signature**: `SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON` thrown when a spec calls `await resp.json()` on a `page.request.post('/wp-json/...')` response. The response body is HTML (a 404 page or a login redirect), not JSON.

**Root-cause class**: REST routing — either the REST endpoint is not registered (mu-plugin inactive, plugin deactivated), or the request was redirected to `wp-login.php` (auth cookie missing), or the `/wp-json/` prefix did not resolve to the REST router (permalink_structure not set to a pretty form).

**Resolution**:
- Verify `expect(resp.ok()).toBe(true)` is asserted BEFORE `await resp.json()` — the missing pre-check is itself a finding (apiFetch-rejection-shape discipline). The signature would surface as a clearer `Response 404` diagnostic with the pre-check.
- Confirm the WordPress install's `permalink_structure` is set to a non-default value (the default `''` setting routes `/wp-json/` to a 404). Both Docker sites must have a pretty permalink configured.
- Confirm the mu-plugin or plugin that registers the `/wp-json/<namespace>/` endpoint is active (`wp-cli plugin list` or admin-page check).
- Confirm the `storageState` cookie domain matches the request's origin — a wrong-domain cookie produces a 302 to `wp-login.php` whose 200-OK body parses as HTML.

**Sample diagnosis chain**:
1. Trace shows `SyntaxError: Unexpected token '<'` at the `await resp.json()` line.
2. The line above is `expect(resp.ok()).toBe(true)` — passed (so status was 200) — OR the precheck is missing (response was HTML at any status).
3. If the precheck passed: the response body is HTML at status 200. Inspect the captured response — likely a `wp-login.php` 302 followed by a 200 login page.
4. Check storageState's cookie domain matches the spec's baseURL origin.
5. If the precheck is missing: add it; the diagnostic will resolve to one of the `wp-login.php 404` / mu-plugin-inactive sub-shapes below.

---

## 4. `wp-login.php 404`

**Signature**: Setup spec fails at the `RequestUtils.setupRest({...}).then(utils => utils.login(...))` step with a 404 against `<baseURL>wp-login.php` rather than `<baseURL>/wp/wp-login.php`. The request resolved to the WRONG path (a sibling of the WP subpath, not a child).

**Root-cause class**: WHATWG URL trailing-slash invariant violation. The setup spec's `baseURL` was authored without a trailing slash on a subpath-bearing URL (e.g., `https://example.com/wp` instead of `https://example.com/wp/`). WHATWG URL resolution treats the non-slash form as a file-path; relative `wp-login.php` resolves as a sibling of `/wp`, producing `https://example.com/wp-login.php` — a 404 on Bedrock-style installs.

**Resolution**: add the trailing slash to every subpath-bearing `baseURL` in `playwright.config.ts`. Reference: lesson `playwright-spec.md` Invariant 1.

**Sample diagnosis chain**:
1. Trace shows the setup spec's `login()` call returning 404 against `https://example.com/wp-login.php` (no `/wp/` segment).
2. The expected request was `https://example.com/wp/wp-login.php`.
3. Read `playwright.config.ts` for the `baseURL` of the failing project: confirm it ends without `/`.
4. Add the trailing slash; re-dispatch.

---

## 5. `Target page closed` / `Target page, context or browser has been closed`

**Signature**: `Error: page.evaluate: Target page, context or browser has been closed` (or a variant) thrown mid-test, often paired with a Playwright trace showing the test's last successful action followed by an unexplained context-close.

**Root-cause class**: Browser lifecycle — typically the `globalSetup` failed mid-run AFTER the spec's `BrowserContext` was created, OR a `globalTeardown` ran prematurely (e.g., `globalSetup` threw and Playwright skipped `globalTeardown`, leaving a half-initialised state on the next dispatch), OR the test exceeded its assigned timeout and the context was force-closed.

**Resolution**:
- If `globalSetup` failed: the right fix is in `globalSetup` itself (try/catch + rollback discipline — `playwright-globalsetup-failure-skips-globalteardown` lesson). The spec is innocent.
- If `globalTeardown` ran prematurely: confirm the lifecycle scripts use the `try/catch + finally` pattern so unconditional cleanup steps run even on partial failure.
- If the test simply timed out: increase `test.setTimeout()` for the offending test, or simplify Layer-2 assertions to fit the budget. A timeout is a real finding, not an environmental excuse.

**Sample diagnosis chain**:
1. Trace shows `Target page closed` at a spec-body line that is normally trivial (`page.evaluate(...)` reading a window property).
2. Read the Playwright runner's stdout for the dispatch — look for `globalSetup failed` or `globalTeardown` lines around the time of the failure.
3. If `globalSetup` failed: the spec failure is downstream of a lifecycle bug; report against the lifecycle script, not the spec.
4. If no lifecycle failure: check the test's elapsed time vs `test.timeout()`. A timeout would close the context.
5. Resolution path depends on which sub-cause matches.

---

## When to Add a New Entry

Append a new entry when a Playwright dispatch fails with a signature that does not match any of the five above AND the failure recurs across more than one dispatch (a single transient blip is NOT a taxonomy entry — it is a re-dispatch). The new entry must include all five elements (signature, root-cause class, resolution, sample diagnosis chain) and should be referenced from the Playwright-dispatch evaluator variant.

## Cross-References

- Phase 6+ evaluator prompt (`evaluator/prompt.md`) — the Playwright-dispatch variant references this taxonomy at the triage step.
- Lessons referenced: `playwright-globalsetup-failure-skips-globalteardown`, `wp-apifetch-parse-false-rejects`, `host-vs-container-path-discipline`, `cross-source-schema-parity`.
- The parent generator template `generator/playwright-spec.md` documents the WHATWG URL trailing-slash invariant whose violation produces taxonomy entry 4.
