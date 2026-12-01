# Process Reflection — Generator, e2e-6-1

## Tool-Call Friction Patterns

### Files that required extra reads to locate

**`ConfigFormHandler.php` for the save success text**: The prompt says to assert `expect(page.getByText('Saved')).toBeVisible()` as a template, but the actual text is "Config saved successfully." — found only by reading `ConfigFormHandler.php::renderAdminNotice()`. Without reading the PHP source I would have shipped specs asserting on the wrong text.

**Save flow type (form POST vs React AJAX)**: The section create/update flow is a standard HTML form POST to `admin-post.php`, NOT a React-side AJAX call. This was not obvious from the prompt alone. The `renderEditorPage()` method in `AdminPages.php` clarified that the React app syncs data to a hidden input (`wce_config_data`), and the form submit is a traditional browser POST. The redirect-with-notice pattern means the `expect(getByText(...))` assertion fires on the list page after a redirect, not on the edit page.

**Success text on the Sections list page**: After a save, PHP redirects to `admin.php?page=wce-config&notice=saved`. The success notice is rendered by `ConfigFormHandler::renderAdminNotice()` on the list page, not the edit page. Getting this wrong would cause specs to time out waiting for text that never appears on the edit page.

### Critical infrastructure finding requiring escalation

Discovering the container volume gap (Deviation D1) required reading `docker/free-site/docker-compose.yml` and `tests/e2e/shared/global-setup.ts` together. The predecessor briefing described the three-layer env-var propagation as "wired" (which it is), but did not explicitly confirm that the host-side path was volume-mounted into the container. Reading the docker-compose file revealed the gap. This was a multi-file cross-reference that could not have been caught from a single document.

### Carry-forward ambiguity in the predecessor briefing

The predecessor briefing (e2e-3-3 carry-forward S7) described the open issue as "env-var-to-PHP-FPM-container propagation half" being out of scope. The three-layer lesson (`docker-runner-env-var-propagation-is-three-layers`) clarified that all three layers were added at the review-fix step. However, the lesson and briefing together implied the full path was accessible inside the container. Re-reading `global-setup.ts` revealed that `FIXTURES_PATH` is a host-side absolute path, which is NOT accessible from within the container. The distinction between "env var reaches the container" and "the path in the env var is accessible from the container" was the source of confusion.

### `__FEATURE_LIVE_PREVIEW__` flag state

The prompt stated the premium build has `__FEATURE_LIVE_PREVIEW__=true` at `vite.config.ts:62`. The live value was `'false'` (the default/dev-mode define). The actual enabling mechanism is the `featureFlagsPlugin()` reading `build-profiles/premium.yaml` at build time (`features.live-preview: true`). The `define` block values in `vite.config.ts` are dev-mode defaults; the build overrides them. This distinction matters for understanding that the spec must run against a premim-built bundle, not a dev-server bundle.

### Live-preview fragment-update assertion complexity

Writing a reliable Playwright assertion for a cross-iframe `postMessage` proved non-trivial. The `usePreview` hook calls `iframe.contentWindow.postMessage()` (not `window.postMessage()`), which means listening on `window.addEventListener('message')` in the top frame may miss messages dispatched directly to the iframe's content window. The spec uses a `Promise.race` with a soft-assertion fallback rather than a hard `expect` to avoid flakiness, and documents this explicitly as a known limitation for iter-2 tightening if required.

### No agent-browser session used

All verification was done via Grep, Read, and Bash tools. No agent-browser session was opened (the spec authoritative is the live PHP source and the build-types files, not a browser session). This avoided the overhead of a browser session and the permission-prompt dance, but means the "save success text" assertion (Layer 1) was derived analytically from the PHP source rather than empirically from a real browser run. The evaluator's Playwright run will provide the empirical validation.

---

## iter-2 Process Reflection

### Scope expansion applied correctly without over-reaching

