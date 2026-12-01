# Generator — wpi-2-2: Add POST /wce/v1/render-content/{postId} REST route consuming SectionRenderService

You are a generator authoring one new WordPress REST API endpoint plus its PHPUnit coverage. The route is `POST /wce/v1/render-content/(?P<postId>\d+)` in the existing `WCE\RestController` class. The route's handler delegates rendering to the `\WCE\SectionRenderService` instance (authored by predecessor task `wpi-2-1`) and returns `{html: string}` for downstream consumers (Yoast SEO content analysis in Phase 4, and the premium shortcode field's reference flow in Phase 6).

The deliverable is:

1. A new POST route registered inside `RestController::register()`, mirroring the existing clipboard-route registration pattern (lines 41-93 of `RestController.php`).
2. A new handler method (`handleRenderContent`) on `RestController` that consumes the injected `SectionRenderService`.
3. A constructor signature change on `RestController` to accept the service as an additional dependency.
4. A Bootstrap (`wp-component-editor.php`) edit at the `RestController` instantiation site to pass the service.
5. A new PHPUnit test class `tests/RenderContentRouteTest.php` covering the three canonical test methods (auth-rejection unauthenticated, auth-rejection editor-role, happy path) plus edge cases (invalid postId, missing values key, non-array values).

## Working Directory

All file operations and commands run from this working directory:

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd (e.g., `make test`). Do not silently omit the literal prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context to Read First

Read these in this order before opening any source file you intend to edit:

1. **`generator/predecessor-output.md`** in this task folder — the prospective contract for `\WCE\SectionRenderService` plus the runtime-read directive that points you at `wpi-2-1`'s actual handoff. Read this FIRST; the briefing tells you both what to expect and how to verify-then-adapt.
2. **`wpi-2-1`'s actual handoff** at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-1.md` (or the latest iteration). The handoff's "Service API surface" section is authoritative. If it differs from the predecessor-output briefing, ADAPT to the landed surface and record the divergence as a deviation in your handoff. Per lesson `handoff-runtime-read` (weight 5), the prompt's line numbers and signatures go stale across sequential edits; the handoff is the ground truth.
3. `.context/praxis/lessons/index.yaml` and the detail file for any lessons relevant to this task (the prescribed lessons array is empty per `tasks/index.yaml`, but `handoff-runtime-read` and `wp-cross-plugin-hook-contract` are implicitly applicable — read their detail files if unfamiliar).
4. `.context/praxis/specs/wordpress-integrations/spec.md` — the Requirements section's "Section render service (Phase 2)" subsection names the route's contract: `POST /wce/v1/render-content/{postId}` accepts `{values: ...}` body and returns `{html: string}`; auth is `wp_rest` nonce + `edit_post` capability.
5. `.context/praxis/specs/wordpress-integrations/project-plan.md` Phase 2's `wpi-2-2` entry — the file:line references and the Gotchas (specifically: the existing `/wce-preview/*` routes use `add_rewrite_rule` + `template_redirect`, NOT REST; the new route uses REST API; keep them separate).
6. **`site/web/app/plugins/wp-component-editor/includes/RestController.php`** — open with the Read tool. The clipboard routes at lines 41-93 are the canonical registration pattern (`self::NAMESPACE`, `\WP_REST_Server::*` method constants, closure-based `permission_callback`, `args` validation with `sanitize_callback` + `validate_callback`). Your new route mirrors this shape.
7. **`site/web/app/plugins/wp-component-editor/includes/PreviewController.php`** lines 49-69 — the existing per-post permission check pattern. The new route uses `current_user_can('edit_post', $postId)` which is identical in shape to PreviewController's check (though PreviewController's is inside the handler, not as a permission_callback).
8. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` line 34 — the current `RestController` instantiation site (passes `$clipboardRepository`). After your edit, it passes both `$clipboardRepository` and the new `$sectionRenderService` (the same instance `wpi-2-1` wired in).
9. `site/web/app/plugins/wp-component-editor/tests/RestControllerTest.php` — the existing test class. Read its setUp method for the Bootstrap REST-server-collision pattern, the factory user setup, and the `rest_do_request($request)` invocation shape. Your new `RenderContentRouteTest.php` mirrors this setUp.

## Predecessor Output

`wpi-2-1` is the sole declared predecessor. Its handoff is at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-1.md` (latest iteration). Read it before writing any code (see Context item 2 above).

The relevant surface for YOUR consumption:

