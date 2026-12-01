# Integration Sites — ifm-6-1

This file enumerates the exact code locations and conventions the generator must follow when adding the four `/wce/v1/migrations/*` REST endpoints. Read the citations alongside the current source — file:line citations may drift, but the conventions remain stable.

---

## REST endpoint registration — RestController.php

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

**Namespace**: `WCEPro` (single root namespace; the test class lives under `WCEPro\Tests`).

**Existing routes namespace constant** (line ~32):

```php
private const NAMESPACE = 'wce/v1';
```

ALL new routes go under this constant. Do NOT introduce a `wce-pro/v1` parallel namespace.

**Register method** (line ~138):

```php
public function register(): void
{
    register_rest_route(self::NAMESPACE, '/usage/rebuild', [...]);
    // ... existing routes ...

    // [Phase 6] Migrations preview/apply routes go here, registered
    // unconditionally (not gated on $this->globalConfig — migrations
    // are independent of global.yaml).
}
```

**Canonical permission_callback pattern for manage_options** (from rebuild endpoint, line ~143):

```php
'permission_callback' => function (\WP_REST_Request $_request): bool {
    // ⚠ MUST be manage_options — NOT edit_posts.
    // The rebuild touches every published post in the database.
    // edit_posts would silently grant access to editors/contributors.
    return current_user_can('manage_options');
},
```

ALL four migrations endpoints MUST use `manage_options`. Migrations write to post meta and bypass `save_post`, so admin-only is the correct scope.