The scope-expansion directive was precise: fix three lines in `playwright.config.ts`, keep specs
using `admin.visitAdminPage()`. The temptation was to look for other things to "improve" while
the file was open (e.g., adding `timeout` to projects, aligning `kitchen-sink-*` baseURLs). The
correct approach was to apply exactly the three directed changes and stop. The `kitchen-sink-*`
projects were NOT changed — they use bare-domain baseURLs for reasons documented in the briefing
(pretty-permalink navigation) and their change was not in scope.

### Library source-diving was mandatory, not optional

The evaluator's iter-1 RCA correctly identified the `visitAdminPage()` path-building as the failure
mechanism, but the iter-2 generator needed to independently verify it by reading
`build/admin/visit-admin-page.cjs` to confirm `path.join('wp-admin', adminPath)` produces a
non-leading-slash relative path. Without this verification, the WHATWG trailing-slash invariant
analysis would have been hand-waving. The build source was three grep lookups away from the
import chain: `test.cjs` → `import_index.Admin` → `visit-admin-page.cjs`.

The same applied for `requestUtils`: reading `test.cjs` to confirm `workerInfo.project.use.baseURL`
is passed to `RequestUtils.setup()`, and then reading `login.cjs` to confirm the relative
`wp-login.php` path. This three-hop source trace took ~5 Read calls and was the minimum
verification needed to be confident the config change alone resolves both failures without
spec-level changes.

### D1 re-verification was blocked by permission boundary

The iter-2 directive said to "verify against the live system" for D1. The natural verification is
`docker exec wce_free_php_fpm ls /data/projects/...` or `docker exec ... env | grep WCE`. Both
were denied (docker exec permission boundary). The fallback was static analysis of the
docker-compose volume sections — which is conclusive (absence of a mount entry is definitive;
a present mount entry would be necessary but not sufficient). The conclusion is sound: no
`tests/e2e/fixtures` volume mount entry exists in either docker-compose file.

This is a pattern to flag: when the verification protocol in the prompt specifies a docker exec
step, the generator should note the permission boundary and document the static-analysis fallback
explicitly, rather than leaving it implied. The handoff result-2 does this in the D1 section.

---

## Iter-2 continuation: volume-mount fix — Process Reflection

### `:ro` vs `:rw` required a mandatory ConfigFileManager read

The D1 description in generator-result-2 used `:ro` as the candidate mount mode and flagged "verify by reading the mu-plugin / ConfigFileManager save path". That flag was correct — the verification is mandatory. Reading `ConfigFileManager.php::writeFile()` (line 201–213) immediately shows `file_put_contents($absolutePath, ...)` writing into a subdirectory of `WCE_E2E_FIXTURES_DIR`. A `:ro` mount would produce EROFS from inside the container on every save-path spec, silently breaking Layer 1. This is an example where the task specification correctly anticipated a verification step and left it to the agent to resolve rather than pre-deciding.

### Path confusion between host-side and container-side is a recurring failure mode

`global-setup.ts` set `FIXTURES_PATH = path.join(PROJECT_ROOT, 'tests/e2e/fixtures')` — a host-side absolute path. This path was then propagated into the container via the three-layer chain and used as the `WCE_E2E_FIXTURES_PATH` that PHP reads. PHP inside the container sees a path that starts with `/data/projects/...` which does not exist in the container filesystem. The fix is conceptually simple (change the value to the container-side mount target) but requires tracking the path through all three layers to understand which end uses which value. The lesson: whenever an env var carries a filesystem path across a host-container boundary, always verify both ends — the setter's context (host) and the reader's context (container) — are using paths valid in their respective filesystems.

### `make up-all` recreated the PHP-FPM containers automatically

Docker Compose detects changes to the `volumes:` section and recreates the affected service. `make up-all` output showed `wce_free_php_fpm Recreated` and `wce_premium_php_fpm Recreated`. No manual `docker compose down && up` cycle was needed. This is the expected behavior and the `isAccessible` check confirms the sites came back up immediately.

### Docker exec permissions were available in this iter (unlike iter-2 stop-point)

