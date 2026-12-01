# Generator: Filename/Path Editing

You are a generator implementing filename/path editing for sections and content types in the config editor. Currently, neither the section editor nor the content-type editor allows users to change the file path or filename. The PHP infrastructure for file renaming already exists and is fully tested — only the UI and the hidden input wiring are missing.

## Predecessor Output

### PHP Infrastructure (already exists)

- **`ConfigFileManager::renameFile()`** (`site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`, line ~280): Accepts `$oldPath`, `$newPath`, and `$type`. Moves the file within the scoped directory. Fully implemented and tested.

- **`ConfigFormHandler::handleSubmission()`** (`site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`, lines 74-77): Already checks if `$originalPath !== $path` and calls `renameFile()` when they differ. The `$originalPath` comes from `$_POST['wce_config_original_path']`.

- **`ConfigFormHandlerTest.php`** (lines 250-297): Tests for the rename flow already exist — they POST both `wce_config_path` (new) and `wce_config_original_path` (old).

### What's Missing

- **`AdminPages::renderEditorPage()`** (`site/web/app/plugins/wp-component-editor/includes/AdminPages.php`, line ~227): Emits `wce_config_path` as a hidden input but does NOT emit `wce_config_original_path`. Without this, the form handler has no reference path for rename detection.

- **React editors**: Neither the section editor (via `App` component) nor `ContentTypeEditor` has a path/filename input field. Users have no way to see or change the current filename.

## What to Implement

### 1. PHP: Emit `wce_config_original_path` hidden input

In `AdminPages.php` `renderEditorPage()`, after the existing `wce_config_path` hidden input (line ~227), add:

```php
echo '<input type="hidden" name="wce_config_original_path" value="' . esc_attr($path) . '">';
```

This preserves the original path at page load. If the user changes the path via the React input, only `wce_config_path` gets updated — the form handler then sees the difference and calls `renameFile()`.

### 2. PHP: Make `wce_config_path` writable from React

Currently `wce_config_path` is a hidden input set server-side. Change it to be updatable from React: give it a known `id` attribute (e.g., `id="wce_config_path"`) so the React side can find and update it when the user changes the filename.

### 3. React: Add a path input to the section editor

Add a "File Path" input to the section editor. The section editor uses `App` → `TopLevelFields` → `FieldRenderer` to render form fields. The approach:

- Add the path field to the PHP meta-config in `AdminPages.php`, similar to how cev2-6.5-1 adds metadata fields. Add a field definition like:
  ```php
  ['label' => 'File Path', 'handle' => '_filePath', 'type' => 'text', 'description' => 'Path relative to the sections directory (e.g., content-22.yaml)']
  ```
  Use a `_filePath` handle (underscore prefix) to signal this is a form-level property, not a YAML config property.

- Pre-populate the initial value: In the `initialValues` passed to the editor, include `_filePath` set to the current `$path` value.

- Sync to the hidden input: When the path field changes, update the `wce_config_path` hidden input's value via a DOM query (`document.getElementById('wce_config_path')`). This needs a small piece of custom logic — either a useEffect in App that watches for `_filePath` changes in the values record, or a small wrapper component.

- The ConfigTransformer should ignore `_filePath` (it's not a YAML property). Since `editorToConfig()` only copies specific named keys (`label`, `handle`, `templatePath`, etc.), the underscore-prefixed field is naturally excluded.

### 4. React: Add a path input to the ContentTypeEditor

Add the same path input to `ContentTypeEditor.tsx`. Since ContentTypeEditor manages its own state (not using the App/TopLevelFields pipeline), add a simple text input for the file path that syncs to the `wce_config_path` hidden input.

### 5. Tests

- Update `AdminPagesTest.php` to verify `wce_config_original_path` is emitted in the edit page HTML.
- Add React tests verifying the path input renders, pre-populates, and syncs to the hidden input on change.
- Browser test: edit a section, change the filename, save, verify the file was renamed on disk (old path gone, new path exists with correct content).

### Key Constraints

- The path input should appear at the TOP of the form, before metadata fields and the fields list.
- For content-type editing, the path is especially important because the filename determines which post type the config applies to.
- The `wce_config_original_path` hidden input must NOT be updatable from React — it preserves the original path for rename detection.

### Acceptance Criteria

- Both section and content-type editors show the current file path in an editable input
- Changing the path and saving renames the file on disk (old path removed, new path created)
- The original path is preserved in a separate hidden input for rename detection
- Creating a new config shows an empty path field
- All existing rename tests continue to pass

## Lessons

Read `.claude/lessons/acceptance-criteria.md` and apply it: the browser test must verify the actual file rename on disk, not just that the form submitted.

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
