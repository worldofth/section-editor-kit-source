## Session 1 - 2026-06-29T00:00:00Z

### Task: bsh-1-1 - Coordinated boundary-honesty fix (H1 + H2 + H5 + XOR) in pro RestController.php
**Status**: passed
**Complexity**: 4hr
**Type**: standard (with acknowledged pre-flagged deviation)

### What was done

The coordinated fix closed five high-severity boundary-honesty findings identified in the 2026-06-12-1 code audit across the pro-plugin REST controller. All changes landed in a single production file (`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`) plus comprehensive regression coverage in two test files.

#### H1 — Global-sections write handlers now log before returning generic errors

All three handlers in `RestController.php` were updated to add server-side diagnostic logging:

- **H1a** (`handleCreateGlobalSection`, line ~834): Added `error_log(sprintf('[WCE] create global section failed: %s', $e->getMessage()))` inside the `catch (\RuntimeException $e)` block, **before** the existing `return new WP_Error(...)`. The wire message ("Failed to create global section") and HTTP status (500) remain unchanged.
- **H1b** (`handleUpdateGlobalSection`, line ~907): Added `error_log(sprintf('[WCE] update global section failed: %s', $e->getMessage()))` inside the catch block, before the existing generic 500 response.
- **H1c** (`handleDeleteGlobalSection`, line ~954): **Two-step fix** — restored the non-capturing `catch (\RuntimeException)` to a capturing `catch (\RuntimeException $e)`, then added the `error_log` call. This order is load-bearing: PHP would fatal if `$e` were referenced before restoration.

All three handlers mirror the house idiom: the `[WCE]` prefix idiom already present in the codebase (e.g., the `wp_save_post_revision` failure log at line ~2326). Diagnostic detail stays on the server (`error_log`); the wire message carries no SQL, database error, or exception detail.

#### H2 — Migrations/apply post_id now rejects 0 and negative values at schema layer

The `post_id` argument in the `/wce/v1/migrations/apply` route registration (line ~357–363) received two keys:
- `'minimum' => 1`
- `'validate_callback' => 'rest_validate_request_arg'`

The `validate_callback` is the load-bearing half: it ensures the `minimum` constraint is checked before the handler runs. Without it, the bare `absint` sanitizer would silently coerce 0 to 0 (an identity operation) and allow the write to proceed on an unintended post. With both keys present, `post_id <= 0` returns HTTP 400 before the handler is reached.

#### H5 — section_path declared in migrations/apply args schema

A new optional array argument `section_path` was added to the `/wce/v1/migrations/apply` route args (line ~393–425). The argument:
- Is optional (`required => false`).
- Has a light shape-check `validate_callback`: when absent or null, always valid; when present, must be an array of string/int segments (any non-string/non-int segment returns HTTP 400).
- Does **not** deep-validate against the live config tree — that would over-couple the schema to the internal descent walker.

The shape-check matches the handler's consume pattern at line ~1924: `$targetPath = is_array($sectionPath) ? array_values($sectionPath) : null;` — confirming the optional opaque-list-of-segments model.

#### XOR — section/content-type precondition declared at route level

The `migrations/preview` route registration (line ~305–330) received a route-level `validate_callback` that enforces the XOR constraint (exactly one of `section` or `content-type` must be present):
- When both are present: returns `WP_Error('rest_migrations_ambiguous_scope', ..., ['status' => 400])`.
- When neither is present: returns `WP_Error('rest_migrations_missing_scope', ..., ['status' => 400])`.
- When exactly one is present: returns `true`.

The error codes match the handler's existing runtime XOR guard (lines ~1640–1654), so behaviour is identical whichever layer rejects first. The handler's runtime guard is explicitly **left in place and unchanged** per the task brief's requirement for defence-in-depth.

**Deviation noted** (pre-flagged in the task plan): Per-arg `validate_callback`s in WordPress receive only `($value, $request, $key)` and cannot see sibling args. There is no WordPress-native cross-arg constraint hook at that level. The route-level `validate_callback` is the natural landing for a cross-arg precondition. The exact same error codes and messages in both layers ensure rejection behaviour is identical.

#### Regression coverage — 509 assertions across two test files

Two test files received comprehensive regression coverage:

1. **`site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php`** (H1 tests): Added a new section "bsh-1-1 — H1 regression coverage" with three tests, one per handler:
   - `test_handleCreateGlobalSection_logs_runtime_exception_and_returns_generic_500`: Mocks the global-sections repository to throw `RuntimeException` on create; asserts the server log contains `[WCE]` prefix + exception message AND the wire response is HTTP 500 with generic text (no SQL detail).
   - `test_handleUpdateGlobalSection_logs_runtime_exception_and_returns_generic_500`: Same pattern for update.
   - `test_handleDeleteGlobalSection_logs_runtime_exception_and_returns_generic_500`: Same for delete; confirms the capturing catch restoration is correct (a non-capturing catch would fatal before logging).

