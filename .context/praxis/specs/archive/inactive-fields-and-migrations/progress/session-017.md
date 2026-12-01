# Session 17 — 2026-05-15

## Task: ifm-6-1 — REST endpoints — preview / apply / apply-all with auth and PHPUnit coverage

**Status**: passed
**Complexity**: 4hr
**Iterations**: 1

## What was implemented

Four new REST endpoints were added to the `wce/v1` namespace in `RestController.php`:

- **`GET /wce/v1/migrations/preview`** — accepts `?section=<handle>` or `?content-type=<handle>` (mutually exclusive), enumerates affected published posts, runs each migration rule through `Runner::migrateAfterReconcile` per-rule, and returns `{ pending_changes: PendingChange[], failures: [] }`. Section scope uses `GlobalSectionsRepository::findAffectedPagesByHandle`; content-type scope uses `get_posts`.
- **`POST /wce/v1/migrations/apply`** — accepts `post_id`, `rule`, `scope`, and optional `value_override`. Resolves the scope config, reads `_wce_data`, invokes the Runner with the single rule, and returns `{ preview_only: true, post_id, transformed: { values, lostValues }, failures }`. No post-meta write (ifm-6-3 territory).
- **`POST /wce/v1/migrations/apply-all`** — accepts `scope`, enumerates all affected posts, runs the full migration rule set, and returns `{ preview_only: true, scope, processed, failed, results: [...] }`. No post-meta write.

The constructor was extended with `?ConfigLoader $configLoader = null` as a fourth parameter to enable dependency injection of the ConfigLoader. Bootstrap.php was updated to pass the existing instance. All four routes use `current_user_can('manage_options')` for auth gating.

A PHPUnit test class with 13 test methods was created at `tests/Migrations/RestEndpointsTest.php` covering happy-path, auth-rejection (unauthenticated + editor-role insufficient), and scope-discriminator validation (both-present and neither-present rejections). A unique thirteenth test verifies the `PendingChange.pathTo` omission invariant for delete rules.

## Files changed

**New**:
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — PHPUnit test class (13 test methods, WCEPro\Tests\Migrations namespace).

**Modified**:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Added `use WCE\ConfigLoader` import, `private ?ConfigLoader $configLoader` property, extended constructor with fourth parameter, four migration route registrations in `register()` method, and handler methods plus private helper methods.
- `site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` — Updated `RestController` instantiation to pass `$configLoader` as fourth argument.

## Validation results

| Check | Status | Details |
|-------|--------|---------|
| `php-test` | passed | Free suite: 404 tests, 1313 assertions. Premium suite: 195 tests, 749 assertions. All tests passed on iteration 1. |
| `npm run build` | passed | `✓ built in 2.88s`. No TypeScript errors or asset pipeline friction. |
| `--testdox` discovery | passed | 13 test methods discovered with meaningful names (no generic "with data set #N" patterns). All auth-rejection scenarios covered. |
| `type-check` | not-applicable | No TypeScript changes in this task. |
| `lint` | not-applicable | No TypeScript changes in this task. |
| `test` (Vitest) | not-applicable | No TypeScript changes in this task. |
| `browser` | not-applicable | No UI flows tested in this task; ifm-6-2 owns the admin page end-to-end validation. |

## Deviations

**1. `remove_all_actions('rest_api_init')` in test setUp**

Description: `setUp()` calls `remove_all_actions('rest_api_init')` before registering the stub controller. This pattern was not mentioned in the prompt and was discovered during iteration as an integration-testing fix.

Reason: The premium Bootstrap registers the real `RestController` (with a real `ConfigLoader` that returns null for test handles `hero`/`page`) at `plugins_loaded → rest_api_init`. Without clearing the action queue, WordPress REST uses the Bootstrap's handler (first-registered wins for same route+method), returning 404 for all happy-path tests. Clearing the action queue and creating a fresh `WP_REST_Server` is the minimal, clean fix — it is an integration-testing discipline, not a production-code change.

Pre-approved at task-creation time: no

Budget counted: no (single setUp pattern, discovered and fixed inline as integration-test infrastructure).

Why this deviation matters for ifm-6-review and downstream: The setUp pattern is a local testing adaptation that does not impact REST endpoint contracts, auth gates, or the scope boundary between ifm-6-1's dry-run apply handlers and ifm-6-3's write integration. It is a test-infrastructure detail flagged for awareness but has no cross-task implications. ifm-6-2's integration-test pattern (mounting the real admin page over these endpoints) may require similar setUp adjustments if the live WordPress context collides with endpoint registration in the test harness.

**2. Thirteen test methods instead of exactly twelve**

Description: The test class has 13 methods (integration-sites.md requires minimum 12). The thirteenth is `test_preview_delete_rule_omits_path_to`, which verifies the `PendingChange.pathTo` omission invariant for delete rules.

Reason: The `PendingChange` shape from the spec (FR-11) explicitly states "pathTo MUST be omitted from the JSON output when the rule is a delete rule." This is a load-bearing invariant (the React island must handle the absence of `pathTo` on delete rules) that deserves its own dedicated test. Adding it ensures the delete-rule path through `buildPendingChange` is independently pinned and the invariant is explicitly verified rather than implicitly assumed.

Pre-approved at task-creation time: no (prompted for minimum 12; 13 exceeds minimum without exceeding scope)

Budget counted: no (thirteenth test is a scope-affirming addition that strengthens the audit trail without incrementing budget deviation count).

