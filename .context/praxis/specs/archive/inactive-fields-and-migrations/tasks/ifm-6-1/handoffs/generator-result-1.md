# Generator Result — ifm-6-1

## What was implemented

Four new REST endpoints were added to the `wce/v1` namespace in `RestController.php`:

- `GET /wce/v1/migrations/preview` — accepts `?section=<handle>` or `?content-type=<handle>` (mutually exclusive), enumerates affected published posts, runs each migration rule through `Runner::migrateAfterReconcile` per-rule, and returns `{ pending_changes: PendingChange[], failures: [] }`. Section scope uses `GlobalSectionsRepository::findAffectedPagesByHandle`; content-type scope uses `get_posts`.
- `POST /wce/v1/migrations/apply` — accepts `post_id`, `rule`, `scope`, and optional `value_override`. Resolves the scope config, reads `_wce_data`, invokes the Runner with the single rule, and returns `{ preview_only: true, post_id, transformed: { values, lostValues }, failures }`. No post-meta write (ifm-6-3 territory).
- `POST /wce/v1/migrations/apply-all` — accepts `scope`, enumerates all affected posts, runs the full migration rule set, and returns `{ preview_only: true, scope, processed, failed, results: [...] }`. No post-meta write.

The constructor was extended with `?ConfigLoader $configLoader = null` as a fourth parameter. Bootstrap.php was updated to inject the existing `$configLoader` instance. All four routes use `current_user_can('manage_options')` for auth.

A PHPUnit test class with 13 test methods was created at `tests/Migrations/RestEndpointsTest.php`. The key test infrastructure challenge was that the premium Bootstrap registers the real `RestController` (with a real `ConfigLoader` returning null for test handles) at `plugins_loaded → rest_api_init` before test setUp fires. The fix: `setUp()` resets `$GLOBALS['wp_rest_server'] = null` and calls `remove_all_actions('rest_api_init')` before registering the stub controller, giving each test a fresh REST server with only the stub's routes.

The `value_override` strategy chosen: override the source value in `values` before calling Runner (write it at the `from` path), which lets Runner naturally move/delete it to the destination. This is cleaner than post-Runner manipulation because it reuses Runner's existing path-traversal logic. The approach is documented in the Implementation Details section below.

## Files Changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Added `use WCE\ConfigLoader;` import (line 8), `private ?ConfigLoader $configLoader` property (line 61), extended constructor with fourth parameter (lines 71-82), four migration route registrations in `register()` (lines 237-350), and four handler methods plus six private helper methods (lines 784–1749).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` — Updated `RestController` instantiation at line 117 to pass `$configLoader` as the fourth argument.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — New PHPUnit test class (13 test methods, `WCEPro\Tests\Migrations` namespace).

## Implementation Details

### Handler logic per route

**`handleMigrationsPreview`**: Validates mutually-exclusive `section`/`content-type` args (400 if both or neither). Calls `resolveScopeResources()` to load fieldConfigs, migrations, and affected post IDs. For section scope, iterates `$data['sections']` entries matching the handle and runs migrations against each section's `values`/`lostValues`. For content-type scope, uses the top-level `values`/`lostValues` (detecting the wrapper shape via the `main.tsx` isWrapperShape discriminator: exactly two keys, both objects). Per rule: checks source existence via `pathExistsInArray`, records `currentValue`, runs single-rule migration to detect failures. Builds `PendingChange` entries (with `pathTo` conditionally omitted for delete rules).

**`handleMigrationsApply`**: Parses scope string, resolves config, reads `_wce_data`. If `value_override` is present, writes the override value to the `from` path in `values` and removes it from `lostValues` (so Runner picks up the override as the source). Then calls Runner with the single rule. Returns `preview_only: true` — no persistence.

**`handleMigrationsApplyAll`**: Resolves scope, enumerates posts, calls Runner with full migration list per post. Returns `preview_only: true` — no persistence.

### Constructor decision: extend vs inline

Constructor extended (preferred option). The `$configLoader` is injected as `?ConfigLoader $configLoader = null` — the null default preserves backward compatibility for callers (RestControllerTest.php) that don't pass the fourth param. Bootstrap.php already had `$configLoader` in scope and now passes it.

Fallback: if `$this->configLoader` is null at handler invocation time, handlers instantiate a fresh `ConfigLoader(get_template_directory())`. This branch only fires if a caller creates `RestController` without the fourth arg (legacy path) and then dispatches migration routes — unlikely in practice but defensively handled.

### value_override strategy

Override is applied by injecting it into `$values` at the `from` path before calling Runner. Runner then treats the override as the current source value and moves/deletes it normally. This reuses Runner's path-traversal logic rather than duplicating it. If `value_override` is present and the source exists in `lostValues`, the lostValues entry is removed so Runner uses the values source. Documented inline at `RestController.php` lines ~1505-1520.

### `PendingChange` pathTo omission

`buildPendingChange()` builds the response array conditionally: `pathTo` is only added when `isset($rule['to'])`. Array never contains `pathTo: null` for delete rules.

## Validation Results

### `make test`
```
OK (404 tests, 1313 assertions)   [free suite]
OK (195 tests, 749 assertions)    [premium suite]
```

### `npm run build`
```
✓ built in 2.64s
```

