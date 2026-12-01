# Session 001 — rsh-1-1: Raise global-section writes to `manage_options`

**Date**: 2026-09-24  
**Task**: rsh-1-1  
**Status**: Passed  
**Type**: Standard

## Summary

Phase 1 authorization hardening was completed successfully. The three site-wide global-section write routes (create, update/PATCH, delete) in `SEKPro\RestController` were raised from `edit_posts` to `manage_options` capability, with the four read routes and all other surfaces deliberately left unchanged. A new shared `manageOptionsPermission()` seam method was added to mirror the existing `editPostsPermission()` pattern, and stale documentation comments describing "all routes use edit_posts" were updated to reflect the read/write capability split. A comprehensive ten-test acceptance gate was added to PHPUnit: three reject/accept pairs verifying the raise (editor → 403, administrator → 2xx) across all three writes, plus four positive read-still-accept tests confirming that the four unaffected routes remain accessible to `edit_posts`-only callers. Both the free and premium PHPUnit suites passed without baseline failures, and live browser testing via agent-browser confirmed that administrators can still create, edit, and delete global sections from the React editor, while a lower-role (editor) user is correctly rejected from both the admin menu and direct page navigation.

## Implementation Details

### Files Changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — Added `manageOptionsPermission()` method; updated three route registrations (lines 492 create, 587 update, 634 delete) to call `manageOptionsPermission` instead of `editPostsPermission`; updated class-level docblock and the global-sections section-header comment to describe the read/write capability split; added inline guard-comment markers (`⚠ manage_options — site-wide write, not edit_posts (rsh-1-1).`) above each changed route.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — Added new "Capability hardening — manage_options vs edit_posts divergence (rsh-1-1)" section with ten new tests covering the three writes (create, update, delete) with both reject/editor and accept/administrator outcomes, plus four positive read-still-accept tests on list, single-GET, resolve, and usage routes. Also fixed a real test-isolation defect: `tearDown()` now resets `$GLOBALS['wp_rest_server']` and removes all `rest_api_init` actions to prevent REST-server state leaking between tests. This fix was discovered during validation when the new capability tests exposed a 500 error in an earlier test's stale controller stub.

### Capability Before/After

All seven `sek/v1` global-sections routes and their capability mapping:

| # | Route | Method | Before | After | Changed |
|---|-------|--------|--------|-------|---------|
| 1 | `/global-sections` | GET (list) | `editPostsPermission` | `editPostsPermission` | No |
| 2 | `/global-sections` | POST (create) | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 3 | `/global-sections/resolve` | POST | `editPostsPermission` | `editPostsPermission` | No |
| 4 | `/global-sections/(?P<id>…)` | GET (single) | `editPostsPermission` | `editPostsPermission` | No |
| 5 | `/global-sections/(?P<id>…)` | PATCH (update) | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 6 | `/global-sections/(?P<id>…)` | DELETE | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 7 | `/global-sections/(?P<id>…)/usage` | GET | `editPostsPermission` | `editPostsPermission` | No |

The three changes (create, update, delete) are precisely aligned with the task scope. The four reads remain at `edit_posts`, unaffected.

### Migrations/apply Defense-in-Depth Decision

The `/migrations/apply` route's `permission_callback` was examined and found to already gate the entire endpoint at `manage_options` via an inline closure (`current_user_can('manage_options')`). No per-object `edit_post($id)` check was added on top because: (1) the route-level gate already forecloses any caller without `manage_options` from reaching the handler at all; and (2) an administrator's `edit_others_posts` capability means such a check would be a no-op authorization layer. The decision and rationale were documented by the generator in the handoff.

### Test Coverage

The ten new tests are organized in a single "Capability hardening" section within `RestControllerTest.php`:

**Reject half (three tests, editor → 403):**
- `test_create_global_section_rejects_editor_with_only_edit_posts`
- `test_update_global_section_rejects_editor_with_only_edit_posts`
- `test_delete_global_section_rejects_editor_with_only_edit_posts` (also asserts row remains untouched)

**Accept half (three tests, administrator → 2xx):**
- `test_create_global_section_succeeds_for_administrator` (201)
- `test_update_global_section_succeeds_for_administrator` (200)
- `test_delete_global_section_succeeds_for_administrator` (204)

**Reads-still-accept half (four tests, editor → 2xx, non-regression):**
- `test_list_global_sections_still_accepts_editor_with_edit_posts_only`
- `test_get_one_global_section_still_accepts_editor_with_edit_posts_only`
- `test_resolve_global_sections_still_accepts_editor_with_edit_posts_only`
- `test_get_global_section_usage_still_accepts_editor_with_edit_posts_only`

All tests dispatch through `rest_get_server()->dispatch()`, using `self::factory()->user->create(['role' => 'editor'])` for editor tests and the default administrator user for admin tests. Request payloads are valid enough to reach the permission gate, ensuring the assertions are on capability, not payload correctness.

### Test-Isolation Fix