Why this deviation matters for ifm-6-review and downstream: The explicit test documents the delete-rule pathTo omission as a load-bearing contract. When ifm-6-review audits the REST endpoint response shapes (Appendix B), this test serves as the anchor for the delete-rule form. ifm-6-2 will rely on this invariant when wiring the React island's response-shape destructuring; the test provides evidence that the invariant is enforced.

**3. Private helper methods in RestController for path traversal**

Description: `pathExistsInArray`, `getValueAtPath`, `setValueAtPath`, `removeValueAtPath`, `parseScopeString`, `resolveScopeResources`, `buildPendingChange`, `readPostEditorData`, and `collectPreviewEntriesForPost` were added as private methods to `RestController`.

Reason: The prompt does not address the extraction of path helpers. Rather than duplicating Runner's private path-traversal logic or making Runner's internals public, lightweight private helpers that mirror the contract were added to the controller. These are controller-local and not exposed publicly. They encapsulate the request-handling logic without leaking implementation details.

Pre-approved at task-creation time: no (prompt is silent on helper extraction).

Budget counted: no (private method extraction is a code-organization detail that does not alter the endpoint contract or the scope boundary between this task and ifm-6-3).

Why this deviation matters for ifm-6-review and downstream: The private helper methods are implementation scaffolding. They live inside RestController and are not API surface — ifm-6-2 (the admin page that calls the endpoints) is oblivious to their existence. ifm-6-3 (the write integration) may choose to refactor them or inline them when replacing the `preview_only: true` envelope. The deviation is internal; the external contract (route + args + auth + response shape) is unaffected.

## Lessons applied

**`wp-cross-plugin-hook-contract` (weight 3)**: The `use WCE\ConfigLoader` import is the only cross-plugin import in `RestController.php` — free→premium direction, correct. No `WCEPro\…` symbols are imported from the free plugin. The evaluator's forbidden-patterns audit (`rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/`) returned zero hits, confirming the boundary. The constructor injection pattern keeps the dependency explicit and testable.

**`premium-suite-default-test` (weight 2)**: `RestEndpointsTest` is discovered automatically by `make test` without per-class env-var gating. `--testdox` discovery confirmed all 13 methods are discovered and named meaningfully. The `WP_TESTS_LOAD_WPCE_PRO=1` flag is only used in the Makefile's premium suite invocation — not added to any test method as an opt-in gate. This affirms the discipline that new premium tests run unconditionally under `make test`.

**`host-vs-container-path-discipline` (weight 3)**: The stub `ConfigLoader` in `RestEndpointsTest.php` is constructed with `/tmp` as `$themeDir` — `/tmp` exists inside the container. No YAML fixture files are read from any host-relative path. No hardcoded `/var/www/html/` paths appear in `RestEndpointsTest.php`. The test infrastructure respects the Docker mount topology.

**`test-failures-never-out-of-scope` (universal, weight 5)**: The initial integration-test failure (404 from Bootstrap route collision) was diagnosed and fixed inline rather than passed through with a caveat. The `remove_all_actions('rest_api_init')` pattern was the correct fix and was applied to both `setUp()` and one anomalous test method that initially required specialized handling. No baseline test failures were passed to the evaluator.

**`handoff-runtime-read` (universal)**: `RestController.php` (954 lines), `Bootstrap.php`, `Runner.php`, and `RestControllerTest.php` were all re-read at runtime before authoring. The predecessor-output briefing line numbers for `findAffectedPagesByHandle` (~430) and the constructor shape (~52) were verified against current source.

**`out-of-scope-validation` (universal)**: No `update_post_meta`, `wp_save_post_revision`, or `wp_update_post` calls were added to `RestController.php`. The forbidden patterns audit confirms zero hits on all three write functions.

**`agent-git-discipline` (universal)**: No `git commit` was run during task execution. The orchestrator owns git operations.

## Cross-task continuity

**ifm-6-2 dependency**: The admin page (ifm-6-2) will consume these four endpoints. The React island will fetch `GET /wce/v1/migrations/preview` on mount to populate the pending-changes list and POST to `/apply` / `/apply-all` on user action. The response shapes returned by the handlers (with `preview_only: true` envelopes on apply/apply-all) are the contract that ifm-6-2's response-shape destructuring will depend on.

**ifm-6-3 dependency**: `handleMigrationsApply` and `handleMigrationsApplyAll` both return `preview_only: true` envelopes. When ifm-6-3 lands, it will replace the dry-run response with actual `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post()` integration. The tests in `RestEndpointsTest` assert on `preview_only: true` and the transformed shape only — they will need tightening once ifm-6-3 lands to assert on post-meta state persistence.

**ifm-6-review scope**: The review will audit (per the prompt's Step 1 > "This paragraph is the cross-task signal"):
- **Appendix B (REST endpoint contract)**: routes, auth, args, response shapes — the four routes, manage_options gating on all, args validation (mutually-exclusive section/content-type on preview, post_id+rule+scope on apply, scope on apply-all), response envelope shapes.
- **Appendix A (write-path scope strict-separation)**: no write functions in this task's diff — confirmed by forbidden-patterns audit (zero hits on `update_post_meta`, `wp_save_post_revision`, `wp_update_post`).
- **Appendix E (free/premium boundary audit)**: `use WCEPro` audit on free-plugin tree returned zero hits; only cross-plugin import is `use WCE\ConfigLoader` (free→premium, correct direction).
- **Discipline affirmation**: `premium-suite-default-test` confirmed; new `RestEndpointsTest` runs unconditionally under `make test` with 13 named methods, zero env-var gates.

## Next action

ifm-6-2 (admin page registration + React island) is the next task in Phase 6's pipeline. It will depend on these four endpoints and wire them into the admin page UI. The React island will consume the response shapes documented in this task's handlers.

---