**Canonical arg-spec pattern with validation** (from rebuild's `offset` / `batch_size` args, lines ~149-167):

```php
'args' => [
    'section' => [
        'required'          => false,
        'type'              => 'string',
        'sanitize_callback' => 'sanitize_text_field',
        'validate_callback' => function ($value): bool|\WP_Error {
            // Validate handle pattern from spec FR-4
            if (!preg_match('/^[a-zA-Z_][a-zA-Z0-9_-]*$/', $value)) {
                return new \WP_Error(
                    'rest_invalid_param',
                    'Invalid section handle',
                    ['status' => 400]
                );
            }
            return true;
        },
    ],
    // ... 'content-type' analogous
],
```

The handle-pattern regex `^[a-zA-Z_][a-zA-Z0-9_-]*$` is the FR-4 constraint added in ifm-1-1. It is the project's canonical handle pattern — DO NOT INVENT a different regex.

**Handler return shape** (from existing handlers):

```php
public function handleMigrationsPreview(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
{
    // ...
    return new \WP_REST_Response([
        'pending_changes' => $pendingChanges,
        'failures'        => $failures,
    ], 200);
}
```

Return `\WP_REST_Response` on success, `\WP_Error` on failure. Errors carry `status` in the args array: `new \WP_Error('code', 'message', ['status' => 400])`.

---

## Constructor injection — RestController.php

The constructor at line ~52 takes `UsageIndexer`, `GlobalSectionsRepository`, and `?array $globalConfig`:

```php
public function __construct(
    UsageIndexer $indexer,
    GlobalSectionsRepository $globalSections,
    ?array $globalConfig = null
)
```

**ifm-6-1 needs ConfigLoader to read migrations.** Two options:

1. **Extend the constructor** with `?\WCE\ConfigLoader $configLoader = null` as a fourth parameter (preferred — keeps the dependency explicit and testable).
2. Instantiate `ConfigLoader` inside each handler (rejected — couples handler to the theme-dir resolution and obscures the dependency).

If extending the constructor: update the Bootstrap registration site (the existing place that calls `new RestController(...)` in the premium plugin's main file or its bootstrap class). Search for `new RestController` to find the call site and inject the ConfigLoader instance. Do NOT add a new singleton.

Also: ConfigLoader's free-plugin location means the import is:

```php
use WCE\ConfigLoader;
```

This is the free→premium-imports-free direction, which is the established cross-plugin pattern (Phase 5 confirmed assumption A4). Do NOT import any `WCEPro\…` symbol from the free plugin in this task — that would invert the dependency and break `wp-cross-plugin-hook-contract`.

---

## Runner usage from the handler

```php
use WCEPro\Migrations\Runner;

// inside the handler:
$runner = new Runner();
$result = $runner->migrateAfterReconcile(
    $values,        // array<string, mixed>
    $lostValues,    // array<string, mixed>
    $fieldConfigs,  // array<int, array<string, mixed>>
    $migrations     // array<int, array<string, mixed>>
);
// $result['values'], $result['lostValues'], $result['failures']
```

Constants are accessible via `Runner::REASON_TARGET_MISSING`, `Runner::REASON_TARGET_IS_ARRAY`. Use the constants in comparisons, NOT raw string literals — the closed-enum discipline must hold across files.

---

## Post meta read pattern

```php
$raw = get_post_meta($postId, '_wce_data', true);
if ($raw === '' || $raw === null) {
    // Post has no editor data; skip
    continue;
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    // Malformed data; skip with a warning record
    continue;
}

$values     = $data['values'] ?? [];
$lostValues = $data['lostValues'] ?? [];
```

The `_wce_data` meta key is the canonical location written by `WCE\PostMeta::save()`. Do NOT introduce a new meta key.

---

## PHPUnit test patterns

**File location**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`

The `Migrations/` subdirectory is already PSR-4 autoload-mapped (ifm-5-2 confirmed) for `WCEPro\Tests\Migrations`. The new test class declares:

```php
<?php

declare(strict_types=1);

namespace WCEPro\Tests\Migrations;

use WP_UnitTestCase;
use WP_REST_Request;

class RestEndpointsTest extends WP_UnitTestCase
{
    // ...
}
```

**Reference patterns**: read these for shape:
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` — existing REST-endpoint test pattern (authentication setup, request building, response shape assertions).
- `site/web/app/plugins/wp-component-editor-pro/tests/UsageIndexerTest.php` — fixture-post creation pattern with `$this->factory->post->create(...)`.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — `__DIR__` + `realpath()` fixture-resolution pattern (ifm-5-2).

**Auth test pattern** (canonical shape):

```php
public function test_preview_rejects_unauthenticated(): void
{
    wp_set_current_user(0); // unauthenticated
    $request = new WP_REST_Request('GET', '/wce/v1/migrations/preview');
    $request->set_param('section', 'hero');
    $response = rest_do_request($request);
    $this->assertSame(401, $response->get_status());
}

public function test_preview_rejects_editor_role(): void
{
    $editorId = $this->factory->user->create(['role' => 'editor']);
    wp_set_current_user($editorId);
    $request = new WP_REST_Request('GET', '/wce/v1/migrations/preview');
    $request->set_param('section', 'hero');
    $response = rest_do_request($request);
    $this->assertSame(403, $response->get_status());
}
```

**Each endpoint MUST have both unauthenticated AND insufficient-role rejection tests** plus at least one happy-path test. That is the minimum coverage:

- `test_preview_section_happy_path`
- `test_preview_section_rejects_unauthenticated`
- `test_preview_section_rejects_editor_role`
- `test_preview_content_type_happy_path`
- `test_preview_rejects_both_scope_args` (when both `section` and `content-type` are present)
- `test_preview_rejects_neither_scope_arg`
- `test_apply_happy_path`
- `test_apply_rejects_unauthenticated`
- `test_apply_rejects_editor_role`
- `test_apply_all_happy_path`
- `test_apply_all_rejects_unauthenticated`
- `test_apply_all_rejects_editor_role`

The test class registers an admin user in `setUp()` and resets per test — see `RestControllerTest::setUp()` for the canonical setUp pattern.

---

## Premium-suite default-test discipline (load-bearing)

`make test` already runs both free and premium PHPUnit suites unconditionally (post-pa-9.5-review). The new `RestEndpointsTest` class will be picked up automatically. DO NOT add per-class env-var gates. DO NOT modify `phpunit.xml.dist` or the Makefile in a way that adds opt-in behaviour.

Verify discovery via `--testdox`:

```bash
make up && docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox ../wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
```

(The `WP_TESTS_LOAD_WPCE_PRO=1` shown above is `make test`'s internal flag; the evaluator-side verification command for `--testdox` discovery in scope — `make test` itself does NOT need the flag set externally.)

---

## Working directory for all commands

```
/data/projects/wp-component-editor/
```

ALL `cd` lines in bash commands MUST cite this absolute path. Do not use a placeholder.

---

## Files this task creates or modifies

**New files**:
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — PHPUnit test class

**Modified files**:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — register four new routes, four new handler methods, optional constructor extension for ConfigLoader injection
- The premium Bootstrap (file that calls `new RestController(...)`) — pass the ConfigLoader instance if extending the constructor

**Files NOT touched in this task** (scope boundary):
- `Runner.php` — already complete (ifm-5-2)
- `UsageIndexer.php` — ifm-6-3's write integration calls `index_post()`; this task does NOT modify the indexer
- `AdminPages.php` — ifm-6-2's deliverable
- Any `.tsx` / `.ts` file — no UI in this task (ifm-6-2 owns the React island)
- `update_post_meta`, `wp_save_post_revision`, `wp_update_post` calls — ifm-6-3 owns the write strategy

---

## Forbidden code paths in this task

`rg -F 'update_post_meta|wp_save_post_revision|wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` MUST return zero hits in this task's diff. The write strategy is ifm-6-3's strict territory. ifm-6-1's apply / apply-all endpoints compute the transformed shape and return it OR set up scaffolding that ifm-6-3 will fill in. Either approach is acceptable; the WRITE is not.

If you find yourself needing to write to post meta to make the apply / apply-all happy-path tests pass, STOP and route this through the apply-all "preview_only" framing instead:

```php
return new \WP_REST_Response([
    'preview_only' => true,
    'transformed'  => $result,
    'note'         => 'Write integration deferred to ifm-6-3',
], 200);
```

The happy-path test then asserts on `preview_only: true` and the transformed shape — NOT on post meta state. Once ifm-6-3 lands, the apply / apply-all tests can be tightened to assert post meta changed.
