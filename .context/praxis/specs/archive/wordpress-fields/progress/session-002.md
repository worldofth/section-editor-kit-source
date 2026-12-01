## Session 2 - 2026-02-26T00:15:00Z

### Task: wf-1-2 - Inject CMS runtime data as a data-cms script tag in MetaBox render
**Status**: passed
**Complexity**: 30min

### What was done

Added a `<script type="application/json" data-cms>` tag to the MetaBox render output in `site/web/app/plugins/wp-component-editor/includes/MetaBox.php`. This tag injects CMS runtime data that the frontend WordPress provider will consume. The `$cmsData` array contains three keys: `restUrl` from `rest_url()`, `nonce` from `wp_create_nonce('wp_rest')`, and a `capabilities` object with four boolean flags derived from `current_user_can()` calls for `upload_files`, `edit_theme_options`, `list_users`, and `edit_posts`. The JSON is encoded with `JSON_HEX_TAG | JSON_HEX_AMP` flags to safely embed inside a script tag.

Added a PHPUnit test `test_render_includes_cms_data_script_tag` in `site/web/app/plugins/wp-component-editor/tests/MetaBoxTest.php`. The test creates an administrator user via the WordPress test factory, sets it as the current user, renders the meta box, then extracts the JSON from the `data-cms` script tag using a regex. It validates the presence and types of all three top-level keys and confirms all four capability flags exist as booleans.

### Decisions Made

- Used `JSON_HEX_TAG | JSON_HEX_AMP` encoding flags to prevent script injection when embedding JSON inside HTML script tags. This follows the same safe-embedding pattern used by the existing `data-config` script tag.
- Placed the `data-cms` script tag immediately after the existing `data-config` tag, keeping all serialized data grouped together before the hidden input and root div.
- Tested with an administrator role to ensure all four capabilities resolve to `true`, making the assertions straightforward while covering the full code path.

### Validations
- Type-check: PASS
- Tests: PASS (832 tests, 56 files)

### Learnings

- The `data-cms` tag follows the same `<script type="application/json">` pattern as `data-config`, establishing a convention where the MetaBox render output contains multiple JSON script tags that the React frontend parses on mount. Future WordPress-specific data can extend this same pattern.
- The four capability flags (`upload_files`, `edit_theme_options`, `list_users`, `edit_posts`) map directly to the permission gates needed by media fields, menu fields, user fields, and post object fields respectively in the upcoming provider implementation.

### Next action

- Proceed to wf-1-3: Create the CMS context and provider scaffold on the TypeScript side that will consume this `data-cms` payload.
