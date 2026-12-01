## Session 22 - 2026-02-25T15:00:00Z

### Task: wi-6-1 - Create PostMeta PHP class
**Status**: passed
**Complexity**: 1hr

### What was done

Created the `PostMeta` PHP class at `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` to handle WordPress post meta registration, saving, and loading for component editor section data. The class provides three methods: `register()` registers the `_cf_sections` meta key as a string field for all post types via `register_post_meta` with an empty post type string (WordPress convention for applying to all types), `save(int $postId)` handles persistence from `$_POST['cf_sections']` with full security checks, and `load(int $postId)` retrieves saved data with a `'[]'` fallback.

The save method implements the standard WordPress save flow: nonce verification against `cf_sections_save`, autosave and revision guards, capability check via `current_user_can('edit_post', $postId)`, and JSON validation via `json_decode` plus `json_last_error()`. Notably, the raw value is passed through `wp_unslash` but not `sanitize_text_field`, which would destroy JSON structure by stripping angle brackets and encoded entities.

Updated `MetaBox.php` to accept `PostMeta` as a constructor dependency so that `render()` now calls `$this->postMeta->load($post->ID)` instead of hardcoding `'[]'`. The main plugin file `wp-component-editor.php` was updated to instantiate `PostMeta`, wire the `init` and `save_post` hooks, and pass the instance into all `MetaBox` constructor calls (in `add_meta_boxes`, `edit_form_after_title`, and `admin_enqueue_scripts` callbacks).

### Decisions Made

The meta key is registered with an empty string post type, which is the WordPress convention for applying meta registration globally rather than repeating it per post type. This aligns with how ConfigLoader already resolves configs per post type at render time.

JSON validation uses `json_decode` followed by `json_last_error()` rather than a regex or schema validator. This is the minimal viable check that prevents corrupted data from being saved while keeping the save path fast.

The `PostMeta` class is injected into `MetaBox` rather than being called statically, maintaining the dependency injection pattern established by `ConfigLoader` in wi-5-3.

### Validations

No validations were defined for this task (empty validations array in the task definition). The implementation is PHP code that runs within the WordPress runtime and cannot be validated by the project's Node.js toolchain.

### Learnings

This is the first task in Phase 6 (Data Persistence) and establishes the pattern for how the plugin handles post meta. The nonce field name `cf_sections_nonce` and action `cf_sections_save` will need a corresponding `wp_nonce_field` call in the MetaBox render output, which is likely covered in a subsequent task. The hidden input for `cf_sections` data also needs to be rendered; the current render method outputs the container div and config JSON but the form field for saving data back will need to be added.

### Next action

Continue with the next task in Phase 6, which will likely involve rendering the nonce and hidden form fields in the meta box output so that the save flow has the expected POST data to work with.
