---
id: ti-4.5-1
title: Create SectionRenderer class in plugin
phase: 4.5
status: passed
complexity: 1hr
dependencies: [ti-4-1]
validations: [php-test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Create a `WCE\SectionRenderer` class in the plugin's `includes/` directory that centralises all section data loading and preparation for the theme's Blade templates. This moves logic currently inlined in Blade files into a testable, typed PHP class.

### Public API

```php
namespace WCE;

class SectionRenderer
{
    /**
     * Whether the given post has renderable WCE sections.
     * Replaces the inline meta check in content-page.blade.php.
     */
    public function hasSections(int $postId): bool;

    /**
     * Return the sorted, validated section array for a post.
     * Each entry has 'templatePath' (validated), 'values' (array), and 'order' (int).
     * Sections without templatePath are excluded.
     */
    public function getSections(int $postId): array;

    /**
     * Get an <img> tag for a WordPress attachment ID.
     * Wraps wp_get_attachment_image(). Returns '' for empty/invalid IDs.
     */
    public function imageTag($attachmentId, string $size = 'full', array $attr = []): string;

    /**
     * Get just the URL for a WordPress attachment image.
     * Wraps wp_get_attachment_image_url(). Returns '' for empty/invalid IDs.
     */
    public function imageUrl($attachmentId, string $size = 'full'): string;
}
```

### Implementation Details

**`hasSections()`**: Call `get_post_meta($postId, '_cf_sections', true)`, decode JSON, check if the result is a non-empty array. This replaces both the raw meta read in `content-page.blade.php` and the `!== '[]'` string comparison (addresses review L3).

**`getSections()`**: Load meta, decode, validate structure, filter entries that lack a `templatePath`, validate each `templatePath` starts with an allowed prefix (`blocks.` or `sections.` — based on the views directory structure), sort by `order` ascending, and return. Sections with invalid `templatePath` values are silently skipped (addresses review H1). Normalise `values` to an empty array if missing.

**`imageTag()` / `imageUrl()`**: Same logic as the current `wce_image()` / `wce_image_url()` global functions in `app/helpers.php`. Guard empty input, cast to int, wrap WordPress attachment functions, normalise falsy returns to empty string.

### Template Path Validation

The `templatePath` is validated against an allowlist of prefixes: `['blocks.', 'sections.']`. These correspond to the `resources/views/blocks/` and `resources/views/sections/` directories. If a `templatePath` doesn't start with one of these prefixes, the section is skipped. This is defense-in-depth — the data originates from config files authored by developers, but passes through post meta storage.

If future use-cases need additional prefixes, add them to the allowlist. The allowlist can be made configurable via a WordPress filter (e.g., `wce_allowed_template_prefixes`) if needed, but start with a hardcoded array for simplicity.

### Registration

The class should be instantiated in `wp-component-editor.php` and made available for the theme. The simplest approach is a global function:

```php
$sectionRenderer = new \WCE\SectionRenderer();

function wce(): \WCE\SectionRenderer {
    global $sectionRenderer;
    return $sectionRenderer;
}
```

This lets Blade templates call `wce()->hasSections(get_the_ID())`, `wce()->getSections(get_the_ID())`, etc.

### Files to create/modify
- `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php` (new)
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (add instantiation + `wce()` global function)

### Patterns to follow
- Same namespace and class structure as `PostMeta.php` and `ConfigLoader.php`
- PSR-4 autoloading via the existing `composer.json` mapping (`WCE\\` → `includes/`)
- Keep the class stateless — no caching. WordPress already caches post meta in the object cache, so repeated calls to `get_post_meta()` are cheap.
