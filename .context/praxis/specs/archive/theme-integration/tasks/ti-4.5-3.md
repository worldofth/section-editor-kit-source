---
id: ti-4.5-3
title: Refactor Blade templates to use SectionRenderer
phase: 4.5
status: passed
complexity: 30min
dependencies: [ti-4.5-1]
validations: []
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Refactor the two Blade templates from Phase 4 to use the `SectionRenderer` class via the `wce()` global function, removing all inline PHP logic.

### content-page.blade.php

Replace the current inline meta check:

```blade
@php
  $wceSections = get_post_meta(get_the_ID(), '_cf_sections', true);
  $hasSections = !empty($wceSections) && $wceSections !== '[]';
@endphp

@if ($hasSections)
  @include('partials.wce-sections')
@else
  @php(the_content())
@endif
```

With:

```blade
@if (wce()->hasSections(get_the_ID()))
  @include('partials.wce-sections')
@else
  @php(the_content())
@endif
```

This eliminates the redundant meta read (review L1), the fragile `'[]'` string comparison (review L3), and makes the template logic a single method call.

### wce-sections.blade.php

Replace the current inline PHP logic:

```blade
@php
  $json = get_post_meta(get_the_ID(), '_cf_sections', true);
  $sections = json_decode($json, true);

  if (empty($sections)) {
    return;
  }

  usort($sections, fn ($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0));
@endphp

@foreach ($sections as $section)
  @if (!empty($section['templatePath']))
    @include($section['templatePath'], ['data' => $section['values'] ?? []])
  @endif
@endforeach
```

With:

```blade
@foreach (wce()->getSections(get_the_ID()) as $section)
  @include($section['templatePath'], ['data' => $section['values']])
@endforeach
```

The `getSections()` method already handles: decoding JSON, filtering sections without `templatePath`, validating `templatePath` prefix (review H1), sorting by order, and normalising `values` to an empty array. So the Blade template becomes a pure rendering loop with no logic.

### Files to modify
- `site/web/app/themes/sage/resources/views/partials/content-page.blade.php`
- `site/web/app/themes/sage/resources/views/partials/wce-sections.blade.php`

### Pagination
The `@if ($pagination())` block remains unchanged — it was already reverted in the Phase 4 review fix.

### Testing considerations
- No automated validation (Blade templates require WordPress runtime)
- Verify no PHP syntax errors by visual inspection
- Full rendering tested in Phase 6 browser tests
