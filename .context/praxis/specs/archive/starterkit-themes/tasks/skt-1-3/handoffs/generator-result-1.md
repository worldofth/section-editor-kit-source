# Generator Result — skt-1-3

## What was implemented

Ported `GET /sek/v1/shortcodes/registered` from the premium `RestController` into the free `RestController`, as a **move**: the route registration, the `handleGetRegisteredShortcodes` handler, and PHPUnit coverage now live in the free plugin, and the pro plugin's now-redundant copy (registration + handler + class-docblock line + test file) was removed.

Free-side additions:

- Route registered inside `register()`, following the free controller's existing inline-closure permission idiom (matching `clipboard`/`render-content`'s `function (\WP_REST_Request $request): bool { return current_user_can('edit_posts'); }` shape rather than a named `editPostsPermission` method, since the free controller has no such method and the inline-closure form is its prevailing convention).
- `handleGetRegisteredShortcodes` ported verbatim in behaviour from pro: reads `array_keys($GLOBALS['shortcode_tags'] ?? [])`, `sort()`s ASC, maps to `['tag' => $tag]`, returns `new \WP_REST_Response(['shortcodes' => $shortcodes], 200)`. No failure modes — an empty registry returns `{ "shortcodes": [] }`.
- Class-level docblock updated (free controller has one, unlike a route-listing-free file) to list the new route and note its provenance/rationale, per the task's symmetry instruction.
- New PHPUnit test file `tests/ShortcodesRegisteredRouteTest.php` mirrors pro's test class structure (stub-controller-in-isolation setUp pattern, same 4 test methods), adapted to the free controller's 2-arg constructor (`ClipboardRepository`, nullable `SectionRenderService`) and free namespace. Test shortcode tags renamed `skt_*` (was `wpi6_*`) to avoid any accidental collision with the removed pro fixture names. The route reads only `$GLOBALS['shortcode_tags']`, so no `ClipboardTable::install()` call was needed — the repository is constructed but never queried.

Pro-side removal:

- Removed the `/shortcodes/registered` `register_rest_route(...)` block (including its comment banner) from `register()`.
- Removed the orphaned `handleGetRegisteredShortcodes` method and its `// Shortcodes handlers (wpi-6-2)` section banner.
- Removed the stale `GET    /sek/v1/shortcodes/registered   (wpi-6-2)` line from the class-level docblock.
- Kept `editPostsPermission()` — still used by `usage/sections-ranked`, `usage/content-types-ranked`, `sections/{handle}/usage`, and all `global-sections` routes.
- `git rm`'d `section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php`.

Confirmed via `rg -n 'shortcodes/registered|handleGetRegisteredShortcodes' site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` returning zero matches — registration, handler, and docblock line are all gone from pro.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/RestController.php` — added the `/shortcodes/registered` route registration, the `handleGetRegisteredShortcodes` handler, and updated the class docblock to list the new route (5 endpoints now, was 4).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ShortcodesRegisteredRouteTest.php` — new file; 4 test methods (`test_rejects_unauthenticated`, `test_rejects_subscriber_role`, `test_returns_registered_shortcodes_for_administrator`, `test_returns_sorted_shortcodes`) covering 401/403/200/sort-order.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — removed the `/shortcodes/registered` route registration block, the `handleGetRegisteredShortcodes` handler + its section banner, and the stale docblock route-listing line. `editPostsPermission()` untouched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php` — removed via `git rm` (coverage now lives in the free suite).

## Deviations

1. **De-duplication (pro removal) — `pre_approved: true`.** Per the task's "In-scope override note," ported the route as a move (added to free, removed the redundant pro copy) to avoid a `_doing_it_wrong` duplicate `register_rest_route` registration on premium installs where both plugins are active. This was settled at task-creation time (`scope_expansion`/`implementation_approach`), not a runtime judgment call.

No other deviations. The task's optional "named `editPostsPermission` method" alternative was not taken — the inline-closure form was used to match the free controller's prevailing style, as the task explicitly allowed either but recommended consistency with the existing idiom.

## Coordination notes

- **Premium ShortcodeField consumer still resolves the route.** The free plugin's `section-editor-kit.php` instantiates `\SEK\RestController` unconditionally (line 36) and hooks its `register()` method to `rest_api_init` unconditionally (line 67) — this file is the free plugin's own main file and runs whenever the free plugin is active, independent of whether pro is also active. So on a premium install (both plugins active), the free controller registers `/sek/v1/shortcodes/registered` exactly as it did before (now via free instead of pro), and `src/hooks/useRegisteredShortcodes.ts`'s `wp.apiFetch({ path: '/sek/v1/shortcodes/registered', parse: false })` call resolves identically — same path, same response shape (`{ shortcodes: [{ tag: string }] }`), same `edit_posts` permission gate. No consumer-side changes were needed or made.
- **Free-only installs now have a populating shortcode dropdown.** skt-1-1 freed the `shortcode` field type and skt-1-2 relocated its picker YAML into the free plugin; this task closes the last gap — the tag-picker typeahead's data source (`GET /sek/v1/shortcodes/registered`) now exists on a free-only install instead of 404ing.

## Lessons applied

- **`premium-suite-default-test`** (weight 2): ran `make test`, which runs both the free suite (`vendor/bin/phpunit` in `section-editor-kit`) and the premium suite (`vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests`) unconditionally — this is the canonical validation gate for this project, not an opt-in env var. Result: free suite 480 tests / 1537 assertions, 1 pre-existing skip, all green; premium suite 257 tests / 1342 assertions, all green (down from a prior run that included the now-removed 4 pro shortcode tests, confirming pro no longer duplicates the coverage and premium is unaffected otherwise). The new free test class was NOT gated behind any env var or `@group` — it is discovered by `phpunit.xml`'s default test suite, matching the lesson's rationale that discovery must go through the PHPUnit config, not per-class gates. Individually re-ran `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` inside the free plugin's container to confirm all 4 new methods are discovered and pass by name.

## Validation performed

- `docker exec -i sek_free_php_cli php -l` on all three touched PHP files — no syntax errors.
- `rg -n 'shortcodes/registered|handleGetRegisteredShortcodes' site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — zero matches (registration, handler, docblock line all gone from pro).
- `make test` (full free + premium suite run) — both suites green (free: 480 tests / 1537 assertions / 1 skip; premium: 257 tests / 1342 assertions).
- `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` (free plugin container) — all 4 new tests pass by name.
