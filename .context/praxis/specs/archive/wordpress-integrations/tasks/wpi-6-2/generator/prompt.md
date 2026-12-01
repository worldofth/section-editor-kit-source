# Generator — wpi-6-2: Premium plugin GET /wce/v1/shortcodes/registered REST route

You are a generator implementing a new WordPress REST API endpoint in the premium plugin's `RestController`. This prompt extends the discipline in `templates/generator/rest-endpoint-php.md` and adapts it for this task's specific shape. Read `rest-endpoint-php.md` in full before starting — most of the canonical patterns (route registration shape, args validation, permission callbacks, test patterns, Bootstrap setUp reset) live there, not duplicated here.

Working directory: `/data/projects/wp-component-editor/`

## Required Pre-Flight (Before Any Code Edits)

### Pre-Flight 1 — Cross-plugin route-pattern collision check

The free plugin and premium plugin both register routes under the `wce/v1` namespace. Before adding the new route, you MUST verify no route-pattern collision exists. This is the load-bearing application of the prescribed lesson `wp-cross-plugin-hook-contract` (weight 3) — running it before writing the route registration prevents WP_REST_Server's last-registration-wins behaviour from silently overriding a handler.

Run this sweep:

```bash
cd /data/projects/wp-component-editor/ && rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/
```

**Expected**: zero matches. The free plugin does not own a `/shortcodes/*` route.

**If the sweep returns matches**: STOP. Do NOT add the new route. Surface the collision in your generator handoff and request orchestrator guidance — the route-pattern collision must be resolved at the spec / plan level before implementation proceeds.

