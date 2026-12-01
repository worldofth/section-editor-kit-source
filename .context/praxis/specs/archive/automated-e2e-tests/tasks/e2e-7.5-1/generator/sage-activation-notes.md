# Sage Activation Notes — Static Context for e2e-7.5-1

This file is task-specific context for the generator. Read it before doing any work; the runtime guidance below is load-bearing.

## H1 Finding (verbatim from phase-7-review.md)

> **H1 — `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.2 surfaces a real product gap (free site has no Acorn) that is not just a structural-gap-on-premium symptom**

The Phase 7 review identified that the free Docker site runs the `twentytwentyfive` block/FSE theme, which has no Acorn / Sage view-finder service container. Chain 4.2 Layer 3 (fragments-render data-dump readback) cannot be exercised on free regardless of how the mu-plugin's `view.finder` registration is structured, because there is no Acorn container to bind into in the first place.

The architectural fix is to switch the free Docker site's active theme from `twentytwentyfive` to `sage`, matching the premium Docker site's already-working configuration. After this task lands, e2e-7.5-2 can fix the mu-plugin's view-finder singleton binding on a working Acorn container on both environments.

## Current state — verified at task-creation time

- `site/web/app/themes/sage/` exists and is fully checked out (vendor/, node_modules/, public/, package-lock.json all present). No `composer install` or `npm install` is required as a prerequisite.
- `site/web/app/themes/twentytwentyfive/` also exists and is currently the active theme on the free site (per the Phase 7 audit's evidence that wp-admin renders block-editor / FSE pages on free).
- The free Docker site's `wp-cli` container is named `wce_free_php_cli` (per `docker/free-site/docker-compose.yml`).
- The premium Docker site already runs Sage (per Phase 7 review's note that Chain 4.2 Layer 3 was authored fully on premium and skipped only because of the mu-plugin singleton bug, not because of a missing Acorn container).

## Existing E2E-conditional pattern in development.php — DO NOT CLOBBER

`site/config/environments/development.php` has an E2E-aware conditional that was added during e2e-6-1 (deviation 5):

```php
Config::define('WP_DEBUG_DISPLAY', getenv('WCE_E2E_FIXTURES') === '1' ? false : true);
ini_set('display_errors', getenv('WCE_E2E_FIXTURES') === '1' ? '0' : '1');
```

This conditional was put in place because twentytwentyfive emits theme-deprecation warnings into the response body, which Playwright's `getPageError()` detects as a hard page error. Once Sage is active on free, the conditional is no longer strictly needed — Sage does not emit those deprecation warnings in normal admin usage.

**However: do NOT remove this conditional in this task.** Reasoning:

1. The conditional is correct defensive code regardless of which theme is active. Future themes or future twentytwentyfive updates may re-introduce the warning class.
2. Reverting an E2E-discovered fix during a different task is out of scope per `lessons/out-of-scope-validation`. If the human wants the conditional simplified, that is a separate Phase 8 cleanup task.
3. The conditional is environment-gated (`WCE_E2E_FIXTURES === '1'`), so it has zero effect on interactive dev sessions.

When you add `WP_DEFAULT_THEME` to development.php, place the new `Config::define(...)` line in a conventional spot (near the other `Config::define` calls) without disturbing the conditional `WP_DEBUG_DISPLAY` lines or the matching `ini_set` line.

## wp-cli invocation shape

The canonical shape for running WP-CLI commands against the free site:

```bash
docker exec wce_free_php_cli wp theme activate sage
docker exec wce_free_php_cli wp theme list --status=active --field=name
docker exec wce_free_php_cli wp theme list --field=name,status,version
```

The free site's `php-cli` container has a tail-loop command (`tail -f /dev/null`) keeping it alive, so `docker exec` works against the running container directly. No need to bring containers up if they are already running; check first via `make ps SITE=free` or `docker compose -f docker/free-site/docker-compose.yml ps`.

## Two-layer activation contract

The task accomplishes activation across two layers:

### Layer 1 — Runtime activation

Run `wp theme activate sage` inside `wce_free_php_cli`. This makes the live site immediately serve Sage on the next request, which lets you verify the architectural prerequisite (Acorn container is callable) before declaring the task complete.

### Layer 2 — Durable persistence

Add `Config::define('WP_DEFAULT_THEME', 'sage');` to `site/config/environments/development.php`. This persists the choice across container rebuilds (because Bedrock's WP_DEFAULT_THEME setting is what WordPress falls back to when no explicit theme is set in the database) and against any future `wp option update` accidents.

The order matters: do Layer 1 first (so you can verify Acorn container resolution against a live request), then add the Layer 2 line (so you can verify development.php's other directives still parse and apply correctly).

## Verification mechanics

The task is "done" when these three checks pass:

1. **Theme is active**: `docker exec wce_free_php_cli wp theme list --status=active --field=name` outputs `sage` (and only `sage`).
2. **Acorn container is reachable**: `docker exec wce_free_php_cli wp eval 'echo function_exists("app") ? "callable" : "missing";'` outputs `callable`. (`function_exists('app')` is the cheapest signal that Sage's `ThemeServiceProvider` has booted and Acorn's container is available.)
3. **wp-admin loads Sage as the active theme**: a quick admin smoke test (or `wp theme list` re-check) confirms the activation is durable across at least one wp-admin page load.

## What this task does NOT do

- Does NOT touch the test-only mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`). The view-finder singleton fix is e2e-7.5-2's scope.
- Does NOT un-skip Chain 4.2 Layer 3 on either environment. That happens in e2e-7.5-2 after the singleton fix lands.
- Does NOT touch the kitchen-sink spec files. Those edits belong to e2e-7.5-2 and e2e-7.5-4.
- Does NOT remove or simplify the E2E-conditional `WP_DEBUG_DISPLAY` block in development.php. See the section above on why this is out of scope.
- Does NOT activate Sage on the premium site (it's already active there).
- Does NOT delete or move twentytwentyfive. It stays on disk, inactive, available for re-activation if ever needed.

## Coordination signal for downstream tasks

After this task lands and is verified, e2e-7.5-2's mu-plugin fix can reasonably assume `app('view.finder')` is callable on both environments. Document this in your generator-result handoff's Coordination notes section so e2e-7.5-2's generator can verify the assumption via the same `wp eval 'function_exists("app")'` probe before starting work.
