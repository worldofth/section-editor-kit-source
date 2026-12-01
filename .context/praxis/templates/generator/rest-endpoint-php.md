# REST Endpoint (PHP) Generator Template

You are a generator authoring one or more WordPress REST API endpoints (`register_rest_route()` calls + handler methods + PHPUnit auth-rejection + happy-path tests) inside a plugin's central `RestController` class. This template inherits the discipline from `generator/general.md` and adds REST-endpoint-shape-specific patterns proven costly to violate.

Use this template for tasks whose deliverable is one or more `/<namespace>/v1/<route>` endpoints in an existing `RestController`. The template assumes the controller class already exists and is registered on `rest_api_init` from the plugin's Bootstrap.

## Selection Guidance

Pick this template when:

- The task's deliverable is a new REST route (GET / POST / PUT / DELETE / PATCH).
- The route's handler involves args validation (handle pattern, scope discriminator, structured object validation).
- The route requires WordPress auth (`current_user_can('manage_options')` or `'edit_posts'`).
- The task includes PHPUnit tests for the new endpoints (auth-rejection + happy-path + edge cases).

Pick `generator/general.md` instead when the task is a refactor of existing endpoints (no new route registration), or when the task is dominantly non-REST (e.g., a service class with one REST endpoint as a thin entry point).

## What This Template Adds Beyond `generator/general.md`

### 1. Route registration pattern

Every `register_rest_route` call must follow the canonical shape (verbatim conventions from `pa-7-3` global-sections + `ifm-6-1` migrations):

```php
register_rest_route(self::NAMESPACE, '/<route-path>', [
    'methods'             => \WP_REST_Server::READABLE, // or CREATABLE / EDITABLE / DELETABLE
    'callback'            => [$this, 'handle<RouteName>'],
    'permission_callback' => $<permission-closure-or-method>,
    'args'                => [
        '<arg-name>' => [
            'required'          => <bool>,
            'type'              => '<string|integer|object>',
            'sanitize_callback' => '<sanitize_text_field|absint|...>',
            'validate_callback' => $<validate-closure-or-inline>,
        ],
        // ...
    ],
]);
```

- **`self::NAMESPACE`** rather than a string literal — the namespace constant is declared once per RestController.
- **`methods`** must use the `\WP_REST_Server::*` class constants, not the string literals `'GET' / 'POST'`. The constants are the canonical shape and the IDE / static-analyser benefits.
- **`callback`** is a `[$this, 'method']` pair, not a closure. The handler method must be public and live in the same class.
- **`permission_callback`** must NEVER be `'__return_true'` or a constant `true`. Even endpoints that are "obviously" auth-controlled in WordPress (e.g., admin-only) must declare the permission explicitly via a closure or a method reference — the explicit shape is the audit point.

### 2. Permission callback discipline

Auth callbacks fall into three canonical shapes, each with required inline-comment justification:

```php
// Shape A: admin-only via manage_options
$manageOptionsPermission = static function (\WP_REST_Request $_request): bool {
    // ⚠ MUST be manage_options — <route-purpose-naming-the-write-strategy-or-data-exposure>.
    // Granting access to editors/contributors would be unsafe because <specific-reason>.
    return current_user_can('manage_options');
};

// Shape B: editor-or-above via edit_posts
$editPostsPermission = function (\WP_REST_Request $_request): bool {
    // edit_posts — any editor can <operation>; this is deliberately broader than
    // <other-route>'s manage_options because <reason>.
    return current_user_can('edit_posts');
};

// Shape C: per-post capability check
$editPostPermission = function (\WP_REST_Request $request): bool {
    $postId = (int) $request->get_param('post_id');
    return current_user_can('edit_post', $postId);
};
```

Pick the **strictest** capability that the operation requires. Migration apply / apply-all endpoints write to post meta and bypass `save_post` — `manage_options` (not `edit_posts`) is the correct floor. The inline comment naming the reason is required: the next reader (or auditor) must be able to see WHY this floor was chosen, not just what.

**`request` parameter naming**: when the callback does not use the request (e.g., a constant `manage_options` check), name it `$_request` (leading underscore) to signal intentional unuse. ESLint / static analysers may flag unused parameters; the underscore convention is the canonical opt-out.

### Existing-Test Constructor-Arity Collision Advisory

When the task extends a constructor on a class with an existing PHPUnit test file that constructs the class directly, read the test file's `setUp()` or test-method instantiations **BEFORE drafting the constructor signature change**. If the existing tests pass fewer arguments than the new signature requires, the new parameter must be nullable with a default value.

The correct discipline:

1. **Read the test file upfront.** Search for `new \<Namespace>\RestController(` or equivalent class instantiations.
2. **Count the arguments passed.** If existing tests construct the class with N arguments and your new signature adds N+1 required arguments, the new parameter MUST be optional.
3. **Make the parameter nullable with a default.** Example: `public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)`.
4. **Add a null guard at the consumer site.** The handler method that uses the new parameter must throw `\LogicException` if the parameter is null in production, so any unexpected code path that bypasses the default fails loudly. This ensures the test-compat seam is safe-by-construction.
5. **Document as a pre-approved deviation.** Record in `tasks/index.yaml` as `id: nullable-constructor-parameter`, `pre_approved: true, budget_counted: false`, reason citing test-no-modify constraint.

Example: `RestController` originally took one argument in its constructor (`ClipboardRepository`). Existing test methods instantiate it as `new \WCE\RestController($clipboardRepository)` without modification. The task adds a `SectionRenderService` consumer. The correct shape is `public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)`, with the handler throwing `\LogicException('SectionRenderService was null')` if the service is missing at call time. The deviation documents that the parameter is optional for test compatibility, but the null guard ensures production correctness.

Without this upfront discipline, the first test run fails with `ArgumentCountError` (existing tests pass one argument; the signature requires two). The generator then re-edits to add the nullable default — a second-iteration cycle. Reading the test file first prevents the iteration cost.

### 3. Args validation: handle pattern + scope discriminator

When the route accepts a section / content-type handle, the canonical validate_callback closure is:

```php
$validateHandle = static function ($value): bool|\WP_Error {
    if (!preg_match('/^[a-zA-Z_][a-zA-Z0-9_-]*$/', (string) $value)) {
        return new \WP_Error(
            'rest_invalid_param',
            'Invalid handle: must match ^[a-zA-Z_][a-zA-Z0-9_-]*$',
            ['status' => 400]
        );
    }
    return true;
};
```

The regex `/^[a-zA-Z_][a-zA-Z0-9_-]*$/` is the project's canonical handle pattern (FR-4 invariant from inactive-fields-and-migrations); EVERY new endpoint that accepts a handle reuses this exact regex. Do not invent a variant.

When the route accepts a scope discriminator (`section:<handle>` or `content-type:<handle>`):

```php
$validateScope = static function ($value): bool|\WP_Error {
    if (!preg_match('/^(section|content-type):[a-zA-Z_][a-zA-Z0-9_-]*$/', (string) $value)) {
        return new \WP_Error(
            'rest_invalid_param',
            'scope must be "section:<handle>" or "content-type:<handle>"',
            ['status' => 400]
        );
    }
    return true;
};
```

The handle pattern is embedded in the scope regex; updating the handle pattern requires updating BOTH closures in lockstep.

#### Cross-arg constraints belong at the route level, not per-arg

A per-arg `validate_callback` receives only `($value, $request, $key)` and **cannot see sibling args**, so it can never express a constraint between two arguments (e.g., an XOR — exactly one of `scope` / `post_id` must be present). The supported landing for cross-arg constraints is a **route-level** `validate_callback` declared on the route options array (a sibling of `methods` / `callback` / `args`, not inside an individual `args` entry):

```php
register_rest_route(self::NAMESPACE, '/<route-path>', [
    'methods'             => \WP_REST_Server::CREATABLE,
    'callback'            => [$this, 'handle<RouteName>'],
    'permission_callback' => $<permission-closure-or-method>,
    'args'                => [ /* per-arg declarations */ ],
    // Route-level validate_callback: fires via has_valid_params() during dispatch,
    // receives the full WP_REST_Request, and is the ONLY args-layer place that can
    // see more than one argument at once. Return true or a WP_Error(..., ['status' => 400]).
    'validate_callback'   => static function (\WP_REST_Request $request): bool|\WP_Error {
        $hasScope  = $request->get_param('scope') !== null;
        $hasPostId = $request->get_param('post_id') !== null;
        if ($hasScope && $hasPostId) {
            return new \WP_Error('rest_migrations_ambiguous_scope', '…', ['status' => 400]);
        }
        if (!$hasScope && !$hasPostId) {
            return new \WP_Error('rest_migrations_missing_scope', '…', ['status' => 400]);
        }
        return true;
    },
]);
```

The dispatch chain is `WP_REST_Server::dispatch()` → `WP_REST_Request::has_valid_params()` → `$attributes['validate_callback']($request)`; the route-level callback is an **active** enforcement layer, not inert documentation. Keep any pre-existing handler-level runtime guard returning the **same** error codes at status 400 as the authoritative layer (defence-in-depth) — behaviour must be identical whichever layer rejects first.

#### WordPress REST gotchas (introspection tests)