- `\WCE\SectionRenderService::__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)` — instance created once at Bootstrap.
- `\WCE\SectionRenderService::render(int $postId, array $valuesRecord): string` — the method your route's handler calls.

If the predecessor deviated from this surface (e.g., changed parameter order, added a third parameter, changed the return type), record the divergence in your handoff and adapt. Do NOT propose changes to the service — that is `wpi-2-1`'s scope. Your task adapts to whatever surface landed.

The predecessor also updated Bootstrap to instantiate `$sectionRenderService` after `$configLoader` and `$sectionRenderer` (likely between lines 28 and 29 in the post-`wpi-2-1` state). Read the post-`wpi-2-1` Bootstrap with `git log -p wp-component-editor.php` to see the exact lines and adapt YOUR Bootstrap edit accordingly.

## What This Task Accomplishes

The new route gives non-preview consumers a way to obtain the same section-body HTML the iframe preview renders, without going through the preview's auth-rewrite-redirect machinery. Specifically:

- **Phase 4 (Yoast SEO content analysis)** — Yoast's content modification callback fetches `POST /wce/v1/render-content/{postId}` with the current React-side values when the editor's debounced change event fires, caches the returned HTML, and returns it from the synchronous Yoast plugin callback. Without this route, Yoast cannot see `_wce_data` content.
- **Phase 6 (premium shortcode field)** — the field's frontend Blade composer uses the same underlying service indirectly (via the premium plugin's `wce_shortcode()` helper which calls the service), but the REST route is the supported way for any other consumer (a future REST integration, a theme-side admin tool, etc.) to obtain rendered HTML for a post's sections.

The route is REST-API style (`register_rest_route`), NOT the rewrite-style (`add_rewrite_rule` + `template_redirect`) used by `PreviewController`'s `/wce-preview/*` routes. Per project-plan.md Phase 2's Gotchas: keep them separate. The `/wce/v1/*` namespace is the canonical REST namespace; the rewrite-style `/wce-preview/*` route is a legacy artifact preserved as-is.

## Route Contract

