# Generator Result — skt-7-2

## What was implemented

The operator surface for `DemoImporter` (skt-7-1). A "Demo content" panel now renders on the
sections list admin page (`admin.php?page=sek-config`, `AdminPages::renderSectionsPage()`) — the
most natural home, since it's the top-level SEK landing page and already renders admin notices for
the other config actions. The panel reflects `DemoImporter::isImported()` directly:

- **Unseeded**: shows a single primary "Import demo content" button.
- **Already seeded**: shows "Re-import demo content" (secondary button) + "Remove demo content"
  (with a JS `confirm()` guard), so an operator never sees a naked "Import" that could silently
  double-seed.

Both buttons post to `admin-post.php` with a distinct nonce action (`sek_import_demo` /
`sek_remove_demo`). A new class, `SEK\DemoContentHandler`, owns the two `admin_post_*` handlers plus
the `admin_notices` callback that reports the outcome — mirroring `ConfigFormHandler`'s shape
exactly (nonce check → capability check → delegate to the service → redirect with a `notice=`
status). Neither handler runs any seed/remove logic inline; both call straight into
`DemoImporter::import()` / `DemoImporter::remove()`.

`DemoImporter::remove()` is reachable ONLY through `DemoContentHandler::handleRemove()`, which is
registered on `admin_post_sek_remove_demo` — there is no `switch_theme`, `deactivate_plugin`, or
`register_deactivation_hook` wiring anywhere, so removal never auto-fires (research §4 pitfall).

Because the redirect notice needed to carry structured data (created/removed counts, the showcase
page ID, or an error message) rather than a single string, `DemoContentHandler` hands the payload
across the redirect via a short-lived (60s) per-user transient (`sek_demo_notice_{user_id}`) keyed
off the `notice=` status, instead of stuffing it into the query string the way
`ConfigFormHandler`/`AdminPages` do for their single-string error messages. The transient is read
and deleted in the same `admin_notices` request that renders it.

The success notice reports the created/removed item count and, on import, a link to the seeded
Fieldwork page (via `get_permalink()`), so the notice is screenshot-useful per the task's
requirement.

