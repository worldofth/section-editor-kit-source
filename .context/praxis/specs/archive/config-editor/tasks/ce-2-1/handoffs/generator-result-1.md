# Generator Result: ce-2-1 — Render edit/create page with React editor mount

## What was implemented

Added a `renderEditPage()` method (and supporting private `renderEditorPage()` helper, plus `renderCreatePage()`) to the `AdminPages` class. These render a WordPress admin form containing the `.cf-section-editor` container with the same DOM structure as `MetaBox::render()` — a `data-config` script tag, a hidden `wce_config_data` input, and a `.cf-section-editor__root` div — but intentionally without the `data-cms` script tag, so the React app mounts in config-editor mode.

A hidden submenu page (`wce-config-edit`) was registered in `registerMenu()` with `null` as the parent, making it accessible by URL but invisible in the nav menu.

The edit URLs in the sections and content types list tables were updated to point to `wce-config-edit?type=...&path=...` instead of the old in-page `action=edit` pattern.

The `admin_enqueue_scripts` hook in `wp-component-editor.php` was refactored to detect config editor screens (via `str_contains($screen->id, 'wce-config-edit')`) and enqueue the React assets there too. The `script_loader_tag` ESM module filter was preserved and applies on both post and config editor screens.

Nine new tests were added to `AdminPagesTest.php` covering: capability checks on `renderEditPage()`, editor container DOM structure, file data loading for edit mode, empty initial values for create mode, form nonce/hidden input presence, and edit URL wiring in both list tables. Two existing tests were updated to match the new URL pattern (edit links no longer use `action=edit`; they use `page=wce-config-edit&path=`).

## Files changed

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — Added `registerMenu()` hidden submenu, `renderEditPage()`, `renderCreatePage()`, `renderEditorPage()` private helper; updated edit URLs in section and content type list tables.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Extended `admin_enqueue_scripts` callback to also enqueue assets on config editor screens.
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — Added 9 new tests; updated 2 existing tests for changed edit URL pattern; extended `tearDown()` to unset `$_GET['type']` and `$_GET['path']`.

## Deviations

**Edit URL pattern**: The task prompt said to use `&type=section&path=...` for the edit URL. The existing list tables used `action=edit&file=...` as an in-page action. I replaced the in-page `action=edit` flow with the new hidden edit page URL throughout, since the hidden page is now the correct destination. The `handleAction()` private method was not affected (it only processes `delete` and `duplicate`).

**`renderCreatePage()` implementation**: Implemented as a standalone public method that delegates to the private `renderEditorPage()` helper, rather than calling `renderEditPage()` with a null path. This keeps the public API clean and makes testing simpler.

No other deviations from the task plan.

## Lessons applied

**fix-all-errors**: Two existing tests (`test_render_sections_page_shows_action_links`, `test_render_content_types_page_shows_action_links`) were asserting `action=edit` in the rendered output, which no longer holds after the edit URL change. Rather than leaving these broken, they were updated to assert the new URL shape (`page=wce-config-edit`, `path=`). All 204 tests pass.
