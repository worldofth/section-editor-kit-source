---
id: ti-4.5-4
title: Move image helpers to SectionRenderer and clean up theme helpers
phase: 4.5
status: passed
complexity: 30min
dependencies: [ti-4.5-1, ti-4-2]
validations: [php-test]
requires_human_review: true
human_review_reason: Phase 4.5 complete — SectionRenderer abstraction ready, review before block conversion
failure_count: 0
last_failure_reason: 
---

Now that `SectionRenderer` provides `imageTag()` and `imageUrl()` methods, update the theme's `helpers.php` to delegate to them, maintaining backward compatibility for any Blade templates that already use the short global function syntax.

### Update helpers.php

Replace the standalone implementations with thin wrappers:

```php
<?php

/**
 * Theme helper functions for Blade templates.
 *
 * Delegate to WCE\SectionRenderer for the actual implementation.
 * These global functions provide short syntax in Blade templates.
 */

function wce_image($attachmentId, $size = 'full', $attr = [])
{
    return wce()->imageTag($attachmentId, $size, $attr);
}

function wce_image_url($attachmentId, $size = 'full')
{
    return wce()->imageUrl($attachmentId, $size);
}
```

This keeps the short global function syntax (`wce_image(...)`) available in Blade templates while the actual logic lives in the testable `SectionRenderer` class.

### Files to modify
- `site/web/app/themes/sage/app/helpers.php` — simplify to delegate wrappers

### Testing considerations
- The PHPUnit tests from ti-4.5-2 cover `imageTag()` and `imageUrl()` on the `SectionRenderer` class
- The wrapper functions are trivial delegations — no separate test needed
- End-to-end rendering with images tested in Phase 6

### Why keep the global functions?
Blade template syntax is more readable with `{!! wce_image($data['hero_image'] ?? '') !!}` than `{!! wce()->imageTag($data['hero_image'] ?? '') !!}`. The one-line wrappers add negligible overhead and keep template code clean. If we later decide to remove them, it's a straightforward find-and-replace in Blade files.
