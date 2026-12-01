## Session 20 - 2026-03-05T15:00:00Z

### Task: ti-4-2 - Create helper functions for field value resolution in Blade templates
**Status**: passed
**Complexity**: 30min

### What was done

Created `site/web/app/themes/sage/app/helpers.php` with two global helper functions that resolve WordPress attachment IDs into usable HTML or URLs for Blade templates. The function `wce_image($attachmentId, $size, $attr)` wraps `wp_get_attachment_image()` to produce a complete `<img>` tag, while `wce_image_url($attachmentId, $size)` wraps `wp_get_attachment_image_url()` to return a bare URL string suitable for CSS background images or other contexts where raw URLs are needed.

Both functions guard against empty or falsy input, cast to int for type safety, and return empty strings on failure rather than null or false. This defensive approach prevents Blade template errors when section data contains unset image fields.

### Decisions Made

The functions are intentionally placed in the global namespace rather than inside an `App\` namespace. This trades namespace purity for ergonomic template syntax, allowing `{!! wce_image($data['hero_image'] ?? '') !!}` instead of a longer namespaced call. Since these are domain-specific helpers prefixed with `wce_`, collision risk is negligible.

Sage's Acorn autoloader automatically discovers and loads all PHP files in the `app/` directory, so no explicit `require` or service provider registration is needed. The file simply existing in the right location is sufficient.

### Validations

No automated validations apply to this task. The helpers are thin wrappers around WordPress core functions (`wp_get_attachment_image`, `wp_get_attachment_image_url`) that require the WordPress runtime environment. Correctness will be exercised during later end-to-end rendering tasks.

### Learnings

The `wce_` prefix convention establishes a pattern for any future theme-side helpers the project might need. Keeping them in a single `helpers.php` file rather than splitting across multiple files follows the Sage community convention for utility functions.

### Next action

Continue with the remaining Phase 4 frontend rendering tasks, which will use these helpers to resolve image attachment IDs within Blade section templates.

---
