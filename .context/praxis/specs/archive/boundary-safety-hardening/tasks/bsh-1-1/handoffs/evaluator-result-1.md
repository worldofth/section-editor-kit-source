# Evaluator Result — bsh-1-1: Coordinated Boundary-Honesty Fix (H1 + H2 + H5 + XOR)

## Iteration

1

## Verdict

`iterate`

## next_step

`generator`

---

## Check Results

| Check        | Status   | Notes                                         |
|--------------|----------|-----------------------------------------------|
| php-test     | FAILED   | 2 test failures in premium suite              |
| type-check   | N/A      | Not applicable — no TypeScript changes        |
| lint         | N/A      | Not applicable                                |
| test         | N/A      | Not applicable (npm test, not php-test)       |
| build        | N/A      | Not applicable                                |
| browser      | N/A      | Not applicable                                |

---

## Phase 1: Mechanical Check

### Docker Preflight

All preflight commands succeeded:
- `make up SITE=free` → containers started
- `make up SITE=premium` → containers started
- `make isAccessible` → `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### make test Output

Both suites ran (free: 459 tests / 1388 assertions + 1 skipped; premium: 254 tests / 1350 assertions). The premium suite is where the task's regression tests land.

**Free suite**: `OK, but incomplete, skipped, or risky tests! Tests: 459, Assertions: 1388, Skipped: 1.`

**Premium suite — FAILURES:**

```
1) WCEPro\Tests\Migrations\RestEndpointsTest::test_apply_route_schema_includes_section_path
POST handler must exist on /wce/v1/migrations/apply
Failed asserting that null is not null.

/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php:2020

2) WCEPro\Tests\Migrations\RestEndpointsTest::test_preview_route_schema_includes_section_and_content_type_args
GET handler must exist on /wce/v1/migrations/preview
Failed asserting that null is not null.

/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php:2116

FAILURES!
Tests: 254, Assertions: 1350, Failures: 2.
```

Gate is RED. Two tests in the generator-added schema introspection set are failing.

### Named-Test Discovery

Confirmed by `--testdox --filter` run. H1 tests in `RestControllerTest.php` all pass (3/3). The two failing tests are the newly added schema-introspection tests from `RestEndpointsTest.php`.

---

## Phase 2: Qualitative Review (partial — gate is red, but root cause identified)

The production code changes are correct:

- **H1a/H1b/H1c**: `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` added to all three handlers before their `return new \WP_Error(...)`. Wire messages are byte-identical to HEAD. H1c restores capturing `catch (\RuntimeException $e)` (was non-capturing). All three verified in source and confirmed by passing tests.
- **H2**: `'minimum' => 1` and `'validate_callback' => 'rest_validate_request_arg'` both present on `post_id`. The `validate_callback` is load-bearing (without it, `minimum` does nothing via `absint` alone). Passing test `test_apply_rejects_post_id_zero_at_schema_layer` confirms the change works.
- **H5**: `section_path` optional arg declared with light shape-check. Absent case returns `true` (valid), present non-array or non-string/int-segment returns 400. Confirmed by source read. Relevant passing tests confirm both branches.
- **XOR runtime guard**: The `handleMigrationsPreview` runtime guard at ~lines 1629–1645 is unchanged and authoritative. XOR behavior tests (`test_preview_with_both_scope_args_returns_ambiguous_scope_error`, `test_preview_with_no_scope_args_returns_missing_scope_error`) both pass.

### Root Cause of Test Failures

The two failing tests (`test_apply_route_schema_includes_section_path` and `test_preview_route_schema_includes_section_and_content_type_args`) use `rest_get_server()->get_routes('wce/v1')` to inspect the registered route args. They iterate the route data looking for a handler where:

```php
$handler['methods'] === \WP_REST_Server::CREATABLE  // 'POST'
// OR
is_array($handler['methods']) && in_array('POST', $handler['methods'], true)
```

**The bug**: WordPress `get_routes()` (in `WP_REST_Server::get_routes()`, lines 1007–1019 of `class-wp-rest-server.php`) converts the `methods` string to an **associative array** keyed by method: `['POST' => true]` or `['GET' => true]`. This means:

- `$handler['methods'] === 'POST'` → `['POST' => true] === 'POST'` → `false`
- `in_array('POST', ['POST' => true], true)` → `false` (because `'POST'` is a **key**, not a value; the value is `true`)

So `$postHandler` and `$getHandler` remain `null`, causing the `assertNotNull` to fail. The correct check is `isset($handler['methods']['POST'])` / `isset($handler['methods']['GET'])` or `!empty($handler['methods']['POST'])` / `!empty($handler['methods']['GET'])`.

### Additional Note on XOR Route-Level validate_callback

The route-level `validate_callback` added to `migrations/preview` sits alongside `methods`, `callback`, `permission_callback` in a single-endpoint registration array. `register_rest_route` wraps this as `$args = [$args]` when it detects `$args['callback']`, then iterates with `foreach ($args as $key => &$arg_group)` — skipping non-numeric keys. The `validate_callback` key at the top level passes through to `WP_REST_Server::register_route`, where `get_routes()` moves non-numeric keys to `$this->route_options[$route]` (not to the handler array). This means the route-level `validate_callback` likely does not fire as intended; the XOR behavior tests pass solely because the handler's runtime guard is authoritative. This is not a regression (behaviour is correct), but the schema-layer XOR declaration may be a no-op. The generator should verify whether the route-level callback fires or whether it is silently stashed as a route option.

---

## errors

```yaml
errors:
  - check: php-test
    command: "cd /data/projects/wp-component-editor/ && make test"
    exit_code: 1
    output: |
      [make test] Running premium-plugin suite...
      ...
      1) WCEPro\Tests\Migrations\RestEndpointsTest::test_apply_route_schema_includes_section_path
      POST handler must exist on /wce/v1/migrations/apply
      Failed asserting that null is not null.

      /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php:2020

      2) WCEPro\Tests\Migrations\RestEndpointsTest::test_preview_route_schema_includes_section_and_content_type_args
      GET handler must exist on /wce/v1/migrations/preview
      Failed asserting that null is not null.

      /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php:2116

      FAILURES!
      Tests: 254, Assertions: 1350, Failures: 2.
```

---

## Fix Required (for generator iteration 2)

In `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`, the two schema introspection tests must fix their `methods` comparison. Replace both instances of:

```php
$handler['methods'] === \WP_REST_Server::CREATABLE  // or READABLE
(is_array($handler['methods']) && in_array('POST', $handler['methods'], true))  // or 'GET'
```

with:

```php
is_array($handler['methods']) && !empty($handler['methods'][\WP_REST_Server::CREATABLE])
// i.e.: isset($handler['methods']['POST']) for apply; isset($handler['methods']['GET']) for preview
```

WordPress `get_routes()` normalises `methods` to an associative array (`['POST' => true]`). `in_array` looks at values (`true`), not keys (`'POST'`), so it never matches. `isset($handler['methods']['POST'])` checks the key directly and works correctly.

The generator should also verify whether the route-level `validate_callback` for XOR actually fires (vs being stashed as a route_option and never called). If it does not fire, the comment in RestController.php should be corrected to reflect that the schema-layer declaration is inert and only the runtime guard is operative.

All other production code changes (H1a/H1b/H1c `error_log`, H2 `minimum`+`validate_callback`, H5 `section_path` shape-check) are correct and their passing tests confirm it.
