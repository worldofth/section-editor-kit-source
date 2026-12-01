# Generator Result — bsh-1-1: Retry Iteration 2

## What was done (iteration 2 delta)

This iteration fixes the two test failures identified by the evaluator and documents the XOR
`validate_callback` dispatch-chain verification requested as a follow-up.

### Fix 1 — `test_apply_route_schema_includes_section_path` (was failing)

**Root cause**: `in_array('POST', $handler['methods'], true)` checks the *values* of the methods
array. WordPress's `get_routes()` normalises the `methods` string to an **associative** array
(`['POST' => true]`), where `'POST'` is a *key* and `true` is the value. `in_array` never finds
`'POST'` in values, so `$postHandler` stayed `null` and `assertNotNull` failed.

**Fix**: replaced the multi-branch condition (string equality OR `in_array`) with
`is_array($handler) && isset($handler['methods']['POST'])`, which directly checks the normalised
associative key. Added a comment explaining why `in_array` fails here.

**File**: `tests/Migrations/RestEndpointsTest.php`, `test_apply_route_schema_includes_section_path`
method, foreach body (was lines 2007–2018, now slightly re-flowed).

### Fix 2 — `test_preview_route_schema_includes_section_and_content_type_args` (was failing)

**Root cause**: identical to Fix 1 — `in_array('GET', $handler['methods'], true)` checks values;
WordPress normalises to `['GET' => true]`.

**Fix**: replaced with `is_array($handler) && isset($handler['methods']['GET'])`. Same comment
added.

**File**: `tests/Migrations/RestEndpointsTest.php`,
`test_preview_route_schema_includes_section_and_content_type_args` method, foreach body.

### Verification — XOR route-level `validate_callback` does fire

The evaluator raised a concern that the route-level `validate_callback` might be stashed as a
`route_option` by `get_routes()` normalisation and never invoked.

**Resolution — it fires.** The dispatch chain was traced in WordPress source:

1. `register_rest_route` detects `$args['callback']` and wraps: `$args = [$args]` → the
   `validate_callback` key is **inside** the numeric `$args[0]` handler array, not at the outer
   associative level.
2. `WP_REST_Server::get_routes()` iterates `foreach ($handlers as $key => &$handler)` — `$key = 0`
   is numeric, so the handler (including its `validate_callback` key) is processed normally. No
   route-option stashing occurs.
3. `dispatch()` calls `$request->set_attributes($handler)` — the handler array (with
   `validate_callback`) is stored as request attributes.
4. `dispatch()` calls `$request->has_valid_params()`, which (in `class-wp-rest-request.php` lines
   956–957) checks `isset($attributes['validate_callback'])` and calls it with the full `$request`.
5. If the callback returns a `WP_Error`, dispatch stops before the handler runs.

**Conclusion**: the route-level `validate_callback` for the XOR precondition is an **active
enforcement layer**, not inert documentation. Both scope tests
(`test_preview_with_both_scope_args_returns_ambiguous_scope_error` and
`test_preview_with_no_scope_args_returns_missing_scope_error`) pass because the route-level
callback fires first (before the handler's runtime guard). The handler's runtime guard is retained
as a defence-in-depth layer per the task brief.

The comment in `RestController.php` above the `/migrations/preview` registration was updated to
accurately describe this dispatch chain so future readers understand why the `validate_callback`
key is present at that level.

---

## Files changed (iteration 2)

### Test code

- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  - **Fix 1**: `test_apply_route_schema_includes_section_path` — replaced `in_array('POST', ...)` with
    `isset($handler['methods']['POST'])` to match WordPress's normalised associative methods array.
  - **Fix 2**: `test_preview_route_schema_includes_section_and_content_type_args` — replaced
    `in_array('GET', ...)` with `isset($handler['methods']['GET'])` for the same reason.

### Production code (comment update only)

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
  - Updated the block comment above `register_rest_route('/migrations/preview')` to document the
    verified dispatch chain (`has_valid_params()` → `$attributes['validate_callback']($request)`),
    confirming the route-level XOR callback fires as an active enforcement layer. No functional
    code change.

---

## Root cause of the test failures (summary)

WordPress `WP_REST_Server::get_routes()` normalises the `methods` string to an associative array
keyed by HTTP verb (`['POST' => true]`, `['GET' => true]`). The generator-written introspection
tests iterated route handlers looking for a match using `in_array('POST', $handler['methods'], true)`
— which searches *values*, finding only `true`, never the string `'POST'`. The correct idiom is
`isset($handler['methods']['POST'])`, which checks the *key* directly.

This is a test-correctness bug. The production code is unaffected; the underlying route
registrations and argument declarations are correct. The fix addresses root cause — no tests were
deleted or weakened.

---

## XOR validate_callback — verification record

| Question | Finding |
|---|---|
| Does the route-level `validate_callback` get stashed as a route_option by `get_routes()`? | No. It is inside the numeric `$args[0]` handler array (after `register_rest_route` wraps it), not a top-level associative key. `get_routes()` only moves non-numeric-key entries to `route_options`. |
| Is `validate_callback` called during dispatch? | Yes. `WP_REST_Server::dispatch()` → `$request->has_valid_params()` → `class-wp-rest-request.php:956–957` calls `$attributes['validate_callback']($request)`. |
| Does it reject before the handler? | Yes. A `WP_Error` return from the callback is assigned to `$error` before `respond_to_request()`, which passes it through without calling the handler. |
| Are the XOR tests' passing results explained by the route-level callback or the handler guard? | The route-level callback fires first (at schema layer), so these tests exercise the schema-layer enforcement. The handler guard is not reached when the schema rejects. |

---

## Lessons applied

- **handoff-runtime-read (weight 5)**: Located each site by function name / route string, not by
  line number.
- **test-failures-never-out-of-scope (weight 5)**: Fixed the root cause of both test failures.
  Tests not deleted or weakened.
- **fix-all-errors (weight 3)**: Both failures share the same root cause (WP methods normalisation);
  both fixed in one pass.
