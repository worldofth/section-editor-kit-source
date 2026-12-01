# Session 014 — Fix compound field data persistence in WordPress

**Task**: Bug fix (outside task scope)
**Status**: Completed
**Date**: 2026-02-26

## Summary

Diagnosed and fixed a bug where adding the Field Showcase component caused all section data to be lost on save.

## Root Cause

WordPress's `update_post_meta()` internally calls `wp_unslash()` on the value before storing it in the database. Compound fields like `blockPadding` store JSON-stringified strings (e.g. `[{"breakpoint":"mobile","start":"16px","end":"16px"}]`). When the outer `JSON.stringify(sections)` serializes these, the inner quotes become `\"`. But `update_post_meta`'s internal `wp_unslash()` strips those backslashes, turning valid `\"` into bare `"`, which makes the stored JSON structurally invalid.

On the next page load, `JSON.parse()` fails on the malformed JSON in the hidden input, falls back to `[]`, and all sections vanish.

This only manifested with the showcase component because it's the first section containing compound fields with JSON-stringified storage. Hero and CTA sections only have simple string values.

## Fix

One-line change in `PostMeta.php:47`:

```php
// Before:
update_post_meta($postId, '_cf_sections', $value);

// After:
update_post_meta($postId, '_cf_sections', wp_slash($value));
```

`wp_slash()` pre-escapes backslashes so that when `update_post_meta` internally strips one level, the JSON's `\"` escapes survive intact.

## Verification

- Confirmed invalid JSON in database via `wp eval` + `json_decode` — syntax error on stored data
- Verified `wp_slash()` fix preserves JSON integrity through `update_post_meta` round-trip
- Browser-tested: added Hero Section with field values + Field Showcase, saved, reloaded — both sections and all field values persisted correctly
- Database JSON validated: outer JSON valid, inner `blockPadding` JSON also valid
- All 906 JS tests passing, type-check clean

## Files Changed

- `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` — added `wp_slash()` wrapper

## Lessons

- WordPress `update_post_meta` always strips one level of slashes — any value containing backslash escapes (like nested JSON) needs `wp_slash()` pre-treatment
- This is a well-known WordPress gotcha but easy to miss when the data starts simple and compound fields are added later