`WP_REST_Server::get_routes()` normalises each handler's `methods` to an **associative array** keyed by verb (`['POST' => true]`), NOT the list (`['POST']`) you registered. Introspection tests that assert a route accepts a verb must therefore use `isset($handler['methods']['POST'])` — `in_array('POST', $handler['methods'], true)` checks the *values* (`true`), not the keys, and silently fails. Getting this wrong costs an iteration (the assertion passes vacuously or fails confusingly); pin verb support via the `isset()` key form.

When the route accepts a structured object (e.g., a migration rule), the validate_callback may declare additional structural checks:

```php
'rule' => [
    'required'          => true,
    'type'              => 'object',
    'validate_callback' => static function ($value): bool|\WP_Error {
        if (!is_array($value) || !isset($value['from'])) {
            return new \WP_Error('rest_invalid_param', 'rule must be an object with a "from" key', ['status' => 400]);
        }
        if (!isset($value['to']) && !isset($value['delete'])) {
            return new \WP_Error('rest_invalid_param', 'rule must have either "to" (move) or "delete" key', ['status' => 400]);
        }
        return true;
    },
],
```

Each structural check returns a `WP_Error` with `['status' => 400]` and a precise error code (`rest_invalid_param`). Do not collapse "missing key X" + "missing key Y" into a single generic message; the precise codes are audit-quality.

### 4. Handler return shape

Every handler method's return type is `\WP_REST_Response|\WP_Error`. Success returns a `\WP_REST_Response($body, $status)` with an explicit status (typically 200 for GET / 201 for CREATABLE / 204 for DELETEABLE no-content). Failure returns a `\WP_Error('<route-name>_<failure-mode>', $message, ['status' => $http_status])` with a precise error code.

```php
public function handle<RouteName>(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
{
    $param = $request->get_param('<arg-name>');

    // Validation that the args layer cannot express (cross-arg constraints, DB lookups):
    if (<additional-failure-condition>) {
        return new \WP_Error(
            'rest_<route>_<failure-mode>',
            sprintf('<message with %d / %s placeholders>', $param),
            ['status' => <http-status>]
        );
    }

    // Operation:
    $result = $this-><service-method>($param);

    return new \WP_REST_Response([
        '<canonical-response-key>' => $result,
        // ...
    ], 200);
}
```

Response body keys must match the spec's documented contract (FR-N references). Do not invent new keys mid-implementation; if a key the spec names is hard to compute, raise a deviation rather than dropping it from the response.

**Conditional key omission (FR-11 pattern)**: when a response key is OMITTED (not null) in certain cases, build the array conditionally:

```php
$response = [
    'postId' => $postId,
    'rule'   => $rule,
    'pathFrom' => $pathFrom,
];
if (isset($rule['to'])) {
    $response['pathTo'] = $pathTo;
}
// pathTo is OMITTED from $response when the rule is a delete — not set to null.
return new \WP_REST_Response($response, 200);
```

JSON-encoding an associative array omits absent keys; setting `'pathTo' => null` emits the key with a null value, which is a different contract. Pin the conditional-omission behaviour with a dedicated PHPUnit test (e.g., `test_preview_delete_rule_omits_path_to`).

### 5. PHPUnit test patterns

Every new endpoint requires three test methods at minimum:

#### a. Auth-rejection (unauthenticated)

```php
public function test_<route>_rejects_unauthenticated(): void
{
    wp_set_current_user(0);

    $request = new \WP_REST_Request('<METHOD>', '/<namespace>/v1/<route>');
    $request->set_body_params([...]); // for CREATABLE / EDITABLE
    // OR: $request->set_query_params([...]); for READABLE

    $response = rest_do_request($request);

    $this->assertSame(401, $response->get_status());
}
```

#### b. Auth-rejection (insufficient role)

```php
public function test_<route>_rejects_editor_role(): void
{
    $editorId = self::factory()->user->create(['role' => 'editor']);
    wp_set_current_user($editorId);

    $request = new \WP_REST_Request('<METHOD>', '/<namespace>/v1/<route>');
    $request->set_body_params([...]);

    $response = rest_do_request($request);

    $this->assertSame(403, $response->get_status());
}
```

The factory-created editor user is the canonical "insufficient role" probe. Do not test against subscribers or anonymous users for the 403 path — those return 401.

#### c. Happy path

```php
public function test_<route>_returns_expected_shape(): void
{
    $adminId = self::factory()->user->create(['role' => 'administrator']);
    wp_set_current_user($adminId);

    // <setup: create fixtures via WP factories or direct DB inserts>

    $request = new \WP_REST_Request('<METHOD>', '/<namespace>/v1/<route>');
    $request->set_body_params([...]);

    $response = rest_do_request($request);

    $this->assertSame(200, $response->get_status());
    $body = $response->get_data();
    $this->assertSame(<expected-shape-keys-and-values>, $body);
}
```

