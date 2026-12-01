# Generator Result — wpi-6-2: GET /wce/v1/shortcodes/registered

## What was implemented

Added a new REST endpoint `GET /wce/v1/shortcodes/registered` to the premium plugin's `RestController`. The endpoint reads `$GLOBALS['shortcode_tags']` (WordPress's canonical global keyed by shortcode tag name), sorts the keys alphabetically for deterministic ordering, and returns them as `{ "shortcodes": [{ "tag": string }, ...] }`. The endpoint is registered unconditionally — not gated on `$this->globalConfig` — and uses the existing `editPostsPermission` method reference (same capability gate as the global-sections routes: `edit_posts`).

The route registration is placed before the `if ($this->globalConfig === null) { return; }` gate at line 399, alongside the other unconditional routes (sections-ranked, content-types-ranked, sections/*/usage, migrations). This ensures the endpoint is always available regardless of whether `global.yaml` is present.

The handler method is placed in a new `// Shortcodes handlers (wpi-6-2)` section, after `handleGetSectionUsage` (the last usage-family handler) and before the Migrations handlers block — grouped by route family.

A new PHPUnit test class `ShortcodesRegisteredRouteTest` covers all four specified test scenarios using the canonical Bootstrap setUp reset pattern to isolate from the real controller registered at `plugins_loaded`.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Added route registration for `GET /wce/v1/shortcodes/registered` (unconditional, before globalConfig gate), handler method `handleGetRegisteredShortcodes()`, and updated the class-level docblock's endpoint list.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` — New PHPUnit test class with four test methods: `test_rejects_unauthenticated` (401), `test_rejects_subscriber_role` (403), `test_returns_registered_shortcodes_for_editor` (200 + body shape), and `test_returns_sorted_shortcodes` (sort discipline).

## Deviations

None. The implementation follows the prompt exactly:

- Route registration uses `[$this, 'editPostsPermission']` (the existing method was confirmed present via grep before implementation).
- Constructor is not extended (handler reads from a WordPress global, not a plugin-state dependency).
- The new test class is placed directly under `tests/` (not in a subdirectory) per the "No new directories" boundary.
- Return type is narrowed to `\WP_REST_Response` only (not the union `\WP_REST_Response|\WP_Error`), matching the prompt's rationale that this handler has no failure modes.

One placement decision not explicitly called out in the prompt: the route registration was inserted BEFORE the `if ($this->globalConfig === null) { return; }` gate, not after the last route inside the gated block. This is required by the "Registered unconditionally" constraint. The prompt says "after the last existing route registration in the method, before the closing brace" — interpreted as after the last *unconditional* registration (the migrations block) so the route is not inadvertently gated.

## Coordination notes

None. This task is independent of wpi-6-1 (feature flag scaffolding) and has no sibling dependencies. The `handleGetRegisteredShortcodes` endpoint is a pure read from a WordPress global; wpi-6-3's `useRegisteredShortcodes` TanStack Query hook will consume this endpoint's URL and response shape, but that cross-task schema assumption is documented in wpi-6-3's brief, not here.

## Notes

**Pre-flight collision sweep**: Run before any edits —
```
rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/
```
Returned **zero matches**. The free plugin does not own any `/shortcodes/*` route. No collision exists under `wce/v1`. This is the audit trail the `wp-cross-plugin-hook-contract` lesson's discipline requires.

## Lessons applied

### `wp-cross-plugin-hook-contract` (weight 3, prescribed)

Applied via the cross-plugin route-pattern collision pre-flight sweep. Both free and premium plugins share the `wce/v1` namespace. The sweep `rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/` returned zero matches, confirming no free-plugin registration owns `/shortcodes/*`. This grep step is the load-bearing application of the discipline — running it before writing the route registration prevents WP_REST_Server's last-registration-wins behaviour from silently overriding the handler. The sweep result is recorded in the Notes section above per the audit trail expectation.

### `premium-suite-default-test` (weight 2, universal)

Applied by placing the new test class directly under `tests/` (the PSR-4 path `WCEPro\Tests` → `tests/`) without any env-var gate or `@group` annotation. The class is `final class ShortcodesRegisteredRouteTest extends \WP_UnitTestCase` with namespace `WCEPro\Tests`, matching all other premium test files. Discovery via `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` (run inside `wce_premium_php_cli`) will confirm the four test methods are present; no opt-in is required.

### `handoff-runtime-read` (weight 5, universal)

Applied by reading `RestController.php` in targeted sections rather than loading the entire 2330-line file: first offset 1–80 (constructor + namespace), then offset 155–580 (register() method), then offset 1118–1165 (handler family context for placement). Handler method count and location were confirmed via `rg -n "public function handle"` rather than full-file read. This kept context-window usage proportional to what was actually needed.