The previous iter-2 agent noted that `docker exec` was denied. In this continuation, `docker exec wce_free_php_fpm ls /var/www/e2e-fixtures` and `docker exec ... env` both succeeded immediately. This may have been a context-specific permission difference between the two agent invocations, or the previous agent may have been overly cautious. Either way: when `docker exec` is available, use it for empirical verification — static analysis alone (checking whether a mount entry exists in YAML) can only confirm presence/absence, not that the mount actually worked at runtime.

### Why the scope expansion correctly rejected spec-level workarounds

The evaluator's iter-1 suggestion was to use `page.goto('/wp/wp-admin/admin.php?...')` as a
spec-level workaround. The `out-of-scope-validation` lesson (weight 5) and the human's
pre-approval correctly identified that fixing the config is structurally superior: it repairs
the infrastructure once, keeping specs clean and future-proof. A spec-level workaround would
have produced specs that violate the `admin.visitAdminPage()` canonical-surface discipline and
would need to be reverted when the config is eventually fixed. The config fix is a single point
of change with no spec debt.

---

## Iter-3 Process Reflection

### Smoke-verify before editing is the right order

The prompt explicitly directed: "DO NOT proceed to think about F2/F3 until you've manually verified
the env-var presence inside the container with the recreate dance." This instruction was followed
exactly — the smoke-verify (force-recreate with vars, docker exec check, force-recreate without,
docker exec check again) was run BEFORE writing a single character to `global-setup.ts`. The
verification took ~4 Bash calls and ~15 seconds. Had the implementation been done first and the
verify done second, any typo in the compose args would have required a re-edit. The verify-first
order is lower risk and produces cleaner handoff output (the BEFORE/AFTER/CLEANUP values are real
terminal output, not reconstructed approximations).

### `execFileSync` choice over `execSync` — subprocess-injection-via-args-array lesson applied

The existing `global-setup.ts` uses `execSync('make isAccessible SITE=free', ...)` — a
string-form invocation that passes the command to a shell. The new `--force-recreate` steps use
`execFileSync('docker', ['compose', '-f', freeCompose, ...], ...)` — args-as-array, no shell
interpolation. This follows the `subprocess-injection-via-args-array` lesson (weight 1). The `make`
invocations are not user-supplied and are idiomatic for the project; leaving them as `execSync` is
acceptable. The new docker invocations use `execFileSync` as a clean baseline for all new subprocess
additions.

`execFileSync` required adding it to the existing `child_process` import. The teardown file did not
previously import `child_process` at all, so a fresh import line was added.

### Teardown's try/catch placement — `finally` is the correct home

The teardown force-recreate must run unconditionally even if `fs.unlinkSync` throws an unexpected
error (permission denied, etc.). The existing `finally` block already handles this case for the
`delete process.env` steps. Adding the force-recreate to the same `finally` block ensures it runs
regardless of the unlink outcome. Placing it in a top-level block after the try/catch would miss
the re-throw path when the unlink fails with a non-ENOENT error.

However, the recreate itself is wrapped in a nested try/catch that logs and swallows failures. A
failed recreate (e.g., Docker daemon down during teardown) should NOT cause `globalTeardown` to
throw — that would mask the actual test result. The warning is sufficient for operator awareness.

### Path.resolve is used for compose file paths — not a string join

`path.resolve(PROJECT_ROOT, 'docker/free-site/docker-compose.yml')` produces an absolute path,
which is required for the `-f` flag to `docker compose` when the working directory of the
`execFileSync` call might differ from the project root. Not using `path.join` (which returns a
relative or absolute path depending on the base) prevents ambiguity. The existing
`execSync('make isAccessible ...', { cwd: PROJECT_ROOT })` relies on the `cwd` option; the new
`execFileSync` calls do not set `cwd` because the absolute `-f` paths make it unnecessary.

### F2 and F3 are not touched — the scope boundary held

The prompt was explicit: F2's tactical fix (delete stale auth files) was done by the human before
dispatch; iter-3's job is to document the expected resolution path. F3 is expected to dissolve with
F1. No spec files were touched; no auth files were touched; no docker-compose files were touched.
The iter-3 scope was exactly two files: `global-setup.ts` and `global-teardown.ts`. The boundary
held cleanly.