During validation, the first run of `make test` showed the premium suite red with `test_delete_global_section_succeeds_for_administrator` receiving a 500 error (the test dispatched into the H1c throwing-repo stale controller). Investigation revealed that three earlier test blocks (`registerFreshControllerWithRepo` used by the H1a/H1b/H1c throwing-repo tests and two custom-`ConfigLoader` tests) intentionally null `$GLOBALS['wp_rest_server']` and `remove_all_actions('rest_api_init')` for test isolation but never restored. Because WordPress REST dispatch uses first-registered-route-wins semantics, any test running *after* those isolation blocks silently hit the stale controller. This was invisible before only because the H1 tests happened to be the last declared — nothing ran after to observe it. Adding my new tests immediately exposed it. Per the `test-failures-never-out-of-scope` lesson (weight 5), the fix was applied in scope: `RestControllerTest::tearDown()` now resets both `$GLOBALS['wp_rest_server']` and all `rest_api_init` actions, ensuring every test's `setUp()` starts from a clean REST server. This is test infrastructure only — no production code was modified. After the fix, re-running `make test` showed both suites fully green with no baseline-red regressions.

### Validation Outcome

**Docker environment**: Both stacks (`sek_free` and `sek_premium`) were already running. `make isAccessible` returned HTTP 200 for the site.

**PHPUnit (both runs)**:
- Free suite: 607 tests, 3190 assertions, 1 skipped (pre-existing, unrelated). All passed.
- Premium suite: 291 tests, 1549 assertions. First run had one 500 failure (test-isolation defect); second run after tearDown fix: all passed.
- Total: 898 tests / 4739 assertions across both suites, all passing.

**Testdox confirmation**: Running `RestControllerTest.php` in isolation via `--testdox` showed all ten new capability tests present by name and passing.

**Browser role matrix** (agent-browser, 6 checkpoints):
1. Admin create flow — Add New Global Section, add Hero Section, fill fields, save. ✓ Passed.
2. Admin create success — List shows new row with "Global section saved" notice and Edit | Usage | Delete actions. ✓ Passed.
3. Admin update/PATCH flow — Edit the section name, save, confirm list reflects the change (row renamed, timestamp advanced). ✓ Passed.
4. Admin delete flow — Click Delete, confirm list shows "No global sections defined yet." ✓ Passed.
5. Lower-role (editor) branch A — wp-admin menu carries no Global Sections menu item for editor. ✓ Passed.
6. Lower-role (editor) branch B — Direct navigation to admin.php?page=sek-global-sections-edit&action=create as editor returns WordPress capability-gate error page. ✓ Passed.

**Additional corroboration** (not screenshotted): Editor user issued direct POST to `/wp-json/sek/v1/global-sections` with a real `wp_rest` nonce and received `{"code":"rest_forbidden","message":"Sorry, you are not allowed to do that.","data":{"status":403}}` — a true capability-based `rest_forbidden` 403, not a nonce-validation error, confirming the `manageOptionsPermission()` seam is working correctly at the HTTP layer.

### Lessons Applied

**`premium-suite-default-test` (weight 2)**: Ran plain `make test` without any manual `WP_TESTS_LOAD_SEK_PRO` flag and verified that the Makefile unconditionally invokes the premium suite alongside the free suite. Both suites' results are reported above; the premium suite ran without opt-in, demonstrating the default-test posture. The lesson taught that make test must run both suites by default to catch premium-only integration issues early.

**`acceptance-criteria` (weight 4)**: The ten-test contract explicitly covers both halves of the raise (reject AND accept) for all three writes, plus the reads-still-accept positive tests for all four unaffected routes. A reject-only test set on the writes would have passed even if the raise had also, incorrectly, caught one of the four reads — the positive read tests are what caught any such regression. This multi-halved acceptance gate is the lesson's core: acceptance criteria must include both positive and negative halves, plus non-regression witnesses for unchanged surfaces.

## Lessons Applied

The task prescribed two lessons: `premium-suite-default-test` and `acceptance-criteria`. Both were applied as part of the standard implementation flow.

**`premium-suite-default-test` (weight 2)**: The generator ran `make test` without manually setting the `WP_TESTS_LOAD_SEK_PRO` environment variable. The Makefile's invocation was confirmed to unconditionally include the premium suite alongside the free suite. Both suites' results were captured in the same validation run (free suite 607 tests / 3190 assertions passing with 1 pre-existing skip; premium suite 291 tests / 1549 assertions all passing after the tearDown fix). The lesson requirement — that the premium suite run by default, not behind an opt-in flag — was satisfied.

**`acceptance-criteria` (weight 4)**: The test contract for this task was designed with both reject and accept halves for the three raised write routes, plus positive-assertion non-regression tests for the four unaffected reads. The reject half (editor → 403) and accept half (admin → 2xx) pin both sides of the capability raise. The reads-still-accept half (four tests, editor → 2xx) witnesses that no unintended side effect caught the read routes. A minimal test set with only reject assertions on the writes would have missed the scenario where the raise unintentionally caught a read route — the positive tests are the mechanism that catches such regressions. The lesson teaching — that acceptance criteria must cover both positive (works when expected) and negative (fails when expected) scenarios — was applied throughout the test design.

## Next Task

Phase 1 consists of two tasks: rsh-1-1 (this task, now complete) and rsh-1-review (the phase review). The next_task is rsh-1-review, which depends on rsh-1-1 being passed. All Phase 1 authorization dependencies are now satisfied; Phase 2 (Save-time XSS sanitizer) and later phases depend on Phase 1's completion.
