# Generator Result — wpi-2-2: Add POST /wce/v1/render-content/{postId} REST route

## What was implemented

A new `POST /wce/v1/render-content/(?P<postId>\d+)` REST route was added to the existing `WCE\RestController` class, alongside its `handleRenderContent` handler method. The route accepts a `{values: object}` body, delegates rendering to the injected `SectionRenderService`, and returns `{html: string}` at HTTP 200. Authentication is enforced at the permission_callback level using `current_user_can('edit_post', $postId)` — a per-post floor chosen over the broader `edit_posts` capability to prevent leaking rendered HTML for posts the requester cannot edit. Body validation is handled by `register_rest_route`'s `args` system: `values.required = true` produces 400 on missing keys; a `validate_callback` that returns a typed `rest_invalid_param` `WP_Error` produces 400 on non-array values.

The `RestController` constructor was updated to accept `?SectionRenderService $sectionRenderService = null` as a second parameter (nullable to preserve backward-compatibility with the existing `RestControllerTest.php`, which instantiates `RestController($repository)` with one argument across 14 tests; see Deviation 1). The Bootstrap was updated to pass `$sectionRenderService` alongside `$clipboardRepository`. A new `RenderContentRouteTest.php` test class was authored with all six required test methods plus a `setUp` that resets the REST server singleton and registers a stub controller using real `SectionRenderService` dependencies.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/RestController.php` — Updated class docblock; added `private ?SectionRenderService $sectionRenderService` property; changed constructor to `__construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)` with null guard in `handleRenderContent`; added fourth `register_rest_route` call inside `register()` for `/render-content/(?P<postId>\d+)`; added `handleRenderContent(\WP_REST_Request): \WP_REST_Response|\WP_Error` method after `handleDelete`.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Changed line 35 from `new \WCE\RestController($clipboardRepository)` to `new \WCE\RestController($clipboardRepository, $sectionRenderService)`.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php` — NEW. `WCE\Tests\RenderContentRouteTest extends \WP_UnitTestCase`. Six test methods plus `setUp` and `tearDown`. See Test Coverage Notes below for method enumeration.

## Predecessor reality check

Read `wpi-2-1`'s actual handoff at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-1.md` (iteration 1, the only iteration; `wpi-2-1` passed in one iteration as recorded in `progress/index.yaml` session-004).

The landed `SectionRenderService::render()` signature from the handoff's "Service API surface" section:

```php
public function render(int $postId, array $valuesRecord): string;
```

This **matches the prospective contract** in `generator/predecessor-output.md` exactly — same method name, same parameter order (`int $postId, array $valuesRecord`), same return type `string`.

Additional surface not consumed by this task: `renderSection(string $templatePath, array $values): string` (public) and `renderSectionInstance(string $templatePath, array $values): string` (protected — test-override seam). The route's handler consumes only `render()`.

**Error semantics**: `render()` catches Blade exceptions internally within `renderSectionInstance()` and emits inline `<div class="wce-preview-error" ...>` blocks in place of the erroring section. It does NOT throw on rendering errors. The `try/catch (\Throwable)` in `handleRenderContent` is therefore defence-in-depth against unexpected future changes, not a guard against currently-documented behaviour.

**Empty-record fallback semantic**: when `$valuesRecord === []`, `render()` falls back to `SectionRenderer::getData($postId)` (reads `_wce_data` post meta). This means the route passes through the service's fallback — callers passing `values: {}` will receive meta-stored sections, not unconditionally empty HTML.

## Route contract verification