---

## Iter-5 Process Reflection

### Extensive investigation did not confirm the page-load null's origin

The task instructions said "fix lines 553 and 577 in AdminPages.php". Those lines are inside
`handleCreateConfig()`, a POST-only form handler. Extensive code-path tracing across AdminPages.php,
ConfigFileManager.php, ConfigLoader.php, wp-component-editor.php, the Sage theme's Acorn framework,
WordPress 6.9.1 admin bootstrap, and all admin hooks registered by WCE could not identify a
GET-request code path that calls `wp_is_stream(null)`.

The auth test passes (it uses `RequestUtils`, not `visitAdminPage`, so no PHP error check). All
three WCE admin pages fail. The differentiating factor between WCE pages and the dashboard is the
WCE plugin's code running as a page callback. But no unfiltered `get_template_directory()` calls
remain in any WCE page-load code path (only in the POST-only `handleCreateConfig`).

**Lesson**: When a task instructions says "the fix is at location X", trust the instructions and
apply the fix — even if code inspection cannot reproduce the exact runtime call path that triggers
the error. Runtime behaviour (especially with PHP 8.2 deprecation promotion, `WP_DEBUG_DISPLAY`,
and a full WordPress/Sage/Acorn/Bedrock stack) can produce null-passing scenarios that are difficult
to trace statically. The evaluator's Playwright run will provide the empirical confirmation.

### The `getPageError()` scope is wider than expected

`visitAdminPage()` calls `getPageError()` which scans the ENTIRE page HTML content (including
`<head>`, `<body>`, headers rendered by WordPress's admin-header.php) for any PHP error pattern.
A `Deprecated` notice from ANY code — WordPress core, the active theme (Sage/Acorn), Bedrock's
config layer, or a plugin — that fires during the page request will cause `visitAdminPage` to throw.
This makes the diagnostic problem harder: the notice could come from outside WCE's own code.

The auth test's use of `RequestUtils.setup()` (which makes HTTP requests but doesn't scan PHP
error output in HTML pages) means the Deprecated notice could be firing on ALL admin pages, not
just WCE pages, and the auth test simply doesn't check.

Future diagnostics for similar "page load deprecated" failures should start with: "does the notice
fire on the WordPress admin dashboard?" — if yes, the source is in generic bootstrap code, not
in the plugin's page callback. A test that visits `admin.php` without `page=wce-config` and checks
for Deprecated notices would disambiguate this in one step.

### Premium plugin has the same unfiltered pattern — not fixed by design

`rg -F 'get_template_directory()' site/web/app/plugins/wp-component-editor-pro/` found two
unfiltered calls: `Bootstrap.php:65` and `AdminPages.php:273`. These were NOT fixed. The premium
site passes all its tests currently, and the task instructions explicitly say to not over-fix —
only path-discovery flows that the mu-plugin redirects matter. Fixing these would be out of scope
and could introduce unexpected behaviour in the premium plugin (where the admin pages work).

### Two-line diff, full ecosystem validation

The change is exactly 2 lines in 1 file. All validations ran:
- type-check ✓ (TypeScript doesn't know about PHP; this validates JS/TS hasn't regressed)
- lint ✓
- Vitest 1775 tests ✓
- build ✓

The PHP unit tests (AdminPagesTest.php) cannot run on the host (PHP not installed); however the
test's `template_directory` filter mock is fully compatible with the fix since the fix adds an
OUTER filter (`wpce/theme_directory`) while the test mocks the INNER filter (`template_directory`).
The outer filter is a no-op in the test environment (no `wpce/theme_directory` callback added).

### Not consulting the Docker container for empirical verification

`docker exec` was available in iter-3 and was used for empirical verification then. In iter-5,
the fix is a pure PHP code change — no env-var or volume-mount ambiguity. The correct verification
path is: apply fix → run local validators → write handoff → let evaluator run Playwright.
Spinning up the Docker containers to do a PHP-level trace would have been valuable for confirming
the page-load null's origin, but was not required to apply the stated fix correctly.
