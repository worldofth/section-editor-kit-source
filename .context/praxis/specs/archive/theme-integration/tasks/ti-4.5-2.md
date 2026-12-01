---
id: ti-4.5-2
title: Add PHPUnit tests for SectionRenderer
phase: 4.5
status: passed
complexity: 1hr
dependencies: [ti-4.5-1]
validations: [php-test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Add PHPUnit tests for the `WCE\SectionRenderer` class. This is the primary motivation for the abstraction — getting testable coverage of the section data pipeline that was previously untestable inline Blade PHP.

### Test file
- `site/web/app/plugins/wp-component-editor/tests/SectionRendererTest.php`

### Test cases for `hasSections()`

1. **Returns false when no meta exists** — new post with no `_cf_sections` meta
2. **Returns false for empty JSON array** — meta is `'[]'`
3. **Returns false for empty string** — meta is `''`
4. **Returns false for invalid JSON** — meta is `'{broken'`
5. **Returns true for valid sections** — meta is a JSON array with at least one section having a valid `templatePath`
6. **Returns false when all sections lack templatePath** — JSON has sections but none with `templatePath` (all are nested children)

### Test cases for `getSections()`

7. **Returns empty array when no meta exists**
8. **Returns empty array for empty JSON**
9. **Sorts sections by order ascending** — provide sections with order 2, 0, 1; verify returned in 0, 1, 2 order
10. **Sections without order default to 0** — section with no `order` key sorts first
11. **Filters out sections without templatePath** — mix of sections with and without `templatePath`; only those with it appear in result
12. **Filters out sections with invalid templatePath prefix** — section with `templatePath: 'layouts.app'` is excluded
13. **Allows `blocks.` prefix** — section with `templatePath: 'blocks.header-5'` is included
14. **Allows `sections.` prefix** — section with `templatePath: 'sections.hero'` is included
15. **Normalises missing values to empty array** — section without `values` key gets `['values' => []]` in result
16. **Preserves values when present** — section with `values: {"heading": "Hello"}` preserves them

### Test cases for `imageTag()`

17. **Returns empty string for empty input** — `imageTag('')` returns `''`
18. **Returns empty string for null** — `imageTag(null)` returns `''`
19. **Returns empty string for zero** — `imageTag(0)` returns `''`
20. **Returns img tag for valid attachment** — create attachment, verify HTML returned (use `self::factory()->attachment->create_upload_object()` or mock)

### Test cases for `imageUrl()`

21. **Returns empty string for empty input**
22. **Returns empty string for non-existent attachment ID**
23. **Returns URL string for valid attachment**

### Patterns to follow
- Same structure as `PostMetaTest.php`: extend `WP_UnitTestCase`, use `setUp()` for common objects
- Use `self::factory()->post->create()` and `update_post_meta()` to set up test data
- For attachment tests, use `self::factory()->attachment->create_upload_object()` if the test environment supports it, otherwise create a mock attachment post and set `_wp_attached_file` meta manually
- Keep each test focused on a single behaviour

### Files to examine
- `site/web/app/plugins/wp-component-editor/tests/PostMetaTest.php` (existing test patterns)
- `site/web/app/plugins/wp-component-editor/tests/bootstrap.php` (test bootstrap)
