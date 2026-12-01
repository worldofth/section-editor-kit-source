# Generator: ConfigFormHandler class for form submission processing

You are a generator implementing a new PHP class for the WP Component Editor plugin. This class processes form submissions from the config editor — handling create, update, and path-change operations with full security verification.

## Task

Create `ConfigFormHandler.php` in the plugin's `includes/` directory, integrate it into the plugin's hook registration system, and write PHPUnit tests. The class handles POST submissions from the config editor's edit/create forms, verifying security credentials, validating input, delegating file operations to `ConfigFileManager`, and redirecting back with admin notices.

## Context Loading

Read these files before starting implementation:

1. `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` — The security pattern to follow exactly. Lines 19-48 show the nonce verification (`wp_verify_nonce`), capability check (`current_user_can`), and JSON validation (`json_decode` + `json_last_error`) pattern. Your `handleSubmission()` method must follow this same three-step security gate.

2. `site/web/app/plugins/wp-component-editor/tests/PostMetaTest.php` — Test patterns for security checks. Shows how to test nonce verification failure, capability rejection, and valid submission flows in `WP_UnitTestCase`.

3. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — The file manager class created in ce-1-1. Your class receives this as a constructor dependency and delegates all file operations to it.

4. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — The plugin's main file. Lines 24-29 for instantiation pattern, lines 36-58 for hook registration. Your class must be added to both sections.

5. `site/web/app/plugins/wp-component-editor/composer.json` — Namespace and autoload config. Use the `WCE\` namespace (PSR-4, lines 14-16).

## Class Design

### Namespace and Location

- File: `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
- Namespace: `WCE`
- Class: `ConfigFormHandler`

### Constructor

Receives `ConfigFileManager` instance. Stores it as a private property.

### Form Submission Handler

`handleSubmission(): void` — Hooked to `admin_post_wce_save_config` action.

This method processes the POST form submission from the config editor's edit/create page. The form (rendered by `AdminPages` in Phase 2) includes:
- A hidden `action` field with value `wce_save_config` (routes to this handler via WordPress `admin_post_{action}`)
- A nonce field named `wce_config_nonce_field` with action `wce_config_nonce`
- A hidden input `wce_config_data` containing the JSON representation of the config
- A hidden input `wce_config_path` containing the file path (relative to scoped directory)
- A hidden input `wce_config_type` with value `section` or `content-type`
- A hidden input `wce_config_action` with value `create` or `update`
- A hidden input `wce_config_original_path` (present only for updates where the path changed)

#### Security Gate (follow PostMeta.php lines 19-48 exactly)

1. **Nonce verification**: `wp_verify_nonce($_POST['wce_config_nonce_field'], 'wce_config_nonce')`. If verification fails, `wp_die('Security check failed.')`.

2. **Capability check**: `current_user_can('edit_themes')`. If the user lacks the capability, `wp_die('Insufficient permissions.')`.

3. **JSON validation**: `json_decode($_POST['wce_config_data'], true)` followed by `json_last_error() !== JSON_ERROR_NONE` check. If invalid JSON, redirect back with an error notice.

#### Operation Logic

After the security gate passes:

1. Read `wce_config_action` to determine operation type.

2. **Create**: Validate that `wce_config_path` does not already exist (to prevent accidental overwrites). Call `ConfigFileManager::writeFile($path, $data)` to create the new file.

3. **Update**: Call `ConfigFileManager::writeFile($path, $data)` to overwrite the existing file. If `wce_config_original_path` is present and differs from `wce_config_path`, the file path changed — call `ConfigFileManager::renameFile($originalPath, $path)` first, then write to the new path.

4. Catch `\InvalidArgumentException` from `ConfigFileManager` (thrown on path validation failure) and redirect with an error notice.

#### Redirect

After successful operation, redirect back to the appropriate list page:
- For sections: `admin_url('admin.php?page=wce-config&notice=saved')`
- For content types: `admin_url('admin.php?page=wce-config-content-types&notice=saved')`

Use `wp_safe_redirect()` followed by `exit`.

For errors, redirect to the same list page with `&notice=error&message={url-encoded-message}`.

#### Admin Notices

Provide a static method or hook that `AdminPages` can call to display notices based on the `notice` query parameter. Use `add_action('admin_notices', ...)` to render success/error notices when the `notice` parameter is present on config editor pages.

## Plugin Integration

Modify `wp-component-editor.php` to instantiate and hook `ConfigFormHandler`:

1. Add instantiation following the pattern at lines 24-29 (construct with `ConfigFileManager` instance)
2. Hook `handleSubmission` to `admin_post_wce_save_config` following the pattern at lines 36-58

Read the file carefully before editing. Note that ce-1-2 will have already modified this file to add `AdminPages` — your edits must coexist with those changes. Run `git diff` or read the current file state to see ce-1-2's additions before making your own.

## Test Requirements

Create `site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php`.

Use `WP_UnitTestCase` as the base class. Mock `ConfigFileManager` for all tests.

### Test Cases

Test nonce verification:
- Simulate a POST without a valid nonce
- Verify the handler rejects the request (expect `wp_die` or equivalent)

Test capability rejection:
- Set up a user without `edit_themes` capability
- Simulate a POST with valid nonce but insufficient permissions
- Verify the handler rejects the request

Test JSON validation:
- Simulate a POST with invalid JSON in `wce_config_data`
- Verify the handler redirects with an error notice

Test create flow:
- Simulate a valid POST with `wce_config_action=create`
- Verify `ConfigFileManager::writeFile()` is called with the correct path and decoded data
- Verify redirect to success URL

Test update flow:
- Simulate a valid POST with `wce_config_action=update`
- Verify `ConfigFileManager::writeFile()` is called with correct arguments
- Verify redirect

Test path change flow:
- Simulate a valid POST with `wce_config_action=update` and `wce_config_original_path` differing from `wce_config_path`
- Verify `ConfigFileManager::renameFile()` is called before `writeFile()`
- Verify redirect

Test path validation failure:
- Mock `ConfigFileManager::writeFile()` to throw `\InvalidArgumentException`
- Verify the handler catches it and redirects with an error notice

Test config type routing:
- Verify sections redirect to `wce-config` page
- Verify content types redirect to `wce-config-content-types` page

## Lessons to Apply

**acceptance-criteria**: Your tests must verify the actual security behaviour, not just that methods are called. The nonce test must confirm the request is rejected (not just that nonce verification runs). The capability test must confirm the request is rejected for unprivileged users. The create/update tests must verify the correct `ConfigFileManager` method is called with the correct arguments, not just "no exception thrown."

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
4. Lessons applied — for each prescribed lesson (acceptance-criteria), how it influenced your decisions
