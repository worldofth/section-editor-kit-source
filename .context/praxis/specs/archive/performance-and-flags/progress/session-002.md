## Session 2 - 2026-03-02T00:10:00Z

### Task: pf-1-2 - Add script_loader_tag filter for type="module"
**Status**: passed
**Complexity**: 30min

### What was done

Added a `script_loader_tag` filter inside the existing `admin_enqueue_scripts` callback in `site/web/app/plugins/wp-component-editor/wp-component-editor.php:63-69`. The filter checks whether the script handle matches `wce-editor-script` and, when it does, uses `str_replace` to inject `type="module"` into the opening `<script ` tag. All other handles pass through unmodified. This completes the server-side half of the ESM migration: task pf-1-1 switched the Vite output format to ESM, and this task ensures WordPress serves the resulting bundle with the correct script type attribute.

### Decisions Made

The filter was placed inside the `admin_enqueue_scripts` callback rather than at the top level of the plugin file. This is the correct scoping because the filter only needs to be active on post editor screens where the plugin assets are enqueued, and it avoids unnecessary filter execution on every admin page. The `str_replace` approach targeting `<script ` is the standard WordPress community pattern for adding `type="module"` since WordPress core does not provide a native API for ESM script registration.

### Validations
- Type-check: PASS
- Lint: skipped (no JS/TS changes)
- Tests: skipped (no testable logic added)
- Build: skipped (no build artifacts affected)

### Learnings

WordPress's `wp_enqueue_script` and `wp_register_script` functions have no parameter for specifying the script type attribute. The `script_loader_tag` filter is the only supported mechanism for modifying the output `<script>` tag. This is a well-established pattern in the WordPress ecosystem and the approach recommended by WordPress core contributors for ESM adoption. The filter receives the full HTML tag string, the handle, and the source URL, making handle-specific targeting straightforward.

### Next action

Proceed with the next task in phase 1 of the performance-and-flags spec.