**If the sweep returns zero matches**: proceed to "What to Build" below. Document in your handoff's Notes section that the pre-flight sweep was run and returned zero matches; this is the audit trail the wpi-6-review's evaluator (and the prescribed lesson's discipline) expects to see.

## What to Build

### 1. Route registration in `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

Add a new `register_rest_route` call inside the existing `register()` method (the method starts at line ~160). Place the new registration after the last existing route registration in the method, before the closing brace.

Canonical shape (matches the other premium routes in the same file):

```php
// -----------------------------------------------------------------------
// Registered Shortcodes — GET /wce/v1/shortcodes/registered (wpi-6-2)
//
// Returns the list of registered shortcode tags from $GLOBALS['shortcode_tags']
// for consumption by the premium ShortcodeField's tag-picker typeahead.
// Sorted ASC by tag name for deterministic ordering (browser-test snapshots
// rely on stable ordering in wpi-6-3).
//
// Registered unconditionally — not gated on $this->globalConfig. The shortcodes
// endpoint is independent of the global-sections feature.
// -----------------------------------------------------------------------
register_rest_route(self::NAMESPACE, '/shortcodes/registered', [
    'methods'             => \WP_REST_Server::READABLE,
    'callback'            => [$this, 'handleGetRegisteredShortcodes'],
    'permission_callback' => [$this, 'editPostsPermission'],
]);
```

Use `[$this, 'editPostsPermission']` — the existing method on the class (already used by the global-sections routes around line 200+). Confirm it exists by reading the file before adding the route; if it doesn't exist for some reason, fall back to a closure with the canonical Shape B comment block from `rest-endpoint-php.md` Section 2:

```php
'permission_callback' => function (\WP_REST_Request $_request): bool {
    // edit_posts — any editor who can add the shortcode field to a section needs
    // to see registered shortcodes to populate the field's tag picker. manage_options
    // would gate the field's tag picker behind admin-only, breaking the editor workflow.
    return current_user_can('edit_posts');
},
```

The permission rationale (named in the inline comment) is required regardless of which shape you use. The choice between `[$this, 'editPostsPermission']` and the inline closure is driven by whether the existing method's body already encodes the same rationale; if it does, the method reference is the right shape (DRY); if it doesn't, prefer the inline closure with the explicit comment.

### 2. Handler method `handleGetRegisteredShortcodes()`

Add as a public method on the class. Suggested location: after the last existing `handleGet*` method, alphabetised or grouped by route family — whichever convention the file already uses.

```php
public function handleGetRegisteredShortcodes(\WP_REST_Request $_request): \WP_REST_Response
{
    // $GLOBALS['shortcode_tags'] is the canonical WP global keyed by tag name.
    // Sorted ASC for deterministic ordering — wpi-6-3's browser-test snapshots
    // rely on stable iteration order in the ShortcodeField's tag-picker dropdown.
    $tags = array_keys($GLOBALS['shortcode_tags'] ?? []);
    sort($tags);

    $shortcodes = array_map(
        static fn(string $tag): array => ['tag' => $tag],
        $tags
    );

    return new \WP_REST_Response(['shortcodes' => $shortcodes], 200);
}
```

The return type is `\WP_REST_Response` only — this handler has no failure modes (an empty `$GLOBALS['shortcode_tags']` returns `{shortcodes: []}`, not an error). The standard `\WP_REST_Response|\WP_Error` return type from `rest-endpoint-php.md` Section 4 is the general shape; this handler narrows to `\WP_REST_Response` because the failure cases the union exists for (validation failures, DB lookup misses) do not exist here.

### 3. PHPUnit test class `site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php`

Follow the canonical patterns in `rest-endpoint-php.md` Section 5. Four test methods at minimum:

1. **`test_rejects_unauthenticated`** — `wp_set_current_user(0)`; expect 401.
2. **`test_rejects_subscriber_role`** — factory-create a subscriber, set as current user; expect 403. (Per `rest-endpoint-php.md` Section 5b, use a role lacking `edit_posts` for the 403 probe. Subscriber lacks `edit_posts`; editor has it. Use subscriber here.)
3. **`test_returns_registered_shortcodes_for_editor`** — factory-create an editor, set as current user; expect 200 + a body containing the test shortcode the setUp registered.
4. **`test_returns_sorted_shortcodes`** — register two test shortcodes in alphabetically-reversed order via `add_shortcode`; assert the response shape has them in ASCENDING order.

Use the canonical Bootstrap setUp reset pattern from `rest-endpoint-php.md` Section 5d:

```php
public function setUp(): void
{
    parent::setUp();

    // Reset WordPress's REST server singleton so this test class can register
    // a stub controller in isolation. The Bootstrap class registers the real
    // controller at plugins_loaded; without this reset, the real controller's
    // responses would shadow the stub's.
    remove_all_actions('rest_api_init');
    $GLOBALS['wp_rest_server'] = null;

    // Register the stub controller with the same 4-arg constructor signature
    // as production. Pass minimal test doubles for the dependencies — this
    // endpoint reads only from $GLOBALS['shortcode_tags'], so the other
    // dependencies are never invoked.
    $indexer = $this->createMock(\WCEPro\UsageIndexer::class);
    $repository = $this->createMock(\WCEPro\GlobalSectionsRepository::class);

    $stubController = new \WCEPro\RestController(
        $indexer,
        $repository,
        null,  // $globalConfig — not used by this endpoint
        null   // $configLoader — not used by this endpoint
    );
    add_action('rest_api_init', [$stubController, 'register']);

    do_action('rest_api_init');

    // Register a known test shortcode for happy-path assertions.
    add_shortcode('wpi6_test_sc', '__return_empty_string');
}

public function tearDown(): void
{
    // Remove the test shortcode to prevent leak into sibling test classes.
    remove_shortcode('wpi6_test_sc');

    parent::tearDown();
}
```

The constructor signature on `\WCEPro\RestController` takes 4 arguments — read the existing class file at the top (around line 69) to confirm before authoring tests. If the existing constructor differs from what this prompt names, the file is authoritative — adapt the stub instantiation to match.

## Constructor — DO NOT EXTEND

The existing `\WCEPro\RestController` constructor takes 4 arguments (`UsageIndexer`, `GlobalSectionsRepository`, `?array $globalConfig`, `?ConfigLoader $configLoader`). Do NOT add a 5th parameter for this task. The shortcodes handler reads from `$GLOBALS['shortcode_tags']` — a WordPress global, not a plugin-state dependency. No new collaborator is needed.

This sidesteps the `Existing-Test Constructor-Arity Collision Advisory` in `rest-endpoint-php.md` (which is triggered when adding new constructor parameters); the existing tests already instantiate with the existing 4-arg signature and your new test class follows that same shape.

## Boundaries (What This Task Does NOT Do)

- **No `wce_shortcode()` PHP helper.** The helper that composes a shortcode string from the field value and calls `do_shortcode()` is wpi-6-3's deliverable; it lives in the premium plugin alongside the rest of the shortcode-field work. Adding it here splits the field handling across two tasks unnecessarily.
- **No React-side code.** The `useRegisteredShortcodes` TanStack Query hook that consumes this endpoint is wpi-6-3.
- **No feature-flag gate on the route.** The route is registered unconditionally (not gated on `__FEATURE_FIELD_SHORTCODE__` or `$this->globalConfig`). The flag-gating happens on the React-side consumer, not the REST surface — this matches the existing precedent (premium plugin's global-sections routes are registered unconditionally too).
- **No constructor parameter additions.** See "Constructor — DO NOT EXTEND" above.
- **No new directories.** `tests/` already exists in the premium plugin; the new test class lives directly under it.

## Verification (Generator-Side Self-Checks Before Writing Handoff)

1. **Route registration sweep.** `rg -F "register_rest_route(self::NAMESPACE, '/shortcodes/registered'" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` returns exactly one match.
2. **Handler-method sweep.** `rg -F 'handleGetRegisteredShortcodes' site/web/app/plugins/wp-component-editor-pro/` returns exactly two matches (one in `RestController.php` route registration, one in the method definition).
3. **Sort discipline.** Read the handler body and confirm `sort($tags)` is called before mapping to the `{tag}` shape. Without sorting, the response order is iteration order of `$GLOBALS['shortcode_tags']` which is non-deterministic across PHP versions and installation order.
4. **Test discovery.** Confirm the new test file's namespace + class name follow the existing premium test PSR-4 convention (read `composer.json` autoload-dev block if uncertain). Files in the wrong namespace are silently dropped from the suite — the test-discovery loss is invisible until someone reads the suite output line-by-line.

## Predecessor Output

Phase 6 task with no in-spec dependencies (independent of wpi-6-1). The relevant predecessor context is the premium plugin's existing `RestController.php`, which the prompt instructs the generator to read at runtime. Key landmarks in that file:

- `private const NAMESPACE = 'wce/v1';` at line ~40.
- 4-arg constructor at lines 69-79 (UsageIndexer, GlobalSectionsRepository, ?array $globalConfig, ?ConfigLoader $configLoader).
- `register()` method starts at line ~160. It contains 14 existing `register_rest_route` calls — your new route is the 15th.
- `editPostsPermission` method exists on the class (used by global-sections routes); confirm by `Read`-ing or grepping the file before referencing it.

## Lessons

The task's `lessons` array in `tasks/index.yaml` lists `[wp-cross-plugin-hook-contract]` (weight 3). Apply per:

- **`wp-cross-plugin-hook-contract`**: confirmed via the cross-plugin route-pattern collision pre-flight above. Both plugins share the `wce/v1` namespace; the new route's pattern `/shortcodes/registered` must not conflict with any free-plugin registration. The grep step is the load-bearing application of the discipline.

Also load-bearing universal lessons (cite explicitly in handoff per the Enumeration discipline):

- **`premium-suite-default-test`** — the new test class lives under the premium plugin's `tests/` directory and must be discoverable via `make test` without env-var gating. Verify via `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` (run inside the `wce_premium_php_cli` container — the evaluator will run this; the generator only needs to confirm the file lands in the correct path).
- **`handoff-runtime-read`** — `RestController.php` is large (~2330 lines); read targeted sections rather than the whole file. Use `Read` with `offset`/`limit` or `Grep` for specific symbols.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md` following the format in `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — concise description of the route, handler, and test class
2. **Files changed** — list of file paths (RestController.php edit + new ShortcodesRegisteredRouteTest.php)
3. **Deviations** — whether you deviated from this prompt and why
4. **Lessons applied** — enumerate `wp-cross-plugin-hook-contract` and the universals named above, each with a concrete artefact pointer

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Edit/Read calls, retries, file-discovery surprises — not on what you implemented.