Both starter-kit themes are supported identically and without any theme check: the panel, the
handlers, and `DemoImporter` itself operate through the shared `$configLoader` instance
(`section-editor-kit.php`'s single `ConfigLoader($theme_directory)`), which resolves to whichever
theme is currently active. I verified this live against the classic starter-kit theme currently
active on the docker site (see Reality-check below) — no theme-specific code exists in any of the
new/changed files.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php`
  (new) — `admin_post_sek_import_demo` / `admin_post_sek_remove_demo` handlers (nonce + `manage_options`
  capability check on both, in that order, before ever touching the service) and the
  `admin_notices` callback (`renderAdminNotice()`) that reads the per-user transient and renders the
  success/error notice. Screen-gated to `page=sek-config` only (the one page the button renders on).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php`
  — added an optional 4th constructor param `?DemoImporter $demoImporter = null` (backward compatible
  — existing single-arg test/call sites are untouched); added `renderDemoContentPanel()` (private),
  called from `renderSectionsPage()` right after `renderAdminNotices()`; renders nothing if no
  `DemoImporter` was injected.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`
  — moved the existing `$demoImporter = new \SEK\DemoImporter($configLoader);` instantiation earlier
  (before `$adminPages` is constructed, since `AdminPages` now takes it as a constructor arg); added
  `$demoContentHandler = new \SEK\DemoContentHandler($demoImporter);`; registered
  `admin_post_sek_import_demo`, `admin_post_sek_remove_demo`, and the `admin_notices` callback
  alongside the existing `admin_post_sek_create_config` / notice hooks.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php`
  — added a new "DemoContentHandler.php / AdminPages.php — demo-content import panel" section with
  the button labels, the JS-confirm copy, the singular/plural (`_n()`) imported/removed count
  messages, the already-imported message, the page-link label, and the generic action-failed
  message.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoContentHandlerTest.php`
  (new) — PHPUnit coverage for `DemoContentHandler`: nonce-missing / nonce-invalid / capability
  rejection on both handlers (each asserting the service method is never called on a bad nonce);
  successful delegation + redirect shape for import and remove; exception-path redirects to the
  `*_error` notices; `renderAdminNotice()` screen-gating (silent on other pages / unrelated notices)
  and content assertions for all four notice states, including the page-link rendering.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php`
  — added three tests: the panel is omitted when no `DemoImporter` is injected (the existing
  `setUp()`'s `TestableAdminPages` construction, unchanged); the panel shows only "Import demo
  content" when `isImported()` is false; the panel shows "Re-import demo content" + "Remove demo
  content" when `isImported()` is true.

## Deviations

- **Admin-page home**: the sections list page (`sek-config`), not a dedicated settings surface —
  chosen because it's the natural top-level landing page an operator sees, it already has the
  `renderAdminNotices()` pattern to extend, and it needed no new menu registration.
- **Capability**: `manage_options` on both handlers, per the task's explicit recommendation (not a
  deviation, but confirming the choice was made deliberately, not defaulted).
- **Notice-payload transport**: a per-user transient rather than an encoded query string (see "What
  was implemented" above) — the task didn't prescribe a transport mechanism, and the existing
  single-string `notice=error&message=...` convention doesn't extend cleanly to a structured
  created/removed-count + optional page-link payload without URL-encoding gymnastics that would be
  harder to audit than a 60-second transient. `ConfigFormHandler` / `AdminPages::handleCreateConfig`
  are untouched — this is additive, not a refactor of their pattern.
- **`DemoContentHandler` as a new class** rather than folding the handlers into `AdminPages.php` or
  `section-editor-kit.php` directly — the task's Boundaries section explicitly allowed "a small
  dedicated admin class following the `AdminPages` pattern"; I mirrored `ConfigFormHandler`'s shape
  (a small class whose only reason to exist is nonce/capability/redirect wiring around one service)
  rather than growing `AdminPages` (which is already large and owns rendering, not `admin_post_*`
  handling — none of its existing handlers live inline except `handleCreateConfig`, which predates
  `ConfigFormHandler`'s extraction).
- **"Re-import" button semantics**: per skt-7-1's contract, `DemoImporter::import()` is idempotent —
  calling it while already imported returns `already_imported: true` and performs no re-creation.
  The "Re-import demo content" label reflects the button's actual behavior under the hood (a safe
  no-op confirmation, not a genuine re-seed) — this is exactly the task's point 3 requirement ("does
  not offer a naked 'Import' that silently double-seeds"), not a functional gap. Verified live (see
  below): clicking it while seeded surfaces "Demo content is already imported — no changes were
  made."

## Lessons applied

The task's prescribed `lessons` array is empty — no lessons were prescribed for this task.

`handoff-runtime-read` (weight 5, index-listed) was applied even though not prescribed: per the
task prompt's explicit instruction, I read `DemoImporter.php` live at
`site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` and
`.context/praxis/specs/starterkit-themes/tasks/skt-7-1/handoffs/generator-result-1.md` (skt-7-1's
sole generator iteration — it passed on the first pass per `progress/index.yaml` session 43) rather
than trusting method-name/marker-key guesses from this task's prompt. This surfaced the authoritative
contract: `import(): array{page_id, created, already_imported}`, `remove(): array{attachments, posts,
terms, menus, users}` (keyed by entity type, each an `int[]` of deleted IDs — not a flat list), and
`isImported(): bool` backed by the `sek_demo_content_version` option (not a post meta key as the task
prompt's phrasing might have suggested) plus the `_sek_demo_content` marker meta on individual
entities. The `remove()` return shape (associative-by-type, not flat) is why
`DemoContentHandler::handleRemove()` sums counts with a `foreach ($removed as $ids)` rather than a
flat `count($removed)`.

## Reality-check (live verification)

Ran `make up` + `make test` (full free + premium PHPUnit suites: 544 + 257 tests, all green,
including the new `DemoContentHandlerTest.php` and the three new `AdminPagesTest.php` cases — no
pre-existing failures were introduced or left unaddressed), then drove the actual admin flow via
`agent-browser` against the live docker site (`sek.dev.tom-hopkins.com`, admin/admin):

1. Logged in, navigated to `admin.php?page=sek-config` — panel rendered with a single "Import demo
   content" button.
2. Clicked it — redirected back with `notice=demo_imported`; the rendered notice read "Demo content
   imported: 20 items created. View the Fieldwork page" with a working link to the seeded page.
   Panel now showed "Re-import demo content" + "Remove demo content".
3. Submitted the remove form directly via JS (agent-browser's Playwright backend auto-dismisses the
   native `confirm()` dialog rather than accepting it, so I bypassed only that native-dialog
   limitation — the form itself, including its real nonce field, was submitted unmodified) —
   redirected back with `notice=demo_removed`; the notice read "Demo content removed: 20 items
   deleted." Panel reverted to showing only "Import demo content".

`git status` at the end shows only the six files listed above changed/added — no stray theme edits,
no fixture corruption, no left-behind test artifacts.

## Coordination notes

None. This task consumes skt-7-1's `DemoImporter` service surface as read-only; no sibling task's
deliverable was touched.