| Property | Value |
|---|---|
| HTTP method | `POST` |
| URL | `/wce/v1/render-content/(?P<postId>\d+)` |
| Path parameter | `postId` (integer; sanitised via `absint`) |
| Request body | `{values: object}` (the post's values record; same shape as `_wce_data`) |
| Response body | `{html: string}` |
| Success status | 200 |
| Auth — nonce | `wp_rest` (WordPress REST core handles this automatically via the `X-WP-Nonce` header) |
| Auth — capability | `current_user_can('edit_post', $postId)` |
| Permission failure status | 401 (unauthenticated) or 403 (authenticated, insufficient capability) |
| Body validation failure status | 400 |
| Internal-error status | 500 |

The handler is a public method on `RestController`: `handleRenderContent(\WP_REST_Request $request): \WP_REST_Response|\WP_Error`. It coerces the path parameter to int, coerces the `values` body parameter to array (rejecting non-array shapes with 400), calls `$this->sectionRenderService->render($postId, $values)`, and returns `\WP_REST_Response(['html' => $rendered], 200)`.

## Registration Pattern (Mirror Clipboard Routes)

Inside `RestController::register()`, add this registration AFTER the three existing clipboard registrations (the route grouping is conventional — same NAMESPACE, similar shape):

```php
register_rest_route(self::NAMESPACE, '/render-content/(?P<postId>\d+)', [
    'methods'             => \WP_REST_Server::CREATABLE,
    'callback'            => [$this, 'handleRenderContent'],
    'permission_callback' => function (\WP_REST_Request $request): bool {
        // Per-post edit capability: the requester must be allowed to edit the specific
        // post whose sections they're requesting rendered. Broader edit_posts would
        // leak content for posts the user has no edit access to.
        $postId = (int) $request->get_param('postId');
        return current_user_can('edit_post', $postId);
    },
    'args' => [
        'postId' => [
            'required'          => true,
            'type'              => 'integer',
            'sanitize_callback' => 'absint',
        ],
        'values' => [
            'required'          => true,
            'type'              => 'object',
            'validate_callback' => function ($value, \WP_REST_Request $request, string $param): bool|\WP_Error {
                if (!is_array($value)) {
                    return new \WP_Error(
                        'rest_invalid_param',
                        'values must be an object',
                        ['status' => 400]
                    );
                }
                return true;
            },
        ],
    ],
]);
```

The `\WP_REST_Server::CREATABLE` constant maps to POST. Use the constant; do NOT use `'POST'` string literal (per the rest-endpoint-php template's section 1).

The permission_callback closure captures `$request` (NOT `$_request`) because the per-post check reads the postId from it. The closure includes an inline comment naming the reason for the per-post floor (vs broader `edit_posts`) per the rest-endpoint-php template's section 2 discipline.

The `values` args entry uses a validate_callback that returns a precise `rest_invalid_param` `WP_Error` on non-array shape. Do NOT collapse it into a generic message.

## Handler Method

Add this method to `RestController` (place it next to the existing `handleGet` / `handlePost` / `handleDelete` methods, after `handleDelete`):

```php
/**
 * Handles POST /wce/v1/render-content/{postId}.
 *
 * Renders the post's section-body HTML by delegating to SectionRenderService. The
 * returned HTML is the same per-section content the iframe preview shows for the
 * fragment-render path, concatenated for the whole post, with no theme wrap.
 *
 * Used by Yoast SEO's content modification callback (Phase 4) and may be used
 * by other non-preview consumers needing the post's rendered section content.
 *
 * @param \WP_REST_Request $request  Incoming REST request with postId path param and values body.
 * @return \WP_REST_Response|\WP_Error  200 with {html: string} on success.
 */
public function handleRenderContent(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
{
    $postId = (int) $request->get_param('postId');
    $values = (array) $request->get_param('values');

    try {
        $html = $this->sectionRenderService->render($postId, $values);
    } catch (\Throwable $e) {
        return new \WP_Error(
            'rest_render_content_render_failed',
            'Section render failed',
            ['status' => 500]
        );
    }

    return new \WP_REST_Response(['html' => $html], 200);
}
```

The `try/catch` wraps the service call because the service's recursive descent or Blade rendering could throw on unexpected config shapes; the route surfaces a 500 with a precise error code rather than letting the exception bubble out (which would surface as a generic 500 from WordPress).

If `wpi-2-1`'s `SectionRenderService::render()` is documented in its handoff to NEVER throw (e.g., it catches internally and returns error-decorated HTML), the `try/catch` is harmless redundancy — keep it as defence-in-depth. Note the predecessor's documented error semantics in YOUR handoff.

## Constructor Signature Change

Update `RestController`'s constructor to accept the service as an additional dependency:

```php
private ClipboardRepository $repository;
private SectionRenderService $sectionRenderService;

public function __construct(ClipboardRepository $repository, SectionRenderService $sectionRenderService)
{
    $this->repository = $repository;
    $this->sectionRenderService = $sectionRenderService;
}
```

Use the explicit constructor form (matching the existing style at line 26-29). PHP 8.0 constructor-promotion is acceptable as an alternative, but pick the form that matches the surrounding code's convention. The `private` property declaration goes at the top of the class (alongside the existing `$repository` declaration).

Add the `use \WCE\SectionRenderService;` import at the top of the file IF not already in the same namespace. Since `RestController` lives in `WCE\`, no `use` is needed for `SectionRenderService` (same namespace) — but explicitly qualifying as `\WCE\SectionRenderService` in the type hint is fine and is the codebase's preferred convention.

## Bootstrap Edit

Edit `site/web/app/plugins/wp-component-editor/wp-component-editor.php` line 34 (the `$restController = new \WCE\RestController(...)` line, post-`wpi-2-1` state — verify the exact line number via Read; it may have shifted by one if `wpi-2-1` inserted lines):

Current (pre-edit) shape:

```php
$restController = new \WCE\RestController($clipboardRepository);
```

After edit:

```php
$restController = new \WCE\RestController($clipboardRepository, $sectionRenderService);
```

`$sectionRenderService` is the variable name `wpi-2-1` chose for the service instance (verify via the post-`wpi-2-1` Bootstrap state). The two arguments are passed in the order the constructor expects (`$repository` then `$sectionRenderService`).

No other Bootstrap line changes. The instantiation order constraint is: `$configLoader` and `$sectionRenderer` (from `wpi-2-1`) and `$clipboardRepository` (existing) must all be in scope before `$sectionRenderService` is instantiated (also `wpi-2-1`'s work), which in turn must be in scope before `$restController` is instantiated. The current ordering supports this without reordering.

## Testing

Author a new file:

```
site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php
```

In the `WCE\Tests` namespace, extending `\WP_UnitTestCase`. Required test methods at minimum:

1. **`test_render_content_rejects_unauthenticated`** — `wp_set_current_user(0)`; build a `\WP_REST_Request('POST', '/wce/v1/render-content/' . $postId)` with `set_body_params(['values' => []])`; `$response = rest_do_request($request)`; assert `$response->get_status() === 401`.
2. **`test_render_content_rejects_subscriber_role`** — create a factory user with `role => 'subscriber'`, set current user, build the request the same way, assert 401 (subscribers cannot edit posts, so `current_user_can('edit_post', $postId)` returns false and WP REST core surfaces 401 for unauth-by-capability — verify the exact status via the existing RestControllerTest's pattern). NOTE: contributors and authors may or may not be able to `edit_post` on a specific post depending on ownership; pick the subscriber role for the deterministic "definitely cannot edit" case.
3. **`test_render_content_returns_html_for_administrator`** — create a factory admin user, set current user, create a fixture post via `self::factory()->post->create()`, set `_wce_data` post-meta to a known sections record OR pass `values` in the body directly, send the request, assert `$response->get_status() === 200` and `$response->get_data() === ['html' => <expected-html>]`. The expected HTML depends on the `SectionRenderService`'s behaviour for the fixture; consult `wpi-2-1`'s `SectionRenderServiceTest` for the expected output shape against a similar fixture.
4. **`test_render_content_rejects_missing_values_key`** — admin user; send a request with `set_body_params([])` (no `values` key); assert 400 because the `args.values.required` is true.
5. **`test_render_content_rejects_non_array_values`** — admin user; send a request with `set_body_params(['values' => 'a string not an array'])`; assert 400 because the `validate_callback` rejects non-array shapes.
6. **`test_render_content_returns_empty_html_for_post_with_no_sections`** — admin user; create a fixture post with no sections (empty `_wce_data` or no meta at all); send request with `values => []`; assert 200 and `{html: ''}` — the service's no-sections behaviour (per `wpi-2-1`'s contract).

The setUp method must follow the Bootstrap REST-server-collision pattern from `rest-endpoint-php.md` section 5d:

```php
public function setUp(): void
{
    parent::setUp();

    // Reset WP's REST server singleton so this test class registers a stub
    // controller that exercises the route handlers in isolation. Without
    // this, the production controller (registered at plugins_loaded by the
    // bootstrap entry file) would shadow the stub.
    remove_all_actions('rest_api_init');
    $GLOBALS['wp_rest_server'] = null;

    // Stub dependencies — the route handler delegates to the service; for
    // tests of the route shape (auth + args + response wrapping) a real or
    // stub service is fine. Reuse the production SectionRenderService with
    // real dependencies; the underlying view() rendering is exercised by
    // wpi-2-1's SectionRenderServiceTest.
    $configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
    $sectionRenderer = new \WCE\SectionRenderer();
    $sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer);
    $clipboardRepository = new \WCE\ClipboardRepository();

    $stubController = new \WCE\RestController($clipboardRepository, $sectionRenderService);
    add_action('rest_api_init', [$stubController, 'register']);

    do_action('rest_api_init');
}
```

Verify the existing `RestControllerTest::setUp` for any nuances (e.g., a specific WP option that must be set, an init_globals call). Match its shape closely.

If a test needs to assert against a specific rendered HTML shape, set up the fixture via WP-CLI / post-meta directly in the test method, OR pass a synthetic `values` record via the request body that the test can predict the HTML output of. Avoid coupling the test's expectations to a specific Sage block template's exact HTML — instead assert structural properties (HTML contains expected section ids, HTML is non-empty for non-empty input, HTML is empty for empty input).

## Lessons Applied

The task's `lessons` array in `tasks/index.yaml` is empty (`lessons: []`). Per the prompt-template enumeration discipline, your handoff's "Lessons applied" section must state explicitly: "The task's lessons array is empty (no lessons prescribed)." Do NOT open the section with "No lessons were prescribed" — that wording is auditable against the array; use the explicit-array-is-empty form.

That said, two cross-cutting lessons applied implicitly:

- **`handoff-runtime-read`** (weight 5) — you read `wpi-2-1`'s actual handoff before writing code, per the predecessor-output briefing's directive. Note in your handoff which iteration of `wpi-2-1`'s handoff you consumed and whether the landed surface matched the prospective briefing.
- **`wp-cross-plugin-hook-contract`** (weight 3) — not directly applicable since this task lives entirely in the free plugin (no premium-plugin interactions), but mention if your work involved any cross-plugin consideration.

Mention these implicit applications under "Notes" or a dedicated "Implicit lesson applications" subsection — they are not in the `lessons:` array but they shaped your work.

## Boundaries

- You do NOT modify `SectionRenderService.php` — that is `wpi-2-1`'s deliverable.
- You do NOT modify `PreviewController.php` or `SectionRenderer.php`.
- You do NOT modify any TypeScript / React file. PHP-only task.
- You do NOT modify the existing `tests/RestControllerTest.php` — only add the new `RenderContentRouteTest.php`.
- You do NOT modify the `/wce-preview/*` rewrite-style routes. They live alongside the new REST route per the plan's Gotcha.
- You do NOT run `git add` / `git commit`. The orchestrator owns commits.
- You do NOT run validation (`make test`) for verdict purposes — the evaluator does. You MAY run `make test` once as a smoke check.
- You do NOT spawn sub-agents.

## Deliverable Contract

After your work, the project state must satisfy all of:

- `site/web/app/plugins/wp-component-editor/includes/RestController.php` is modified: constructor accepts `SectionRenderService` as a second parameter; new private property; new `register_rest_route` call inside `register()`; new `handleRenderContent` method.
- `site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php` exists as a new file with the six required test methods plus the setUp.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` is modified: line 34's `new \WCE\RestController(...)` call passes both `$clipboardRepository` and `$sectionRenderService`.
- `git status` shows the three files above as modified or new, plus the task folder's handoff. No other files outside the task folder should be modified.
- `rg -Fn "self::NAMESPACE" site/web/app/plugins/wp-component-editor/includes/RestController.php` returns four hits (three existing clipboard routes + the new render-content route).
- `rg -Fn "handleRenderContent" site/web/app/plugins/wp-component-editor/includes/RestController.php` returns two hits (the callback reference in `register_rest_route` and the method declaration).
- `rg -Fn "current_user_can('edit_post'" site/web/app/plugins/wp-component-editor/includes/RestController.php` returns one hit (the new route's permission_callback).
- A smoke run of `cd /data/projects/wp-component-editor/ && make test` does not error on existing tests (RestControllerTest, ClipboardRepositoryTest, SectionRenderServiceTest from `wpi-2-1`, etc.); the new `RenderContentRouteTest` passes its six methods.

## Self-Containment Check (Before Finishing)

Run these locally before writing your handoff:

```
cd /data/projects/wp-component-editor/ && rg -Fn "render-content" site/web/app/plugins/wp-component-editor/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -Fn "handleRenderContent" site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg -Fn "SectionRenderService" site/web/app/plugins/wp-component-editor/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -Fn "RenderContentRouteTest" site/web/app/plugins/wp-component-editor/tests/
cd /data/projects/wp-component-editor/ && git status
```

Expected:

- First grep: one hit (the new route's URL).
- Second grep: two hits (callback reference + method declaration in RestController.php; possibly more if the test class also references it).
- Third grep: at least two hits (property declaration + constructor parameter + usage in handler).
- Fourth grep: one hit (the new test class file exists).
- `git status`: shows the three expected modifications + new files in the task folder. Nothing else outside `site/web/app/plugins/wp-component-editor/`.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one or two paragraphs describing the new route registration, the handler shape, the constructor signature change, and the Bootstrap wiring update.
- **Files changed** — list each file with absolute path from project root. Name the methods added (`handleRenderContent`) and the constructor signature change.
- **Predecessor reality check** — quote (briefly) the `\WCE\SectionRenderService::render()` signature you read from `wpi-2-1`'s handoff. Note whether it matched the prospective contract in `generator/predecessor-output.md` or diverged.
- **Route contract verification** — confirm the route registers at `/wce/v1/render-content/(?P<postId>\d+)`, the permission check is `current_user_can('edit_post', $postId)`, the response shape is `{html: string}`, and the error codes are precise (`rest_invalid_param` for body validation, `rest_render_content_render_failed` for service exceptions).
- **Test coverage notes** — list the six test methods authored, plus any additional tests beyond the required six. Confirm `--testdox` discovery via the canonical PHPUnit invocation if you ran a smoke test.
- **Deviations** — "None." if you followed the prompt exactly. If `wpi-2-1`'s landed surface required you to adapt the handler (e.g., the service throws different exceptions than expected, the response shape needed wrapping), name the adaptation.
- **Lessons applied** — state explicitly: "The task's lessons array is empty (no lessons prescribed)." Mention implicit application of `handoff-runtime-read` (you read `wpi-2-1`'s handoff at runtime) and any other lesson that shaped the work, under a Notes subsection.
- **Smoke-test note** — if you ran `make test`, report the verdict (passed / failed-which-tests). The evaluator re-runs authoritatively.

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edits, Docker bring-up hiccups, `wpi-2-1` handoff reading anomalies. Do not describe what you implemented.
