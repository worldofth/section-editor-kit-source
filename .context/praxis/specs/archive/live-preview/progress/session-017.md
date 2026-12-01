## Session 17 - 2026-03-10T00:00:00Z — DEVIATION SESSION

### Task: lp-5-5 - Fix full-page preview rendering to use correct page template
**Status**: passed
**Complexity**: 2hr

### What was done

Fixed `PreviewController::setupPostContext()` and `renderTemplate()` so the full-page preview renders the actual page template with WCE sections instead of the index/home template.

Two root causes were identified and fixed:

1. **Missing `current_post = -1`**: WordPress's `have_posts()` increments `current_post` and checks against `post_count`. Without resetting to -1, the `@while(have_posts())` loop in page.blade.php wouldn't iterate.

2. **Missing query flag resets**: `is_home`, `is_archive`, `is_search`, `is_404` were not explicitly cleared, causing Sage's Post View Composer to render "Latest Posts" header content.

3. **View sharing for preview sections**: `renderTemplate()` now creates a SectionRenderer, retrieves validated override sections via `getSections($post->ID)`, and shares them across all Blade views via `view()->share('_wce_preview_sections', $validated)`. The Blade templates (`content-page.blade.php`, `wce-sections.blade.php`) check for this shared variable first and fall back to `wce()->getSections(get_the_ID())` for normal page rendering.

### Deviations from Plan

**Expected approach**: Trace the data flow through the Blade template chain and fix wherever `get_the_ID()` / override key matching breaks.

**Reality required**: The exact environmental factor preventing `get_the_ID()` from matching the override key in production Sage/Acorn rendering couldn't be determined through static analysis. The fix bypasses this by sharing validated sections directly via Laravel's view sharing mechanism.

### Remaining issues identified

Manual testing revealed two issues that are NOT part of this task's scope (new task lp-5-6 created):
- Adding a new section doesn't appear in the preview (no matching `data-section-id` element to replace)
- Removing a section doesn't remove it from the preview (stale DOM element remains)

### Validations
- PHP tests: PASS (146 tests, 377 assertions)
- Type-check: PASS (via build)
- Browser: Manually verified existing sections render correctly with `data-section-id` wrappers

### Files changed
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`
- `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php`
- `site/web/app/themes/sage/resources/views/partials/content-page.blade.php`
- `site/web/app/themes/sage/resources/views/partials/wce-sections.blade.php`

---
