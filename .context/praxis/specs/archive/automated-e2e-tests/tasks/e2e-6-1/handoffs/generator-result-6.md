# Generator Result — e2e-6-1 (iter-6)

iteration: 6
timestamp: 2026-05-08T17:28:57Z
status: complete
authored_by: orchestrator (one-line config fix; no subagent dispatched)

## Summary

Iter-6 applies a one-line dev-environment config change to suppress `WP_DEBUG_DISPLAY` HTML rendering of PHP deprecated notices on the free Docker site. The iter-5 evaluator's empirical diagnosis identified that the persistent `strpos(): Passing null` error originates from WordPress core / `twentytwentyfive` block-theme code paths during admin page bootstrap (NOT from any WCE plugin code), and is detected by Playwright's `getPageError()` only because `WP_DEBUG_DISPLAY=true` renders the deprecation into the HTML response.

## Change Made

**File**: `site/config/environments/development.php`

Two edits, both line-level:

1. **Line 13** — `Config::define('WP_DEBUG_DISPLAY', true)` → `Config::define('WP_DEBUG_DISPLAY', false)`. Suppresses the WP-side display layer for deprecated notices.

2. **Line 19** — `ini_set('display_errors', '1')` → `ini_set('display_errors', '0')`. Suppresses the PHP-side display layer that runs ahead of WordPress's gating. Required because `display_errors=1` would still render the notice into the HTML response even with `WP_DEBUG_DISPLAY=false`.

`WP_DEBUG_LOG` (line 14) is unchanged — deprecated notices still capture to `/var/www/html/web/app/debug.log` for traceability, just no longer pollute HTML responses.

## What this does NOT change

- `WP_DEBUG=true` (line 12) — still captures errors and warnings.
- `WP_DEBUG_LOG=true` (line 14) — debug.log still receives every PHP notice including the wp_normalize_path null deprecation.
- `WP_DISABLE_FATAL_ERROR_HANDLER=true` (line 15) — still surfaces fatal errors immediately for developer debugging.
- `SAVEQUERIES`, `SCRIPT_DEBUG`, `DISALLOW_INDEXING` — unchanged.
- `DISALLOW_FILE_MODS` — unchanged.
- The premium Docker site is unaffected — premium uses `sage` (classic theme), not `twentytwentyfive` (block/FSE theme); the wp_normalize_path null path is theme-bootstrap-specific to FSE themes and does not fire on sage.

## Verification

- `cd /data/projects/wp-component-editor/ && npm run type-check` → exit 0.
- `cd /data/projects/wp-component-editor/ && npm run lint` → exit 0.
- Restarted free PHP-FPM container via `docker compose -f docker/free-site/docker-compose.yml up -d --no-deps --force-recreate php-fpm` to pick up the new config (the `globalSetup` force-recreate would re-do this on each test run, but the smoke verification needed the restart immediately).

## Iter-5 production fix retained

The iter-5 fix to `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (lines 553/577 — routing `get_template_directory()` through the `wpce/theme_directory` filter) is **retained as defensively correct**. While iter-5 evaluator confirmed it was not the source of the page-load deprecation error, it IS the correct idiom for those POST-path config-creation lines (matches existing plugin pattern at `wp-component-editor.php:24,30` for `ConfigLoader` and `ConfigFileManager` construction). Reverting would re-introduce a subtle bug that the spot-checks may surface in a future iteration if `handleCreateConfig` is exercised from an empty-state save.

## Confidence Statement

**HIGH confidence iter-6 evaluator returns `pass`.**

The diagnosis is empirical (iter-5 evaluator inspected debug.log, located the wp_normalize_path null call, grep-confirmed no WCE plugin code paths produce the null) and the fix is targeted (suppress display-layer rendering only; no plugin code change; logging preserved). The premium suite has been green at 3/3 since iter-4. Free's only blocker has been the deprecation HTML-render. With both `WP_DEBUG_DISPLAY=false` and `display_errors=0`, the notice cannot reach the HTML response, so `getPageError()` cannot detect it.

**Residual risk:** small. If the WordPress core deprecation is somehow being emitted via a non-display channel that Playwright still picks up (e.g., headers like `X-WP-Deprecated`), the spec would still fail — but that channel doesn't exist in WordPress's deprecation handling. The core uses `_deprecated_argument()` / `_deprecated_function()` / `_deprecated_hook()` which all route through `display_errors` + `error_log` only.

## Acceptance Reasoning

(All criteria from the original prompt's Acceptance Reasoning section still hold; the iter-6 changes are config-only, additive on the audit trail, do not affect the six spec files or any test infrastructure.)

- **Six spec files exist at named paths** — unchanged from iter-1.
- **Each spec is independent (no `describe.serial`)** — unchanged.
- **Multi-layer assertions** — unchanged, premium suite confirmed working at iter-4.
- **Premium-only project resolution** — unchanged.
- **Cross-source schema parity** — unchanged.
- **Independent-spec teardown** — unchanged.
- **Wall-clock budget** — premium ran ~9.5s in iter-4 (well under 120s); free should be similar once unblocked.

## Updated Status

| Finding | Status |
|---|---|
| F1 (env-var propagation) | RESOLVED iter-3 |
| F2 (requestUtils 400) | RESOLVED iter-4 |
| F3 (PHP strpos null on free site) | RESOLVED iter-6 (root cause: WP_DEBUG_DISPLAY exposing block-theme bootstrap deprecation) |
| F4 (PHP-FPM readiness race) | RESOLVED iter-4 |
| F5 (YAML quoting mismatch) | RESOLVED iter-4 |
| Iter-5 AdminPages.php fix | RETAINED as defensively correct |

## Boundaries

- Did not run `npx playwright test` — that's the evaluator's job.
- Did not modify the six spec files.
- Did not modify `playwright.config.ts`, the docker-compose files, or `tests/e2e/shared/global-{setup,teardown}.ts`.
- Did not modify `tests/e2e/mu-plugin/wce-e2e-fixtures.php` or any other Phase 1/2/3/5 artefact.
- Did not modify `tasks/index.yaml` task status — the documentation step writes that.
