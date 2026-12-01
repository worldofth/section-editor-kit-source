# Generator: Nav Active State Fix

You are a generator fixing the WordPress admin sidebar navigation active state for the config editor's edit pages. When a user navigates to the edit page for a section or content type, the sidebar menu loses its active/highlighted state because the edit page is registered as an orphaned page.

## Problem

In `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (line ~47), the edit page is registered with `parent_slug` set to `null`:

```php
add_submenu_page(
    null,
    'Edit Configuration File',
    'Edit Configuration File',
    'manage_options',
    'wce-config-edit',
    [$this, 'renderEditPage']
);
```

When `parent_slug` is `null`, WordPress treats this as a hidden page that doesn't belong to any menu section. When a user navigates to this page, WordPress doesn't know which sidebar menu item to highlight.

The correct parent depends on the `type` query parameter:
- `type=section` → parent should be `wce-config` (Sections page)
- `type=content-type` → parent should be `wce-config-content-types` (Content Types page)

## What to Implement

Use the WordPress `parent_file` filter to dynamically set the correct parent menu when on the edit page. Add this in the `registerPages()` method or as a separate method hooked to `parent_file`:

```php
add_filter('parent_file', function (string $parentFile): string {
    $screen = get_current_screen();
    if ($screen && $screen->id === 'admin_page_wce-config-edit') {
        $type = $_GET['type'] ?? 'section';
        if ($type === 'content-type') {
            return 'wce-config-content-types';  // or whatever the parent slug is
        }
        return 'wce-config';
    }
    return $parentFile;
});
```

You may also need to hook `submenu_file` to highlight the correct submenu item:

```php
add_filter('submenu_file', function (?string $submenuFile) {
    $screen = get_current_screen();
    if ($screen && $screen->id === 'admin_page_wce-config-edit') {
        $type = $_GET['type'] ?? 'section';
        if ($type === 'content-type') {
            return 'wce-config-content-types';
        }
        return 'wce-config';
    }
    return $submenuFile;
});
```

**Important**: Read the actual code first — the exact screen ID and parent slugs may differ from the examples above. Specifically:
1. Read `AdminPages.php` `registerPages()` to get the actual menu slugs used in `add_menu_page()` and `add_submenu_page()` calls
2. Navigate to the edit page in the browser (or check WordPress docs) to confirm the screen ID format for hidden submenu pages
3. Only then implement the filters with the verified values

### Tests

- Update or add PHP tests verifying that the `parent_file` and `submenu_file` filters return the correct values for section and content-type edit pages.
- Browser test: Navigate to the edit page for a section, verify the "Sections" menu item in the sidebar is highlighted. Navigate to a content-type edit page, verify "Content Types" is highlighted.

### Key Constraint

Do not change the edit page's `parent_slug` to a non-null value — it should remain hidden from the menu. Only use WordPress filter hooks to set the active state dynamically.

### Acceptance Criteria

- When editing a section, the "Sections" sidebar menu item is highlighted
- When editing a content type, the "Content Types" sidebar menu item is highlighted
- The edit page does NOT appear as a visible entry in the sidebar menu
- All existing admin page tests pass

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
