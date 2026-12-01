# Generator Result — rsh-1-1 (iteration 1)

## What was implemented

Raised the three site-wide global-section **write** routes (create, update/PATCH,
delete) in `SEKPro\RestController` from `edit_posts` to `manage_options`, added a
single greppable `manageOptionsPermission()` method mirroring the existing
`editPostsPermission()` in shape/doc convention, updated the two stale doc
comments that described "all seven global-sections routes use edit_posts" (the
class-level docblock and the section-header comment above the global-sections
route block) so they now describe the read/write capability split, and added
capability-divergence + non-regression PHPUnit tests pinning both halves of the
change.

While validating, I discovered and fixed a real (pre-existing, latent) test-isolation
bug in `RestControllerTest`: three call sites in the file (`registerFreshControllerWithRepo`
used by the H1a/H1b/H1c throwing-repo tests, and two `content-types-ranked`
custom-`ConfigLoader` tests) intentionally null `$GLOBALS['wp_rest_server']` and
`remove_all_actions('rest_api_init')` to isolate a one-off controller registration,
but never restore afterward. Because WordPress's REST dispatcher uses
first-registered-route-wins semantics for duplicate route registrations, any test
that runs *after* one of those isolation blocks silently dispatches against the
**stale** controller (e.g. the throwing-repo stub) instead of the normal
`$this->controller` the next test's `setUp()` believes it just registered. This was
invisible before my change only because the H1a/H1b/H1c tests happened to be the
last three tests declared in the file — nothing ran after them to observe the
corruption. Appending my new capability tests after the H1 section immediately
exposed it: `test_delete_global_section_succeeds_for_administrator` got a 500
(dispatched into the H1c throwing-repo stub's `delete()`) instead of 204. Per the
`test-failures-never-out-of-scope` lesson (weight 5), I fixed this in scope by
resetting `$GLOBALS['wp_rest_server']` and removing all `rest_api_init` actions at
the end of `tearDown()`, so every test's `setUp()` now always starts from a
genuinely clean REST server regardless of what a prior test did. This is a
test-infrastructure fix only — no production code changed as a result.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — Added `manageOptionsPermission()`; pointed create/update/delete's `permission_callback` at it; updated the class-level docblock and the global-sections section-header comment to describe the read/write capability split; added inline `⚠ manage_options — site-wide write, not edit_posts (rsh-1-1).` guard comments above each of the three changed route registrations. No other routes, handlers, or business logic touched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — Added a new "Capability hardening — manage_options vs edit_posts divergence (rsh-1-1)" test section (10 new tests: 3 reject/accept pairs for create/update/delete + 4 positive read tests for list/single-GET/resolve/usage). Also fixed `tearDown()` to reset `$GLOBALS['wp_rest_server']` and `remove_all_actions('rest_api_init')` so REST-server state never leaks between tests (see "What was implemented" — discovered via my new tests, fixed in scope).

## Capability before/after map

All seven `sek/v1` `global-sections` routes, in registration order:

| # | Route | Method | Before | After | Changed? |
|---|-------|--------|--------|-------|----------|
| 1 | `/global-sections` | GET (list) | `editPostsPermission` | `editPostsPermission` | No |
| 2 | `/global-sections` | POST (create, CREATABLE) | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 3 | `/global-sections/resolve` | POST (CREATABLE, but a read) | `editPostsPermission` | `editPostsPermission` | No |
| 4 | `/global-sections/(?P<id>…)` | GET (single-GET) | `editPostsPermission` | `editPostsPermission` | No |
| 5 | `/global-sections/(?P<id>…)` | PATCH (update, EDITABLE) | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 6 | `/global-sections/(?P<id>…)` | DELETE (DELETABLE) | `editPostsPermission` | `manageOptionsPermission` | **Yes** |
| 7 | `/global-sections/(?P<id>…)/usage` | GET (usage) | `editPostsPermission` | `editPostsPermission` | No |

Confirmed by a full-file grep of `editPostsPermission|manage_options|manageOptionsPermission`
against the live file after editing: exactly three `permission_callback` values
changed to `[$this, 'manageOptionsPermission']` (create, update, delete — lines
492, 587, 634 in the post-edit file), and the four reads (list, resolve,
single-GET, usage — lines 472, 549, 572, 656) remain on
`[$this, 'editPostsPermission']`. The other `editPostsPermission`-gated routes in
the same file (`usage/sections-ranked`, `usage/content-types-ranked`,
`sections/{handle}/usage`) are outside the `global-sections` route family and were
never in scope; they are untouched by construction. The clipboard routes and
`render-content` live in the free plugin's `RestController.php`, a file this task
never opened.

## Migrations/apply defense-in-depth decision

**Decision: no code change — the existing `manage_options` gate on `migrations/apply`
already makes an added `edit_post($id)` check redundant.** Read the live route
registration (`register_rest_route(self::NAMESPACE, '/migrations/apply', …)`) and
its shared `$manageOptionsPermission` inline closure (both still present, unchanged
by this task) plus `handleMigrationsApply()`: the route's `permission_callback` is
already the closure at `current_user_can('manage_options')` — the *entire* endpoint
is admin-only regardless of which `post_id` is targeted in the request body. Adding
a per-object `edit_post($id)` check on top would only matter if a caller *without*
`manage_options` could reach the handler at all, which the route-level gate already
forecloses. Research §4 independently confirms this: "Migrations writes are
`manage_options` (admin), so no meaningful IDOR." An administrator is, by
WordPress's capability model, expected to be able to edit any post on the site
(`edit_others_posts` is implied for the `administrator` role), so an `edit_post($id)`
check would not even narrow the admin's effective reach — it would be a no-op
authorization layer sitting behind an already-sufficient blanket check. I did not
add it.

## Test contract

Ten new tests in `RestControllerTest.php`, in a new "Capability hardening" section:

**Reject half (writes, editor → 403):**
- `test_create_global_section_rejects_editor_with_only_edit_posts`
- `test_update_global_section_rejects_editor_with_only_edit_posts`
- `test_delete_global_section_rejects_editor_with_only_edit_posts` (also asserts the row is untouched after the 403)

**Accept half (writes, administrator → success):**
- `test_create_global_section_succeeds_for_administrator` (201)
- `test_update_global_section_succeeds_for_administrator` (200)
- `test_delete_global_section_succeeds_for_administrator` (204)

**Reads-still-accept half (editor → 2xx, non-regression):**
- `test_list_global_sections_still_accepts_editor_with_edit_posts_only` (200)
- `test_get_one_global_section_still_accepts_editor_with_edit_posts_only` (200)
- `test_resolve_global_sections_still_accepts_editor_with_edit_posts_only` (200)
- `test_get_global_section_usage_still_accepts_editor_with_edit_posts_only` (200)

All ten dispatch through `rest_get_server()->dispatch()` per the canonical harness
idiom, using `self::factory()->user->create(['role' => 'editor'])` +
`wp_set_current_user($editorId)` for the reject/positive-read cases (editors have
`edit_posts` but not `manage_options`) and rely on `setUp()`'s default
administrator for the accept cases. Request bodies are valid enough to reach the
permission gate (e.g. create/update send well-formed JSON bodies; the assertion is
on capability, not payload correctness).

## Validation run

- **Docker preflight**: both stacks were already up (`make ps` showed `sek_premium_*` and `sek_free_*` containers `Up`; `make isAccessible` returned `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`). I did not run `make up` and therefore did not run `make down` afterward (nothing to tear down that I brought up).
- **`make test`**: ran twice. First run (before the tearDown fix) showed the free suite green (607 tests, 3190 assertions, 1 skipped) and the premium suite red with exactly one failure — `test_delete_global_section_succeeds_for_administrator` got 500 instead of 204, root-caused to the test-isolation gap described above. After the `tearDown()` fix, re-ran `make test`: **free suite 607 tests / 3190 assertions passing (1 skipped, pre-existing and unrelated); premium suite 291 tests / 1549 assertions all passing.** Both suites green, no baseline-red pass-through, no test skipped or weakened to reach green.
- PHP-only change; no bundle rebuild required (PHP-FPM reads source at request time). I did not touch React/TypeScript source. I did not run the browser role-matrix — that is the evaluator's job per the task boundary.

## Deviations

One deviation: the in-scope fix to `RestControllerTest::tearDown()` (REST-server /
`rest_api_init` hook reset) was not anticipated by the task prompt, but is required
by `test-failures-never-out-of-scope` (weight 5) — the alternative (silently
reordering my new tests to avoid running after the H1 section, or leaving the
failure as "pre-existing/baseline") would have hidden a genuine test-isolation
defect rather than fixing it. No production route/handler code was touched by this
fix; it is scoped entirely to the test file's `tearDown()`. Everything else in the
task (capability seam, three route callback changes, migrations/apply decision,
ten new tests) followed the task prompt exactly.

## Lessons applied

- **`premium-suite-default-test`** (weight 2): ran plain `make test` (no
  `WP_TESTS_LOAD_SEK_PRO` opt-in flag set manually) and confirmed via the Makefile
  invocation shown in the run output that it unconditionally runs the premium
  suite alongside the free suite. Both suites' results are reported above; the
  premium suite was not gated behind anything.
- **`acceptance-criteria`** (weight 4): the ten-test contract explicitly covers
  both halves of the raise for all three writes (editor-rejected AND
  admin-accepted) plus the reads-still-accept positive half for all four
  unaffected routes — a reject-only test set on the writes would have passed even
  if the raise had also, incorrectly, caught one of the four reads; the positive
  read tests are what would have caught that regression.
- **`test-failures-never-out-of-scope`** (weight 5, not originally prescribed on
  this task but load-bearing during validation): the premium-suite failure
  surfaced by my own new tests was fixed in scope (the `tearDown()` REST-server
  reset) rather than deferred, reordered around, or classified as baseline noise.
