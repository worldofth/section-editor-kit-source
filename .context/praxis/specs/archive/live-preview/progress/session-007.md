## Session 7 - 2026-03-09T12:00:00Z

### Task: lp-3-2 - Implement full-page rendering with substituted section data
**Status**: passed
**Complexity**: 4hr

### What was done

Implemented full-page rendering in `PreviewController::renderFullPage()`, replacing the stub placeholder with a complete pipeline that produces a themed WordPress page with substituted section data.

The core mechanism is a static override system on `SectionRenderer`. When `SectionRenderer::setOverride(int $postId, array $sections)` is called, subsequent calls to `getSections()` for that post ID return the override data instead of reading from `wp_postmeta`. The override is scoped by post ID so it cannot leak to other posts. The existing `ALLOWED_PREFIXES` whitelist validation is enforced on override data through a newly extracted `validateSections()` private method that both code paths now share. The `id` field is now included in the returned section data structure, which is essential for targeting sections in the preview iframe.

The `renderFullPage()` method on `PreviewController` retrieves the post object (returning 404 JSON if not found), sets up WordPress global state on `$wp_query` (post, posts, is_singular, is_page/is_single), calls `setup_postdata()`, sets the section override, renders the appropriate Blade template (`page` or `single`), and cleans up the override in a `finally` block to guarantee teardown even if rendering throws. Two protected seam methods (`setupPostContext()` and `renderTemplate()`) were extracted for testability.

The Blade partial `wce-sections.blade.php` was updated to wrap each section `@include` in a `<div data-section-id="{{ $section['id'] ?? '' }}">` element. These wrapper divs are the targeting mechanism that the preview JS will use for fragment replacement in Phase 5.

Files changed:
- `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php` (+28 lines): static override methods, `validateSections()` extraction, `id` in output
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (+46 lines): full-page render implementation with post context setup
- `site/web/app/themes/sage/resources/views/partials/wce-sections.blade.php` (+2 lines): `data-section-id` wrapper divs
- `site/web/app/plugins/wp-component-editor/tests/SectionRendererTest.php` (+128 lines): 8 override tests
- `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` (+166 lines): 5 full-page render tests

### Decisions Made

- Chose static methods for the override mechanism rather than instance-level state because `SectionRenderer` is instantiated as a singleton via the `wce()` helper, and the override needs to be set from `PreviewController` which does not hold a reference to the same instance. Static state makes the coupling explicit and the `clearOverride()` in `finally` ensures cleanup.
- Extracted `validateSections()` as a shared private method rather than duplicating validation logic. This means override data passes through the same `ALLOWED_PREFIXES` whitelist as database data, so a compromised preview POST cannot inject arbitrary template paths.
- Used protected seam methods (`setupPostContext`, `renderTemplate`) rather than making the full render pipeline mockable at every step. This keeps the test surface small while still allowing the test suite to verify post context setup and template selection independently.
- Added `id` to the section data structure returned by `validateSections()`. This is a minor schema addition but it threads the section identifier all the way from the POST payload through to the rendered HTML, which is necessary for the `data-section-id` attributes.

### Validations
- PHP tests: PASS (116 tests, 279 assertions)
- Browser: PASS (7/7 checkpoints: auth gating, full HTML structure, data-section-id attributes, section data rendering, theme fidelity)

### Feasibility Assessment

This task is the Phase 3 feasibility decision point. The full-page render endpoint produces a complete themed HTML page with WordPress header, navigation, main content area, footer, styles, and scripts all intact. Section data from the POST body is substituted into the Blade templates and rendered correctly (e.g., "Preview Test Heading" appears in the hero section). The `data-section-id` wrapper divs are present around each section for targeting. The approach is **confirmed feasible** for the live preview feature.

### Learnings
- The `$wp_query` global setup (setting `post`, `posts`, `is_singular`, `is_page`) is necessary for WordPress theme functions like `the_title()` and `the_content()` to work correctly in the Blade templates. Without this, the page renders but with empty or incorrect content outside the WCE sections.
- The `finally` block for override cleanup is important because Blade template rendering can throw exceptions (e.g., missing view files), and leaving stale overrides would corrupt subsequent requests in the same PHP process.

### Next action
- Proceed to lp-3-3: Implement fragment rendering for incremental updates, which will use the same override mechanism but render individual sections rather than full pages.