#### d. Bootstrap REST-server-collision (setUp pattern)

When the plugin's Bootstrap pre-registers REST routes at `plugins_loaded`, the test class's setUp may collide with the real controller. The canonical fix is to reset the REST server in setUp:

```php
public function setUp(): void
{
    parent::setUp();

    // Reset WordPress's REST server singleton so this test class can register
    // a stub controller that exercises the route handlers in isolation. The
    // Bootstrap class registers the real controller at plugins_loaded; without
    // this reset, the real controller's auth-rejection / happy-path responses
    // would shadow the stub's.
    remove_all_actions('rest_api_init');
    $GLOBALS['wp_rest_server'] = null;

    // Register the stub controller. The stub's dependencies must mirror the
    // production constructor signature.
    $stubController = new \<Namespace>\RestController(
        // ... constructor args ...
    );
    add_action('rest_api_init', [$stubController, 'register']);

    do_action('rest_api_init');
}
```

The two-line reset is the load-bearing fix; without it, tests against unconditional routes (routes not gated on a feature flag) silently exercise the real controller's handlers, which may behave differently from the stub. This pattern was first surfaced in `pa-6-4` and codified in `ifm-6-1`'s test class.

### 6. Args validation: HTTP error class discipline

Validate-callback failures return a `WP_Error` with `['status' => 400]` — bad request. Auth-callback failures (the `permission_callback` returning false) automatically return 401 (unauthenticated) or 403 (authenticated-but-insufficient). Handler-level failures use status 404 (resource not found), 409 (conflict), 422 (unprocessable entity), or 500 (internal error) depending on the failure mode.

Do NOT return a 403 from a validate_callback (validate failures are 400). Do NOT return a 400 from a permission_callback (auth failures are 401/403). The HTTP-status class is the contract; downstream readers (browser, integration tests, monitoring) parse the status before the body.

### 7. Premium-suite default-test discipline

Test classes are discovered unconditionally under `make test`. Do NOT gate the test class behind an `if (!getenv('WCE_RUN_PREMIUM_TESTS'))` block or a `@group premium` annotation — the discovery mechanism for premium tests is the PHPUnit config file (`phpunit.xml`'s `<testsuites>`), not per-class env-var gates. See lesson `premium-suite-default-test` (weight 2) for the rationale.

The first test method discovered in a new class file is the canary that confirms the test class is in the suite. Run `vendor/bin/phpunit --testdox` to confirm the new methods appear by name; a missing method indicates the class is not in the testsuite path or the file's namespace / class name doesn't match the PSR-4 mapping.

### 8. Acceptance gates

Before declaring done:

1. **PHPUnit pass**: run the suite that includes the new tests (`make test` typically runs both free + premium suites). All new tests must pass; do NOT mark a test as `@skip` or `markTestIncomplete` unless the skip reason is a deliberate scope-boundary decision pinned by a separate task.
2. **Auth-rejection coverage**: grep the test file for `rejects_unauthenticated|rejects_editor_role|wp_set_current_user\(0\)` and confirm every new endpoint has at least one auth-rejection test method. The grep pattern is wide on purpose — different naming conventions are fine, but the discipline must be visible.
3. **Response-shape coverage**: every documented response key (from spec.md / FR references) must appear in at least one happy-path test's assertion. Conditional keys (FR-11 `pathTo` omission) require a dedicated test that asserts the key's ABSENCE via `array_key_exists` (not `isset`, which misclassifies null values; see `cross-source-schema-parity` lesson).
4. **Namespace audit**: `rg '^use ' includes/RestController.php` returning only the expected cross-plugin imports (e.g., `use \WCE\ConfigLoader` in premium). New `use` statements crossing the free→premium boundary backward are a contract violation; see lesson `wp-cross-plugin-hook-contract` for the cross-plugin direction invariant.

## Composition with Other Templates

- For tasks that pair REST endpoint authoring with a React island consumer (e.g., admin pages), compose with `templates/generator/react-component.md` for the React side and `templates/generator/integration-sites-multi-surface.md` for the cross-surface integration. The REST endpoint template owns the PHP / PHPUnit surface; the integration-sites template owns the wiring (admin page registration, asset enqueue, wp_localize_script, script_loader_tag filter).
- For tasks that include a Playwright spec exercising the new endpoint end-to-end, compose with `templates/generator/playwright-spec-multi-layer.md`. The Layer 2 REST assertion is the canonical shape for verifying the endpoint contract from the browser side.
- For tasks introducing a scale-test method (N≥100 fixture posts + microtime baseline), compose with `templates/generator/scale-test-php.md`.

## Output

Follow `generator/general.md`'s output format. The "Files changed" list must include both the `RestController.php` edit and the new `tests/<TestClass>.php` file; both must be present in the same commit.
