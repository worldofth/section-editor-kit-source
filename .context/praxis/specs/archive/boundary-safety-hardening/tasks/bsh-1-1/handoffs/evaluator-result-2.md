# Evaluator Result — bsh-1-1: Coordinated Boundary-Honesty Fix (H1 + H2 + H5 + XOR)

## Iteration

2

## Verdict

`pass`

## next_step

`orchestrator`

---

## Check Results

| Check      | Status | Notes                                                                        |
|------------|--------|------------------------------------------------------------------------------|
| php-test   | PASSED | Free: 459 tests / 1388 assertions (1 skipped). Premium: 254 tests / 1353 assertions. 0 failures. |
| type-check | N/A    | No TypeScript changes                                                        |
| lint       | N/A    | Not applicable                                                               |
| test       | N/A    | Not applicable (npm test, not php-test)                                      |
| build      | N/A    | Not applicable                                                               |
| browser    | N/A    | Not applicable                                                               |

---

## Phase 1: Mechanical Check

### Docker Preflight

All three preflight commands succeeded:
- `make up SITE=free` → containers Running
- `make up SITE=premium` → containers Running
- `make isAccessible` → `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### make test Output

Both suites ran and passed:

**Free suite:**
```
OK, but incomplete, skipped, or risky tests!
Tests: 459, Assertions: 1388, Skipped: 1.
```

**Premium suite:**
```
OK (254 tests, 1353 assertions)
```

Exit code: 0. Gate is GREEN.

Note: premium suite was 254 tests / 1350 assertions / 2 failures in iteration 1; it is now 254 tests / 1353 assertions / 0 failures. The 3-assertion increase is consistent with the two schema-introspection tests now running their full assertion bodies instead of aborting at `assertNotNull`.

### Named-Test Discovery

Run against `wce_premium_php_cli` container with `--testdox --filter`:

```
Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Apply route schema includes section path
 ✔ Preview route schema includes section and content type args

OK (2 tests, 7 assertions)
```

Both previously-failing tests now pass. Root-cause fix confirmed: `isset($handler['methods']['POST'])` / `isset($handler['methods']['GET'])` correctly checks the WordPress-normalised associative methods array (`['POST' => true]`), whereas the original `in_array('POST', ...)` searched values (only `true`), never finding the key string.

---

## Phase 2: Qualitative Review

### Wire-message immutability (load-bearing guardrail)

Confirmed. All three handlers:

- H1a (`handleCreateGlobalSection`, line 834): `error_log(sprintf('[WCE] create global section failed: %s', $e->getMessage()))` — then returns `WP_Error('rest_global_section_internal_error', 'Failed to create global section', ['status' => 500])`.
- H1b (`handleUpdateGlobalSection`, line 907): `error_log(sprintf('[WCE] update global section failed: %s', $e->getMessage()))` — then returns `WP_Error(..., 'Failed to update global section', ['status' => 500])`.
- H1c (`handleDeleteGlobalSection`, line 954): `error_log(sprintf('[WCE] delete global section failed: %s', $e->getMessage()))` — then returns `WP_Error(..., 'Failed to delete global section', ['status' => 500])`.

No handler appends `$e->getMessage()`, `$wpdb->last_error`, or any SQL fragment to the wire message. Diagnostic detail goes to `error_log` only. Wire messages are byte-identical to HEAD.

No Critical findings.

### `error_log` idiom fidelity

All three handlers use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))`, mirroring the in-repo `[WCE]` prefix idiom (cf. line 2326, the pre-existing `wp_save_post_revision` log). No swallowed exceptions remain in H1a/H1b/H1c.

### Capturing-catch restore on delete (H1c)

`handleDeleteGlobalSection` catch is `catch (\RuntimeException $e)` (line 953) — capturing, with `$e` referenced immediately on line 954 for `error_log`. Correct. The test `test_handleDeleteGlobalSection_logs_runtime_exception_and_returns_generic_500` verifies this directly: an empty log file would indicate a PHP fatal from a non-capturing catch, so the log-contents assertion is a load-bearing regression guard.

### Args triad correctness (H2)

`post_id` in `/migrations/apply` (lines 357–363):
```
'required'          => true,
'type'              => 'integer',
'minimum'           => 1,
'sanitize_callback' => 'absint',
'validate_callback' => 'rest_validate_request_arg',
```
Both `minimum` and `validate_callback` present. `rest_validate_request_arg` is what makes `minimum` trigger a 400 rejection rather than silently being bypassed by `absint` coercion. Tests `test_apply_rejects_post_id_zero_at_schema_layer` and `test_apply_rejects_negative_post_id_at_schema_layer` confirm both cases.

No High findings.

### `section_path` optional-arg safety (H5)

`section_path` (lines 393–425): `required => false`, `type => 'array'`, validate_callback returns `true` when `$value === null` (absent case is valid). Present non-array → 400. Present array with non-string/non-int segment → 400. Tests `test_apply_rejects_wrong_shape_section_path` (present invalid) and `test_apply_with_absent_section_path_still_succeeds` (absent → 200) confirm both branches.

No High findings.

### XOR runtime guard preserved

The handler's runtime guard in `handleMigrationsPreview` (lines 1640–1654) is unchanged and uses the same error codes (`rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope`, status 400) as the route-level `validate_callback` (lines 317–330). Both enforcement layers are present.

The route-level `validate_callback` was verified by the generator (iteration 2 handoff) to be an active enforcement layer via WordPress's `WP_REST_Request::has_valid_params()` dispatch chain. The XOR tests pass (confirmed by `make test`), and the in-code comment (lines 292–307) documents the verified dispatch path accurately.

No High findings.

### Scope minimality

Changed files:
1. `.context/praxis/specs/boundary-safety-hardening/tasks/bsh-1-1/handoffs/index.yaml` — pipeline bookkeeping only
2. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — H1a/H1b/H1c `error_log`, H2 `minimum`+`validate_callback`, H5 `section_path`, XOR route-level `validate_callback`, updated comment
3. `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — H5/XOR schema-introspection tests (fix applied in iteration 2)
4. `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` — H1 regression tests

No unrelated refactors. All changes are within the task's stated scope.

### Test coverage both-branch check

- **H1a/H1b/H1c**: Each test asserts (a) server log contains `[WCE]` prefix AND exception message AND (b) wire response is HTTP 500 with generic text with no SQL/exception detail. Both branches covered per each handler.
- **H2**: Tests assert 400 + (by negative: no handler-level write reached since schema rejected).
- **H5**: Tests assert 400 on malformed input AND 200 (success) on absent path.
- **XOR/schema introspection**: Tests assert 400 + specific error code for both-scopes and no-scopes, AND schema includes expected args.

All tests assert both relevant branches. No render-only / single-branch gaps found.

---

## errors

```yaml
errors: []
```

---

## Summary

Iteration 2 resolves all issues flagged in iteration 1. The gate is green (0 failures across both suites), the two previously-failing schema-introspection tests now pass, and all qualitative criteria are satisfied. No new issues introduced.