2. **`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`** (H2, H5, XOR tests): Added five schema-validation tests:
   - `test_apply_rejects_post_id_zero_at_schema_layer` and `test_apply_rejects_negative_post_id_at_schema_layer`: Verify `post_id <= 0` returns HTTP 400 (H2).
   - `test_apply_with_absent_section_path_still_succeeds` and `test_apply_rejects_wrong_shape_section_path`: Verify absent `section_path` is valid (200) and wrong-shape (boolean segment) is rejected (400) (H5).
   - `test_preview_with_both_scope_args_returns_ambiguous_scope_error` and `test_preview_with_no_scope_args_returns_missing_scope_error`: Verify XOR constraint rejects both or neither (both return 400 with specific error codes).
   - `test_apply_route_schema_includes_section_path` and `test_preview_route_schema_includes_section_and_content_type_args`: Schema introspection tests confirming the args appear in the route's registered schema.

All test classes use isolated anonymous-class stubs and temporary error-log files (with `ini_set`/`ini_get`/`restore` patterns in `try/finally` blocks) to avoid test pollution.

### Execution Timeline

**Iteration 1**: Generator implemented all six fixes (H1a/b/c, H2, H5, XOR) with corresponding regression tests. Evaluator ran the test suite and identified two failing schema-introspection tests due to a methods-array normalization bug in the test code (not the production code).

**Iteration 2**: Generator fixed the two test failures by replacing `in_array('POST', $handler['methods'], true)` with `isset($handler['methods']['POST'])`, correctly matching WordPress's associative-array normalization. Generator also verified the route-level `validate_callback` for XOR is an active enforcement layer (fires via `WP_REST_Request::has_valid_params()` in the dispatch chain) and updated the in-code comment to document this dispatch path.

Evaluator re-ran the full test suite: free suite (459 tests / 1388 assertions, 1 skipped) and premium suite (254 tests / 1353 assertions) all passed. Exit code 0. Gate GREEN.

### Files Changed

**Production code**:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
  - H1a: `error_log` added to `handleCreateGlobalSection` catch block (line ~834).
  - H1b: `error_log` added to `handleUpdateGlobalSection` catch block (line ~907).
  - H1c: Catch restored from non-capturing to capturing + `error_log` added (line ~954).
  - H2: `'minimum' => 1` + `'validate_callback' => 'rest_validate_request_arg'` added to `post_id` arg (lines ~357–363).
  - H5: `section_path` optional array arg with light shape-check added (lines ~393–425).
  - XOR: Route-level `validate_callback` added to `/migrations/preview` route registration (lines ~305–330), with updated dispatch-chain documentation comment (lines ~292–307).

**Test code**:
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php`: H1 regression tests added.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`: H2, H5, XOR regression tests added; methods-array normalization bug fixed in iteration 2.

### Validations

- **php-test**: PASSED (Free: 459 tests / 1388 assertions / 1 skipped. Premium: 254 tests / 1353 assertions. 0 failures.)
- **type-check**: N/A (no TypeScript changes)
- **lint**: N/A
- **test**: N/A (npm test, not applicable)
- **build**: N/A
- **browser**: N/A

### Assumptions Validated

**A1 — error_log with [WCE] prefix is the correct server-side diagnostic sink for H1**: Confirmed as valid. The pre-existing `wp_save_post_revision` failure log in the codebase uses the identical `[WCE]` prefix idiom, confirming the pattern is already established as house convention. The three H1 handlers now mirror this idiom. The premium test suite (green, 254 tests) provides the regression net that guards against drift.

### Deviations

**XOR — Route-level validate_callback (pre-approved in plan)**: The task brief anticipated this as the likely deviation. Per-arg `validate_callback`s cannot see sibling args, making per-arg expression impossible. Route-level `validate_callback` is the natural landing and matches WordPress REST API's design for cross-param constraints. The handler's runtime guard is retained as defence-in-depth per the task brief. Identical error codes in both layers ensure identical rejection behaviour.

### Lessons Applied

- **handoff-runtime-read (weight 5)**: Each site was located by its function name or route string, not by the line numbers in the spec or audit research. Actual current locations were confirmed by function/route lookup before implementation. The file had shifted slightly from spec-authoring research line numbers (confirms the lesson's weight and necessity).

- **premium-suite-default-test (weight 2)**: All regression tests land in the premium test suite (`wp-component-editor-pro/tests/`), confirming the lesson's guidance. The validation gate runs both free and premium suites unconditionally, and both passed.

- **test-failures-never-out-of-scope (weight 5)**: When the evaluator identified two test failures in iteration 1, the generator fixed both immediately by correcting the root cause (WordPress methods-array normalization idiom) rather than weakening or deleting the tests. The lesson was applied fully: test failures are never out-of-scope; they reveal implementation reality and must be fixed.

### Next Action

- Proceed to **bsh-1-review** (Phase 1 review — Pro-plugin REST boundary hardening). That review task depends only on bsh-1-1 and will reality-test the A1 assumption (error_log is the correct diagnostic sink) before the pattern is relied upon in Phase 2.