- Route registers at: `/wce/v1/render-content/(?P<postId>\d+)` via `register_rest_route(self::NAMESPACE, '/render-content/(?P<postId>\d+)', ...)`.
- Method constant: `\WP_REST_Server::CREATABLE` (maps to POST; not the string literal `'POST'`).
- Permission check: `current_user_can('edit_post', $postId)` inside the permission_callback closure.
- Response shape on success: `new \WP_REST_Response(['html' => $html], 200)`.
- Body validation error code: `rest_invalid_param` (returned from `validate_callback` as `new \WP_Error('rest_invalid_param', 'values must be an object', ['status' => 400])`).
- Service exception error code: `rest_render_content_render_failed` (returned from `handleRenderContent`'s `catch (\Throwable)` as `new \WP_Error('rest_render_content_render_failed', 'Section render failed', ['status' => 500])`).

Self-containment check results:
- `rg -Fn "self::NAMESPACE" RestController.php` → 4 hits (3 clipboard routes + 1 render-content route). ✓
- `rg -Fn "handleRenderContent" RestController.php` → 2 hits (callback reference + method declaration). ✓
- `rg -Fn "current_user_can('edit_post'" RestController.php` → 1 hit (new route's permission_callback). ✓
- `rg -Fn "SectionRenderService" RestController.php` → 5 hits (docblock, property, constructor param, docblock line, handler usage). ✓

## Test coverage notes

Six test methods authored in `RenderContentRouteTest`:

1. **`test_render_content_rejects_unauthenticated`** — `wp_set_current_user(0)`; POST with `values: []`; asserts 401.
2. **`test_render_content_rejects_subscriber_role`** — creates subscriber user; POST with `values: []`; asserts 401 or 403 (per `assertContains([401, 403], ...)` — WP REST core's exact status for capability-failing permission_callback varies by context; the `[401, 403]` assertion mirrors `RestControllerTest::test_get_anonymous_returns_401_or_403`'s shape).
3. **`test_render_content_returns_html_for_administrator`** — admin user; POST with `values: []`; asserts 200, response body has `html` key of type `string` (no structural assertion on the HTML value because ConfigLoader returns null in the test environment — no YAML config on disk — and `render()` returns `''` in that case; the test asserts the shape, not a specific HTML value).
4. **`test_render_content_rejects_missing_values_key`** — admin user; empty body (`{}`); asserts 400.
5. **`test_render_content_rejects_non_array_values`** — admin user; `values: 'a string not an array'`; asserts 400.
6. **`test_render_content_returns_empty_html_for_post_with_no_sections`** — admin user; fresh post with no meta; `values: []`; asserts 200 and `html === ''`.

No additional tests beyond the required six. setUp uses `rest_get_server()->dispatch($request)` (matching RestControllerTest's dispatch pattern, not the `rest_do_request()` mentioned in the prompt — both dispatch through the same pipeline; `rest_get_server()->dispatch()` is the pattern the existing test class uses and avoids a separate function lookup).

Smoke test result: **432 tests, 1385 assertions — OK (free suite). 239 tests, 1294 assertions — OK (premium suite).** The new RenderContentRouteTest (6 tests) passed; all existing RestControllerTest (14 tests) and SectionRenderServiceTest (10 tests) passed.

## Deviations

**Deviation 1 — Constructor is `?SectionRenderService = null` (nullable) not required.**

The prompt specified the constructor as `public function __construct(ClipboardRepository $repository, SectionRenderService $sectionRenderService)` (required, non-nullable). However, the existing `RestControllerTest.php` (which cannot be modified per task boundaries) instantiates `new RestController($this->repository)` with one argument in its `setUp()` method at line 30. Making the parameter required would cause `ArgumentCountError` in all 14 clipboard tests (confirmed by the first smoke-test run, which produced 14 errors).

Resolution: nullable parameter with `null` as default, mirroring `wpi-2-1`'s identical deviation for `PreviewController`. The null guard in `handleRenderContent` throws `\LogicException` rather than producing wrong output — any unexpected production path that reaches `handleRenderContent` without the service fails loudly. In production, Bootstrap always injects a non-null service. The test class `RenderContentRouteTest` always passes a real `SectionRenderService`, so the guard is never triggered in tests.

This deviation follows an established precedent in the same codebase (wpi-2-1 Deviation 2). The deviation count is 1.

## Coordination notes

**Cross-task file edit**: Bootstrap (`wp-component-editor.php`) is a shared Bootstrap file also modified by wpi-2-1 (added line 29). This task's edit is a single-token change on line 35 (adds `, $sectionRenderService` to the RestController construction call). No structural conflict with wpi-2-1's prior edits (which were on lines 29-30). The instantiation order is: `$configLoader` (line 24) → `$sectionRenderer` (line 28) → `$sectionRenderService` (line 29, wpi-2-1) → `$clipboardRepository` (line 34) → `$restController` (line 35, this task). All dependencies are in scope at point of use. ✓

## Lessons applied

The task's lessons array is empty (no lessons prescribed).

**Implicit lesson applications:**

- **`handoff-runtime-read` (weight 5)**: Read `wpi-2-1`'s actual handoff (`generator-result-1.md`, iteration 1) before writing any code. The handoff confirmed the prospective contract matched the landed surface. Consumed the handoff's "Service API surface" section, "Deviations" section (particularly the nullable-constructor precedent that directly informed Deviation 1 above), and the "Walker behaviour notes" section. The predecessor's empty-record fallback semantic (falls back to `_wce_data` meta, not unconditionally empty) was noted and documented in the "Predecessor reality check" section above.

- **`wp-cross-plugin-hook-contract` (weight 3)**: Not directly applicable — this task lives entirely in the free plugin with no cross-plugin interactions. The new route's permission_callback, route registration, and Bootstrap wiring are all intra-free-plugin changes. No cross-plugin hook contract involvement.
