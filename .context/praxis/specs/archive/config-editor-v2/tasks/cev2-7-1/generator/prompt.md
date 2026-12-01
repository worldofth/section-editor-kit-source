# Generator: Interactive .wce.yml Creation Form

You are a generator implementing a PHP form that replaces the static empty-state message in the WCE Config Editor with an interactive `.wce.yml` creation form. When no `.wce.yml` exists in the active theme, users currently see a static notice telling them to manually create the file. You are replacing that with a form they can submit directly from the admin UI.

## What to Build

### 1. Replace `renderEmptyState()` in AdminPages.php

The current method at `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (line 407) renders a static warning notice with instructions to manually create `.wce.yml`. Replace the method body with an HTML form.

**Form lifecycle**: This form is a one-time setup UI. After submission, the handler writes `.wce.yml` and redirects back to the same page. On reload, `isConfigured()` (ConfigFileManager line 72) returns `true`, so the early-return guard at lines 117-119 / 180-182 skips `renderEmptyState()` entirely — the form disappears and the configured editing UI appears instead.

The form must contain:

- A `<form>` element with `method="post"` and `action="<?php echo esc_url(admin_url('admin-post.php')); ?>"`
- A hidden input `<input type="hidden" name="action" value="wce_create_config">`
- A nonce field via `wp_nonce_field('wce_create_config_nonce', 'wce_create_config_nonce_field')` — note: the action string `wce_create_config_nonce` is intentionally distinct from the existing save flow's `wce_config_nonce` (used in ConfigFormHandler) and from any delete/duplicate nonces. Each form handler needs its own unique nonce action.
- Two text inputs with labels:
  - **Sections Directory** — `name="wce_sections_dir"`, default value `resources/views/blocks`
  - **Post-Types Directory** — `name="wce_post_types_dir"`, default value `config/post-types`
- A submit button: `<input type="submit" class="button button-primary" value="Create Configuration">`
- Wrap in `<div class="wrap">` with a heading and brief explanatory text

Follow the existing form pattern in `renderEditorPage()` — the form HTML starts at line 274 (the `<form method="post">` tag), wrapped in a `<div class="wrap">` with an `<h1>` heading (lines 271-272). Match the existing page structure used by `renderSectionsPage()` (line 125: `<div class="wrap">`, `<h1>`, content) for consistency. Standard WordPress admin form styling — no custom CSS needed.

### 2. Create the Form Handler

Add a new public method `handleCreateConfig()` to `AdminPages.php` (or to a new handler class if you judge that cleaner — but the simplest approach is adding it to AdminPages since this is a one-off form). The handler must:

**Security checks (in this order):**
1. Verify the nonce: `wp_verify_nonce($_POST['wce_create_config_nonce_field'], 'wce_create_config_nonce')` — `wp_die()` on failure
2. Check capability: `current_user_can('manage_options')` — `wp_die()` on failure

**Input processing:**
3. Read and sanitize both directory paths from `$_POST` using `sanitize_text_field(wp_unslash(...))`
4. Validate paths — reject:
   - Empty strings
   - Absolute paths (starting with `/`)
   - Paths containing `..` segments
   - Paths containing null bytes or control characters
   - Paths that are just `.` or `~`
   
   This mirrors the safety checks in `ConfigFileManager::validatePath()` (line 305). On validation failure, redirect back with an error notice using the same `redirectWithError()` pattern from `ConfigFormHandler` (e.g., `wp_safe_redirect(admin_url('admin.php?page=wce-config&notice=error&message=' . urlencode($msg))); exit;`).

**File creation:**
5. Build the `.wce.yml` content as an array: `['sections' => $sectionsDir, 'postTypes' => $postTypesDir]`
6. Write using Symfony YAML: `\Symfony\Component\Yaml\Yaml::dump($config)` — do NOT use manual string concatenation. The Symfony YAML component is already available (used by ConfigFileManager).
7. Write to `get_template_directory() . '/.wce.yml'` using `file_put_contents()`. Check the return value — if it returns `false`, redirect with a permission error message.
8. Create the directories if they don't exist:
   - `get_template_directory() . '/' . $sectionsDir` — `mkdir($dir, 0755, true)` (recursive)
   - `get_template_directory() . '/' . $postTypesDir` — `mkdir($dir, 0755, true)` (recursive)
   - Directory creation failures are non-fatal (the directories might already exist or be created later)

**Redirect:**
9. After successful creation, redirect back to the config editor page with a success notice. Use `wp_safe_redirect()` followed by `exit`. Build the redirect URL using `admin_url('admin.php?page=wce-config&notice=config_created')`.

### 3. Register the Hook

In `site/web/app/plugins/wp-component-editor/wp-component-editor.php`, register the form handler:

```php
add_action('admin_post_wce_create_config', [$adminPages, 'handleCreateConfig']);
```

Add this near the existing `admin_post_wce_save_config` hook registration (around line 43).

### 4. Add Success Notice

In `AdminPages.php`, update `renderAdminNotices()` (around line 422) to handle the `config_created` notice value:

```php
} elseif ($notice === 'config_created') {
    echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__('.wce.yml created successfully. Your configuration directories are ready.') . '</p></div>';
}
```

### 5. Write PHPUnit Tests

Create tests for the form handler in the existing test directory. Test:

- **Success path**: Valid paths → file written with correct YAML content, directories created, redirect to success URL
- **Nonce failure**: Missing/invalid nonce → `wp_die()` called
- **Capability failure**: User without `manage_options` → `wp_die()` called
- **Path validation**: Absolute paths rejected, `..` segments rejected, empty paths rejected
- **File write failure**: Mock `file_put_contents` returning false → redirect with error notice

Follow the existing test patterns in the project. Use `WP_UnitTestCase` as the base class. For redirect interception, use `add_filter('wp_redirect', ...)` to capture the redirect URL and prevent actual redirection.

## Reference Files to Read

Before writing any code, read these files to understand existing patterns:

1. `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — the class you're modifying. Pay attention to:
   - `renderEmptyState()` (line 407) — you're replacing the method body
   - `renderSectionsPage()` (line 109) — page structure pattern (`<div class="wrap">`, `<h1>`, content)
   - `renderEditorPage()` (line 246) — form rendering pattern; the `<form>` tag starts at line 274
   - `renderAdminNotices()` (line 422) — notice handling pattern for success/error notices
   - `isConfigured()` early-return guards (lines 117-119 and 180-182) — understand the lifecycle
   - The class constructor and dependencies
2. `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` — existing form handler pattern (nonce verification at line 22, capability check at line 30, redirect with error via `redirectWithError()`)
3. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — `validatePath()` (line 305) for path validation pattern, `isConfigured()` (line 72) for how config detection works
4. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — hook registration pattern (line 43)
5. `site/web/app/themes/sage/.wce.yml` — the target file format (two keys: `sections` and `postTypes`)

## Boundaries

- This is PHP-only. No React, no TypeScript, no JavaScript changes.
- Do not modify ConfigFileManager or ConfigFormHandler — the new handler is self-contained.
- Do not change the `.wce.yml` format or add new keys to it.
- Do not add WordPress admin menu items — the empty state already appears on existing pages.
- The form is server-side rendered HTML. No React mounting needed.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description of the changes
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `handoff/process-reflection.md`.
