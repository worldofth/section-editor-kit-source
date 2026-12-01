# Generator Result: Nav Active State Fix (cev2-6.5-5)

## Status: Complete

## What Was Implemented

### Problem
When navigating to the edit page (`wce-config-edit`), the WordPress admin sidebar lost its active/highlighted state because the page is registered as a hidden orphan page (no `parent_slug`). WordPress did not know which menu item to highlight.

### Solution
Added two public filter callback methods to `AdminPages` and hooked them in `registerMenu()`:

- **`filterParentFile(string $parentFile): string`** — When the current screen is `admin_page_wce-config-edit`, returns `wce-config` (the top-level Config Editor menu) so the menu group stays open. All other screens return the original value unchanged.

- **`filterSubmenuFile(?string $submenuFile): ?string`** — When the current screen is `admin_page_wce-config-edit`, returns the correct submenu slug based on the `type` query parameter:
  - `type=content-type` → `wce-config-content-types` (highlights Content Types)
  - anything else → `wce-config` (highlights Sections)
  - All other screens return the original value unchanged.

The filter callbacks are registered in `registerMenu()` via `add_filter('parent_file', [$this, 'filterParentFile'])` and `add_filter('submenu_file', [$this, 'filterSubmenuFile'])`.

**Key design decision**: callbacks are extracted into named public methods (not anonymous closures) so they can be tested directly and so WordPress can identify them for `has_filter()` checks.

### Files Modified

- `/site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — added `filterParentFile()` and `filterSubmenuFile()` public methods; hooked them in `registerMenu()`
- `/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — added 8 new test methods covering all filter scenarios

### Tests Added

All 8 new tests pass alongside the full existing test suite (299 tests, 1105 assertions, 0 failures):

1. `test_filter_parent_file_returns_wce_config_on_edit_page_for_section` — section type returns `wce-config`
2. `test_filter_parent_file_returns_wce_config_on_edit_page_for_content_type` — content-type also returns `wce-config`
3. `test_filter_parent_file_returns_original_value_on_other_screens` — non-edit screens pass through
4. `test_filter_submenu_file_returns_wce_config_for_section_edit` — section edit highlights Sections submenu
5. `test_filter_submenu_file_returns_content_types_for_content_type_edit` — content-type edit highlights Content Types submenu
6. `test_filter_submenu_file_defaults_to_sections_when_no_type_param` — missing `type` param defaults to sections
7. `test_filter_submenu_file_returns_original_value_on_other_screens` — non-edit screens pass through
8. `test_register_menu_hooks_nav_active_state_filters` — verifies both filters are registered after `registerMenu()`

### Acceptance Criteria Verification

- When editing a section, `filterSubmenuFile()` returns `wce-config` → "Sections" sidebar item highlighted
- When editing a content type, `filterSubmenuFile()` returns `wce-config-content-types` → "Content Types" highlighted
- The edit page `parent_slug` remains `null` → page does NOT appear as visible menu entry
- All existing admin page tests continue to pass

### Constraint Respected
The edit page registration (`add_submenu_page(null, ...)`) was not changed. The `parent_slug` remains `null`, keeping the page hidden from the sidebar.