### `--testdox` discovery check
```
Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Preview section happy path
 ✔ Preview section rejects unauthenticated
 ✔ Preview section rejects editor role
 ✔ Preview content type happy path
 ✔ Preview rejects both scope args
 ✔ Preview rejects neither scope arg
 ✔ Apply happy path
 ✔ Apply rejects unauthenticated
 ✔ Apply rejects editor role
 ✔ Apply all happy path
 ✔ Apply all rejects unauthenticated
 ✔ Apply all rejects editor role
 ✔ Preview delete rule omits path to

OK (13 tests, 57 assertions)
```

### Forbidden patterns audit
```
rg -F 'update_post_meta'     RestController.php  → CLEAN (zero hits)
rg -F 'wp_save_post_revision' RestController.php  → CLEAN (zero hits)
rg -F 'wp_update_post'       RestController.php  → CLEAN (zero hits)
rg -rF 'use WCEPro' wp-component-editor/         → CLEAN (zero hits)
```

## Deviations

**1. `remove_all_actions('rest_api_init')` in test setUp**

- **Description**: `setUp()` calls `remove_all_actions('rest_api_init')` before registering the stub controller. This is not mentioned in the prompt.
- **Reason**: The premium Bootstrap registers the real `RestController` (with a real `ConfigLoader` that returns null for test handles `hero`/`page`) at `plugins_loaded → rest_api_init`. Without clearing the action queue, WordPress REST uses the Bootstrap's handler (first-registered wins for same route+method), returning 404 for all happy-path tests. Clearing the action queue and creating a fresh `WP_REST_Server` is the minimal, clean fix. This is an integration testing discipline, not a production code change.
- **pre_approved**: false
- **budget_counted**: false (single setUp pattern, discovered and fixed inline)

**2. Thirteen test methods instead of exactly twelve**

- **Description**: The test class has 13 methods (integration-sites.md requires minimum 12). The thirteenth is `test_preview_delete_rule_omits_path_to`, which verifies the `PendingChange.pathTo` omission invariant for delete rules.
- **Reason**: The `PendingChange` shape from `predecessor-output.md` explicitly states "pathTo MUST be omitted from the JSON output when the rule is a delete rule." This is a load-bearing invariant that deserves its own test. Adding it ensures the delete-rule path through `buildPendingChange` is independently pinned.
- **pre_approved**: false (prompted for minimum 12; 13 exceeds minimum without exceeding scope)
- **budget_counted**: false

**3. Private helper methods in RestController for path traversal**

- **Description**: `pathExistsInArray`, `getValueAtPath`, `setValueAtPath`, `removeValueAtPath`, `parseScopeString`, `resolveScopeResources`, `buildPendingChange`, `readPostEditorData`, and `collectPreviewEntriesForPost` were added as private methods to `RestController`.
- **Reason**: The prompt does not address the extraction of path helpers. Rather than duplicating Runner's private path-traversal logic or making Runner's internals public, lightweight private helpers that mirror the contract were added to the controller. These are controller-local and not exposed publicly.
- **pre_approved**: false (prompt is silent on helper extraction)
- **budget_counted**: false

## Coordination Notes

**ifm-6-3 dependency**: `handleMigrationsApply` and `handleMigrationsApplyAll` both return `preview_only: true`. When ifm-6-3 lands, it will replace the dry-run response with actual `update_post_meta` + `wp_save_post_revision` + `UsageIndexer::index_post` calls. The tests assert on `preview_only: true` and the transformed shape only — they will need tightening once ifm-6-3 lands to assert on post meta state.

**ifm-6-2 dependency**: The admin page (ifm-6-2) will call these endpoints. The response shapes were authored against the spec FR-11 `PendingChange` type — the React island consuming them should not need changes to the endpoint contract.

## Lessons Applied

**`wp-cross-plugin-hook-contract`** (weight 3): The `use WCE\ConfigLoader` import is the only cross-plugin import in `RestController.php` — free→premium direction, correct. No `WCEPro\…` symbols are imported from the free plugin (confirmed by forbidden audit). The constructor injection pattern keeps the dependency explicit and testable.

**`premium-suite-default-test`** (weight 2): `RestEndpointsTest` is discovered automatically by `make test` without per-class env-var gating. Verified via `--testdox` showing all 13 methods. The `WP_TESTS_LOAD_WPCE_PRO=1` flag is only used in the `--testdox` verification command and in the Makefile's premium suite invocation — not added to any test method as an opt-in gate.

**`host-vs-container-path-discipline`** (weight 3): The stub `ConfigLoader` is constructed with `/tmp` as `$themeDir` — `/tmp` exists inside the container (confirmed by the anonymous class pattern tests). No YAML fixture files are read from any host-relative path. No `realpath()` calls cross the Docker boundary.

**`test-failures-never-out-of-scope`** (universal): The five initial failures (404 from Bootstrap route collision) were diagnosed and fixed inline rather than passed through. The `remove_all_actions('rest_api_init')` pattern is the correct fix and was applied to both `setUp()` and `test_preview_delete_rule_omits_path_to`.

**`handoff-runtime-read`** (universal): `RestController.php`, `Bootstrap.php`, `Runner.php`, and `RestControllerTest.php` were all re-read at runtime before authoring. The predecessor-output briefing line numbers for `findAffectedPagesByHandle` (~430) and the constructor shape (~52) were verified against current source.

**`out-of-scope-validation`** (universal): No `update_post_meta`, `wp_save_post_revision`, or `wp_update_post` calls were added to `RestController.php`. The forbidden patterns audit confirms zero hits.

**`agent-git-discipline`** (universal): No `git commit` was run. Orchestrator owns git operations.
