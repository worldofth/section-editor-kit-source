# Generator: AdminPages class with menu registration and data tables

You are a generator implementing a new PHP class for the WP Component Editor plugin. This class registers WordPress admin menu pages and renders data tables for managing YAML config files.

## Task

Create `AdminPages.php` in the plugin's `includes/` directory, integrate it into the plugin's hook registration system, and write PHPUnit tests. The class provides the admin UI layer: menu registration, data tables listing discovered configs, action links for CRUD operations, and an empty state when `.wce.yml` is missing.

## Context Loading

Read these files before starting implementation:

1. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — The plugin's main file. Lines 24-29 show the class instantiation pattern (classes are constructed and stored). Lines 36-58 show the hook registration pattern (methods are hooked via `add_action`). Your class must be instantiated and hooked following this exact pattern.

2. `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` — Existing admin rendering patterns. Shows how the plugin renders admin output with WordPress conventions. Use this as a reference for HTML output style and capability checking patterns.

3. `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — Section data structure. The `loadSections()` return format (lines 178-216) shows what properties are available for table columns (handle, label, category, etc.). `loadPostTypes()` at lines 218-237 shows the content-type data shape.

4. `site/web/app/plugins/wp-component-editor/tests/MetaBoxTest.php` — PHP test patterns for admin output. Shows how to use `ob_start()`/`ob_get_clean()` for output capture testing, and how to test admin page rendering.

5. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — The file manager class created in ce-1-1. Your class receives this as a constructor dependency and calls its methods for listing, deleting, and duplicating configs.

6. `site/web/app/plugins/wp-component-editor/composer.json` — Namespace and autoload config. Your class uses the `WCE\` namespace (PSR-4, lines 14-16).

## Class Design

### Namespace and Location

- File: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- Namespace: `WCE`
- Class: `AdminPages`

### Constructor

Receives `ConfigFileManager` instance. Stores it as a private property.

### Menu Registration

`registerMenu(): void` — Hooked to `admin_menu` action.

- Register a top-level menu page via `add_menu_page()`:
  - Page title: "WCE Config Editor"
  - Menu title: "Config Editor"
  - Capability: `edit_themes`
  - Menu slug: `wce-config`
  - Callback: renders the sections list page (the default sub-page)
  - Icon: `dashicons-editor-code`

- Register two sub-menu pages via `add_submenu_page()`:
  - "Sections" — slug: `wce-config` (same as parent, so it becomes the default), callback: `renderSectionsPage()`
  - "Content Types" — slug: `wce-config-content-types`, callback: `renderContentTypesPage()`

Both sub-pages require `edit_themes` capability.

### Sections List Page

`renderSectionsPage(): void` — Renders the sections data table.

If `ConfigFileManager::isConfigured()` returns false, render the empty state instead (see below).

Otherwise, call `ConfigFileManager::listSections()` to get discovered configs. Render a table showing:
- Columns: Handle, Label, Category, File Path
- Row actions: Edit (link to edit page), Duplicate (action link with nonce), Delete (action link with nonce)
- "Add New" button at the top of the page

Use `WP_List_Table` for the table implementation. If `WP_List_Table` proves problematic during implementation (it is marked `@access private` in WordPress core), fall back to a simple HTML table using WordPress admin CSS classes (`widefat`, `striped`, `fixed`) for consistent styling. The plan explicitly allows this fallback.

Action link URLs:
- Edit: `admin.php?page=wce-config&action=edit&file={encoded-path}&_wpnonce={nonce}`
- Duplicate: `admin.php?page=wce-config&action=duplicate&file={encoded-path}&_wpnonce={nonce}`
- Delete: `admin.php?page=wce-config&action=delete&file={encoded-path}&_wpnonce={nonce}`
- Add New: `admin.php?page=wce-config&action=create`

For Delete actions, add a JavaScript `confirm()` dialog via an `onclick` attribute: `onclick="return confirm('Are you sure you want to delete this config?')"`.

For Duplicate and Delete actions that arrive via GET:
- Verify the nonce via `wp_verify_nonce()` with action `wce_config_action`
- Check `edit_themes` capability via `current_user_can()`
- Delegate to `ConfigFileManager::duplicateFile()` or `ConfigFileManager::deleteFile()`
- Redirect back to the list page with an admin notice via `add_settings_error()` + `set_transient()`, then `wp_redirect()`

### Content Types List Page

`renderContentTypesPage(): void` — Same pattern as sections but calls `ConfigFileManager::listPostTypes()`. Table columns: Filename, File Path. Same action links pattern.

### Empty State

When `ConfigFileManager::isConfigured()` returns false, both list pages render a notice with setup instructions. Display a WordPress admin notice (`notice notice-warning`) containing:

- A heading explaining that `.wce.yml` was not found in the active theme
- An example `.wce.yml` config block the developer can copy:
  ```
  sections: resources/views/blocks
  post-types: config/post-types
  ```
- A brief instruction to create this file in the active theme's root directory

### Admin Notices

After Duplicate and Delete actions redirect back to the list page, display success/error notices. Use the `admin_notices` hook with `get_transient()` to retrieve and display the notice, then `delete_transient()` to clear it.

## Plugin Integration

You must modify `wp-component-editor.php` to instantiate and hook `AdminPages`:

1. Add instantiation following the pattern at lines 24-29 (construct `AdminPages` with the `ConfigFileManager` instance)
2. Add hook registration following the pattern at lines 36-58 (hook `registerMenu` to `admin_menu`)

Read the file carefully before editing to understand where to add the new code without disrupting existing registrations.

## Test Requirements

Create `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`.

Use `WP_UnitTestCase` as the base class. You will need to mock `ConfigFileManager` since its test environment (temp directories) is separate.

### Test Cases

Test menu registration:
- After calling `registerMenu()`, verify the menu page and sub-menu pages are registered (use `$GLOBALS['menu']` and `$GLOBALS['submenu']` or WordPress functions to check)

Test capability checks:
- Verify that a user without `edit_themes` capability cannot access the pages

Test sections table rendering:
- Mock `ConfigFileManager::listSections()` to return fixture data
- Capture output from `renderSectionsPage()`
- Assert the table contains expected column headers and row data
- Assert action links are present with correct URLs and nonces

Test content types table rendering:
- Same pattern as sections but with `listPostTypes()` mock data

Test empty state rendering:
- Mock `ConfigFileManager::isConfigured()` to return false
- Capture output from `renderSectionsPage()`
- Assert the empty state notice is rendered with the example `.wce.yml` config

Test delete action:
- Mock the nonce verification and capability check
- Verify `ConfigFileManager::deleteFile()` is called with the correct path
- Verify redirect occurs

Test duplicate action:
- Similar to delete but verify `ConfigFileManager::duplicateFile()` is called

## Lessons to Apply

**fix-all-errors**: If you encounter any pre-existing test failures or validation errors when verifying your work, fix them in the same pass. Do not leave errors unfixed with "not my task" reasoning.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff` or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

## On Retry

If this is a retry, the previous attempt's changes are already on disk as unstaged modifications. Do not start from scratch. Read the error output carefully, identify the specific issues, and make targeted fixes. Run `git diff` to see what was already changed. Fix all validation errors, even pre-existing ones.

## Output

When finished, write a process reflection to `handoffs/process-reflection-generator.md` using the format in `.claude/templates/handoff/process-reflection.md`.

Then return a summary following the generator result handoff format:

1. What was implemented — concise description of the changes
2. Files changed — list of file paths with brief descriptions
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for each prescribed lesson (fix-all-errors), how it influenced your decisions
