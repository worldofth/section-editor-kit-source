# `wp_insert_post()`'s `page_template` rejects a template the theme does not list yet

**What we learned**: `wp_insert_post()` validates a passed `page_template` against `wp_get_theme()->get_page_templates($post)`. A template file written earlier in the same request is not in that (cached) list, so core treats it as invalid. With `$wp_error = true` it returns `WP_Error('invalid_page_template')` **after the post row was already inserted** (an orphan page); with `$wp_error = false` it silently stores `_wp_page_template = 'default'`. To assign a template you have just written (or one the active theme does not list), insert the post without `page_template`, then set the meta directly: `update_post_meta($postId, '_wp_page_template', '<file>.php')`. The front-end template hierarchy and `get_page_template_slug()` read that meta on the next request.

**Origin story**: plugin-directory-submission pds-2-4. The starter demo descriptor assigns `sek-starter-template.php`, which `StarterInstaller::install()` writes into the theme in the same request as `DemoImporter::import(DemoDescriptor::starter())`. Passing it through `wp_insert_post()` was rejected; `DemoImporter::import()` now sets `_wp_page_template` with `update_post_meta()` and carries a comment at the `pageTemplate` branch saying why. The pds-2-review browser re-run confirmed the demo page renders through the assigned template (body class `page-template-sek-starter-template`) and the classic preview honours it.

**When it applies**:
- Any importer, installer or seeder that writes a page-template file and assigns it to a post in the same request.
- Assigning a template that lives outside the active theme's scanned list (a plugin-provided template routed through `template_include`, a template the theme registers late).
- Any `wp_insert_post(..., true)` call that passes `page_template`: an `invalid_page_template` error still leaves the inserted row behind, so the caller must clean it up.

**Counter-examples**:
- The template already exists in the active theme when the request starts and is listed by `get_page_templates()`: passing `page_template` to `wp_insert_post()` is fine and validates the value for you.
- Classic `page-{slug}.php` / `page-{id}.php` hierarchy files need no meta at all.

**Validation**: One instance (plugin-directory-submission pds-2-4, endorsed at pds-2-review Section 2 Suggested Action 3; verified against `wp-includes/post.php` `wp_insert_post()`). Weight 2, category platform.
