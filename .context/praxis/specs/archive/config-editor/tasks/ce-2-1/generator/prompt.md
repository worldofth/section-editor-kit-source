# Generator: Render edit/create page with React editor mount

You are a generator implementing the mount integration for the config editor. Your task adds a `renderEditPage()` method to the `AdminPages` class so that editing or creating a config navigates to a page where the React editor mounts using the same DOM contract as the content editor. You also extend the asset enqueuing conditional to include config editor screens.

This is a PHP-only task. No React code changes are needed — the React app already discovers `.cf-section-editor` containers and mounts automatically.

## Context Loading

Read these files before starting:

1. `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` — the DOM contract to replicate (lines 22-59). The config editor page must produce the same HTML structure: a `.cf-section-editor` container wrapping a `data-config` script tag, a hidden input, and a `.cf-section-editor__root` div. The key difference: **no `data-cms` script tag** (the config editor has no CMS data context — no post ID, no REST nonce, no capabilities).

2. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — the plugin bootstrap file. **Important**: Phase 1 tasks (ce-1-1, ce-1-2, ce-1-3) have already modified this file to add `ConfigFileManager`, `AdminPages`, and `ConfigFormHandler` instantiation and hook registration. **Read the current file state before making any edits.** Do not assume the original file content. The `admin_enqueue_scripts` hook (originally lines 58-90) needs its screen conditional extended to also trigger on config editor page slugs.

3. `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` — the asset loading class (lines 18-60). You reuse `AssetLoader::enqueue()` as-is. No modifications needed to this class.

4. `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — the admin pages class created by ce-1-2. Read the current state to understand the existing methods (list pages, menu registration, delete/duplicate handlers). You will add `renderEditPage()` and `renderCreatePage()` methods here.

5. `src/main.tsx` — React mount expectations (lines 23-91). The app looks for `.cf-section-editor` containers, reads `data-config` JSON, reads the hidden input value, optionally reads `data-cms` JSON, then mounts into `.cf-section-editor__root`. When `data-cms` is absent, the `WordPressProvider` wrapper is skipped (see `src/App.tsx:140-142`).

6. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — created by ce-1-1. You'll call `readFile()` to load existing config data for the edit page.

## Implementation

### 1. Add `renderEditPage()` to AdminPages

Add a method that renders a WordPress admin form wrapping the editor container. The form must:

- Use `<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">` for standard WordPress admin POST handling
- Include a nonce field: `wp_nonce_field('wce_config_nonce', 'wce_config_nonce_field')`
- Include hidden inputs for: `action` (value `wce_save_config`), `wce_config_type` (section or content-type), `wce_config_path` (file path for edit, empty for create)
- Include the `.cf-section-editor` container with the same DOM structure as MetaBox::render():
  ```
  <div class="cf-section-editor">
    <script type="application/json" data-config>{config JSON}</script>
    <input name="wce_config_data" type="hidden" value='{initial values JSON}'>
    <div class="cf-section-editor__root"></div>
  </div>
  ```
- Include a submit button: `<input type="submit" class="button button-primary" value="Save Config">`
- Wrap everything in a `.wrap` div with a page title (`<h1>`)

**For edit**: Load existing YAML via `ConfigFileManager::readFile($path)` and `json_encode()` as the hidden input's initial value. The config script tag should contain a minimal test config for now — the real meta-config comes in Phase 3.

**For create**: The hidden input value is `'{}'`. Same test config in the script tag.

**Test config** (hardcoded for now, replaced by real meta-config in Phase 3):
```php
$testConfig = json_encode([
    'fields' => [
        ['label' => 'Label', 'handle' => 'label', 'type' => 'text'],
        ['label' => 'Handle', 'handle' => 'handle', 'type' => 'text'],
    ]
], JSON_HEX_TAG | JSON_HEX_AMP);
```

### 2. Add `renderCreatePage()` to AdminPages

Similar to `renderEditPage()` but with empty initial values and no file path. The page title should indicate creation ("Create New Section" or "Create New Content Type" depending on context). Can share implementation with `renderEditPage()` via a private helper or just call `renderEditPage()` with null path.

### 3. Wire edit/create URLs in AdminPages

The list page table rows (created by ce-1-2) should have Edit links pointing to the edit page. Add URL generation for:
- Edit: `admin_url('admin.php?page=wce-config-edit&type=section&path=' . urlencode($path))`
- Create: `admin_url('admin.php?page=wce-config-edit&type=section&action=create')`

Register the edit page as a hidden submenu page (no menu item, accessible by URL):
```php
add_submenu_page(
    null,  // no parent = hidden page
    'Edit Config',
    'Edit Config',
    'edit_themes',
    'wce-config-edit',
    [$this, 'renderEditPage']
);
```

### 4. Extend asset enqueuing

In `wp-component-editor.php`, the `admin_enqueue_scripts` hook currently returns early if `$screen->base !== 'post'`. The config editor pages will have a different screen base (WordPress generates screen IDs from the menu slug, typically something like `admin_page_wce-config-edit`).

Update the conditional to also allow config editor screens. The cleanest approach: check if the screen ID contains the config editor page slug, or maintain an array of allowed screen bases.

**Important**: The same ESM module `script_loader_tag` filter (lines 76-89 originally) must also apply on config editor screens. This filter transforms the script tag to use `type="module"` and strips the `?ver=` query string. Without it, the React app won't load as an ES module.

### 5. Write PHP tests

Add tests in `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (or extend the existing test file if ce-1-2 created it). Test:

- `renderEditPage()` produces output containing `.cf-section-editor`, `data-config`, hidden input, and `__root` div
- `renderEditPage()` with a valid file path includes the file's data in the hidden input
- `renderCreatePage()` produces output with empty hidden input value
- Capability check on the edit page (unauthorized users get `wp_die`)

Follow the existing test patterns: `WP_UnitTestCase`, `ob_start()`/`ob_get_clean()` for output capture, factory methods for WP objects.

## Predecessor Awareness

Phase 1 tasks have already:
- **ce-1-1**: Created `ConfigFileManager.php` and `ConfigFileManagerTest.php`
- **ce-1-2**: Created `AdminPages.php` with menu registration, list page rendering, and `AdminPagesTest.php`. Modified `wp-component-editor.php` to add instantiation and hook registration.
- **ce-1-3**: Created `ConfigFormHandler.php` and `ConfigFormHandlerTest.php`. Modified `wp-component-editor.php` to add form handler instantiation and hook registration.

**Read the current state of all files you plan to edit before making changes.** Do not assume original file contents — they have been modified by prior tasks.

## Boundaries

You do not modify any React code (no changes to `src/` directory). The React app mounts unchanged — you only provide the correct HTML structure and enqueue its assets.

You do not create the real meta-config YAML — that is Phase 3. Use the hardcoded test config for now.

## Lessons

**fix-all-errors**: If you encounter pre-existing validation errors when running tests or other checks, fix them in the same pass. Do not leave errors unfixed because they predate your changes.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

Return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description of the changes
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions
